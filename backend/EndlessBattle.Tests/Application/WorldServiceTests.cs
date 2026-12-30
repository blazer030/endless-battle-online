using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Concurrency;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// TestContent：1 測試平原 1–10（四個子地區）、2 測試洞窟 6–15、20 測試神廟 30–40（無子地區）、17 測試禁地 60–80
public class WorldServiceTests
{
    private const long AccountId = 7;
    private static readonly DateTimeOffset Start = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly List<string> log = [];
    private readonly LoggingCharacterRepository characters;
    private readonly InMemoryJobProficiencyRepository proficiencies;
    private readonly InMemoryInventoryRepository inventory;
    private readonly FakeClock clock = new(Start);
    private readonly AdventureService adventure;
    private readonly WorldService service;

    public WorldServiceTests()
    {
        characters = new LoggingCharacterRepository(log);
        proficiencies = new InMemoryJobProficiencyRepository(log);
        inventory = new InMemoryInventoryRepository(log);
        var equipment = new InMemoryEquipmentRepository(inventory);
        var unitOfWork = new InMemoryUnitOfWork(characters, proficiencies, inventory);
        adventure = new AdventureService(
            characters, proficiencies, new InMemorySkillBookRepository(), new InMemorySkillLoadoutRepository(),
            inventory, equipment, new InMemoryMissionRepository(), new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(), new InMemoryLodgingRepository(), new InMemoryAreaStarsRepository(), new InMemoryAwayReportRepository(),
            Content, clock, new ZeroRandomFactory(), unitOfWork, new CharacterSettlementGate(), new SilentSettlementLog());
        service = new WorldService(characters, new InMemoryAreaStarsRepository(), inventory, equipment, Content, unitOfWork, adventure);
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 第 1 回合暴擊擊倒測試雪精
    private static Character OneHitOnSprites(Character character) => character with { Base = character.Base with { Strength = 16 } };

    private Task<Character> AddCharacterAsync(Func<Character, Character>? customize = null)
    {
        var character = TestCharacters.Default(AccountId, "測試者", 1, 1, Start);
        return characters.AddAsync(customize is null ? character : customize(character), CancellationToken);
    }

    // 等級剛好等於上下限也算推薦
    [Theory]
    [InlineData(5, 1, Recommendation.Recommended)]
    [InlineData(5, 2, Recommendation.TooHard)]
    [InlineData(25, 1, Recommendation.TooEasy)]
    [InlineData(1, 1, Recommendation.Recommended)]
    [InlineData(10, 1, Recommendation.Recommended)]
    [InlineData(11, 1, Recommendation.TooEasy)]
    [InlineData(5, 17, Recommendation.TooHard)]
    [InlineData(70, 17, Recommendation.Recommended)]
    public async Task World_MarksRecommendation(int level, int placeId, Recommendation expected)
    {
        await AddCharacterAsync(character => character with { Level = level });

        var areas = await service.GetAsync(AccountId, CancellationToken);

        Assert.Equal(expected, areas.SelectMany(area => area.Places).Single(place => place.Id == placeId).Recommendation);
    }

    // 測試平原：雪精（遇敵率 0、小地區 1、2）常見、寒狼（遇敵率 30、小地區 1、3）稀有，信使（NPC）與雪精首領（任務怪）不列；
    // 丁地沒有怪物；測試神廟沒有小地區，清單在地點上
    [Fact]
    public async Task GetAsync_ListsMonstersOfEachPlaceAndSubPlace()
    {
        await AddCharacterAsync();

        var places = (await service.GetAsync(AccountId, CancellationToken)).SelectMany(area => area.Places).ToDictionary(place => place.Id);

        static List<(string, MonsterFrequency)> Names(IReadOnlyList<PlaceMonster> monsters) =>
            monsters.Select(entry => (entry.Monster.Id, entry.Frequency)).ToList();
        var plain = places[1];
        Assert.Equal([("test-sprite", MonsterFrequency.Common), ("test-wolf", MonsterFrequency.Rare)], Names(plain.Monsters));
        Assert.Equal([("test-sprite", MonsterFrequency.Common), ("test-wolf", MonsterFrequency.Rare)], Names(plain.SubPlaces[0].Monsters));
        Assert.Equal([("test-sprite", MonsterFrequency.Common)], Names(plain.SubPlaces[1].Monsters));
        Assert.Equal([("test-wolf", MonsterFrequency.Rare)], Names(plain.SubPlaces[2].Monsters));
        Assert.Empty(plain.SubPlaces[3].Monsters);
        Assert.Empty(places[20].SubPlaces);
        Assert.Equal([("test-guardian", MonsterFrequency.Common)], Names(places[20].Monsters));
    }

    [Fact]
    public async Task Move_UpdatesPlaceAndSubPlace()
    {
        await AddCharacterAsync();

        var moved = await service.MoveAsync(AccountId, 2, 3, CancellationToken);

        Assert.Equal((2, 3), (moved.Profile.Character.PlaceId, moved.Profile.Character.SubPlace));
        var stored = await characters.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((2, 3), (stored!.PlaceId, stored.SubPlace));
        Assert.Equal(1, stored.Version);
    }

    // 已過 20 秒：若先推進了，LastSettledAt 會往前並寫入；被擋下時什麼都不寫
    [Fact]
    public async Task Move_RejectedAfterElapsedTime_WritesNothing()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(20));

