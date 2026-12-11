using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// TestContent：1 測試平原 1–10（四個子地區）、2 測試洞窟 6–15、20 測試神廟 30–40（無子地區）、17 測試禁地（禁區，test-key 3600 秒）
public class WorldServiceTests
{
    private const long AccountId = 7;
    private static readonly DateTimeOffset Start = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly List<string> log = [];
    private readonly LoggingCharacterRepository characters;
    private readonly InMemoryJobProficiencyRepository proficiencies;
    private readonly InMemoryInventoryRepository inventory;
    private readonly InMemoryAreaPassRepository passes;
    private readonly FakeClock clock = new(Start);
    private readonly AdventureService adventure;
    private readonly WorldService service;

    public WorldServiceTests()
    {
        characters = new LoggingCharacterRepository(log);
        proficiencies = new InMemoryJobProficiencyRepository(log);
        inventory = new InMemoryInventoryRepository(log);
        passes = new InMemoryAreaPassRepository(log);
        var equipment = new InMemoryEquipmentRepository(inventory);
        var unitOfWork = new InMemoryUnitOfWork(characters, proficiencies, inventory, passes);
        adventure = new AdventureService(
            characters, proficiencies, new InMemorySkillBookRepository(), new InMemorySkillLoadoutRepository(),
            inventory, equipment, new InMemoryMissionRepository(), new InMemoryPetRepository(), new InMemoryMercenaryRepository(), passes, new InMemoryBuffRepository(), new InMemoryLodgingRepository(),
            Content, clock, new ZeroRandomFactory(), unitOfWork);
        service = new WorldService(characters, inventory, equipment, passes, Content, clock, unitOfWork, adventure);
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
    [InlineData(5, 17, Recommendation.None)]
    [InlineData(70, 17, Recommendation.None)]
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

    private async Task GiveKeysAsync(long characterId, int quantity)
    {
        await inventory.AddAsync(characterId, TestItems.Entry(0, "test-key", quantity), CancellationToken);
        log.Clear();
    }

    private async Task<int> KeysAsync(long characterId) =>
        (await inventory.ListAsync(characterId, CancellationToken)).Where(entry => entry.ItemId == "test-key").Sum(entry => entry.Quantity);

    // 已過 20 秒：若先推進了，LastSettledAt 會往前並寫入；被擋下時什麼都不寫（通行證過期也不算）
    [Fact]
    public async Task Move_RejectsRestrictedWithoutKeyAndWritesNothing()
    {
        var character = await AddCharacterAsync();
        await passes.SaveAsync(character.Id, new AreaPass(17, Start), CancellationToken);
        log.Clear();
        clock.Advance(TimeSpan.FromSeconds(20));

        var exception = await Assert.ThrowsAsync<InputValidationException>(() => service.MoveAsync(AccountId, 17, 1, CancellationToken));

        Assert.Equal(["RESTRICTED"], exception.Reasons);
        Assert.Empty(log);
        var stored = await characters.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((1, 1, Start), (stored!.PlaceId, stored.SubPlace, stored.LastSettledAt));
        Assert.Equal(new AreaPass(17, Start), await passes.FindAsync(character.Id, 17, CancellationToken));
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
    public async Task Move_ConsumesOneKeyAndOpensPass()
    {
        var character = await AddCharacterAsync();
        await GiveKeysAsync(character.Id, 2);

        var moved = await service.MoveAsync(AccountId, 17, 1, CancellationToken);

        Assert.Equal((17, (int?)1), (moved.Profile.Character.PlaceId, moved.Profile.Character.SubPlace));
        Assert.Equal(1, await KeysAsync(character.Id));
        var places = (await service.GetAsync(AccountId, CancellationToken)).SelectMany(area => area.Places).ToList();
        var restricted = places.Single(place => place.Id == 17);
        Assert.Equal((1, (DateTimeOffset?)Start.AddSeconds(3600)), (restricted.Keys, restricted.PassExpiresAt));
        var plain = places.Single(place => place.Id == 2);
        Assert.Equal((0, (DateTimeOffset?)null), (plain.Keys, plain.PassExpiresAt));
    }

    // 通行證未到期：免費進入，鑰匙與到期時刻都不變
    [Fact]
    public async Task Move_WithValidPassKeepsKey()
    {
        var character = await AddCharacterAsync();
        await GiveKeysAsync(character.Id, 2);
        await passes.SaveAsync(character.Id, new AreaPass(17, Start.AddSeconds(60)), CancellationToken);
        log.Clear();

        await service.MoveAsync(AccountId, 17, 2, CancellationToken);

        Assert.Equal(2, await KeysAsync(character.Id));
        Assert.Equal(new AreaPass(17, Start.AddSeconds(60)), await passes.FindAsync(character.Id, 17, CancellationToken));
        Assert.Equal(["update"], log);
    }

    // 人在禁地・禁一、通行證在 Start + 60 到期、離線到 Start + 600：到期後的時間不結算，同一子地區可以用最後一把鑰匙再次進入
    [Fact]
    public async Task Move_ReentersSameRestrictedPlaceWithKeyAfterExpiry()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1 });
        await GiveKeysAsync(character.Id, 1);
        await passes.SaveAsync(character.Id, new AreaPass(17, Start.AddSeconds(60)), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(600));

