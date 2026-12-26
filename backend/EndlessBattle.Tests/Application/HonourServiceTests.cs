using EndlessBattle.Application.Common;
using EndlessBattle.Application.Honour;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// TestContent：test-exchange-ore（test-ore ×1，花 test-medal-a ×2）、test-exchange-mercenary（test-honour-mercenary，花 test-medal-a ×1 ＋ test-medal-b ×1）
public class HonourServiceTests
{
    private const long AccountId = 7;
    private static readonly DateTimeOffset Now = new(2026, 10, 22, 2, 0, 0, TimeSpan.Zero);
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly List<string> log = [];
    private readonly LoggingCharacterRepository characters;
    private readonly InMemoryInventoryRepository inventory;
    private readonly InMemoryMercenaryRepository mercenaries;
    private readonly HonourService service;

    public HonourServiceTests()
    {
        characters = new LoggingCharacterRepository(log);
        inventory = new InMemoryInventoryRepository(log);
        mercenaries = new InMemoryMercenaryRepository(log);
        var equipment = new InMemoryEquipmentRepository(inventory);
        var unitOfWork = new InMemoryUnitOfWork(characters, inventory, mercenaries);
        service = new HonourService(characters, inventory, equipment, new InMemoryJobProficiencyRepository(), mercenaries, Content, new FakeClock(Now), unitOfWork);
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<Character> AddCharacterAsync() =>
        await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, DateTimeOffset.UnixEpoch), CancellationToken);

    private Task<long> GiveAsync(Character character, string itemId, int quantity) =>
        inventory.AddAsync(character.Id, TestItems.Entry(0, itemId, quantity), CancellationToken);

    private Task<IReadOnlyList<InventoryEntry>> BagAsync(Character character) => inventory.ListAsync(character.Id, CancellationToken);

    private async Task<long> VersionAsync() => (await characters.FindByAccountAsync(AccountId, CancellationToken))!.Version;

    [Fact]
    public async Task Get_ListsOffersAndMedalsInContentOrder()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-medal-a", 2);

        var overview = await service.GetAsync(AccountId, CancellationToken);

        Assert.Equal(["test-exchange-ore", "test-exchange-mercenary"], overview.Offers.Select(offer => offer.Exchange.Id));
        Assert.Equal([true, false], overview.Offers.Select(offer => offer.Affordable));
        Assert.Equal(["test-medal-a", "test-medal-b"], overview.Medals.Keys);
        Assert.Equal([2, 0], overview.Medals.Values);
    }

    private HonourService ExampleService(InMemoryEquipmentRepository? equipment = null, InMemoryJobProficiencyRepository? proficiencies = null) => new(
        characters,
        inventory,
        equipment ?? new InMemoryEquipmentRepository(inventory),
        proficiencies ?? new InMemoryJobProficiencyRepository(),
        mercenaries,
        HonourExampleContent.Instance,
        new FakeClock(Now),
        new InMemoryUnitOfWork(characters, inventory, mercenaries));

    // 規格 honour「Listing with medals in the bag」的 affordability 表
    [Fact]
    public async Task Get_Affordability()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-medal-a", 14);
        await GiveAsync(character, "test-medal-b", 6);

        var overview = await ExampleService().GetAsync(AccountId, CancellationToken);

        Assert.Equal([14, 6, 0, 0, 0], overview.Medals.Values);
        var affordable = overview.Offers.ToDictionary(offer => offer.Exchange.Id, offer => offer.Affordable);
        Assert.Equal(
            [true, true, false, false],
            new[] { HonourExampleContent.Hammer, HonourExampleContent.Spear, HonourExampleContent.Mercenary, HonourExampleContent.EveryMedal }.Select(id => affordable[id]));
    }

    // 規格 honour「Exchange refusals」的 refusals 表：花勳章甲 5 的只有 4 枚；花 2 的遇到武器格滿
    [Fact]
    public async Task Exchange_Refusals()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-medal-a", 4);

        var missing = await Assert.ThrowsAsync<InputValidationException>(
            () => ExampleService().ExchangeAsync(AccountId, HonourExampleContent.Axe, CancellationToken));

        Assert.Equal(["MEDALS_MISSING"], missing.Reasons);
        for (var weapon = 0; weapon < 15; weapon++)
        {
            await GiveAsync(character, "example-hammer", 1);
        }

        var full = await Assert.ThrowsAsync<InputValidationException>(
            () => ExampleService().ExchangeAsync(AccountId, HonourExampleContent.Hammer, CancellationToken));

        Assert.Equal(["BAG_FULL"], full.Reasons);
        Assert.Equal(4, Assert.Single(await BagAsync(character), entry => entry.ItemId == "test-medal-a").Quantity);
    }

    // 規格 honour「Weapon requirement not met」：需求比對裸點（力 300）；沒有需求的不列
    [Fact]
    public async Task Get_RequirementMetUsesBaseStats()
    {
        await characters.AddAsync(
            TestCharacters.Default(AccountId, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
            {
                Base = new BaseStats(Strength: 300, Intelligence: 12, Agility: 12, Spirit: 10),
            },
            CancellationToken);

        var overview = await ExampleService().GetAsync(AccountId, CancellationToken);

        var offers = overview.Offers.ToDictionary(offer => offer.Exchange.Id);
        Assert.Equal([new HonourRequirement(BaseStat.Strength, 435, false)], offers[HonourExampleContent.Dagger].Requirements);
        Assert.Equal([new HonourRequirement(BaseStat.Strength, 145, true)], offers[HonourExampleContent.Hammer].Requirements);
        Assert.Empty(offers[HonourExampleContent.Supply].Requirements);
        Assert.Empty(offers[HonourExampleContent.Mercenary].Requirements);
    }

    // 規格 job-bonuses「Equipping requires the item to be active afterwards」：兌換清單的需求跟穿裝備同一個檢查，算進身上其他有效裝備；
    // 裸點力量 400＋戒指精鍊出的力量 35＝435，需求力量 435 的武器合格
    [Fact]
    public async Task Get_RequirementCountsOtherEquipment()
    {
        var character = await characters.AddAsync(
            TestCharacters.Default(AccountId, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
            {
                Base = new BaseStats(Strength: 400, Intelligence: 12, Agility: 12, Spirit: 10),
            },
            CancellationToken);
        var ring = await inventory.AddAsync(
            character.Id, TestItems.Entry(0, "test-agile-ring") with { RefineLevel = 1, RefineBonus = StatBonus.Zero with { Strength = 35 } }, CancellationToken);
        var equipment = new InMemoryEquipmentRepository(inventory);
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Accessory, ring, null, CancellationToken);

        var overview = await ExampleService(equipment).GetAsync(AccountId, CancellationToken);

        Assert.Equal([new HonourRequirement(BaseStat.Strength, 435, true)], overview.Offers.Single(offer => offer.Exchange.Id == HonourExampleContent.Dagger).Requirements);
    }

    // 規格 job-mastery-rewards：兌換清單的需求也算熟練度獎勵；職業力量 +10%，Lv Max 的力量 +50：
    // 裸點 350 → 385 不夠 435，(350＋50)×1.1＝440 夠
    [Theory]
    [InlineData(0, false)]
    [InlineData(50_000, true)]
    public async Task Get_RequirementCountsLevelBonuses(long warriorPoints, bool met)
    {
        var character = await characters.AddAsync(
            TestCharacters.Default(AccountId, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
            {
                JobId = HonourExampleContent.StrongWarrior,
                Base = new BaseStats(Strength: 350, Intelligence: 12, Agility: 12, Spirit: 10),
            },
            CancellationToken);
        var proficiencies = new InMemoryJobProficiencyRepository();
        await proficiencies.AddAsync(character.Id, HonourExampleContent.StrongWarrior, warriorPoints, CancellationToken);

        var overview = await ExampleService(proficiencies: proficiencies).GetAsync(AccountId, CancellationToken);

        Assert.Equal([new HonourRequirement(BaseStat.Strength, 435, met)], overview.Offers.Single(offer => offer.Exchange.Id == HonourExampleContent.Dagger).Requirements);
    }

    // 規格 honour「Hired mercenary name」
    [Fact]
    public async Task Get_HiredMercenaryName()
    {
        var character = await AddCharacterAsync();
        Assert.Null((await service.GetAsync(AccountId, CancellationToken)).HiredMercenaryName);

        await mercenaries.AddAsync(character.Id, new MercenaryContract("test-honour-mercenary", "葛雷", 5, null, null, Now), CancellationToken);

        Assert.Equal("葛雷", (await service.GetAsync(AccountId, CancellationToken)).HiredMercenaryName);
    }

    // 規格 honour「Exchanging for an item」：勳章甲 14 換花 2 枚的武器
    [Fact]
    public async Task Exchange_ForAnItem()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-medal-a", 14);

        var overview = await ExampleService().ExchangeAsync(AccountId, HonourExampleContent.Hammer, CancellationToken);

        var bag = await BagAsync(character);
        Assert.Equal(12, Assert.Single(bag, entry => entry.ItemId == "test-medal-a").Quantity);
        Assert.Equal(1, Assert.Single(bag, entry => entry.ItemId == "example-hammer").Quantity);
        Assert.Equal(12, overview.Medals["test-medal-a"]);
    }

    // 規格 honour「Exchanging for a mercenary」：勳章甲、乙各 13 換 C級傭兵
    [Fact]
    public async Task Exchange_MercenaryStartsResting()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-medal-a", 13);
        await GiveAsync(character, "test-medal-b", 13);

        await ExampleService().ExchangeAsync(AccountId, HonourExampleContent.Mercenary, CancellationToken);

        Assert.Empty(await BagAsync(character));
        var contract = await mercenaries.FindAsync(character.Id, CancellationToken);
        Assert.Equal(("example-mercenary", "C級傭兵", false), (contract!.MercenaryId, contract.Name, contract.Fighting));
    }

    [Fact]
    public async Task Exchange_PaysMedalsAndAddsItem()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-medal-a", 3);
        log.Clear();

        var overview = await service.ExchangeAsync(AccountId, "test-exchange-ore", CancellationToken);

        var bag = await BagAsync(character);
        Assert.Equal(1, Assert.Single(bag, entry => entry.ItemId == "test-medal-a").Quantity);
        Assert.Equal(1, Assert.Single(bag, entry => entry.ItemId == "test-ore").Quantity);
        Assert.Equal(1, overview.Medals["test-medal-a"]);
        Assert.Equal(1, await VersionAsync());
    }

    // 角色版本鎖最先寫，之後扣勳章、最後新增傭兵合約
    [Fact]
    public async Task Exchange_WritesCharacterVersionFirst()
    {
        var character = await AddCharacterAsync();
        var medalA = await GiveAsync(character, "test-medal-a", 1);
        var medalB = await GiveAsync(character, "test-medal-b", 2);
        log.Clear();

        await service.ExchangeAsync(AccountId, "test-exchange-mercenary", CancellationToken);

        Assert.Equal(["update", $"quantity:{medalB}", $"remove:{medalA}", "mercenary:add"], log);
        var contract = await mercenaries.FindAsync(character.Id, CancellationToken);
        Assert.Equal(new MercenaryContract("test-honour-mercenary", "測試榮譽傭兵", 5, null, null, Now), contract);
        Assert.Equal(1, Assert.Single(await BagAsync(character)).Quantity);
    }

    [Fact]
    public async Task Exchange_MissingMedalsChangesNothing()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-medal-a", 1);
        log.Clear();

        var error = await Assert.ThrowsAsync<InputValidationException>(
            () => service.ExchangeAsync(AccountId, "test-exchange-mercenary", CancellationToken));

        Assert.Equal(["MEDALS_MISSING"], error.Reasons);
        Assert.Equal(1, Assert.Single(await BagAsync(character)).Quantity);
        Assert.Null(await mercenaries.FindAsync(character.Id, CancellationToken));
        Assert.Equal(0, await VersionAsync());
        Assert.Empty(log);
    }

    [Fact]
    public async Task Exchange_RejectsUnknownAndSecondMercenary()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-medal-a", 2);
        await GiveAsync(character, "test-medal-b", 2);
        await service.ExchangeAsync(AccountId, "test-exchange-mercenary", CancellationToken);
        log.Clear();

        var unknown = await Assert.ThrowsAsync<InputValidationException>(() => service.ExchangeAsync(AccountId, "ghost", CancellationToken));
        var again = await Assert.ThrowsAsync<InputValidationException>(
            () => service.ExchangeAsync(AccountId, "test-exchange-mercenary", CancellationToken));

        Assert.Equal(["HONOUR_UNKNOWN"], unknown.Reasons);
        Assert.Equal(["MERCENARY_HIRED"], again.Reasons);
        Assert.Empty(log);
    }

    [Fact]
    public async Task Exchange_ConflictsWhenCharacterVersionIsStale()
    {
        var character = await AddCharacterAsync();
        await GiveAsync(character, "test-medal-a", 2);
        log.Clear();
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.ExchangeAsync(AccountId, "test-exchange-ore", CancellationToken));

        Assert.Equal(2, Assert.Single(await BagAsync(character)).Quantity);
        Assert.Empty(log);
    }
}
