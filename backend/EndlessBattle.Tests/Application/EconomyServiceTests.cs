using EndlessBattle.Application.Common;
using EndlessBattle.Application.Economy;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// TestContent：test-sword（價 200、商店賣、1 孔）、test-supply（價 20、商店賣）、test-axe（價 200、不賣）、test-bound-sword（綁定、價 400）。
// 預設角色金錢 2000、Lv 1
public class EconomyServiceTests
{
    private const long AccountId = 7;
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly List<string> log = [];
    private readonly LoggingCharacterRepository characters;
    private readonly InMemoryInventoryRepository inventory = new();
    private readonly InMemoryEquipmentRepository equipment;
    private readonly InMemoryUnitOfWork unitOfWork;
    private readonly InventoryService inventoryService;
    private readonly ShopService shop;

    public EconomyServiceTests()
    {
        characters = new LoggingCharacterRepository(log);
        equipment = new InMemoryEquipmentRepository(inventory);
        unitOfWork = new InMemoryUnitOfWork(characters, inventory, equipment);
        inventoryService = TestInventoryServices.Create(
            characters, inventory, equipment, Content, new FakeClock(DateTimeOffset.UnixEpoch), new FixedSeedRandomFactory(1), unitOfWork);
        shop = new ShopService(characters, inventory, equipment, Content, inventoryService, unitOfWork);
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private Task<Character> AddCharacterAsync(Func<Character, Character>? customize = null)
    {
        var character = TestCharacters.Default(AccountId, "測試者", 1, 1, DateTimeOffset.UnixEpoch);
        return characters.AddAsync(customize is null ? character : customize(character), CancellationToken);
    }

    private Task<long> GiveAsync(Character character, string itemId, int quantity = 1) =>
        inventory.AddAsync(character.Id, TestItems.Entry(0, itemId, quantity) with { Holes = Content.GetItem(itemId).Holes }, CancellationToken);

    private async Task<Character> ReloadAsync() => (await characters.FindByAccountAsync(AccountId, CancellationToken))!;

    private static IEnumerable<(string ItemId, int Quantity)> BagOf(InventoryView view, ItemCategory category) =>
        view.Bag.Single(bag => bag.Category == category).Items.Select(item => (item.Entry.ItemId, item.Entry.Quantity));

    private static async Task<IReadOnlyList<string>> ReasonsAsync(Func<Task> action) =>
        (await Assert.ThrowsAsync<InputValidationException>(action)).Reasons;

    [Fact]
    public async Task Buy_DeductsMoneyAndAddsToBag()
    {
        await AddCharacterAsync();

        var view = await shop.BuyAsync(AccountId, "test-sword", 1, CancellationToken);

        Assert.Equal(1800, (await ReloadAsync()).Money);
        Assert.Equal([("test-sword", 1)], BagOf(view, ItemCategory.Weapon));
        Assert.Equal(1, view.Bag.Single(bag => bag.Category == ItemCategory.Weapon).Items.Single().Entry.Holes);
    }

    [Fact]
    public async Task Buy_StacksConsumables()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-supply", 90);

        var view = await shop.BuyAsync(AccountId, "test-supply", 20, CancellationToken);

        Assert.Equal(1600, (await ReloadAsync()).Money);
        Assert.Equal([("test-supply", 99), ("test-supply", 11)], BagOf(view, ItemCategory.Consumable));
    }

    // 先補滿同種未強化的那疊，剩下的開新格
    [Fact]
    public async Task Buy_FillsStackThenOpensSlot()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-supply", 95);

        var view = await shop.BuyAsync(AccountId, "test-supply", 10, CancellationToken);