        await Assert.ThrowsAsync<InputValidationException>(() => service.MoveAsync(AccountId, 17, null, CancellationToken));

        Assert.Empty(log);
        var stored = await characters.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((1, 1, Start), (stored!.PlaceId, stored.SubPlace, stored.LastSettledAt));
    }

    // 規格 adventure-catch-up「Time without a watching request is settled at the idle pace」：間隔在 1.5 秒前走完時移動，
    // 先結算不開遭遇——結算點不動，回報的等待剩 0 秒
    [Fact]
    public async Task Move_AfterTheWaitOpensNoEncounter()
    {
        await AddCharacterAsync(character => character with { LastSettledAt = Start.AddSeconds(-1.5), SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null) });

        var result = await service.MoveAsync(AccountId, 1, 2, CancellationToken);

        var stored = await characters.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((Start.AddSeconds(-1.5), 0.0), (stored!.LastSettledAt, result.WaitSecondsLeft));
    }

    [Fact]
    public async Task Move_RejectsSubPlace_ForPlaceWithoutSubPlaces()
    {
        await AddCharacterAsync();

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.MoveAsync(AccountId, 20, 1, CancellationToken));

        Assert.Equal(["SUB_PLACE_NOT_ALLOWED"], exception.Reasons);
        Assert.Empty(log);
        var moved = await service.MoveAsync(AccountId, 20, null, CancellationToken);
        Assert.Equal((20, (int?)null), (moved.Profile.Character.PlaceId, moved.Profile.Character.SubPlace));
    }

    [Fact]
    public async Task Move_RequiresSubPlace_WhenPlaceHasThem()
    {
        await AddCharacterAsync();

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.MoveAsync(AccountId, 2, null, CancellationToken));

        Assert.Equal(["SUB_PLACE_REQUIRED"], exception.Reasons);
        Assert.Empty(log);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(5)]
    public async Task Move_RejectsSubPlaceOutOfRange(int subPlace)
    {
        await AddCharacterAsync();

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.MoveAsync(AccountId, 2, subPlace, CancellationToken));

        Assert.Equal(["SUB_PLACE_OUT_OF_RANGE"], exception.Reasons);
        Assert.Empty(log);
    }

    // 同地區換子地區可以；地區與子地區都相同才擋
    [Fact]
    public async Task Move_RejectsSamePlace()
    {
        await AddCharacterAsync();

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.MoveAsync(AccountId, 1, 1, CancellationToken));

        Assert.Equal(["SAME_PLACE"], exception.Reasons);
        Assert.Empty(log);
        var moved = await service.MoveAsync(AccountId, 1, 2, CancellationToken);
        Assert.Equal((1, (int?)2), (moved.Profile.Character.PlaceId, moved.Profile.Character.SubPlace));
    }

    [Fact]
    public async Task Move_RejectsUnknownPlace()
    {
        await AddCharacterAsync();

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.MoveAsync(AccountId, 99, 1, CancellationToken));

        Assert.Equal(["UNKNOWN_PLACE"], exception.Reasons);
        Assert.Empty(log);
    }

    // 擲骰全 0：舊地區 1 只遇到測試雪精（力量 16 的戰士每場 6.5 秒、經驗 14，見 AdventureServiceTests 上方）。
    // 沒在看的節奏 20 秒打 3 場（0、9、18 秒）、結算到 24.5 秒：經驗 3 × 14 = 42、沒升級所以沒有熟練度；若先搬到地區 2 才結算，會打測試蝙蝠（經驗不同）
    [Fact]
    public async Task Move_SettlesOldPlaceFirst()
    {
        await AddCharacterAsync(OneHitOnSprites);
        clock.Advance(TimeSpan.FromSeconds(20));

        var moved = await service.MoveAsync(AccountId, 2, 1, CancellationToken);

        var stored = await characters.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((2, (int?)1), (stored!.PlaceId, stored.SubPlace));
        Assert.Equal(Start.AddSeconds(24.5), stored.LastSettledAt, TimeSpan.FromMilliseconds(1));
        Assert.Equal(42, stored.Experience);
        Assert.Equal(2, stored.Version);
        Assert.Empty(moved.Profile.JobProficiency);
        Assert.Equal(stored.Experience, moved.Profile.Character.Experience);
    }

    // 規格 battle-pacing「Moving, changing stars and liberating report the adventure they settled」：結算的那段跟著結果帶出來
    [Fact]
    public async Task Move_carries_the_settlement_of_the_time_away()
    {
        await AddCharacterAsync(OneHitOnSprites);
        clock.Advance(TimeSpan.FromSeconds(20));

        var moved = await service.MoveAsync(AccountId, 2, 1, CancellationToken);

        Assert.Equal((20L, 3), (moved.Settled.Offline.AwaySeconds, moved.Settled.Summary.Fights));
    }

    // 已結算到第 20 秒（例如倒下的住宿），第 8 秒移動：不重算，還要等 12 秒；那次結算沒有新事件
    [Fact]
    public async Task Move_reports_the_seconds_left_until_the_settled_time()
    {
        await AddCharacterAsync(character => character with { LastSettledAt = Start.AddSeconds(20) });
        clock.Advance(TimeSpan.FromSeconds(8));

        var moved = await service.MoveAsync(AccountId, 2, 1, CancellationToken);

        Assert.Equal(12, moved.WaitSecondsLeft, 9);
        Assert.Null(moved.WaitEvent);
        Assert.Equal(Start.AddSeconds(20), (await characters.FindByAccountAsync(AccountId, CancellationToken))!.LastSettledAt);
    }

    // 同 Move_SettlesOldPlaceFirst：第 3 場打完接 5 秒間隔、結算到 24.5 秒；第 20 秒移動還要等 4.5 秒，回應帶那個間隔（沒有事件，從第 0 秒起）
    [Fact]
    public async Task Move_reports_the_interval_it_settled()
    {
        await AddCharacterAsync(OneHitOnSprites);
        clock.Advance(TimeSpan.FromSeconds(20));

        var moved = await service.MoveAsync(AccountId, 2, 1, CancellationToken);

        Assert.Equal(4.5, moved.WaitSecondsLeft, 9);
        Assert.Equal(new IntervalEvent(0, WaitSeconds: 5), moved.WaitEvent);
    }

    // 推進撞上別的請求（輪詢）時直接丟 409，位置不變
    [Fact]
    public async Task Move_PropagatesConflict_WhenSettlingRaces()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(20));
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.MoveAsync(AccountId, 2, 1, CancellationToken));

        var stored = await characters.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((1, (int?)1, 0), (stored!.PlaceId, stored.SubPlace, stored.Version));
    }

    private sealed class ZeroRandomFactory : IRandomSourceFactory
    {
        public IRandomSource Create() => new ScriptedRandom(0.0);
    }
}