        var moved = await service.MoveAsync(AccountId, 17, 1, CancellationToken);

        Assert.Equal((17, (int?)1), (moved.Profile.Character.PlaceId, moved.Profile.Character.SubPlace));
        Assert.Equal(0, await KeysAsync(character.Id));
        Assert.Equal(new AreaPass(17, clock.UtcNow.AddSeconds(3600)), await passes.FindAsync(character.Id, 17, CancellationToken));
        Assert.Equal(clock.UtcNow, (await characters.FindByAccountAsync(AccountId, CancellationToken))!.LastSettledAt);
    }

    // 規格 adventure-catch-up「Time after the pass expired is discarded」例子「Entering the restricted place again」：
    // 人在禁地・禁一、通行證 3 小時前到期、之後沒結算過；用鑰匙重進同一禁區，或移到一般地區，10 秒後推進：
    // 都只有這 10 秒的場次，沒有那 3 小時裡的
    [Theory]
    [InlineData(17, 1)]
    [InlineData(1, 1)]
    public async Task Move_AfterThePassExpired_NeverSettlesTheTimeWithoutAPass(int placeId, int subPlace)
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1, NextLevelExperience = 1_000_000_000 });
        await GiveKeysAsync(character.Id, 1);
        await passes.SaveAsync(character.Id, new AreaPass(17, Start), CancellationToken);
        clock.Advance(TimeSpan.FromHours(3));

        await service.MoveAsync(AccountId, placeId, subPlace, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(10));
        var advanced = await adventure.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((placeId, (int?)subPlace), (advanced.Character.PlaceId, advanced.Character.SubPlace));
        Assert.InRange(advanced.Summary.Fights, 1, 2);
    }

    // 角色版本更新是交易裡的第一個寫入，之後才扣鑰匙、寫通行證
    [Fact]
    public async Task Move_WritesCharacterVersionFirst()
    {
        var character = await AddCharacterAsync();
        await GiveKeysAsync(character.Id, 2);
        var keyId = (await inventory.ListAsync(character.Id, CancellationToken)).Single().Id;

        await service.MoveAsync(AccountId, 17, 1, CancellationToken);

        Assert.Equal(["update", $"quantity:{keyId}", "pass:17"], log);
    }

    // 已扣鑰匙、寫通行證失敗：整筆回滾，鑰匙還是 2 把、角色還在測試平原
    [Fact]
    public async Task Move_KeyRollbackWhenPassSaveFails()
    {
        var character = await AddCharacterAsync();
        await GiveKeysAsync(character.Id, 2);
        passes.FailSave = true;

        await Assert.ThrowsAsync<InvalidOperationException>(() => service.MoveAsync(AccountId, 17, 1, CancellationToken));

        Assert.Equal(2, await KeysAsync(character.Id));
        var stored = (await characters.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((1, (int?)1), (stored.PlaceId, stored.SubPlace));
    }

    // 驗證時讀到鑰匙，交易裡重讀時鑰匙已被別的請求用掉：409，不寫通行證，角色與背包回滾
    [Fact]
    public async Task Move_ConflictsWhenKeyIsGoneOnReread()
    {
        var character = await AddCharacterAsync();
        await GiveKeysAsync(character.Id, 1);
        var keyId = (await inventory.ListAsync(character.Id, CancellationToken)).Single().Id;
        characters.BeforeNextUpdate = () => inventory.RemoveAsync(character.Id, keyId, CancellationToken).GetAwaiter().GetResult();

        var conflict = await Assert.ThrowsAsync<ConflictException>(() => service.MoveAsync(AccountId, 17, 1, CancellationToken));

        Assert.Equal(["CONCURRENT_UPDATE"], conflict.Reasons);
        Assert.Null(await passes.FindAsync(character.Id, 17, CancellationToken));
        Assert.Equal(1, await KeysAsync(character.Id));
        var stored = await characters.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((1, (int?)1, 0), (stored!.PlaceId, stored.SubPlace, stored.Version));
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