        Assert.Equal([("test-supply", 99), ("test-supply", 6)], BagOf(view, ItemCategory.Consumable));
    }

    // 力量 5、鐵劍要 10：購買不看能力需求
    [Fact]
    public async Task Buy_IgnoresRequirements()
    {
        await AddCharacterAsync(character => character with { Base = character.Base with { Strength = 5 } });

        var view = await shop.BuyAsync(AccountId, "test-sword", 1, CancellationToken);

        Assert.Equal([("test-sword", 1)], BagOf(view, ItemCategory.Weapon));
        Assert.Equal(1800, (await ReloadAsync()).Money);
    }

    [Fact]
    public async Task Buy_RejectsWhenBagFull()
    {
        var character = await AddCharacterAsync();
        for (var index = 0; index < 15; index++)
        {
            await GiveAsync(character, "test-axe");
        }

        Assert.Equal(["BAG_FULL"], await ReasonsAsync(() => shop.BuyAsync(AccountId, "test-sword", 1, CancellationToken)));
        Assert.Equal(2000, (await ReloadAsync()).Money);
    }

    [Fact]
    public async Task Buy_RejectsNotForSaleAndPoorAndBadQuantity()
    {
        await AddCharacterAsync(character => character with { Money = 100 });

        Assert.Equal(["NOT_FOR_SALE"], await ReasonsAsync(() => shop.BuyAsync(AccountId, "test-axe", 1, CancellationToken)));
        Assert.Equal(["NOT_FOR_SALE"], await ReasonsAsync(() => shop.BuyAsync(AccountId, "no-such-item", 1, CancellationToken)));
        Assert.Equal(["NOT_ENOUGH_MONEY"], await ReasonsAsync(() => shop.BuyAsync(AccountId, "test-sword", 1, CancellationToken)));
        Assert.Equal(["INVALID_QUANTITY"], await ReasonsAsync(() => shop.BuyAsync(AccountId, "test-supply", 100, CancellationToken)));
    }

    [Fact]
    public async Task Buy_ConflictWritesNothing()
    {
        await AddCharacterAsync();
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => shop.BuyAsync(AccountId, "test-sword", 1, CancellationToken));

        Assert.Empty(await inventory.ListAsync((await ReloadAsync()).Id, CancellationToken));
        Assert.Equal(2000, (await ReloadAsync()).Money);
    }

    // 金錢已扣、背包寫入失敗：整筆回滾，金錢、版本與背包都回到原狀
    [Fact]
    public async Task Buy_RollsBackMoneyWhenBagWriteFails()
    {
        var character = await AddCharacterAsync();
        inventory.FailWrite = "add";

        await Assert.ThrowsAsync<InvalidOperationException>(() => shop.BuyAsync(AccountId, "test-sword", 1, CancellationToken));

        Assert.Equal("rollback", unitOfWork.Log[^1]);
        Assert.Equal(character, await ReloadAsync());
        Assert.Empty(await inventory.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public void List_RejectsLevelOutOfRange() =>
        Assert.Equal(["INVALID_LEVEL"], Assert.Throws<InputValidationException>(() => shop.List(8)).Reasons);

    // 精鍊 +2、鑲嵌、打洞都不影響賣價：floor(200 × 0.5) = 100，列刪除
    [Fact]
    public async Task Sell_IgnoresEnhancements()
    {
        var character = await AddCharacterAsync();
        var id = await inventory.AddAsync(
            character.Id,
            TestItems.Entry(0, "test-sword") with
            {
                RefineLevel = 2,
                RefineBonus = StatBonus.Zero with { Attack = 3 },
                Holes = 1,
                Sockets = [new SocketedStone(1, "test-stone", StatBonus.Zero with { Attack = 5 })],
            },
            CancellationToken);

        var view = await shop.SellAsync(AccountId, id, 1, CancellationToken);

        Assert.Equal(2100, (await ReloadAsync()).Money);
        Assert.Empty(BagOf(view, ItemCategory.Weapon));
        Assert.Empty(await inventory.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public async Task Sell_AllowsBound()
    {
        var character = await AddCharacterAsync();
        var id = await GiveAsync(character, "test-bound-sword");

        await shop.SellAsync(AccountId, id, 1, CancellationToken);

        Assert.Equal(2200, (await ReloadAsync()).Money);
    }

    [Fact]
    public async Task Sell_RejectsEquipped()
    {
        var character = await AddCharacterAsync();
        var sword = await GiveAsync(character, "test-sword");
        await inventoryService.EquipAsync(AccountId, sword, null, CancellationToken);

        Assert.Equal(["EQUIPPED"], await ReasonsAsync(() => shop.SellAsync(AccountId, sword, 1, CancellationToken)));
        Assert.Single(await inventory.ListAsync(character.Id, CancellationToken));
    }

    [Fact]
    public async Task Sell_PartialStack()
    {
        var character = await AddCharacterAsync();
        var id = await GiveAsync(character, "test-supply", 10);

        var view = await shop.SellAsync(AccountId, id, 3, CancellationToken);

        Assert.Equal(2030, (await ReloadAsync()).Money);
        Assert.Equal([("test-supply", 7)], BagOf(view, ItemCategory.Consumable));
        Assert.Equal(["INVALID_QUANTITY"], await ReasonsAsync(() => shop.SellAsync(AccountId, id, 8, CancellationToken)));
    }

    [Fact]
    public async Task Sell_RejectsMissingItem()
    {
        await AddCharacterAsync();

        Assert.Equal(["ITEM_NOT_FOUND"], await ReasonsAsync(() => shop.SellAsync(AccountId, 999999, 1, CancellationToken)));
    }

    [Fact]
    public async Task Sell_ConflictWritesNothing()
    {
        var character = await AddCharacterAsync();
        var id = await GiveAsync(character, "test-sword");
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => shop.SellAsync(AccountId, id, 1, CancellationToken));

        Assert.Single(await inventory.ListAsync(character.Id, CancellationToken));
        Assert.Equal(2000, (await ReloadAsync()).Money);
    }

    // 角色寫入（版本鎖與賣得的錢）失敗：整筆回滾，背包那格還在、金錢不變
    [Fact]
    public async Task Sell_RollsBackBagWhenCharacterWriteFails()
    {
        var character = await AddCharacterAsync();
        var id = await GiveAsync(character, "test-sword");
        var bag = await inventory.ListAsync(character.Id, CancellationToken);
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => shop.SellAsync(AccountId, id, 1, CancellationToken));

        Assert.Equal("rollback", unitOfWork.Log[^1]);
        Assert.Equal(character, await ReloadAsync());
        Assert.Equal(bag, await inventory.ListAsync(character.Id, CancellationToken));
    }

    // 規格 bag-actions「Selling several items at once」：100＋7＋17，賣完的格子拿掉、沒賣完的扣數量
    [Fact]
    public async Task SellBatchAsync_SellsEveryEntryAndAddsTheMoney()
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);
        var sword = await GiveAsync(character, "test-wooden-sword");
        var ore = await GiveAsync(character, "test-cheap-ore", 7);

        var view = await shop.SellBatchAsync(AccountId, [new(supply, 10), new(sword, 1), new(ore, 7)], CancellationToken);

        Assert.Equal(2124, (await ReloadAsync()).Money);
        Assert.Equal([("test-supply", 20)], view.Bag.SelectMany(bag => bag.Items).Select(item => (item.Entry.ItemId, item.Entry.Quantity)));
    }

    // 規格 bag-actions：一次請求的扣除一起寫入，不是每筆各存一次
    [Fact]
    public async Task SellBatchAsync_WritesTheBagOnce()
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);
        var sword = await GiveAsync(character, "test-wooden-sword");
        var ore = await GiveAsync(character, "test-cheap-ore", 7);
        inventory.Writes.Clear();

        await shop.SellBatchAsync(AccountId, [new(supply, 10), new(sword, 1), new(ore, 7)], CancellationToken);

        Assert.Equal([$"quantities:{supply},{sword},{ore}"], inventory.Writes);
    }

    [Fact]
    public async Task SellBatchAsync_OneRefusedEntry_ChangesNothing()
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);
        var medal = await GiveAsync(character, "test-medal-a");
        var bag = await inventory.ListAsync(character.Id, CancellationToken);

        Assert.Equal(["NOT_FOR_SALE"], await ReasonsAsync(() => shop.SellBatchAsync(AccountId, [new(supply, 10), new(medal, 1)], CancellationToken)));

        Assert.Equal(character, await ReloadAsync());
        Assert.Equal(bag, await inventory.ListAsync(character.Id, CancellationToken));
    }

    // 角色寫入（版本鎖與賣得的錢）失敗：整批回滾
    [Fact]
    public async Task SellBatchAsync_RollsBackBagWhenCharacterWriteFails()
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);
        var sword = await GiveAsync(character, "test-wooden-sword");
        var bag = await inventory.ListAsync(character.Id, CancellationToken);
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => shop.SellBatchAsync(AccountId, [new(supply, 10), new(sword, 1)], CancellationToken));

        Assert.Equal("rollback", unitOfWork.Log[^1]);
        Assert.Equal(character, await ReloadAsync());
        Assert.Equal(bag, await inventory.ListAsync(character.Id, CancellationToken));
    }
}
