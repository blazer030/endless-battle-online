using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Concurrency;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

public class CharacterServiceTests
{
    private const long AccountId = 7;
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 12, 0, 0, TimeSpan.Zero);
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static InMemoryEquipmentRepository NoEquipment() => new(new InMemoryInventoryRepository());

    // 冒險推進與角色服務共用同一組 repository 與 unit of work
    private static (CharacterService Characters, AdventureService Adventure) Services(
        ICharacterRepository repository,
        InMemoryJobProficiencyRepository proficiencies,
        InMemoryEquipmentRepository equipment,
        FakeClock clock,
        InMemoryInventoryRepository? inventory = null,
        IUnitOfWork? unitOfWork = null)
    {
        unitOfWork ??= new InMemoryUnitOfWork();
        var adventure = new AdventureService(
            repository, proficiencies, new InMemorySkillBookRepository(), new InMemorySkillLoadoutRepository(),
            inventory ?? new InMemoryInventoryRepository(), equipment, new InMemoryMissionRepository(), new InMemoryPetRepository(),
            new InMemoryMercenaryRepository(), new InMemoryBuffRepository(), new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), new InMemoryAwayReportRepository(), Content, clock, new FixedSeedRandomFactory(20261022), unitOfWork, new CharacterSettlementGate(), new SilentSettlementLog());
        return (new CharacterService(repository, proficiencies, equipment, new InMemoryBuffRepository(), Content, clock, adventure, unitOfWork), adventure);
    }

    private static CharacterService Service(InMemoryCharacterRepository repository, InMemoryEquipmentRepository equipment, FakeClock clock) =>
        Services(repository, new InMemoryJobProficiencyRepository(), equipment, clock).Characters;

    // 起始地取自內容檔（TestContent：地區 1、子地區 1）
    [Fact]
    public async Task Create_StartsAtContentStartingPlace()
    {
        var service = Service(new InMemoryCharacterRepository(), NoEquipment(), new FakeClock(Now));

        var character = await service.CreateAsync(
            AccountId, new CreateCharacterCommand("墨客", 1, 1, "warrior"), CancellationToken);

        Assert.Equal((Content.StartingPlaceId, Content.StartingSubPlace), (character.PlaceId, character.SubPlace));
    }

    // 裝上測試鐵劍 at 8：個人資料帶出裝備加成，供有效能力值顯示
    [Fact]
    public async Task GetAsync_IncludesEquipmentBonus()
    {
        var repository = new InMemoryCharacterRepository();
        var inventory = new InMemoryInventoryRepository();
        var equipment = new InMemoryEquipmentRepository(inventory);
        var service = Service(repository, equipment, new FakeClock(Now));
        var character = await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        var sword = await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-sword"), CancellationToken);
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, sword, CancellationToken);

        var profile = await service.GetAsync(AccountId, CancellationToken);

        Assert.Equal(StatBonus.Zero with { Attack = 8 }, profile.Equipment.Total);
    }

    private static readonly AdventureSettings Thirsty = new(PotionHealthPointsPercent: 100, PotionManaPointsPercent: 0, RestHealthPointsPercent: 20, RestManaPointsPercent: -1, EscapeHealthPointsPercent: 5)
    {
        HealthPotionItemId = "test-large-supply",
    };

    // 門檻 0：選了藥水也不喝
    private static readonly AdventureSettings NotThirsty = AdventureSettings.Default with { PotionHealthPointsPercent = 0, HealthPotionItemId = "test-large-supply" };

    // 用怪物不掉的 test-large-supply。舊門檻 0 永遠不喝；新門檻（HP < 100%）幾乎每回合都會喝。
    // 存設定前先以舊門檻結算經過的 60 秒 → 補給一瓶都沒少；存完之後的推進才用新門檻
    [Fact]
    public async Task UpdateSettings_SettlesElapsedTimeWithOldSettings()
    {
        var repository = new InMemoryCharacterRepository();
        var inventory = new InMemoryInventoryRepository();
        var equipment = new InMemoryEquipmentRepository(inventory);
        var clock = new FakeClock(Now);
        var (service, adventure) = Services(repository, new InMemoryJobProficiencyRepository(), equipment, clock, inventory);
        var character = await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now) with { ManaPoints = 91, Settings = NotThirsty }, CancellationToken);
        await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-large-supply", 20), CancellationToken);
        // 對照：同樣的角色與補給、設定不動，同一刻只結算
        var control = await repository.AddAsync(TestCharacters.Default(AccountId + 1, "對照者", 1, 1, Now) with { ManaPoints = 91, Settings = NotThirsty }, CancellationToken);
        await inventory.AddAsync(control.Id, TestItems.Entry(0, "test-large-supply", 20), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(60));

        var profile = await service.UpdateSettingsAsync(AccountId, Thirsty, CancellationToken);
        var expected = (await adventure.SettleAsync(AccountId + 1, CancellationToken)).Character;

        Assert.Equal(Thirsty, profile.Character.Settings);
        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(Thirsty, stored!.Settings);
        Assert.True(expected.LastSettledAt > Now);
        Assert.Equal(expected.LastSettledAt, stored.LastSettledAt);
        Assert.Equal(2, stored.Version);
        Assert.Equal(20, (await inventory.ListAsync(character.Id, CancellationToken)).Single(entry => entry.ItemId == "test-large-supply").Quantity);

        clock.Advance(TimeSpan.FromSeconds(60));
        var after = await adventure.AdvanceAsync(AccountId, CancellationToken);
        Assert.True(after.Summary.PotionsUsed > 0);
    }

    // 已過 20 秒：先推進的話 LastSettledAt 與版本都會變；驗證失敗時什麼都不寫
    [Theory]
    [InlineData(101)]
    [InlineData(-1)]
    public async Task UpdateSettings_RejectsOutOfRangeAndWritesNothing(int potionHpPercent)
    {
        var repository = new InMemoryCharacterRepository();
        var clock = new FakeClock(Now);
        var service = Service(repository, NoEquipment(), clock);
        await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(20));

        var exception = await Assert.ThrowsAsync<InputValidationException>(() =>
            service.UpdateSettingsAsync(AccountId, AdventureSettings.Default with { PotionHealthPointsPercent = potionHpPercent }, CancellationToken));

        Assert.Equal(["INVALID_PERCENT"], exception.Reasons);
        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((0, Now, AdventureSettings.Default), (stored!.Version, stored.LastSettledAt, stored.Settings));
    }

    // 規格 auto-potions「Choosing a potion that restores the other kind is refused」：test-large-supply 只回 HP，不能選成 SP 藥水；設定不變
    [Theory]
    [InlineData(null, "test-large-supply")]
    [InlineData("test-sword", null)]
    [InlineData("nothing", null)]
    public async Task UpdateSettings_RejectsAPotionOfTheOtherKind(string? health, string? mana)
    {
        var repository = new InMemoryCharacterRepository();
        var service = Service(repository, NoEquipment(), new FakeClock(Now));
        await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.UpdateSettingsAsync(
            AccountId, AdventureSettings.Default with { HealthPotionItemId = health, ManaPotionItemId = mana }, CancellationToken));

        Assert.Equal(["INVALID_POTION"], exception.Reasons);
        Assert.Equal(AdventureSettings.Default, (await repository.FindByAccountAsync(AccountId, CancellationToken))!.Settings);
    }

    // 模擬 EfUnitOfWork：交易內的死鎖（MySQL 1213）回滾並轉成 409 CONCURRENT_UPDATE；交易外的寫入不經過這層對映
    private sealed class DeadlockMappingUnitOfWork : IUnitOfWork
    {
        public List<string> Log { get; } = [];

        public async Task<T> RunAsync<T>(Func<CancellationToken, Task<T>> work, CancellationToken cancellationToken)
        {
            Log.Add("begin");
            try
            {
                var result = await work(cancellationToken);
                Log.Add("commit");
                return result;
            }
            catch (DeadlockException exception)
            {
                Log.Add("rollback");
                throw new ConflictException("死鎖", ["CONCURRENT_UPDATE"], exception);
            }
        }
    }

    private sealed class DeadlockException : Exception;

    // 沒有經過時間（推進不寫入）：存設定的寫入遇到死鎖時回 409，與其他在交易裡的寫入一致
    [Fact]
    public async Task UpdateSettings_DeadlockBecomesConflict()
    {
        var repository = new LoggingCharacterRepository([]);
        var unitOfWork = new DeadlockMappingUnitOfWork();
        var (service, _) = Services(repository, new InMemoryJobProficiencyRepository(), NoEquipment(), new FakeClock(Now), unitOfWork: unitOfWork);
        await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        repository.BeforeNextUpdate = () => throw new DeadlockException();

        var exception = await Assert.ThrowsAsync<ConflictException>(() => service.UpdateSettingsAsync(AccountId, Thirsty, CancellationToken));

        Assert.Equal(["CONCURRENT_UPDATE"], exception.Reasons);
        Assert.Equal(["begin", "rollback"], unitOfWork.Log);
    }

    // 規格 adventure-catch-up「Time without a watching request is settled at the idle pace」：間隔在 1.5 秒前走完（沒在看要再 1 秒才開打）時存設定，
    // 先結算不開遭遇——結算點不動、只寫一次設定
    [Fact]
    public async Task UpdateSettings_AfterTheWaitOpensNoEncounter()
    {
        var repository = new InMemoryCharacterRepository();
        var (service, _) = Services(repository, new InMemoryJobProficiencyRepository(), NoEquipment(), new FakeClock(Now));
        await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now.AddSeconds(-1.5)) with { SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null) }, CancellationToken);

        await service.UpdateSettingsAsync(AccountId, Thirsty, CancellationToken);

        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((Now.AddSeconds(-1.5), 1), (stored!.LastSettledAt, stored.Version));
    }

    // 存設定的角色寫入在交易裡：寫入時交易已開始、尚未提交
    [Fact]
    public async Task UpdateSettings_WritesInsideUnitOfWork()
    {
        var log = new List<string>();
        var repository = new LoggingCharacterRepository(log);
        var unitOfWork = new InMemoryUnitOfWork();
        var (service, _) = Services(repository, new InMemoryJobProficiencyRepository(), NoEquipment(), new FakeClock(Now), unitOfWork: unitOfWork);
        await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        List<string>? duringUpdate = null;
        repository.BeforeNextUpdate = () => duringUpdate = [.. unitOfWork.Log];

        await service.UpdateSettingsAsync(AccountId, Thirsty, CancellationToken);

        Assert.Equal(["begin"], duringUpdate);
        Assert.Equal(["update"], log);
        Assert.Equal(["begin", "commit"], unitOfWork.Log);
    }

    // 地區 999 不在內容裡、離線 600 秒：讀取時送回起始地區（地區 1、子地區 1），結算時刻是現在、那段時間不結算
    [Fact]
    public async Task Get_RemovedPlaceSavesStartingPlaceAndNow()
    {
        var repository = new InMemoryCharacterRepository();
        var clock = new FakeClock(Now);
        var service = Service(repository, NoEquipment(), clock);
        await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 999, null, Now.AddSeconds(-600)), CancellationToken);

        var profile = await service.GetAsync(AccountId, CancellationToken);

        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((1, (int?)1, Now), (stored.PlaceId, stored.SubPlace, stored.LastSettledAt));
        Assert.Equal(stored, profile.Character);
    }

    // 讀取時的送回寫入在交易裡：死鎖轉成 409，與其他角色寫入一致
    [Fact]
    public async Task Get_RemovedPlaceDeadlockBecomesConflict()
    {
        var repository = new LoggingCharacterRepository([]);
        var unitOfWork = new DeadlockMappingUnitOfWork();
        var (service, _) = Services(repository, new InMemoryJobProficiencyRepository(), NoEquipment(), new FakeClock(Now), unitOfWork: unitOfWork);
        await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 999, null, Now.AddSeconds(-600)), CancellationToken);
        repository.BeforeNextUpdate = () => throw new DeadlockException();

        var exception = await Assert.ThrowsAsync<ConflictException>(() => service.GetAsync(AccountId, CancellationToken));

        Assert.Equal(["CONCURRENT_UPDATE"], exception.Reasons);
        Assert.Equal(["begin", "rollback"], unitOfWork.Log);
    }

    // 推進時的送回寫入在交易裡：死鎖轉成 409
    [Fact]
    public async Task Advance_RemovedPlaceDeadlockBecomesConflict()
    {
        var repository = new LoggingCharacterRepository([]);
        var unitOfWork = new DeadlockMappingUnitOfWork();
        var (_, adventure) = Services(repository, new InMemoryJobProficiencyRepository(), NoEquipment(), new FakeClock(Now), unitOfWork: unitOfWork);
        await repository.AddAsync(TestCharacters.Default(AccountId, "測試者", 999, null, Now.AddSeconds(-600)), CancellationToken);
        repository.BeforeNextUpdate = () => throw new DeadlockException();

        var exception = await Assert.ThrowsAsync<ConflictException>(() => adventure.AdvanceAsync(AccountId, CancellationToken));

        Assert.Equal(["CONCURRENT_UPDATE"], exception.Reasons);
        Assert.Equal(["begin", "rollback"], unitOfWork.Log);
    }
}
