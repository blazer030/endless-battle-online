using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Items;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// TestContent：test-sword（at 8、str ≥ 10）、test-axe（at 12、str ≥ 10）、test-heavy-sword（at 28、str ≥ 60）、
// test-power-ring（str +50）、test-supply（hp 50／sp 25）。預設戰士 Base str 12
public class InventoryServiceTests
{
    private const long AccountId = 7;
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly List<string> log = [];
    private readonly LoggingCharacterRepository characters;
    private readonly InMemoryInventoryRepository inventory = new();
    private readonly InMemoryEquipmentRepository equipment;
    private readonly InMemoryPetRepository pets = new();
    private readonly InMemoryJobProficiencyRepository proficiency = new();
    private readonly InMemoryBuffRepository buffs;
    private readonly ScriptedRandomFactory random = new();
    private readonly FakeClock clock = new(Now);
    private readonly InMemoryUnitOfWork unitOfWork;
    private readonly AdventureService adventure;
    private readonly InventoryService service;

    public InventoryServiceTests()
    {
        characters = new LoggingCharacterRepository(log);
        equipment = new InMemoryEquipmentRepository(inventory);
        buffs = new InMemoryBuffRepository(log);
        unitOfWork = new InMemoryUnitOfWork(characters, inventory, equipment, pets, proficiency, buffs);
        adventure = new AdventureService(
            characters, proficiency, new InMemorySkillBookRepository(), new InMemorySkillLoadoutRepository(), inventory, equipment,
            new InMemoryMissionRepository(), pets, new InMemoryMercenaryRepository(), buffs,
            new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), Content, clock, random, unitOfWork);
        service = new InventoryService(
            characters, inventory, equipment, pets, proficiency, buffs, Content, clock, random, unitOfWork, adventure,
            new LevelUpProficiencyService(proficiency, buffs, new InMemoryLodgingRepository(), Content));
    }

    private static readonly DateTimeOffset Now = new(2026, 10, 22, 3, 0, 0, TimeSpan.Zero);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private Task<Character> AddCharacterAsync(Func<Character, Character>? customize = null)
    {
        var character = TestCharacters.Default(AccountId, "測試者", 1, 1, DateTimeOffset.UnixEpoch);
        return characters.AddAsync(customize is null ? character : customize(character), CancellationToken);
    }

    private Task<long> GiveAsync(Character character, string itemId, int quantity = 1) =>
        inventory.AddAsync(character.Id, TestItems.Entry(0, itemId, quantity) with { Holes = Content.GetItem(itemId).Holes }, CancellationToken);

    private static IEnumerable<(string ItemId, int Quantity)> BagOf(InventoryView view, ItemCategory category) =>
        view.Bag.Single(bag => bag.Category == category).Items.Select(item => (item.Entry.ItemId, item.Entry.Quantity));

    private static IEnumerable<(EquipmentSlot Slot, string ItemId, int Quantity)> EquippedOf(InventoryView view) =>
        view.Equipped.Select(equipped => (equipped.Slot, equipped.Item.Entry.ItemId, equipped.Quantity));

    private async Task<List<(long Id, string ItemId, int Quantity)>> RowsAsync(Character character) =>
        (await inventory.ListAsync(character.Id, CancellationToken)).Select(entry => (entry.Id, entry.ItemId, entry.Quantity)).ToList();

    private static async Task<IReadOnlyList<string>> ReasonsAsync(Func<Task> action) =>
        (await Assert.ThrowsAsync<InputValidationException>(action)).Reasons;

    // 換下的武器回到背包；新武器離開背包，格數不變
    [Fact]
    public async Task Equip_SwapsBackToBag()
    {
        var character = await AddCharacterAsync();
        var sword = await GiveAsync(character, "test-sword");
        var axe = await GiveAsync(character, "test-axe");

        var first = await service.EquipAsync(AccountId, sword, null, CancellationToken);
        Assert.Equal([(EquipmentSlot.Weapon, "test-sword", 1)], EquippedOf(first));
        Assert.Equal([("test-axe", 1)], BagOf(first, ItemCategory.Weapon));

        var swapped = await service.EquipAsync(AccountId, axe, null, CancellationToken);

        Assert.Equal([(EquipmentSlot.Weapon, "test-axe", 1)], EquippedOf(swapped));
        Assert.Equal([("test-sword", 1)], BagOf(swapped, ItemCategory.Weapon));
        Assert.Equal(12, swapped.Bonus.Total.Attack);
    }

    [Fact]
    public async Task Equip_RejectsAlreadyEquipped()
    {
        var character = await AddCharacterAsync();
        var sword = await GiveAsync(character, "test-sword");
        await service.EquipAsync(AccountId, sword, null, CancellationToken);

        Assert.Equal(["ALREADY_EQUIPPED"], await ReasonsAsync(() => service.EquipAsync(AccountId, sword, null, CancellationToken)));
    }

    // 別的角色的道具、不存在的 id：都當成背包裡沒有
    [Fact]
    public async Task Equip_RejectsItemNotInBag()
    {
        await AddCharacterAsync();
        var other = await characters.AddAsync(TestCharacters.Default(AccountId + 1, "路人", 1, 1, DateTimeOffset.UnixEpoch), CancellationToken);
        var foreign = await GiveAsync(other, "test-sword");

        Assert.Equal(["ITEM_NOT_FOUND"], await ReasonsAsync(() => service.EquipAsync(AccountId, foreign, null, CancellationToken)));
        Assert.Equal(["ITEM_NOT_FOUND"], await ReasonsAsync(() => service.EquipAsync(AccountId, 999, null, CancellationToken)));
    }

    // 需求算進其他有效裝備：裸點力量 12 不夠巨劍的 60，戴上力量 +50 的戒指後 62 就能裝
    [Fact]
    public async Task Equip_RequirementsCountOtherEquipment()
    {
        var character = await AddCharacterAsync();
        var heavy = await GiveAsync(character, "test-heavy-sword");
        Assert.Equal(["STAT_TOO_LOW:strength"], await ReasonsAsync(() => service.EquipAsync(AccountId, heavy, null, CancellationToken)));

        await service.EquipAsync(AccountId, await GiveAsync(character, "test-power-ring"), null, CancellationToken);
        var equipped = await service.EquipAsync(AccountId, heavy, null, CancellationToken);

        Assert.Contains(equipped.Equipped, slot => slot.Item.Entry.Id == heavy);
    }

    [Fact]
    public async Task Equip_RejectsNonEquipment()
    {
        var character = await AddCharacterAsync();
        var ore = await GiveAsync(character, "test-ore", 3);

        Assert.Equal(["NOT_EQUIPMENT"], await ReasonsAsync(() => service.EquipAsync(AccountId, ore, null, CancellationToken)));
    }

    // ×30 裝 10 到補給欄：欄位記 10，背包剩 20；補給品不計能力加成
    [Fact]
    public async Task Equip_SupplySlotKeepsQuantity()
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);

        var view = await service.EquipAsync(AccountId, supply, 10, CancellationToken);

        Assert.Equal([(EquipmentSlot.Supply, "test-supply", 10)], EquippedOf(view));
        Assert.Equal([("test-supply", 20)], BagOf(view, ItemCategory.Consumable));
        Assert.Equal(EquipmentBonus.Zero, view.Bonus);
        Assert.Equal(10, (await equipment.GetAsync(character.Id, CancellationToken)).SupplyQuantity);
    }

    // 不指定數量 → 整格裝上
    [Fact]
    public async Task Equip_SupplyDefaultsToWholeStack()
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);

        var view = await service.EquipAsync(AccountId, supply, null, CancellationToken);

        Assert.Equal([(EquipmentSlot.Supply, "test-supply", 30)], EquippedOf(view));
        Assert.Empty(BagOf(view, ItemCategory.Consumable));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(31)]
    [InlineData(100)]
    public async Task Equip_SupplyRejectsInvalidQuantity(int quantity)
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);
        if (quantity == 100)
        {
            await inventory.UpdateQuantityAsync(character.Id, supply, 120, CancellationToken);
        }

        Assert.Equal(["INVALID_QUANTITY"], await ReasonsAsync(() => service.EquipAsync(AccountId, supply, quantity, CancellationToken)));
    }

    // 補給欄已有 10：從背包 ×20 再裝 5 → 背包 20 − 5 + 10 = 25，欄位 5，總數 30 不變
    [Fact]
    public async Task Equip_SupplySwapReturnsPreviousQuantity()
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);
        await service.EquipAsync(AccountId, supply, 10, CancellationToken);

        var view = await service.EquipAsync(AccountId, supply, 5, CancellationToken);

        Assert.Equal([(EquipmentSlot.Supply, "test-supply", 5)], EquippedOf(view));
        Assert.Equal([("test-supply", 25)], BagOf(view, ItemCategory.Consumable));
        Assert.Equal(2, (await inventory.ListAsync(character.Id, CancellationToken)).Count);
    }

    // 規格 bag-actions「A pet egg cannot be equipped」：補給欄有補給品 ×5，裝地區蛋 → 400 NOT_EQUIPMENT，補給欄與背包都不變
    [Fact]
    public async Task Equip_EggIsNotEquipment()
    {
        var character = await AddCharacterAsync();
        await service.EquipAsync(AccountId, await GiveAsync(character, "test-supply", 5), null, CancellationToken);
        var egg = await GiveAsync(character, "test-pet-egg");
        var before = await RowsAsync(character);

        Assert.Equal(["NOT_EQUIPMENT"], await ReasonsAsync(() => service.EquipAsync(AccountId, egg, null, CancellationToken)));

        Assert.Equal([(EquipmentSlot.Supply, "test-supply", 5)], EquippedOf(await service.GetAsync(AccountId, CancellationToken)));
        Assert.Equal(before, await RowsAsync(character));
    }

    // 規格 bag-actions「Previous supply returns to the bag」：補給欄有大補給品 ×5，裝小補給品 ×20 → 欄位是小補給品 20，大補給品 5 回背包
    [Fact]
    public async Task Equip_PreviousSupplyReturnsToTheBag()
    {
        var character = await AddCharacterAsync();
        await service.EquipAsync(AccountId, await GiveAsync(character, "test-large-supply", 5), null, CancellationToken);
        var small = await GiveAsync(character, "test-supply", 20);

        var view = await service.EquipAsync(AccountId, small, null, CancellationToken);

        Assert.Equal([(EquipmentSlot.Supply, "test-supply", 20)], EquippedOf(view));
        Assert.Equal([("test-large-supply", 5)], BagOf(view, ItemCategory.Consumable));
    }

    [Fact]
    public async Task Unequip_ReturnsEquipmentToBag()
    {
        var character = await AddCharacterAsync();
        await service.EquipAsync(AccountId, await GiveAsync(character, "test-sword"), null, CancellationToken);

        var view = await service.UnequipAsync(AccountId, EquipmentSlot.Weapon, CancellationToken);

        Assert.Empty(view.Equipped);
        Assert.Equal([("test-sword", 1)], BagOf(view, ItemCategory.Weapon));
        Assert.Equal(EquipmentBonus.Zero, view.Bonus);
    }

    // 規格 bag-actions：武器 15 格已滿時換裝，舊的回背包、新的離開背包，仍是 15 件
    [Fact]
    public async Task Equip_SwapInFullCategoryKeepsCount()
    {
        var character = await AddCharacterAsync();
        var worn = await GiveAsync(character, "test-sword");
        var axes = new List<long>();
        for (var index = 0; index < InventoryRules.SlotsPerCategory; index++)
        {
            axes.Add(await GiveAsync(character, "test-axe"));
        }

        await service.EquipAsync(AccountId, worn, null, CancellationToken);
        var swapped = await service.EquipAsync(AccountId, axes[0], null, CancellationToken);

        Assert.Equal([(EquipmentSlot.Weapon, "test-axe", 1)], EquippedOf(swapped));
        Assert.Equal(InventoryRules.SlotsPerCategory, BagOf(swapped, ItemCategory.Weapon).Count());
        Assert.Contains(("test-sword", 1), BagOf(swapped, ItemCategory.Weapon));
    }

    // 規格 bag-actions：補給欄原本的大補給品放不回滿的道具類 → 400 BAG_FULL，補給欄與背包都不變
    [Fact]
    public async Task Equip_SupplySwapRejectsWhenPreviousDoesNotFit()
    {
        var character = await AddCharacterAsync();
        var large = await GiveAsync(character, "test-large-supply", 5);
        await service.EquipAsync(AccountId, large, null, CancellationToken);
        var stacks = new List<long>();
        for (var index = 0; index < InventoryRules.SlotsPerCategory; index++)
        {
            stacks.Add(await GiveAsync(character, "test-supply", InventoryRules.StackLimit));
        }

        var before = await RowsAsync(character);
        Assert.Equal(["BAG_FULL"], await ReasonsAsync(() => service.EquipAsync(AccountId, stacks[0], 10, CancellationToken)));

        Assert.Equal([(EquipmentSlot.Supply, "test-large-supply", 5)], EquippedOf(await service.GetAsync(AccountId, CancellationToken)));
        Assert.Equal(before, await RowsAsync(character));
    }

    // 背包武器 15 格已滿：卸下會多出一格 → 400 BAG_FULL，武器仍在身上
    [Fact]
    public async Task Unequip_EquipmentBagFull400()
    {
        var character = await AddCharacterAsync();
        var sword = await GiveAsync(character, "test-sword");
        for (var index = 0; index < InventoryRules.SlotsPerCategory; index++)
        {
            await GiveAsync(character, "test-axe");
        }

        await service.EquipAsync(AccountId, sword, null, CancellationToken);

        Assert.Equal(["BAG_FULL"], await ReasonsAsync(() => service.UnequipAsync(AccountId, EquipmentSlot.Weapon, CancellationToken)));
        Assert.Equal([(EquipmentSlot.Weapon, "test-sword", 1)], EquippedOf(await service.GetAsync(AccountId, CancellationToken)));
    }

    // 補給欄 10 卸下：疊回背包的 ×20 → ×30；背包 15 格都是 ×99 時放不下 → 400 BAG_FULL，補給欄不變
    [Fact]
    public async Task Unequip_SupplyReturnsQuantity_BagFull400()
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);
        await service.EquipAsync(AccountId, supply, 10, CancellationToken);

        var view = await service.UnequipAsync(AccountId, EquipmentSlot.Supply, CancellationToken);

        Assert.Empty(view.Equipped);
        Assert.Equal([("test-supply", 30)], BagOf(view, ItemCategory.Consumable));

        var full = await AddFullSupplyBagAsync();
        Assert.Equal(["BAG_FULL"], await ReasonsAsync(() => service.UnequipAsync(full.AccountId, EquipmentSlot.Supply, CancellationToken)));
        Assert.Equal(10, (await equipment.GetAsync(full.Id, CancellationToken)).SupplyQuantity);
    }

    // 另一個角色：補給欄 10，背包 15 格 test-supply 各 99
    private async Task<Character> AddFullSupplyBagAsync()
    {
        var full = await characters.AddAsync(TestCharacters.Default(AccountId + 1, "滿包", 1, 1, DateTimeOffset.UnixEpoch), CancellationToken);
        var equipped = await GiveAsync(full, "test-supply", 10);
        for (var index = 0; index < InventoryRules.SlotsPerCategory; index++)
        {
            await GiveAsync(full, "test-supply", InventoryRules.StackLimit);
        }

        await service.EquipAsync(full.AccountId, equipped, null, CancellationToken);
        return full;
    }

    [Fact]
    public async Task Unequip_RejectsEmptySlot()
    {
        await AddCharacterAsync();

        Assert.Equal(["SLOT_EMPTY"], await ReasonsAsync(() => service.UnequipAsync(AccountId, EquipmentSlot.Head, CancellationToken)));
    }

    // 力量藥水 str +1、HP 上限 +50：永久加在裸點與基礎 HP 上限；×2 用一次剩 ×1，再用一次整格消失（剛結算過，使用前的結算不打怪）
    [Fact]
    public async Task Use_StatPotionRaisesBase()
    {
        var character = await AddCharacterAsync(character => character with { LastSettledAt = Now });
        var potion = await GiveAsync(character, "test-str-potion", 2);

        var view = (await service.UseAsync(AccountId, potion, CancellationToken)).Inventory;

        var stored = await characters.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(character.Base with { Strength = 13 }, stored!.Base);
        Assert.Equal(character.BaseMaxHealthPoints + 50, stored.BaseMaxHealthPoints);
        Assert.Equal([("test-str-potion", 1)], BagOf(view, ItemCategory.Consumable));

        var emptied = (await service.UseAsync(AccountId, potion, CancellationToken)).Inventory;
        Assert.Empty(BagOf(emptied, ItemCategory.Consumable));
        Assert.Equal(14, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Base.Strength);
    }

    // 規格 adventure-catch-up「Time without a watching request is settled at the idle pace」：間隔在 1.5 秒前走完時喝力量藥水，
    // 先結算不開遭遇——結算點不動、經驗不變
    [Fact]
    public async Task Use_AfterTheWaitOpensNoEncounter()
    {
        var character = await AddCharacterAsync(character => character with { LastSettledAt = Now.AddSeconds(-1.5), SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null) });
        var potion = await GiveAsync(character, "test-str-potion");

        await service.UseAsync(AccountId, potion, CancellationToken);

        var stored = await characters.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((Now.AddSeconds(-1.5), character.Experience), (stored!.LastSettledAt, stored.Experience));
    }

    // 背包擴充券不能從「使用」用：400 NOT_USABLE，數量不變、不寫角色
    [Fact]
    public async Task Use_RefusesBagExpansionTicket()
    {
        var character = await AddCharacterAsync();
        var ticket = await GiveAsync(character, "test-bag-expansion", 2);

        Assert.Equal(["NOT_USABLE"], await ReasonsAsync(() => service.UseAsync(AccountId, ticket, CancellationToken)));

        Assert.Equal([2], (await inventory.ListAsync(character.Id, CancellationToken)).Select(entry => entry.Quantity));
        Assert.Empty(log);
    }

    [Theory]
    [InlineData("test-sword")]
    [InlineData("test-supply")]
    [InlineData("test-ore")]
    public async Task Use_RejectsNonConsumable(string itemId)
    {
        var character = await AddCharacterAsync();
        var id = await GiveAsync(character, itemId);

        Assert.Equal(["NOT_USABLE"], await ReasonsAsync(() => service.UseAsync(AccountId, id, CancellationToken)));
        Assert.Empty(log);
    }

    // 角色以版本鎖寫入失敗時，藥水不能被扣掉
    [Fact]
    public async Task Use_KeepsItem_WhenCharacterUpdateConflicts()
    {
        var character = await AddCharacterAsync();
        var potion = await GiveAsync(character, "test-str-potion", 2);
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.UseAsync(AccountId, potion, CancellationToken));

        Assert.Equal(2, inventory.Find(character.Id, potion).Quantity);
    }

    [Fact]
    public async Task Get_Returns404WithoutCharacter()
    {
        var notFound = await Assert.ThrowsAsync<NotFoundException>(() => service.GetAsync(AccountId, CancellationToken));
        Assert.Equal("CHARACTER_NOT_FOUND", notFound.Reason);
    }

    // 重複送出的裝備請求要撞版本鎖：角色寫入衝突時，背包與欄位都不能動
    [Fact]
    public async Task Equip_ConflictLeavesBagUntouched()
    {
        var character = await AddCharacterAsync();
        var supply = await GiveAsync(character, "test-supply", 30);
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.EquipAsync(AccountId, supply, 10, CancellationToken));

        Assert.Equal([(supply, "test-supply", 30)], (await inventory.ListAsync(character.Id, CancellationToken)).Select(entry => (entry.Id, entry.ItemId, entry.Quantity)));
        Assert.Empty((await equipment.GetAsync(character.Id, CancellationToken)).Equipped);
    }

    [Fact]
    public async Task Unequip_ConflictLeavesSlotUntouched()
    {
        var character = await AddCharacterAsync();
        await service.EquipAsync(AccountId, await GiveAsync(character, "test-supply", 30), 10, CancellationToken);
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.UnequipAsync(AccountId, EquipmentSlot.Supply, CancellationToken));

        Assert.Equal(10, (await equipment.GetAsync(character.Id, CancellationToken)).SupplyQuantity);
        Assert.Equal([20, 10], (await inventory.ListAsync(character.Id, CancellationToken)).Select(entry => entry.Quantity));
    }

    [Fact]
    public async Task Equip_BumpsCharacterVersion()
    {
        var character = await AddCharacterAsync();

        await service.EquipAsync(AccountId, await GiveAsync(character, "test-sword"), null, CancellationToken);
        await service.UnequipAsync(AccountId, EquipmentSlot.Weapon, CancellationToken);

        Assert.Equal(2, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Version);
        Assert.Equal(["update", "update"], log);
    }

    [Fact]
    public async Task Unequip_IgnoresOtherFullCategories()
    {
        var character = await AddCharacterAsync();
        await service.EquipAsync(AccountId, await GiveAsync(character, "test-sword"), null, CancellationToken);
        for (var index = 0; index < InventoryRules.SlotsPerCategory; index++)
        {
            await GiveAsync(character, "test-supply", InventoryRules.StackLimit);
        }

        var view = await service.UnequipAsync(AccountId, EquipmentSlot.Weapon, CancellationToken);

        Assert.Equal([("test-sword", 1)], BagOf(view, ItemCategory.Weapon));
    }

    // 魔石分類 15 格都是 99 顆的測試攻擊魔石（寶箱唯一的候選）→ 開出的魔石放不下：400 BAG_FULL，寶箱、背包、角色版本都不變
    [Fact]
    public async Task Use_StoneBoxRejectedWhenStoneBagFull()
    {
        var character = await AddCharacterAsync();
        var box = await GiveAsync(character, "test-stone-box", 2);
        for (var index = 0; index < InventoryRules.SlotsPerCategory; index++)
        {
            await GiveAsync(character, "test-stone", InventoryRules.StackLimit);
        }

        var before = await RowsAsync(character);

        Assert.Equal(["BAG_FULL"], await ReasonsAsync(() => service.UseAsync(AccountId, box, CancellationToken)));

        Assert.Equal(before, await RowsAsync(character));
        Assert.Equal(2, inventory.Find(character.Id, box).Quantity);
        Assert.Equal(0, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Version);
        Assert.Empty(log);
    }

    // 魔石分類滿：擲骰前就拒絕，亂數一次都沒取用；空出一格再開，結果就是這個亂數源第一次抽出的那顆（拒絕沒有揭露、也沒有消耗結果）
    [Fact]
    public async Task Use_StoneBoxRejectionDoesNotLetARetryPickTheResult()
    {
        var character = await AddCharacterAsync();
        var box = await GiveAsync(character, "test-stone-box", 2);
        var stacks = new List<long>();
        for (var index = 0; index < InventoryRules.SlotsPerCategory; index++)
        {
            stacks.Add(await GiveAsync(character, "test-stone", InventoryRules.StackLimit));
        }

        var scripted = new ScriptedRandom(0.0);
        random.Next = scripted;

        Assert.Equal(["BAG_FULL"], await ReasonsAsync(() => service.UseAsync(AccountId, box, CancellationToken)));
        Assert.Equal(0, scripted.Consumed);
        Assert.Equal(2, inventory.Find(character.Id, box).Quantity);

        await inventory.RemoveAsync(character.Id, stacks[0], CancellationToken);
        var result = await service.UseAsync(AccountId, box, CancellationToken);

        Assert.Equal(["test-stone"], result.GrantedItemIds);
        Assert.Equal(2, scripted.Consumed);
    }

    // 獸欄已滿（10 隻）：400 PETS_FULL，蛋還在、沒有新寵物、角色版本不變
    [Fact]
    public async Task Use_PetEggRejectedWhenTheStableIsFull()
    {
        var character = await AddCharacterAsync();
        var egg = await GiveAsync(character, "test-pet-egg");
        for (var index = 0; index < 10; index++)
        {
            await pets.AddAsync(character.Id, TestPets.Create(carried: false), CancellationToken);
        }

        var before = await RowsAsync(character);

        Assert.Equal(["PETS_FULL"], await ReasonsAsync(() => service.UseAsync(AccountId, egg, CancellationToken)));

        Assert.Equal(before, await RowsAsync(character));
        Assert.Equal(1, inventory.Find(character.Id, egg).Quantity);
        Assert.Equal(10, (await pets.ListAsync(character.Id, CancellationToken)).Count);
        Assert.Equal(0, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Version);
        Assert.Empty(log);
    }

    // 力量藥水已寫進角色、扣藥水失敗：整筆回滾，角色能力與版本、背包都回到原狀
    [Fact]
    public async Task Use_RollsBackCharacterWhenBagWriteFails()
    {
        var character = await AddCharacterAsync();
        var potion = await GiveAsync(character, "test-str-potion");
        var bag = await RowsAsync(character);
        inventory.FailWrite = "remove";

        await Assert.ThrowsAsync<InvalidOperationException>(() => service.UseAsync(AccountId, potion, CancellationToken));

        Assert.Equal("rollback", unitOfWork.Log[^1]);
        Assert.Equal(character, await characters.FindByAccountAsync(AccountId, CancellationToken));
        Assert.Equal(bag, await RowsAsync(character));
    }

    // 魔石分類 14 格滿疊、道具分類有寶箱與補給品：只算魔石分類的格數，開出的魔石放進第 15 格
    [Fact]
    public async Task Use_StoneBoxCountsOnlyTheStoneCategory()
    {
        var character = await AddCharacterAsync();
        var box = await GiveAsync(character, "test-stone-box", 2);
        await GiveAsync(character, "test-supply");
        for (var index = 0; index < InventoryRules.SlotsPerCategory - 1; index++)
        {
            await GiveAsync(character, "test-stone", InventoryRules.StackLimit);
        }

        var result = await service.UseAsync(AccountId, box, CancellationToken);

        Assert.Equal(["test-stone"], result.GrantedItemIds);
        Assert.Equal(
            [.. Enumerable.Repeat(("test-stone", InventoryRules.StackLimit), InventoryRules.SlotsPerCategory - 1), ("test-stone", 1)],
            BagOf(result.Inventory, ItemCategory.Stone));
        Assert.Equal([("test-stone-box", 1), ("test-supply", 1)], BagOf(result.Inventory, ItemCategory.Consumable));
    }

    // 擲 0.0 → r = 1 等級 1，候選只有測試攻擊魔石：疊到原本那格上，寶箱整格消失
    [Fact]
    public async Task Use_StoneBoxAddsStonesAndConsumesBox()
    {
        var character = await AddCharacterAsync();
        var box = await GiveAsync(character, "test-stone-box");
        await GiveAsync(character, "test-stone", 3);

        var result = await service.UseAsync(AccountId, box, CancellationToken);

        Assert.Equal(["test-stone"], result.GrantedItemIds);
        Assert.Equal([("test-stone", 4)], BagOf(result.Inventory, ItemCategory.Stone));
        Assert.Empty(BagOf(result.Inventory, ItemCategory.Consumable));
        Assert.Equal(["update"], log);
    }

    // 規格 region-eggs「The egg is consumed and the pet goes to the stable」：已有 1 隻寵物、2 顆測試平原的蛋，用一顆 → 2 隻、新的放獸欄、剩 1 顆。
    // 一律擲 0.99：測試平原可孵的是 Common 測試雪精與 Uncommon 測試寒狼，稀有度擲 92 → Uncommon；
    // 測試寒狼在測試平原的遭遇列都是 Lv 1 → 等級 1、親密度 0（蛋的 amount 280 不影響）
    [Fact]
    public async Task Use_PetEggStoresPetInPen()
    {
        var character = await AddCharacterAsync();
        var egg = await GiveAsync(character, "test-pet-egg", 2);
        await pets.AddAsync(character.Id, TestPets.Create(carried: true), CancellationToken);
        random.Next = new ScriptedRandom(0.99);

        var result = await service.UseAsync(AccountId, egg, CancellationToken);

        var owned = await pets.ListAsync(character.Id, CancellationToken);
        Assert.Equal(2, owned.Count);
        var pet = owned[^1];
        Assert.False(pet.Carried);
        Assert.Equal("test-wolf", pet.MonsterId);
        Assert.Equal((1, 0, Now), (pet.Level, pet.Intimacy, pet.BornAt));
        // 規格 region-eggs「Hatching reports the pet」：回報的就是存進獸欄的那隻（Id 由 repository 給號）
        Assert.Equal(pet, result.HatchedPet!.Pet with { Id = pet.Id });
        Assert.Equal(MonsterRarity.Uncommon, result.HatchedPet.Rarity);
        Assert.Equal([("test-pet-egg", 1)], BagOf(result.Inventory, ItemCategory.Consumable));
    }

    // 規格「Only monsters of the egg's place hatch」：測試平原的蛋用 300 次（不同亂數種子），孵出的都是在測試平原有遭遇列、沒有任務的怪
    //（測試洞窟的測試蝙蝠、任務怪測試信使與測試雪精首領都孵不出來）
    [Fact]
    public async Task Use_PetEggHatchesOnlyMonstersOfItsPlace()
    {
        var character = await AddCharacterAsync();
        var hatched = new HashSet<string>();
        for (var seed = 0; seed < 300; seed++)
        {
            var egg = await GiveAsync(character, "test-pet-egg");
            random.Next = new SeededRandom(seed);

            await service.UseAsync(AccountId, egg, CancellationToken);

            var pet = Assert.Single(await pets.ListAsync(character.Id, CancellationToken));
            hatched.Add(pet.MonsterId);
            await pets.RemoveAsync(character.Id, pet.Id, CancellationToken);
        }

        Assert.Equal(["test-sprite", "test-wolf"], hatched.Order());
    }

    // 喝下時（上次結算就是現在，不必推進）：以版本鎖寫角色 → 扣密藥 → 存密藥，從現在起 1 小時
    [Fact]
    public async Task Use_ElixirSavesBuff()
    {
        var character = await AddCharacterAsync(character => character with { LastSettledAt = Now });
        var elixir = await GiveAsync(character, "test-exp-elixir", 2);

        var result = await service.UseAsync(AccountId, elixir, CancellationToken);

        var expected = new CharacterBuff(BuffKind.Experience, 1.5, Now, Now.AddHours(1), "test-exp-elixir");
        Assert.Equal(new BuffView(BuffKind.Experience, 1.5, Now, Now.AddHours(1), "test-exp-elixir", "測試經驗密藥"), result.Buff);
        Assert.Equal([expected], await buffs.ListAsync(character.Id, CancellationToken));
        Assert.Equal([("test-exp-elixir", 1)], BagOf(result.Inventory, ItemCategory.Consumable));
        Assert.Equal(["update", "buff:Experience"], log);
    }

    // 力量 16 的戰士打測試雪精每場 6.5 秒、勝場經驗 14，經驗密藥 → 21（見 AdventureServiceTests 上方）；NextExp 很大，不升級。
    // 上次結算後 60 秒才喝、90 秒推進（沒在看的節奏每 9 秒一場）：0～54 開打的 7 場在喝之前，經驗不變；
    // 63、72、81 的 3 場與第 90 秒推進開的一場在喝之後才加成
    [Fact]
    public async Task Use_ElixirDoesNotApplyToUnsettledFightsBeforeIt()
    {
        var character = await AddCharacterAsync(character => character with { LastSettledAt = Now, NextLevelExperience = 1_000_000_000, Base = character.Base with { Strength = 16 } });
        var elixir = await GiveAsync(character, "test-exp-elixir");
        clock.Advance(TimeSpan.FromSeconds(60));

        await service.UseAsync(AccountId, elixir, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(30));
        await adventure.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((7 * 14) + (4 * 21), (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Experience);
    }

    // 再喝一瓶同種密藥會覆蓋舊的：喝之前先把經過的時間以舊密藥結算掉，0～54 的 7 場仍是 21；之後的 4 場由新密藥加成
    [Fact]
    public async Task Use_ElixirSettlesElapsedTimeUnderTheBuffItReplaces()
    {
        var character = await AddCharacterAsync(character => character with { LastSettledAt = Now, NextLevelExperience = 1_000_000_000, Base = character.Base with { Strength = 16 } });
        await buffs.SaveAsync(character.Id, new CharacterBuff(BuffKind.Experience, 1.5, Now.AddMinutes(-30), Now.AddMinutes(30)), CancellationToken);
        var elixir = await GiveAsync(character, "test-exp-elixir");
        clock.Advance(TimeSpan.FromSeconds(60));

        await service.UseAsync(AccountId, elixir, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(30));
        await adventure.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(11 * 21, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Experience);
        Assert.Equal(
            [new CharacterBuff(BuffKind.Experience, 1.5, Now.AddSeconds(60), Now.AddSeconds(3660), "test-exp-elixir")], await buffs.ListAsync(character.Id, CancellationToken));
    }

    // 同樣狀態、不用道具、直接推進到現在的對照角色（另一個帳號）；亂數固定，戰鬥結果只取決於角色狀態
    private async Task<Character> SettledTwinAsync(Func<Character, Character> customize)
    {
        await characters.AddAsync(customize(TestCharacters.Default(AccountId + 1, "對照者", 1, 1, DateTimeOffset.UnixEpoch)), CancellationToken);
        return (await adventure.SettleAsync(AccountId + 1, CancellationToken)).Character;
    }

    // Lv10、上次結算後 60 秒才吃膠囊（+500）、NextExp 300：那 60 秒先以 Lv10 結算（不到 300、不升級），再加 500 升到 11。
    // 經驗公式與玩家等級成反比：若先升級再結算，那 60 秒以 Lv11 計算，經驗會和 Lv10 的對照組不同
    [Fact]
    public async Task Use_ExperienceCapsuleDoesNotChangeUnsettledFights()
    {
        static Character LevelTen(Character character) => character with { Level = 10, NextLevelExperience = 300, LastSettledAt = Now };
        var character = await AddCharacterAsync(LevelTen);
        var capsule = await GiveAsync(character, "test-exp-capsule");
        clock.Advance(TimeSpan.FromSeconds(60));

        await service.UseAsync(AccountId, capsule, CancellationToken);

        var twin = await SettledTwinAsync(LevelTen);
        Assert.Equal(10, twin.Level);
        Assert.InRange(twin.Experience, 1, 300);
        var saved = (await characters.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((11, twin.Experience + 500 - 300, twin.LastSettledAt), (saved.Level, saved.Experience, saved.LastSettledAt));
    }

    // 規格 character-stats：升級後的上限要含「升級才恢復有效」的裝備。測試生命鎖甲（HP 上限 +100）需要力量 30，力量 29 時失效、升一級後有效
    [Fact]
    public async Task 膠囊升級回滿到含恢復有效裝備的上限()
    {
        var character = await AddCharacterAsync(hero => hero with { Base = hero.Base with { Strength = 29 }, Experience = 900, LastSettledAt = Now, HealthPoints = 12, ManaPoints = 0 });
        var mail = await GiveAsync(character, "test-life-mail");
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Body, mail, null, CancellationToken);

        await service.UseAsync(AccountId, await GiveAsync(character, "test-exp-capsule"), CancellationToken);

        var saved = (await characters.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((2, saved.BaseMaxHealthPoints + 100, saved.BaseMaxManaPoints), (saved.Level, saved.HealthPoints, saved.ManaPoints));
    }

    // 測試戰士熟練度 3600，升一級 +400 到 Lv1（力量 +10）：力量 19 本來撐不起測試生命鎖甲的需求 30，算上這次新拿到的等級獎勵才有效
    [Fact]
    public async Task 膠囊升級新拿到的熟練度獎勵算進回滿()
    {
        var character = await AddCharacterAsync(hero => hero with { Base = hero.Base with { Strength = 19 }, Experience = 900, LastSettledAt = Now, HealthPoints = 12, ManaPoints = 0 });
        await proficiency.AddAsync(character.Id, "warrior", 3600, CancellationToken);
        var mail = await GiveAsync(character, "test-life-mail");
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Body, mail, null, CancellationToken);

        await service.UseAsync(AccountId, await GiveAsync(character, "test-exp-capsule"), CancellationToken);

        var saved = (await characters.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((2, saved.BaseMaxHealthPoints + 100), (saved.Level, saved.HealthPoints));
    }

    // 上次結算後 60 秒才喝力量藥水（力量 +1、HP 上限 +50）：那 60 秒以喝之前的能力結算，經驗、HP 與不喝藥的對照組相同，藥水加在結算後。
    // 兩邊各用同一個種子的新亂數；這個種子下，以喝藥後的能力結算那 60 秒，經驗與 HP 都和喝之前不同
    [Fact]
    public async Task Use_StatPotionSettlesFirst()
    {
        static Character Settled(Character character) => character with { LastSettledAt = Now, NextLevelExperience = 1_000_000_000 };
        var character = await AddCharacterAsync(Settled);
        var potion = await GiveAsync(character, "test-str-potion");
        clock.Advance(TimeSpan.FromSeconds(60));
        random.Next = new SeededRandom(20261022);

        await service.UseAsync(AccountId, potion, CancellationToken);

        random.Next = new SeededRandom(20261022);
        var twin = await SettledTwinAsync(Settled);
        var saved = (await characters.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal(
            (twin.Experience, twin.HealthPoints, twin.LastSettledAt, Content.GetItem("test-str-potion").Bonus.AddTo(twin.Base)),
            (saved.Experience, saved.HealthPoints, saved.LastSettledAt, saved.Base));
    }

    // 時鐘每讀一次前進 50 毫秒：結算讀到 71.99 秒並結算沒在看的 0～63 的 8 場，下一場沒在看的排在 72 秒（晚於結算讀到的時刻）。
    // 密藥要從結算讀到的 71.99 秒開始，72 秒開打的那場才吃得到 ×1.5（21）；若再讀一次時鐘（≥ 72.04）就會漏掉
    [Fact]
    public async Task Use_ElixirAppliesToTheFirstFightAfterSettling()
    {
        var character = await AddCharacterAsync(character => character with { LastSettledAt = Now, NextLevelExperience = 1_000_000_000, Base = character.Base with { Strength = 16 } });
        var elixir = await GiveAsync(character, "test-exp-elixir");
        clock.Advance(TimeSpan.FromSeconds(71.99));
        clock.StepPerRead = TimeSpan.FromMilliseconds(50);

        await service.UseAsync(AccountId, elixir, CancellationToken);

        clock.StepPerRead = TimeSpan.Zero;
        var buff = Assert.Single(await buffs.ListAsync(character.Id, CancellationToken));
        Assert.Equal(Now.Add(TimeSpan.FromSeconds(71.99)), buff.StartsAt);
        clock.Advance(TimeSpan.FromSeconds(2));
        await adventure.SettleAsync(AccountId, CancellationToken);
        Assert.Equal((8 * 14) + 21, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Experience);
    }

    private sealed class ScriptedRandomFactory : IRandomSourceFactory
    {
        public IRandomSource Next { get; set; } = new ScriptedRandom(0.0);

        public IRandomSource Create() => Next;
    }
}
