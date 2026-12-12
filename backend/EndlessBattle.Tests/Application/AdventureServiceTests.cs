using System.Text.Json.Nodes;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// 擲骰一律 0.0：遇敵擲骰 0 → 只有 Meet 0 的測試雪精（Lv3、30 血、at 14、mat 8、df 6、agi 9、水、經驗 14、jobExp 12）。
// 這裡的預設角色力量 16、敏捷 12（無屬性）→ 物理 18～24：擲 0 先攻、命中、暴擊 → 24×1.5 = 36；
// 物理護甲 6 減傷 6/41 → 31 ≥ 30，第 1 回合擊倒，雪精不出手。
// 第 1 回合 1 秒出手擊倒、1.5 秒打完，再隔 5 秒 → 每場 6.5 秒。獎勵：經驗是雪精的 14（不看角色等級）。金錢擲 0 → 0。熟練度 12
public class AdventureServiceTests
{
    private const long AccountId = 7;
    private static readonly DateTimeOffset Start = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly List<string> log = [];
    private readonly LoggingCharacterRepository repository;
    private readonly InMemoryJobProficiencyRepository proficiencies;
    private readonly InMemorySkillBookRepository skillBook = new();
    private readonly InMemorySkillLoadoutRepository loadout = new();
    private readonly InMemoryInventoryRepository inventory = new();
    private readonly InMemoryEquipmentRepository equipment;
    private readonly InMemoryMissionRepository missions;
    private readonly InMemoryPetRepository pets;
    private readonly InMemoryMercenaryRepository mercenaries;
    private readonly InMemoryAreaPassRepository passes = new();
    private readonly InMemoryBuffRepository buffs = new();
    private readonly InMemoryLodgingRepository lodgings = new();
    private readonly FakeClock clock = new(Start);
    private readonly InMemoryUnitOfWork unitOfWork;
    private readonly AdventureService service;

    public AdventureServiceTests()
    {
        repository = new LoggingCharacterRepository(log);
        proficiencies = new InMemoryJobProficiencyRepository(log);
        equipment = new InMemoryEquipmentRepository(inventory);
        missions = new InMemoryMissionRepository(log);
        pets = new InMemoryPetRepository(log);
        mercenaries = new InMemoryMercenaryRepository(log);
        unitOfWork = new InMemoryUnitOfWork(repository, proficiencies, inventory, missions, pets, mercenaries, passes, buffs);
        service = new AdventureService(
            repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, passes, buffs, lodgings, Content, clock, new ScriptedRandomFactory(), unitOfWork);
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 用同一組儲存庫、換一份內容的服務
    private AdventureService ServiceWith(JsonGameContent content) => new(
        repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, passes, buffs, lodgings, content, clock, new ScriptedRandomFactory(), unitOfWork);

    // TestContent 的副本：改寫指定內容檔的清單（例如 monsters.json 的 monsters）後載入，載入完就刪掉暫存目錄
    // 改內容檔裡和檔名同名的清單（monsters.json 的 monsters）
    private static JsonGameContent ContentWith(params (string File, Action<JsonArray> Edit)[] edits) =>
        ContentWithRoots(edits.Select(edit => (edit.File, (Action<JsonObject>)(root => edit.Edit(root[Path.GetFileNameWithoutExtension(edit.File)]!.AsArray())))).ToArray());

    // 改內容檔的整個根物件（world.json 這類根不是單一清單的檔案）
    private static JsonGameContent ContentWithRoots(params (string File, Action<JsonObject> Edit)[] edits)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-adventure-content-");
        try
        {
            foreach (var file in Directory.GetFiles(Path.Combine(AppContext.BaseDirectory, "TestContent")))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            foreach (var (file, edit) in edits)
            {
                var path = Path.Combine(directory.FullName, file);
                var root = JsonNode.Parse(File.ReadAllText(path))!.AsObject();
                edit(root);
                File.WriteAllText(path, root.ToJsonString());
            }

            return JsonGameContent.Load(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private static JsonObject NodeOf(JsonArray entries, string id) =>
        entries.Select(node => node!.AsObject()).Single(entry => (string?)entry["id"] == id);

    // 看著的玩家：seconds 秒內每段等待一過就推進
    private Task<WatchedAdventure> WatchAsync(double seconds, AdventureService? with = null) =>
        WatchedAdventure.RunAsync(with ?? service, repository, clock, AccountId, seconds, CancellationToken);

    private Task<Character> AddCharacterAsync(Func<Character, Character>? customize = null)
    {
        var character = TestCharacters.Default(AccountId, "測試者", 1, 1, Start) with { Base = new BaseStats(Strength: 16, Intelligence: 12, Agility: 12, Spirit: 10) };
        return repository.AddAsync(customize is null ? character : customize(character), CancellationToken);
    }

    // 規格 adventure-catch-up「A request that comes after the idle wait」：每場 1.5 秒、上一場打完的間隔（5 秒）結算到第 6.5 秒，
    // 沒在看時下一場在第 9.0 秒（6.5 + 5 × 0.5）。各列各自從同一個狀態送一次 advance
    [Theory]
    [InlineData(4.0, 0, false, 2.5, 6.5)]
    [InlineData(6.6, 0, true, 6.5, 13.1)]
    [InlineData(8.0, 0, true, 6.5, 14.5)]
    [InlineData(12.0, 1, false, 3.5, 15.5)]
    [InlineData(16.0, 1, true, 6.5, 22.5)]
    public async Task Advance_SettlesIdleFightsThenOpensOneEncounter(double requestedAt, int idleFights, bool opens, double waitSecondsLeft, double settledAt)
    {
        await AddCharacterAsync(character => character with
        {
            NextLevelExperience = 1_000_000_000,
            LastSettledAt = Start.AddSeconds(6.5),
            SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null),
        });
        clock.Advance(TimeSpan.FromSeconds(requestedAt));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(idleFights + (opens ? 1 : 0), result.Summary.Fights);
        Assert.Equal(opens ? 1 : 0, result.Events.OfType<EncounterEvent>().Count());
        if (opens)
        {
            Assert.Equal(0, result.Events[0].AtSeconds);
        }

        Assert.Equal(idleFights == 0, result.EventsCoverAll);
        Assert.Equal(waitSecondsLeft, result.WaitSecondsLeft, 6);
        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(Start.AddSeconds(settledAt), stored!.LastSettledAt, TimeSpan.FromMilliseconds(1));
    }

    // 看著 20 秒：每段等待一過就推進，在 0、6.5、13、19.5 各開一場，結算到 26 秒。測試雪精經驗 14：950 + 4 × 14 = 1006 > 1000 → 第 4 場升 Lv2，剩 6；
    // 金錢每場是雪精的 3，共 12
    [Fact]
    public async Task Advance_SettlesThroughLastStartedFight()
    {
        await AddCharacterAsync(character => character with { Experience = 950 });

        var result = await WatchAsync(20);

        Assert.Equal(4, result.Results.Count);
        Assert.All(result.Results, response => Assert.Single(response.Events.OfType<EncounterEvent>()));
        Assert.All(result.Events.OfType<EncounterEvent>(), encounter => Assert.Equal("test-sprite", encounter.MonsterId));
        Assert.Equal(new AdvanceSummary(Fights: 4, Wins: 4, Losses: 0, Timeouts: 0, Experience: 56, Money: 12, Proficiency: 400, LevelsGained: 1, SkillsCast: 0, Drops: 4), result.Summary);
        Assert.All(result.Results, response => Assert.True(response.EventsCoverAll));
        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(Start.AddSeconds(26), stored!.LastSettledAt, TimeSpan.FromMilliseconds(1));
        Assert.Equal(6, stored.Experience);
        Assert.Equal(result.Last.Character, stored);
        Assert.Equal([new JobProficiency("warrior", 400)], result.Last.JobProficiency);
    }

    // 離開期間報告：上次結算 3600 秒前 → AwaySeconds 3600、沒有被上限截掉
    [Fact]
    public async Task AdvanceAsync_AfterAnHour_ReportsAwaySeconds()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(3600));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((3600L, false), (result.Offline.AwaySeconds, result.Offline.Capped));
    }

    // 108000 秒（30 小時）：只模擬最後 86400 秒，但 AwaySeconds 是完整的離開時間
    [Fact]
    public async Task AdvanceAsync_BeyondTheCap_ReportsCappedWithFullAwaySeconds()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(108_000));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((108_000L, true), (result.Offline.AwaySeconds, result.Offline.Capped));
    }

    // 同一刻推進兩次：第二次什麼都沒結算（最後一場打完的時刻在現在之後）→ 空的報告、結算前等級＝目前等級
    [Fact]
    public async Task AdvanceAsync_NoTimeElapsed_ReportsEmptyOffline()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(1));
        await service.AdvanceAsync(AccountId, CancellationToken);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Empty(result.Events);
        Assert.Equal((0L, false, result.Character.Level), (result.Offline.AwaySeconds, result.Offline.Capped, result.Offline.LevelBefore));
    }

    // 離開 30 秒：沒在看的節奏每 9 秒一場，0、9、18、27 共 4 場，950 + 4 × 14 = 1006 > 1000 → 從 Lv1 升到 Lv2
    [Fact]
    public async Task AdvanceAsync_LevelsGained_ReportsLevelBefore()
    {
        await AddCharacterAsync(character => character with { Experience = 950 });
        clock.Advance(TimeSpan.FromSeconds(30));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal((1, 2), (result.Offline.LevelBefore, result.Character.Level));
    }

    // 已移除地區、離線 600 秒：那段時間不模擬，報告照樣帶離開秒數，其餘為空
    [Fact]
    public async Task AdvanceAsync_RemovedPlace_ReportsAwaySecondsWithoutSettling()
    {
        await AddCharacterAsync(character => character with { PlaceId = 999, SubPlace = null });
        clock.Advance(TimeSpan.FromSeconds(600));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((600L, false, 1), (result.Offline.AwaySeconds, result.Offline.Capped, result.Offline.LevelBefore));
    }

    // 規格範例：測試雪精一場必掉鐵礦石、香菇、鐵礦石、香菇、毒蜂的針（topr 1 不擲骰）。材料分類 15 格全滿：鐵礦石 ×97、香菇 ×98、其餘 ×99
    // → 鐵礦石 98、香菇 99、鐵礦石 99 收下，第二個香菇與毒蜂的針沒有位置被丟棄
    [Fact]
    public async Task AdvanceAsync_Drops_AreGroupedByItemInFirstDropOrder()
    {
        var content = ContentWith(
            ("items.json", items =>
            {
                items.Add(JsonNode.Parse("""{"id": "test-iron-ore", "name": "鐵礦石", "category": "Material", "price": 10, "shopLevel": 1, "shopSellable": false}"""));
                items.Add(JsonNode.Parse("""{"id": "test-mushroom", "name": "香菇", "category": "Material", "price": 10, "shopLevel": 1, "shopSellable": false}"""));
                items.Add(JsonNode.Parse("""{"id": "test-sting", "name": "毒蜂的針", "category": "Material", "price": 10, "shopLevel": 1, "shopSellable": false}"""));
            }),
            ("monsters.json", monsters => NodeOf(monsters, "test-sprite")["drops"] = JsonNode.Parse(
                """
                [{"itemId": "test-iron-ore", "dropRarity": 1}, {"itemId": "test-mushroom", "dropRarity": 1}, {"itemId": "test-iron-ore", "dropRarity": 1},
                 {"itemId": "test-mushroom", "dropRarity": 1}, {"itemId": "test-sting", "dropRarity": 1}]
                """)));
        var character = await AddCharacterAsync();
        await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-iron-ore", 97), CancellationToken);
        await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-mushroom", 98), CancellationToken);
        for (var index = 0; index < 13; index++)
        {
            await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-ore", 99), CancellationToken);
        }


        var result = await ServiceWith(content).AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal([new OfflineItem("test-iron-ore", "鐵礦石", 2), new OfflineItem("test-mushroom", "香菇", 1)], result.Offline.Items);
        Assert.Equal(2, result.Offline.DiscardedItems);
        Assert.Equal(3, result.Summary.Drops);
    }

    // 規格情境：7 秒打 2 場雪精（0、6.5 秒開打）。討伐甲 15/30 → 17/30、討伐乙 8/10 → 10/10，打寒狼的討伐丙沒有進度、不列
    [Fact]
    public async Task AdvanceAsync_MissionProgress_ListsOnlyAdvancedMissions()
    {
        static JsonNode Hunt(string id, string title, string monsterId, int count) => JsonNode.Parse(
            $$$"""
            {"id": "{{{id}}}", "giver": "測試村長", "title": "{{{title}}}", "description": "討伐。", "completionMessage": "謝謝。", "level": 1, "placeId": 1,
             "daily": false, "kills": [{"monsterId": "{{{monsterId}}}", "count": {{{count}}}}], "rewards": {"money": 10}}
            """)!;
        var content = ContentWith(("missions.json", list =>
        {
            list.Add(Hunt("test-hunt-a", "討伐甲", "test-sprite", 30));
            list.Add(Hunt("test-hunt-b", "討伐乙", "test-sprite", 10));
            list.Add(Hunt("test-hunt-c", "討伐丙", "test-wolf", 5));
        }));
        var character = await AddCharacterAsync();
        await AddMissionAsync(character, ActiveRecord("test-hunt-a", progress: 15));
        await AddMissionAsync(character, ActiveRecord("test-hunt-b", progress: 8));
        await AddMissionAsync(character, ActiveRecord("test-hunt-c"));
        clock.Advance(TimeSpan.FromSeconds(7));

        var result = await ServiceWith(content).AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(2, result.Summary.Wins);
        Assert.Equal(
            [new OfflineMission("test-hunt-a", "討伐甲", 17, 30, TargetsMet: false), new OfflineMission("test-hunt-b", "討伐乙", 10, 10, TargetsMet: true)],
            result.Offline.Missions);
    }

    // 雪精改名飛兔；雪精首領改名史萊姆、遇敵率 0、排到最前面。首領的任務在 Start + 2 秒才接：0 秒那場只有飛兔，
    // 離開 19 秒、沒在看的節奏：9 秒那場首領入選（候選第一個），打一隻任務就滿、不再出現，18 秒那場又是飛兔。捕獸網每個勝場都捕到 → 飛兔、史萊姆、飛兔
    [Fact]
    public async Task AdvanceAsync_CapturedPets_AreGroupedByMonster()
    {
        var content = ContentWith(("monsters.json", monsters =>
        {
            NodeOf(monsters, "test-sprite")["name"] = "飛兔";
            var chief = NodeOf(monsters, "test-sprite-chief");
            chief["name"] = "史萊姆";
            chief["encounterRate"] = 0;
            monsters.Remove(chief);
            monsters.Insert(0, chief);
        }));
        var character = await AddCharacterAsync();
        await AddMissionAsync(character, ActiveRecord("test-chief-hunt") with { AcceptedAt = Start.AddSeconds(2) });
        await EquipCaptureNetAsync(inventory, equipment, character, quantity: 20);
        clock.Advance(TimeSpan.FromSeconds(19));

        var result = await ServiceWith(content).SettleAsync(AccountId, CancellationToken);

        Assert.Equal(3, result.Summary.Fights);
        Assert.Equal([new OfflineCapture("test-sprite", "飛兔", 2), new OfflineCapture("test-sprite-chief", "史萊姆", 1)], result.Offline.Captured);
    }

    // 看著 20 秒。經驗密藥從 Start 起 1 小時：4 場勝場各 round(14 × 1.5) = 21；熟練密藥已在 Start 到期，熟練度仍是 4 × 12。
    // NextExp 設得很大，避免升級改變每場經驗
    [Fact]
    public async Task Advance_LoadsBuffs()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000_000 });
        await buffs.SaveAsync(character.Id, new CharacterBuff(BuffKind.Experience, 1.5, Start, Start.AddHours(1)), CancellationToken);
        await buffs.SaveAsync(character.Id, new CharacterBuff(BuffKind.JobExperience, 1.5, Start.AddHours(-1), Start), CancellationToken);

        var result = await WatchAsync(20);

        Assert.Equal((4, 4 * 21L, 0L), (result.Summary.Wins, result.Summary.Experience, result.Summary.Proficiency));
        Assert.All(result.Events.OfType<RewardEvent>(), reward => Assert.Equal(21, reward.Experience));
    }

    // 看著 20 秒。力量 4（戰士物理上限 4×1.2＋12×0.4＝10）時一場要打好幾回合：第 1 場 0 秒開打、1 秒才第一次出手。經驗密藥在 Start + 0.5 到期，倍率以開打時刻判斷，
    // 第 1 場仍是 round(14 × 1.5) = 21；之後開打的那場 14（若改用打完時刻判斷，第 1 場會是 14）
    [Fact]
    public async Task Advance_ElixirExpiringMidFightStillCountsThatFight()
    {
        var character = await AddCharacterAsync(character => character with
        {
            NextLevelExperience = 1_000_000_000, Base = character.Base with { Strength = 4, Intelligence = 1 },
        });
        await WearDefenseTenAsync(character);
        await buffs.SaveAsync(character.Id, new CharacterBuff(BuffKind.Experience, 1.5, Start, Start.AddSeconds(0.5)), CancellationToken);

        var result = await WatchAsync(20);

        var rewards = result.Events.OfType<RewardEvent>().ToList();
        Assert.True(rewards[0].AtSeconds > 0.5);
        Assert.Equal([21L, 14], rewards.Select(reward => reward.Experience));
    }

    // 看著 20 秒、住學徒閣樓（經驗 ×1.10）：4 場勝場各 round(14 × 1.1) = 15，沒住時是 14
    [Fact]
    public async Task Advance_PassesLodgingToSimulation()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000_000 });
        await lodgings.SaveBookingAsync(character.Id, new Lodging("apprentice-loft", Start, Start.AddHours(8)), ended: null, DateTimeOffset.MinValue, CancellationToken);

        var result = await WatchAsync(20);

        Assert.Equal((4, 4 * 15L), (result.Summary.Wins, result.Summary.Experience));
    }

    // 學徒閣樓在 1 秒後到期、等待（間隔 5 秒）剛走完就送 advance：那一場在入住期間開打，經驗 round(14 × 1.1) = 15。
    // 沒在看的起點（結算點＋0.5 × 等待）在現在之後，不能拿它當查入住的起點
    [Fact]
    public async Task Advance_RightAfterTheWait_UsesAStayEndingSoon()
    {
        var character = await AddCharacterAsync(character => character with
        {
            NextLevelExperience = 1_000_000_000,
            SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null),
        });
        await lodgings.SaveBookingAsync(character.Id, new Lodging("apprentice-loft", Start.AddHours(-1), Start.AddSeconds(1)), ended: null, DateTimeOffset.MinValue, CancellationToken);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((1, 15L), (result.Summary.Wins, result.Summary.Experience));
    }

    // 規格 inn：Settling after switching rooms——鬥士通鋪（物理傷害）到第 10 秒、之後學徒閣樓（經驗 ×1.10），看著 20 秒：
    // 開打 0、6.5 的 2 場經驗 14，13、19.5 的 2 場 round(14 × 1.1) = 15
    [Fact]
    public async Task Advance_UsesEachStayByFightStart()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000_000 });
        await lodgings.SaveBookingAsync(character.Id, new Lodging("fighters-bunk", Start, Start.AddSeconds(10)), ended: null, DateTimeOffset.MinValue, CancellationToken);
        await lodgings.SaveBookingAsync(character.Id, new Lodging("apprentice-loft", Start.AddSeconds(10), Start.AddHours(8)), ended: null, DateTimeOffset.MinValue, CancellationToken);

        var result = await WatchAsync(20);

        Assert.Equal((4, (2 * 14L) + (2 * 15L)), (result.Summary.Wins, result.Summary.Experience));
    }

    // 內容移除了角色所在的地區（999）：時間沒有前進時也送回起始地區 1・子地區 1，回傳空結果
    [Fact]
    public async Task Advance_ZeroElapsedInRemovedPlaceRelocates()
    {
        await AddCharacterAsync(character => character with { PlaceId = 999, SubPlace = null });

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Empty(result.Events);
        Assert.Equal(AdvanceSummary.Empty, result.Summary);
        Assert.Equal((1, (int?)1, Start), (result.Character.PlaceId, result.Character.SubPlace, result.Character.LastSettledAt));
        Assert.Null(result.AreaPassExpiresAt);
        Assert.Equal(result.Character, await repository.FindByAccountAsync(AccountId, CancellationToken));
    }

    // 已移除地區、離線 600 秒：不模擬那段時間，經驗不變，結算時刻移到現在
    [Fact]
    public async Task Advance_RemovedPlaceWithElapsedTimeRelocates()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 999, SubPlace = null });
        clock.Advance(TimeSpan.FromSeconds(600));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Empty(result.Events);
        Assert.Equal(AdvanceSummary.Empty, result.Summary);
        var saved = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((1, (int?)1, clock.UtcNow, character.Experience), (saved.PlaceId, saved.SubPlace, saved.LastSettledAt, saved.Experience));
        Assert.Equal(saved, result.Character);
    }

    // 禁地・禁一只有測試怨靈；通行證在 Start + 120 到期、離線 600 秒：只打開打時刻早於到期的場次（沒在看的節奏至少 7.5 秒一場，最多 16 場），
    // 到期後的時間捨棄、不開遭遇，結算點移到現在
    [Fact]
    public async Task Advance_StopsAtAreaPassExpiry()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1 });
        var expiresAt = Start.AddSeconds(120);
        await passes.SaveAsync(character.Id, new AreaPass(17, expiresAt), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(600));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.InRange(result.Summary.Fights, 1, 16);
        Assert.Empty(result.Events);
        Assert.Equal(expiresAt, result.AreaPassExpiresAt);
        Assert.Equal(clock.UtcNow, (await repository.FindByAccountAsync(AccountId, CancellationToken))!.LastSettledAt);
    }

    // 推進回報結算用的時刻：有經過時間、沒經過時間、被移除的地區都是推進讀到的那個 now（之後再讀時鐘也不變）
    [Theory]
    [InlineData(20, 1)]
    [InlineData(0, 1)]
    [InlineData(20, 999)]
    public async Task Advance_ReportsTheSettlementTime(int elapsedSeconds, int placeId)
    {
        await AddCharacterAsync(character => character with { PlaceId = placeId, SubPlace = placeId == 1 ? 1 : null });
        clock.Advance(TimeSpan.FromSeconds(elapsedSeconds));
        var expected = Start.AddSeconds(elapsedSeconds);
        clock.StepPerRead = TimeSpan.FromMilliseconds(50);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(expected, result.SettledAt);
    }

    // 離線 108000 秒、通行證在 8000 秒時（100000 秒前）到期：只模擬最後 86400 秒，已付費的通行時間落在窗口之前被捨棄，一場都不打
    [Fact]
    public async Task Advance_PassTimeBeforeWindowIsDiscarded()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1 });
        await passes.SaveAsync(character.Id, new AreaPass(17, Start.AddSeconds(8000)), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(108000));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(0, result.Summary.Fights);
        Assert.Empty(result.Events);
        Assert.Equal(clock.UtcNow, (await repository.FindByAccountAsync(AccountId, CancellationToken))!.LastSettledAt);
    }

    // 上次結算時通行證已到期：不打怪、不自動扣鑰匙，結算時刻直接移到現在
    [Fact]
    public async Task Advance_AfterExpiryFightsNothingAndMovesSettlementToNow()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1 });
        await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-key", 1), CancellationToken);
        await passes.SaveAsync(character.Id, new AreaPass(17, Start), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(600));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(0, result.Summary.Fights);
        Assert.Empty(result.Events);
        Assert.Equal(Start, result.AreaPassExpiresAt);
        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal((clock.UtcNow, character.Experience), (stored!.LastSettledAt, stored.Experience));
        Assert.Equal(1, Assert.Single(await inventory.ListAsync(character.Id, CancellationToken)).Quantity);
        Assert.Equal(new AreaPass(17, Start), await passes.FindAsync(character.Id, 17, CancellationToken));
    }

    // 通行證已到期：冒險不打，但在別的地區出擊的傭兵照常結算（now − 200、−100、now 三場），攜帶寵物的飢餓照常扣
    [Fact]
    public async Task Advance_AfterExpiryStillSettlesMercenaryAndHunger()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1, NextLevelExperience = 1_000_000 });
        await passes.SaveAsync(character.Id, new AreaPass(17, Start), CancellationToken);
        var petId = await pets.AddAsync(
            character.Id, TestPets.Create("小雪", "test-sprite", intimacy: 5) with { HungerSince = Start.AddHours(-1) }, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(600));
        await DeployMercenaryAsync(character, remaining: 10, clock.UtcNow.AddSeconds(-200));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(0, result.Summary.Fights);
        Assert.Equal(3, result.Mercenary!.Fights.Count);
        Assert.Equal(clock.UtcNow, (await pets.ListAsync(character.Id, CancellationToken)).Single(pet => pet.Id == petId).HungerSince);
        Assert.Contains("mercenary:update", log);
        Assert.Contains($"pet:update:{petId}", log);
    }

    // 一般地區沒有通行證
    [Fact]
    public async Task Advance_NormalPlaceHasNoAreaPass()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(20));

        Assert.Null((await service.AdvanceAsync(AccountId, CancellationToken)).AreaPassExpiresAt);
    }

    // 角色已寫入後掉落才寫入失敗：整筆推進回滾，角色、熟練度與背包都維持原狀，例外照常拋出
    [Fact]
    public async Task Advance_RollsBackCharacterWhenInventoryWriteFails()
    {
        var before = await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(20));
        inventory.FailWrite = "add";

        await Assert.ThrowsAsync<InvalidOperationException>(() => service.AdvanceAsync(AccountId, CancellationToken));

        Assert.Equal(["begin", "rollback"], unitOfWork.Log);
        Assert.Equal(before, await repository.FindByAccountAsync(AccountId, CancellationToken));
        Assert.Empty(await proficiencies.ListAsync(before.Id, CancellationToken));
        Assert.Empty(await inventory.ListAsync(before.Id, CancellationToken));
    }

    // 讀取與模擬（純 CPU）都在開交易之前；交易裡只有寫入
    [Fact]
    public async Task Advance_SimulatesBeforeOpeningTheTransaction()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(20));
        var advance = new AdventureService(
            repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, passes, buffs, lodgings, Content, clock, new LoggingRandomFactory(unitOfWork.Log), unitOfWork);

        await advance.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(["simulate", "begin", "commit"], unitOfWork.Log);
    }

    // 看著 21 秒：HP 0 → 第一次推進先住宿 20 秒回滿 350／91；第 20 秒再推進開的那場擊倒雪精：999 + 14 > 1000 → Lv2 剩 13，成長取下限 (2,0,1,1,1,0,0)。
    [Fact]
    public async Task Advance_PersistsHpAndLevel()
    {
        await AddCharacterAsync(character => character with { HealthPoints = 0, ManaPoints = 0, Experience = 999 });

        var result = await WatchAsync(21);

        Assert.IsType<RestEvent>(result.Events[0]);
        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(350, stored!.HealthPoints);
        Assert.Equal(91, stored.ManaPoints);
        Assert.Equal(2, stored.Level);
        Assert.Equal(13, stored.Experience);
        Assert.Equal(2184, stored.NextLevelExperience);
        Assert.Equal(new BaseStats(18, 12, 13, 10), stored.Base);
        Assert.Equal(2, stored.Version);
    }

    // 規格 The wait in progress is remembered：HP 0 → 0 秒倒下後住宿 20 秒，1 秒內不再開打；結算到 20 秒、存下那段住宿
    [Fact]
    public async Task Advance_StoresTheRestAfterADefeat()
    {
        await AddCharacterAsync(character => character with { HealthPoints = 0 });
        clock.Advance(TimeSpan.FromSeconds(1));

        await service.AdvanceAsync(AccountId, CancellationToken);

        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(Start.AddSeconds(20), stored!.LastSettledAt, TimeSpan.FromMilliseconds(1));
        Assert.Equal(new SavedWait("rest", 20, 0, false, true), stored.SavedWait);
    }

    // 1 秒內 0 秒開打、1.5 秒擊倒雪精，接著等 5 秒的間隔
    [Fact]
    public async Task Advance_StoresTheIntervalAfterTheLastFight()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(1));

        await service.AdvanceAsync(AccountId, CancellationToken);

        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(new SavedWait("interval", 5, null, null, null), stored!.SavedWait);
    }

    // 雪精改成 rock（hp 60、at 40、df 1000，同 AdventureSimulatorTests 的超限場）、角色力量與敏捷 0（每下 1 點）、HP 260、穿物理護甲 1000 的鎧甲（每下挨 6）：
    // 一場 41 秒超限、HP 剩 20 → 住宿 10 秒。
    // 離線 31 秒：0 秒開打的那場打到 41 秒，存下的是之後的那段住宿
    [Fact]
    public async Task Advance_StoresTheClosingWaitThatIsNotAmongTheReportedEvents()
    {
        var content = ContentWith(("monsters.json", monsters =>
        {
            var sprite = NodeOf(monsters, "test-sprite");
            (sprite["healthPoints"], sprite["manaPoints"], sprite["physicalDamage"], sprite["magicDamage"], sprite["physicalArmor"]) = (60, 5, 40, 0, 1000);
            (sprite["magicArmor"], sprite["agility"], sprite["spirit"], sprite["element"]) = (1, 12, 10, 0);
        }), ("items.json", items => NodeOf(items, "test-armor")["bonus"] = new JsonObject { ["physicalArmor"] = 1000 }));
        var character = await AddCharacterAsync(character => character with { Base = character.Base with { Strength = 0, Agility = 0 }, HealthPoints = 260 });
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Body, await AddToBagAsync(character, "test-armor"), null, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(31));

        var result = await ServiceWith(content).AdvanceAsync(AccountId, CancellationToken);

        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(Start.AddSeconds(51), stored!.LastSettledAt, TimeSpan.FromMilliseconds(1));
        Assert.Equal(new SavedWait("rest", 10, 0, false, false), stored.SavedWait);
    }

    // 倒下後住宿到 20 秒；8 秒時再結算是在等待中，存下的等待不變
    [Fact]
    public async Task Advance_DuringTheWait_LeavesTheStoredWait()
    {
        await AddCharacterAsync(character => character with { HealthPoints = 0 });
        clock.Advance(TimeSpan.FromSeconds(1));
        await service.AdvanceAsync(AccountId, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(7));

        await service.AdvanceAsync(AccountId, CancellationToken);

        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(new SavedWait("rest", 20, 0, false, true), stored!.SavedWait);
        Assert.Equal(1, stored.Version);
    }

    // 陣亡的角色 25 秒後推進：沒在看的時間只有 0 秒起的住宿（沒在看要 30 秒、還沒住完），看著的 20 秒已過，第 25 秒開一場；
    // 被略去的只有住宿、沒有戰鬥 → EventsCoverAll 為 true
    [Fact]
    public async Task Advance_ReportsAllEvents_WhenOnlyTheOpeningRestIsSkipped()
    {
        await AddCharacterAsync(character => character with { HealthPoints = 0 });
        clock.Advance(TimeSpan.FromSeconds(25));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((1, 1, 1), (result.Summary.Fights, result.Summary.Rests, result.Events.OfType<EncounterEvent>().Count()));
        Assert.True(result.EventsCoverAll);
    }

    // 角色在地區 2 → 只遇到地區 2 的測試蝙蝠（meet 0），不會碰到地區 1 的怪
    [Fact]
    public async Task Advance_UsesCharacterPlace()
    {
        await AddCharacterAsync(character => character with { PlaceId = 2, SubPlace = 1 });

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.NotEmpty(result.Events.OfType<EncounterEvent>());
        Assert.All(result.Events.OfType<EncounterEvent>(), encounter => Assert.Equal("test-bat", encounter.MonsterId));
    }

    // 離線 30 小時：只結算最後 24 小時，結果應與直接從 now − 24h 照沒在看的節奏模擬到 now 相同
    [Fact]
    public async Task Advance_CapsAtTwentyFourHours()
    {
        var character = await AddCharacterAsync();
        clock.Advance(TimeSpan.FromHours(30));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        var from = clock.UtcNow.AddHours(-24);
        var expected = AdventureSimulator.Run(
            character, Content.GetJob("warrior"), [], Content.GetPlace(1), Content.EncountersOf(1), Content.GetItem, [],
            from, clock.UtcNow, new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null,
            waitMultiplier: BattleTiming.IdleWaitMultiplier, reportEvents: false);
        // 摘要的掉落是進背包的件數：8656 件補給品只放得下 15 格 × 99 = 1485
        Assert.Equal(expected.Summary, result.Summary with { Drops = 0 });
        Assert.Equal(1485, result.Summary.Drops);
        Assert.True(result.Summary.Fights > 1000);
        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(expected.ReadyAt, stored!.LastSettledAt);
        // 最後一場在 now 之前開打；打滿 40 回合雙方互打再加場間，也不會超過這個上限
        var longestFightSeconds = BattleTiming.EncounterLeadSeconds + WogBattle.MaxRounds * 2 * BattleTiming.ActionSeconds;
        Assert.InRange(stored.LastSettledAt, clock.UtcNow.AddSeconds(-BattleTiming.FightIntervalSeconds), clock.UtcNow.AddSeconds(longestFightSeconds + BattleTiming.FightIntervalSeconds));
    }

    // 經驗 999：第一場就升級、給熟練度
    [Fact]
    public async Task Advance_WritesProficiencyAfterCharacterUpdate()
    {
        await AddCharacterAsync(character => character with { Experience = 999 });
        clock.Advance(TimeSpan.FromSeconds(5));

        await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(["update", "proficiency:warrior"], log);
    }

    // 版本衝突時角色沒有寫入，熟練度也不能寫
    [Fact]
    public async Task Advance_WritesNoProficiency_WhenCharacterUpdateConflicts()
    {
        await AddCharacterAsync(character => character with { Experience = 999 });
        repository.FailNextUpdate = true;
        clock.Advance(TimeSpan.FromSeconds(5));

        await Assert.ThrowsAsync<ConflictException>(() => service.AdvanceAsync(AccountId, CancellationToken));

        Assert.DoesNotContain(log, entry => entry.StartsWith("proficiency", StringComparison.Ordinal));
        Assert.Empty(await proficiencies.ListAsync(1, CancellationToken));
    }


    [Fact]
    public async Task Advance_ReturnsNothingAndWritesNothing_WhenClockIsBehind()
    {
        var character = await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(-5));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Empty(result.Events);
        Assert.Equal(AdvanceSummary.Empty, result.Summary);
        Assert.Equal(character, result.Character);
        Assert.Empty(log);
    }

    private async Task EquipAsync(Character character, IReadOnlyList<LearnedSkill> learned, IReadOnlyList<SkillSlot> slots)
    {
        foreach (var skill in learned)
        {
            await skillBook.UpsertAsync(character.Id, skill, CancellationToken);
        }

        await loadout.ReplaceAsync(character.Id, slots, CancellationToken);
    }

    // 欄位依序 1→5 擲骰（全部擲 1），SP 91 滿；每場技能 1.0、出手 1.5、打完 2.0，再隔 5 秒；8 秒內開 2 場（0、7 秒；下一場 14 秒不開）：
    // 每場 burst lv2 耗 8：91 → 83 → 75；欄 4 的 iron-skin 是常駐被動，不施放也不耗 SP。欄 2 的 combo 不在技能書裡 → 略過
    [Fact]
    public async Task Advance_BuildsLoadoutFromBookAndSlots()
    {
        var character = await AddCharacterAsync(character => character with { ManaPoints = 91 });
        await EquipAsync(
            character,
            [new LearnedSkill("burst", 2), new LearnedSkill("iron-skin", 1)],
            [new SkillSlot(1, "burst"), new SkillSlot(2, "combo"), new SkillSlot(4, "iron-skin")]);

        var result = await WatchAsync(8);

        Assert.Equal(
            [("burst", 2, 83), ("burst", 2, 75)],
            result.Events.OfType<SkillEvent>().Select(skill => (skill.SkillId, skill.Level, skill.ManaPointsAfter)));
        Assert.Equal(2, result.Summary.SkillsCast);
        Assert.Equal(75, result.Last.Character.ManaPoints);
    }

    // 欄位不限職業：thief 的欄 4 留著戰士的被動（常駐、沒有施放事件）、欄 1 仍可施放 burst（15 秒開 3 場，0、7、14 秒：25 → 20 → 15 → 10）。
    // 盜賊物理是敏捷×1.0＋力量×0.6：力量 20 → 上限 24，暴擊 36 一擊倒雪精
    [Fact]
    public async Task Advance_KeepsSkillsOfOtherJobs()
    {
        var character = await AddCharacterAsync(character => character with { JobId = "thief", Base = character.Base with { Strength = 20 } });
        await EquipAsync(
            character,
            [new LearnedSkill("burst", 1), new LearnedSkill("iron-skin", 1)],
            [new SkillSlot(1, "burst"), new SkillSlot(4, "iron-skin")]);

        var result = await WatchAsync(15);

        Assert.Equal(Enumerable.Repeat("burst", 3), result.Events.OfType<SkillEvent>().Select(skill => skill.SkillId));
        Assert.Equal(3, result.Summary.SkillsCast);
    }

    // 規格 job-mastery-rewards：術士練滿（50,000 點）後，戰士把技能書沒有的奧義 sorcerer-mastery（機率 100、SP 5）裝在欄 1，
    // 戰鬥中當 Lv 1 施放（91 → 86）；差 1 點沒練滿就略過、不施放
    [Theory]
    [InlineData(50_000, true)]
    [InlineData(49_999, false)]
    public async Task Advance_CastsAnEquippedMasterySkill(long sorcererPoints, bool cast)
    {
        var character = await AddCharacterAsync(character => character with { ManaPoints = 91 });
        await proficiencies.AddAsync(character.Id, "sorcerer", sorcererPoints, CancellationToken);
        await EquipAsync(character, [], [new SkillSlot(1, "sorcerer-mastery")]);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(
            cast ? [("sorcerer-mastery", 1, 86)] : [],
            result.Events.OfType<SkillEvent>().Select(skill => (skill.SkillId, skill.Level, skill.ManaPointsAfter)));
    }

    // 被動奧義 warrior-mastery（物理傷害 +50%、常駐）：戰士練滿（等級獎勵力量 +50）後第一擊 120，裝在欄 4 變 183；不施放、沒有技能事件
    [Theory]
    [InlineData(false, 120)]
    [InlineData(true, 183)]
    public async Task Advance_AnEquippedPassiveMasterySkillRaisesDamage(bool slotted, int firstHit)
    {
        var character = await AddCharacterAsync();
        await proficiencies.AddAsync(character.Id, "warrior", 50_000, CancellationToken);
        await EquipAsync(character, [], slotted ? [new SkillSlot(4, "warrior-mastery")] : []);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(firstHit, result.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Damage);
        Assert.Empty(result.Events.OfType<SkillEvent>());
    }

    // 裝上測試鐵劍（物理攻擊 8）→ 物理上限 24×1.08 = 25.92 → 26：暴擊 26×1.5 = 39；雪精物理護甲 6 減傷 6/44 → 34
    [Fact]
    public async Task Advance_UsesEquipmentStats()
    {
        var character = await AddCharacterAsync();
        var sword = await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-sword"), CancellationToken);
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, sword, null, CancellationToken);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        var first = result.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        Assert.True(first.Critical);
        Assert.Equal(34, first.Damage);
        Assert.Equal(8, result.Equipment.Total.Attack);
    }

    // 規格 job-mastery-rewards：裝備是否有效也算熟練度獎勵；力量 46 穿不動測試巨劍（需求 50、物理攻擊 20），
    // 戰士 Lv 1（力量 +10）後 56 才有效、冒險用的加成算進它
    [Theory]
    [InlineData(0, 0)]
    [InlineData(4_000, 20)]
    public async Task Advance_LevelBonusKeepsAWeaponActive(long warriorPoints, int attack)
    {
        var character = await AddCharacterAsync(character => character with { Base = character.Base with { Strength = 46 } });
        await proficiencies.AddAsync(character.Id, "warrior", warriorPoints, CancellationToken);
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, await AddToBagAsync(character, "test-great-sword"), null, CancellationToken);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(attack, result.Equipment.Total.Attack);
    }

    [Fact]
    public async Task Advance_Throws_WhenNoCharacter()
    {
        await Assert.ThrowsAsync<NotFoundException>(() => service.AdvanceAsync(AccountId, CancellationToken));
    }

    private async Task<IReadOnlyList<(string ItemId, int Quantity)>> BagAsync(long characterId) =>
        (await inventory.ListAsync(characterId, CancellationToken)).Select(entry => (entry.ItemId, entry.Quantity)).ToList();

    // 把消耗品分類填到只剩 1 格：14 格別的道具 ×99，第 15 格 test-supply ×supplyQuantity
    private async Task FillConsumablesAsync(Character character, int supplyQuantity)
    {
        for (var index = 0; index < 14; index++)
        {
            await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-str-potion", 99), CancellationToken);
        }

        await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-supply", supplyQuantity), CancellationToken);
    }

    // 4 場全勝，每場掉 test-supply（topr 1 → 必掉）→ 背包多 ×4；摘要計入背包的件數，事件列出掉落且沒有丟棄
    [Fact]
    public async Task Advance_PersistsDrops()
    {
        var character = await AddCharacterAsync();

        var result = await WatchAsync(20);

        Assert.Equal([("test-supply", 4)], await BagAsync(character.Id));
        Assert.Equal(4, result.Summary.Drops);
        var rewards = result.Events.OfType<RewardEvent>().ToList();
        Assert.Equal(4, rewards.Count);
        Assert.All(rewards, reward => Assert.Equal([new DropResult("test-supply", "測試補給藥劑", 1, false)], reward.Drops));
    }

    // 消耗品第 15 格 ×97：前兩件補滿到 99，其餘 2 件沒有格子 → 丟棄。摘要只計 2，事件的前兩個掉落未丟棄、後面都標丟棄
    [Fact]
    public async Task Advance_DiscardsDropsWhenBagCategoryIsFull()
    {
        var character = await AddCharacterAsync();
        await FillConsumablesAsync(character, supplyQuantity: 97);

        var result = await WatchAsync(20);

        Assert.Equal(2, result.Summary.Drops);
        Assert.Equal(("test-supply", 99), (await BagAsync(character.Id)).Last());
        Assert.Equal(15, (await BagAsync(character.Id)).Count);
        var flags = result.Events.OfType<RewardEvent>().SelectMany(reward => reward.Drops).Select(drop => drop.Discarded);
        Assert.Equal([false, false, true, true], flags);
    }

    // 44 秒後推進：沒在看的 0、9、18、27、36 秒 5 場，之後第 44 秒開一場。背包只剩 1 個空位的堆疊（98 → 99）→ 只有沒在看的第一個掉落被收下，
    // 開的那一場的掉落標丟棄：旗標從全部掉落的尾端對齊
    [Fact]
    public async Task Advance_AlignsDiscardFlagsWithTheOpenedFight()
    {
        var character = await AddCharacterAsync();
        await FillConsumablesAsync(character, supplyQuantity: 98);
        clock.Advance(TimeSpan.FromSeconds(44));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((6, 1), (result.Summary.Fights, result.Summary.Drops));
        var drop = Assert.Single(result.Events.OfType<RewardEvent>().SelectMany(reward => reward.Drops));
        Assert.True(drop.Discarded);
    }

    [Fact]
    public async Task Advance_WritesNoDrops_WhenCharacterUpdateConflicts()
    {
        var character = await AddCharacterAsync();
        repository.FailNextUpdate = true;
        clock.Advance(TimeSpan.FromSeconds(5));

        await Assert.ThrowsAsync<ConflictException>(() => service.AdvanceAsync(AccountId, CancellationToken));

        Assert.Empty(inventory.Writes);
        Assert.Empty(await BagAsync(character.Id));
    }

    // 力量、敏捷 0 → 物理 0～0，減傷後至少 1：每下只打雪精 1 點；穿頭盔、鎧甲、手套、鞋子共物理護甲 10，雪精每下十幾點。HP 60／350、SP 25／58。
    // 1 秒只開打一場：HP 掉到 52.5 以下的下一回合開頭喝；SP 補滿後 HP 再低也不喝，最後倒下。共喝 2 瓶
    private async Task<Character> AddWeakCharacterAsync(int? agility = null)
    {
        var character = await AddCharacterAsync(character => character with
        {
            Base = character.Base with { Strength = 0, Intelligence = 1, Agility = agility ?? 0 },
            BaseMaxManaPoints = 58,
        });
        await WearDefenseTenAsync(character);
        return character;
    }

    // 防禦只來自裝備：頭盔 2、鎧甲 4、手套 2、鞋子 2，共物理護甲 10（沿用改版前體質 10 的物理護甲）；直接寫入裝備欄，不檢查需求
    private async Task WearDefenseTenAsync(Character character)
    {
        foreach (var (slot, itemId) in new[]
        {
            (EquipmentSlot.Head, "test-helm"), (EquipmentSlot.Body, "test-armor"), (EquipmentSlot.Hand, "test-gloves"), (EquipmentSlot.Foot, "test-boots"),
        })
        {
            await equipment.SetSlotAsync(character.Id, slot, await AddToBagAsync(character, itemId), null, CancellationToken);
        }
    }

    private async Task<long> EquipSupplyAsync(Character character, int quantity)
    {
        var id = await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-supply", quantity), CancellationToken);
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Supply, id, quantity, CancellationToken);
        return id;
    }

    [Fact]
    public async Task Adventure_WritesBackRemainingQuantity()
    {
        var character = await AddWeakCharacterAsync();
        var supplyId = await EquipSupplyAsync(character, quantity: 20);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(2, result.Summary.PotionsUsed);
        Assert.Equal([19, 18], result.Events.OfType<PotionEvent>().Select(potion => potion.Remaining));
        var loadout = await equipment.GetAsync(character.Id, CancellationToken);
        Assert.Equal(supplyId, loadout.Equipped[EquipmentSlot.Supply].Id);
        Assert.Equal(18, loadout.SupplyQuantity);
        Assert.Equal(18, loadout.Equipped[EquipmentSlot.Supply].Quantity);
    }

    // 只有 1 瓶：第 2 回合喝完 → 補給欄清空、那一列刪除，第 5 回合不再喝
    [Fact]
    public async Task Advance_ClearsSupplySlotWhenEmpty()
    {
        var character = await AddWeakCharacterAsync(agility: 1);
        await EquipSupplyAsync(character, quantity: 1);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(1, result.Summary.PotionsUsed);
        var loadout = await equipment.GetAsync(character.Id, CancellationToken);
        Assert.False(loadout.Equipped.ContainsKey(EquipmentSlot.Supply));
        Assert.Equal(0, loadout.SupplyQuantity);
        Assert.DoesNotContain(await BagAsync(character.Id), entry => entry.ItemId == "test-supply");
    }

    // 補給 HP、SP 門檻都 -1（兩個條件都略過）：血魔全滿的預設角色每場第 1 回合就擊倒雪精、不掉血也不耗魔，
    // 補給補不到東西 → 4 場都不喝，數量不變
    [Fact]
    public async Task Advance_FullHpAndSpNeverWastesAPotion()
    {
        var character = await AddCharacterAsync(character => character with
        {
            HealthPoints = DerivedStats.MaxHealthPointsOf(character, EquipmentBonus.Zero),
            ManaPoints = character.BaseMaxManaPoints,
            Settings = AdventureSettings.Default with { PotionHealthPointsPercent = AdventureSettings.Skip, PotionManaPointsPercent = AdventureSettings.Skip },
        });
        await EquipSupplyAsync(character, quantity: 5);

        var result = await WatchAsync(20);

        Assert.Equal(4, result.Summary.Wins);
        Assert.Empty(result.Events.OfType<PotionEvent>());
        Assert.Equal(0, result.Summary.PotionsUsed);
        Assert.Equal(5, (await equipment.GetAsync(character.Id, CancellationToken)).SupplyQuantity);
    }

    [Fact]
    public async Task Advance_WritesNoSupply_WhenCharacterUpdateConflicts()
    {
        var character = await AddWeakCharacterAsync();
        var supplyId = await EquipSupplyAsync(character, quantity: 1);
        inventory.Writes.Clear();
        repository.FailNextUpdate = true;
        clock.Advance(TimeSpan.FromSeconds(1));

        await Assert.ThrowsAsync<ConflictException>(() => service.AdvanceAsync(AccountId, CancellationToken));

        Assert.Empty(inventory.Writes);
        var loadout = await equipment.GetAsync(character.Id, CancellationToken);
        Assert.Equal(supplyId, loadout.Equipped[EquipmentSlot.Supply].Id);
        Assert.Equal(1, loadout.SupplyQuantity);
        Assert.Equal([("test-supply", 1)], (await BagAsync(character.Id)).Where(entry => entry.ItemId == "test-supply"));
    }

    private static MissionRecord ActiveRecord(string missionId, int progress = 0) =>
        new(missionId, MissionState.Active, [progress], DailyPeriod: null, AcceptedAt: Start, CompletedAt: null);

    private async Task AddMissionAsync(Character character, MissionRecord record)
    {
        await missions.AddAsync(character.Id, record, CancellationToken);
        log.Clear();
    }

    // 看著 20 秒 4 場全勝雪精：test-hunt 0/3 → 3/3；沒升級、沒有熟練度；每次推進的進度都在角色更新之後寫入，達成後不再寫
    [Fact]
    public async Task Advance_PersistsMissionProgress()
    {
        var character = await AddCharacterAsync();
        await AddMissionAsync(character, ActiveRecord("test-hunt"));

        var result = await WatchAsync(20);

        Assert.Equal(3, (await missions.ListAsync(character.Id, CancellationToken)).Single().ProgressOf(0));
        Assert.Equal(["update", "mission:progress:test-hunt", "update", "mission:progress:test-hunt", "update", "mission:progress:test-hunt", "update"], log);
        Assert.Equal(3, result.Summary.MissionKills);
        Assert.Equal([1, 2, 3], result.Events.OfType<MissionProgressEvent>().Select(mission => mission.Progress));
    }

    // 推進讀到進行中的 test-hunt 之後，玩家放棄了它（刪除紀錄、角色版本 +1）：推進 409，不寫回也不重建任務。
    // 另一個沒被放棄的 test-sprite-bounty 也不能有任何進度寫入（不論先後，任務寫入都不得早於角色的版本檢查）
    [Fact]
    public async Task Advance_WritesNoMissionProgress_WhenCharacterUpdateConflicts()
    {
        var character = await AddCharacterAsync();
        await AddMissionAsync(character, ActiveRecord("test-hunt"));
        await AddMissionAsync(character, ActiveRecord("test-sprite-bounty"));
        clock.Advance(TimeSpan.FromSeconds(20));
        var advance = new AdventureService(
            repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, passes, buffs, lodgings, Content, clock,
            new HookRandomFactory(() =>
            {
                missions.RemoveAsync(character.Id, "test-hunt", CancellationToken).GetAwaiter().GetResult();
                repository.UpdateAsync(character, CancellationToken).GetAwaiter().GetResult();
                log.Clear();
            }),
            unitOfWork);

        await Assert.ThrowsAsync<ConflictException>(() => advance.AdvanceAsync(AccountId, CancellationToken));

        var records = await missions.ListAsync(character.Id, CancellationToken);
        Assert.DoesNotContain(records, record => record.MissionId == "test-hunt");
        Assert.Equal(0, records.Single(record => record.MissionId == "test-sprite-bounty").ProgressOf(0));
        Assert.DoesNotContain(log, entry => entry.StartsWith("mission:", StringComparison.Ordinal));
    }

    // 已完成的 test-hunt（進度刻意留在 0，確認看的是狀態而不是進度）、只有交付目標的 test-delivery、內容已移除的任務：
    // 4 場都打雪精，但沒有任何進度寫入
    [Fact]
    public async Task Advance_IgnoresCompletedDeliveryAndUnknownMissions()
    {
        var character = await AddCharacterAsync();
        await AddMissionAsync(character, ActiveRecord("test-hunt") with { State = MissionState.Completed, CompletedAt = Start });
        await AddMissionAsync(character, ActiveRecord("test-delivery"));
        await AddMissionAsync(character, ActiveRecord("removed-mission"));
        var before = await missions.ListAsync(character.Id, CancellationToken);

        var result = await WatchAsync(20);

        Assert.Equal(4, result.Summary.Wins);
        Assert.Equal(0, result.Summary.MissionKills);
        Assert.Empty(result.Events.OfType<MissionProgressEvent>());
        Assert.DoesNotContain(log, entry => entry.StartsWith("mission:", StringComparison.Ordinal));
        Assert.Equal(before, await missions.ListAsync(character.Id, CancellationToken));
    }

    // 兩隻寵物、只有小雪攜帶：每場遭遇都帶小雪（測試雪精第 1 回合就被擊倒，寵物來不及出手）
    [Fact]
    public async Task Advance_UsesCarriedPetOnly()
    {
        var character = await AddCharacterAsync();
        await pets.AddAsync(character.Id, TestPets.Create("小狼", "test-wolf", carried: false), CancellationToken);
        await pets.AddAsync(character.Id, TestPets.Create("小雪", "test-sprite", carried: true), CancellationToken);

        var result = await WatchAsync(20);

        var encounters = result.Events.OfType<EncounterEvent>().ToList();
        Assert.Equal(4, encounters.Count);
        Assert.All(encounters, encounter => Assert.Equal(("小雪", "test-sprite"), (encounter.PetName, encounter.PetMonsterId)));
    }

    // 寵物都在獸欄：遭遇不帶寵物，事件與完全沒有寵物的角色相同
    [Fact]
    public async Task Advance_WithoutCarriedPetMatchesNoPets()
    {
        var character = await AddCharacterAsync();
        await pets.AddAsync(character.Id, TestPets.Create("小狼", "test-wolf", carried: false), CancellationToken);
        var baseline = new AdventureServiceTests();
        await baseline.AddCharacterAsync();

        var result = await WatchAsync(20);
        var expected = await baseline.WatchAsync(20);

        Assert.All(result.Events.OfType<EncounterEvent>(), encounter => Assert.True(encounter is { PetName: null, PetMonsterId: null }));
        Assert.Equivalent(expected.Events, result.Events, strict: true);
        Assert.Equal(expected.Summary, result.Summary);
    }

    private static async Task<long> EquipCaptureNetAsync(
        InMemoryInventoryRepository bag, InMemoryEquipmentRepository slots, Character character, int quantity)
    {
        var id = await bag.AddAsync(character.Id, TestItems.Entry(0, "test-capture-net", quantity), CancellationToken);
        await slots.SetSlotAsync(character.Id, EquipmentSlot.Supply, id, quantity, CancellationToken);
        return id;
    }

    // 補給欄裝測試捕獸網（倍率 2）×20，擲骰 0.0：每個勝場都損壞，前 3 場再各捕到一隻（之後寵物已滿）。20 秒 4 場 → 20 − 4 − 3 = 13。
    // 寵物在獸欄、能力 rand(1,10) = 1 × 2、個性 1 積極、名字＝怪物名，出生於擊殺時刻（1、7.5、14 秒）。
    // 背包共用 log 以確認寫入順序：寵物在補給欄寫回之後
    [Fact]
    public async Task Advance_PersistsCapturedPetsAndItemCount()
    {
        var loggedInventory = new InMemoryInventoryRepository(log);
        var loggedEquipment = new InMemoryEquipmentRepository(loggedInventory);
        var advance = new AdventureService(
            repository, proficiencies, skillBook, loadout, loggedInventory, loggedEquipment, missions, pets, mercenaries, passes, buffs, lodgings, Content, clock, new ScriptedRandomFactory(), unitOfWork);
        var character = await AddCharacterAsync();
        var netId = await EquipCaptureNetAsync(loggedInventory, loggedEquipment, character, quantity: 20);
        log.Clear();

        var result = await WatchAsync(20, advance);

        Assert.Equal(4, result.Summary.Wins);
        Assert.Equal(3, result.Summary.PetsCaptured);
        var stored = await pets.ListAsync(character.Id, CancellationToken);
        Assert.Equal(3, stored.Count);
        Assert.All(stored, pet =>
        {
            Assert.Equal(
                ("test-sprite", "測試雪精", PetPersonality.Aggressive, 2, 2, 2, 1, 80, 0, false),
                (pet.MonsterId, pet.Name, pet.Personality, pet.Attack, pet.Magic, pet.Defense, pet.Spirit, pet.Satiety, pet.Intimacy, pet.Carried));
            Assert.Equal(pet.BornAt.AddSeconds(-20), pet.HungerSince);
        });
        Assert.Equal([1.0, 7.5, 14.0], stored.Select(pet => Math.Round((pet.BornAt - Start).TotalSeconds, 3)));
        var slots = await loggedEquipment.GetAsync(character.Id, CancellationToken);
        Assert.Equal(13, slots.SupplyQuantity);
        Assert.Equal(13, slots.Equipped[EquipmentSlot.Supply].Quantity);
        // 每次推進一場：第一場的掉落新增一格，之後的疊在那一格上
        var supplyStack = (await loggedInventory.ListAsync(character.Id, CancellationToken)).Single(entry => entry.ItemId == "test-supply").Id;
        Assert.Equal(
            [
                "update", "add:test-supply", $"quantity:{netId}", "pet:add:1",
                "update", $"quantity:{supplyStack}", $"quantity:{netId}", "pet:add:2",
                "update", $"quantity:{supplyStack}", $"quantity:{netId}", "pet:add:3",
                "update", $"quantity:{supplyStack}", $"quantity:{netId}",
            ],
            log);
    }

    // 已有 2 隻獸欄寵物：同上的 4 場只有第一場捕到（2 + 1 = 3 隻），之後照擲但不捕 → 補給欄 20 − 4 − 1 = 15
    [Fact]
    public async Task Advance_CountsExistingPetsAgainstTheCap()
    {
        var character = await AddCharacterAsync();
        await pets.AddAsync(character.Id, TestPets.Create("小狼", "test-wolf", carried: false), CancellationToken);
        await pets.AddAsync(character.Id, TestPets.Create("小雪", "test-sprite", carried: false), CancellationToken);
        await EquipCaptureNetAsync(inventory, equipment, character, quantity: 20);

        var result = await WatchAsync(20);

        Assert.Equal(4, result.Summary.Wins);
        Assert.Equal(1, result.Summary.PetsCaptured);
        Assert.Equal(3, (await pets.ListAsync(character.Id, CancellationToken)).Count);
        Assert.Equal(15, (await equipment.GetAsync(character.Id, CancellationToken)).SupplyQuantity);
    }

    // 同 Adventure_WritesBackRemainingQuantity 的弱角色（HP 低於 15% 而且輸掉）：補給欄是捕捉道具時不會喝
    [Fact]
    public async Task Advance_NeverDrinksCaptureItem()
    {
        var character = await AddWeakCharacterAsync();
        await EquipCaptureNetAsync(inventory, equipment, character, quantity: 5);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(1, result.Summary.Losses);
        Assert.Empty(result.Events.OfType<PotionEvent>());
        Assert.Equal(0, result.Summary.PotionsUsed);
        Assert.Equal(5, (await equipment.GetAsync(character.Id, CancellationToken)).SupplyQuantity);
    }

    // 版本衝突：捕到的寵物與道具數量都不寫
    [Fact]
    public async Task Advance_WritesNoPets_WhenCharacterUpdateConflicts()
    {
        var character = await AddCharacterAsync();
        await EquipCaptureNetAsync(inventory, equipment, character, quantity: 20);
        repository.FailNextUpdate = true;
        clock.Advance(TimeSpan.FromSeconds(20));

        await Assert.ThrowsAsync<ConflictException>(() => service.AdvanceAsync(AccountId, CancellationToken));

        Assert.DoesNotContain(log, entry => entry.StartsWith("pet:", StringComparison.Ordinal));
        Assert.Empty(await pets.ListAsync(character.Id, CancellationToken));
        Assert.Equal(20, (await equipment.GetAsync(character.Id, CancellationToken)).SupplyQuantity);
    }

    // 攜帶的寵物 HungerSince 1 小時前（超過 900 秒四次）：模擬之後擲 rand(8,12) = 8，只扣一次；獸欄的寵物不扣。
    // 寫入在角色之後、捕到的寵物之後
    [Fact]
    public async Task Advance_TicksCarriedPetHunger()
    {
        var character = await AddCharacterAsync();
        var hungerSince = Start.AddHours(-1);
        var stabled = TestPets.Create("小狼", "test-wolf", carried: false) with { HungerSince = hungerSince };
        var stabledId = await pets.AddAsync(character.Id, stabled, CancellationToken);
        var carriedId = await pets.AddAsync(
            character.Id, TestPets.Create("小雪", "test-sprite", intimacy: 5) with { HungerSince = hungerSince }, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(20));

        await service.AdvanceAsync(AccountId, CancellationToken);

        var stored = await pets.ListAsync(character.Id, CancellationToken);
        var carried = stored.Single(pet => pet.Id == carriedId);
        Assert.Equal((4, 72, clock.UtcNow), (carried.Intimacy, carried.Satiety, carried.HungerSince));
        Assert.Equal(stabled with { Id = stabledId }, stored.Single(pet => pet.Id == stabledId));
        Assert.Equal([$"pet:update:{carriedId}"], log.Where(entry => entry.StartsWith("pet:update:", StringComparison.Ordinal)));
        Assert.True(log.IndexOf($"pet:update:{carriedId}") > log.IndexOf("update"));
        Assert.True(log.IndexOf($"pet:update:{carriedId}") > log.IndexOf($"pet:add:{carriedId}"));
    }

    // 沒到 900 秒：寵物不寫
    [Fact]
    public async Task Advance_LeavesFedPetAlone()
    {
        var character = await AddCharacterAsync();
        await pets.AddAsync(character.Id, TestPets.Create() with { HungerSince = Start }, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(20));

        await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.DoesNotContain(log, entry => entry.StartsWith("pet:update:", StringComparison.Ordinal));
    }

    // 版本衝突：飢餓也不寫
    [Fact]
    public async Task Advance_WritesNoHunger_WhenCharacterUpdateConflicts()
    {
        var character = await AddCharacterAsync();
        var id = await pets.AddAsync(character.Id, TestPets.Create() with { HungerSince = Start.AddHours(-1) }, CancellationToken);
        var before = (await pets.ListAsync(character.Id, CancellationToken)).Single();
        repository.FailNextUpdate = true;
        clock.Advance(TimeSpan.FromSeconds(20));

        await Assert.ThrowsAsync<ConflictException>(() => service.AdvanceAsync(AccountId, CancellationToken));

        Assert.DoesNotContain(log, entry => entry.StartsWith("pet:update:", StringComparison.Ordinal));
        Assert.Equal(before, (await pets.ListAsync(character.Id, CancellationToken)).Single(pet => pet.Id == id));
    }

    // 出擊中的合約；準備過程的紀錄清掉
    private async Task<MercenaryContract> DeployMercenaryAsync(Character character, int remaining, DateTimeOffset nextFightAt)
    {
        var contract = new MercenaryContract("test-mercenary", "阿傭", remaining, PlaceId: 1, nextFightAt, HiredAt: Start);
        await mercenaries.AddAsync(character.Id, contract, CancellationToken);
        log.Clear();
        return contract;
    }

    // 傭兵在 now − 300 秒出擊 → now − 200、now − 100、now 三場都打雪精（滿血第 1 回合擊倒）：
    // 經驗 14 × 50% = 7、金錢 3 × 50% = 1.5 → 2、掉落 test-supply；test-hunt 在傭兵這三場就達成 3/3，冒險的 4 場不再計入。
    // 接著角色自己在請求當下開的一場。NextExp 很大以免升級，所以沒有熟練度。合約最後寫
    [Fact]
    public async Task Advance_SettlesMercenaryBeforeAdventure()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000 });
        await AddMissionAsync(character, ActiveRecord("test-hunt") with { AcceptedAt = Start.AddHours(-1) });
        var now = clock.UtcNow;
        var contract = await DeployMercenaryAsync(character, remaining: 10, now.AddSeconds(-200));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        var report = result.Mercenary!;
        Assert.Equal("阿傭", report.Name);
        Assert.Equal([now.AddSeconds(-200), now.AddSeconds(-100), now], report.Fights.Select(fight => fight.At));
        Assert.All(report.Fights, fight => Assert.Equal(
            ("test-sprite", MercenaryFightResult.Won, 7L, 2L), (fight.MonsterId, fight.Result, fight.Experience, fight.Money)));
        Assert.Equal((21L, 6L, 0, 7, false), (report.Experience, report.Money, report.LevelsGained, report.Remaining, report.Dismissed));
        Assert.Equal((1, 14L, 0, 1), (result.Summary.Wins, result.Summary.Experience, result.Summary.MissionKills, result.Summary.Drops));
        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(21 + 14, stored!.Experience);
        Assert.Empty(result.JobProficiency);
        Assert.Equal(3, (await missions.ListAsync(character.Id, CancellationToken)).Single().ProgressOf(0));
        Assert.Equal(4, (await inventory.ListAsync(character.Id, CancellationToken)).Where(entry => entry.ItemId == "test-supply").Sum(entry => entry.Quantity));
        Assert.Equal(contract with { Remaining = 7, NextFightAt = now.AddSeconds(100) }, await mercenaries.FindAsync(character.Id, CancellationToken));
        Assert.Equal(["update", "mission:progress:test-hunt", "mercenary:update"], log);
    }

    // 規格 job-proficiency-levels「Proficiency points stop at the total of the five costs」＋設計「同一次結算先跑傭兵」：
    // 熟練度 49,500。傭兵只剩 1 場（經驗 7，999 → 升 Lv2）加 400 → 49,900；冒險 1,800 秒（每 9 秒一場、約 200 場 × 14，夠 Lv2 的 2,184、不到 Lv3）再升一級只能加 100 → 50,000。
    // 冒險從 49,900 開始算，摘要的熟練度＝400 + 100
    [Fact]
    public async Task 傭兵與冒險同次結算合計封頂()
    {
        var character = await AddCharacterAsync(character => character with { Experience = 999 });
        await proficiencies.AddAsync(character.Id, "warrior", 49_500, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(1800));
        await DeployMercenaryAsync(character, remaining: 1, clock.UtcNow.AddSeconds(-100));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((1, 1), (result.Mercenary!.LevelsGained, result.Summary.LevelsGained));
        Assert.Equal(500, result.Summary.Proficiency);
        Assert.Equal([new JobProficiency("warrior", 50_000)], await proficiencies.ListAsync(character.Id, CancellationToken));
    }

    // 規格 level-up-popup「Responses that gain levels carry a level-up report」：同上，傭兵升的那一級排在冒險之前、併進同一份回報；
    // Lv 1 → 3、熟練度 400 + 100 練滿 → 熟練度 Lv 4 → 5、帶戰士的奧義名稱
    [Fact]
    public async Task 傭兵升的級併進升級回報()
    {
        var character = await AddCharacterAsync(character => character with { Experience = 999 });
        await proficiencies.AddAsync(character.Id, "warrior", 49_500, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(1800));
        await DeployMercenaryAsync(character, remaining: 1, clock.UtcNow.AddSeconds(-100));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        var levelUp = result.LevelUp!;
        Assert.Equal(
            (1, 3, 500L, 4, 5, Content.GetSkill(Content.GetJob("warrior").MasterySkillId!).Name),
            (levelUp.LevelBefore, levelUp.LevelAfter, levelUp.Proficiency, levelUp.ProficiencyLevelBefore, levelUp.ProficiencyLevelAfter, levelUp.MasterySkillName));
        Assert.Equal(result.Character.BaseMaxHealthPoints - character.BaseMaxHealthPoints, levelUp.MaxHealthPointsGrowth);
    }

    // 背包與其他 repository 共用 log：傭兵與冒險的掉落寫進背包之後，最後才寫合約
    [Fact]
    public async Task Advance_WritesContractAfterDrops()
    {
        var sharedInventory = new InMemoryInventoryRepository(log);
        var sharedEquipment = new InMemoryEquipmentRepository(sharedInventory);
        var advance = new AdventureService(
            repository, proficiencies, skillBook, loadout, sharedInventory, sharedEquipment, missions, pets, mercenaries, passes, buffs, lodgings, Content, clock,
            new ScriptedRandomFactory(), new InMemoryUnitOfWork(repository, proficiencies, sharedInventory, missions, pets, mercenaries, passes, buffs));
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000 });
        clock.Advance(TimeSpan.FromSeconds(20));
        await DeployMercenaryAsync(character, remaining: 10, clock.UtcNow.AddSeconds(-200));

        await advance.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal("mercenary:update", log[^1]);
        Assert.Equal(1, log.Count(entry => entry.StartsWith("add:", StringComparison.Ordinal)));
        Assert.True(log.IndexOf("add:test-supply") < log.IndexOf("mercenary:update"));
    }

    // 地點 1 的掉落（鐵礦 dropRarity 1 一定掉）接在怪物的掉落之後：傭兵與冒險都擲
    [Fact]
    public async Task Advance_RollsThePlaceDropsAfterTheMonsterDrops()
    {
        var content = ContentWithRoots(("world.json", world =>
            world["places"]!.AsArray().Single(place => (int)place!["id"]! == 1)!["drops"] = JsonNode.Parse("""[{"itemId": "test-ore", "dropRarity": 1}]""")));
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000 });
        await DeployMercenaryAsync(character, remaining: 1, clock.UtcNow);

        var result = await ServiceWith(content).AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal("test-ore", Assert.Single(result.Mercenary!.Fights).Drops[^1]);
        var rewards = result.Events.OfType<RewardEvent>().ToList();
        Assert.NotEmpty(rewards);
        Assert.All(rewards, reward => Assert.Equal("test-ore", reward.Drops[^1].ItemId));
    }

    // 補給品分類 15 格、最後一格 98 個，只剩 1 個空位：傭兵唯一一場的掉落先放進去，冒險開的那一場的掉落 Discarded、不算進 Drops
    [Fact]
    public async Task Advance_MercenaryDropsTakeBagSpaceFirst()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000 });
        for (var index = 0; index < InventoryRules.SlotsPerCategory - 1; index++)
        {
            await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-supply", InventoryRules.StackLimit), CancellationToken);
        }

        var last = await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-supply", InventoryRules.StackLimit - 1), CancellationToken);
        await DeployMercenaryAsync(character, remaining: 1, clock.UtcNow);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(["test-supply"], Assert.Single(result.Mercenary!.Fights).Drops);
        Assert.Equal(InventoryRules.StackLimit, inventory.Find(character.Id, last).Quantity);
        var drops = result.Events.OfType<RewardEvent>().SelectMany(reward => reward.Drops).ToList();
        Assert.Single(drops);
        Assert.All(drops, drop => Assert.True(drop.Discarded));
        Assert.Equal(0, result.Summary.Drops);
        // 離開期間報告把傭兵的掉落一起算
        Assert.Equal([new OfflineItem("test-supply", "測試補給藥劑", 1)], result.Offline.Items);
        Assert.Equal(1, result.Offline.DiscardedItems);
    }

    // 只剩 1 次：三場到期只打第一場，合約刪除、報告標示解除僱用；角色自己照常開一場
    [Fact]
    public async Task Advance_RemovesMercenaryWhenFightsRunOut()
    {
        var character = await AddCharacterAsync();
        await DeployMercenaryAsync(character, remaining: 1, clock.UtcNow.AddSeconds(-200));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        var report = result.Mercenary!;
        Assert.Single(report.Fights);
        Assert.Equal((0, true), (report.Remaining, report.Dismissed));
        Assert.Null(await mercenaries.FindAsync(character.Id, CancellationToken));
        Assert.Equal("mercenary:remove", log[^1]);
        Assert.Single(result.Events.OfType<EncounterEvent>());
        Assert.Equal(1, result.Summary.Wins);
    }

    // 休息中的合約、或下一場還沒到：不擲骰、不寫合約，結果與沒有傭兵相同
    [Fact]
    public async Task Advance_IgnoresRestingOrNotYetDueMercenary()
    {
        var character = await AddCharacterAsync();
        var resting = new MercenaryContract("test-mercenary", "阿傭", 3, PlaceId: null, NextFightAt: null, HiredAt: Start);
        await mercenaries.AddAsync(character.Id, resting, CancellationToken);
        log.Clear();
        var baseline = new AdventureServiceTests();
        await baseline.AddCharacterAsync();

        var result = await service.AdvanceAsync(AccountId, CancellationToken);
        var expected = await baseline.service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Null(result.Mercenary);
        Assert.Equivalent(expected.Events, result.Events, strict: true);
        Assert.Equal(expected.Summary, result.Summary);
        Assert.DoesNotContain(log, entry => entry.StartsWith("mercenary:", StringComparison.Ordinal));
        Assert.Equal(resting, await mercenaries.FindAsync(character.Id, CancellationToken));

        var notDue = resting with { PlaceId = 1, NextFightAt = clock.UtcNow.AddSeconds(50) };
        await mercenaries.UpdateAsync(character.Id, notDue, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(20));
        log.Clear();
        Assert.Null((await service.AdvanceAsync(AccountId, CancellationToken)).Mercenary);
        Assert.DoesNotContain(log, entry => entry.StartsWith("mercenary:", StringComparison.Ordinal));
        Assert.Equal(notDue, await mercenaries.FindAsync(character.Id, CancellationToken));
    }

    // 推進讀到出擊中的合約、捕獸網與飢餓到期的攜帶寵物之後，玩家同時解僱了傭兵（刪除合約、角色版本 +1）：
    // 推進 409，捕到的寵物、飢餓、合約次數都不寫，合約也不會被重建
    [Fact]
    public async Task Advance_WritesNoCompanionState_WhenCharacterUpdateConflicts()
    {
        var character = await AddCharacterAsync();
        await EquipCaptureNetAsync(inventory, equipment, character, quantity: 20);
        await pets.AddAsync(character.Id, TestPets.Create() with { HungerSince = Start.AddHours(-1) }, CancellationToken);
        var petsBefore = await pets.ListAsync(character.Id, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(20));
        await DeployMercenaryAsync(character, remaining: 10, clock.UtcNow.AddSeconds(-200));
        var advance = new AdventureService(
            repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, passes, buffs, lodgings, Content, clock,
            new HookRandomFactory(() =>
            {
                mercenaries.RemoveAsync(character.Id, CancellationToken).GetAwaiter().GetResult();
                repository.UpdateAsync(character, CancellationToken).GetAwaiter().GetResult();
                log.Clear();
            }),
            unitOfWork);

        await Assert.ThrowsAsync<ConflictException>(() => advance.AdvanceAsync(AccountId, CancellationToken));

        Assert.DoesNotContain(log, entry => entry.StartsWith("pet:", StringComparison.Ordinal) || entry.StartsWith("mercenary:", StringComparison.Ordinal));
        Assert.Null(await mercenaries.FindAsync(character.Id, CancellationToken));
        Assert.Equal(petsBefore, await pets.ListAsync(character.Id, CancellationToken));
        Assert.Equal(20, (await equipment.GetAsync(character.Id, CancellationToken)).SupplyQuantity);
    }

    // 合約沒被動過、只有角色版本衝突：合約次數與下一場時刻都不寫（在交易回滾之前就不能有寫入）
    [Fact]
    public async Task Advance_WritesNoMercenary_WhenCharacterUpdateConflicts()
    {
        var character = await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(20));
        var contract = await DeployMercenaryAsync(character, remaining: 10, clock.UtcNow.AddSeconds(-200));
        repository.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.AdvanceAsync(AccountId, CancellationToken));

        Assert.DoesNotContain(log, entry => entry.StartsWith("mercenary:", StringComparison.Ordinal));
        Assert.Equal(contract, await mercenaries.FindAsync(character.Id, CancellationToken));
    }

    private sealed class ScriptedRandomFactory : IRandomSourceFactory
    {
        public IRandomSource Create() => new ScriptedRandom(0.0);
    }

    // 模擬開始時（讀取全部完成後）執行 hook，模擬推進讀取之後別的請求先寫入
    private sealed class HookRandomFactory(Action hook) : IRandomSourceFactory
    {
        public IRandomSource Create()
        {
            hook();
            return new ScriptedRandom(0.0);
        }
    }

    // 模擬開始時取亂數源，藉此在 log 裡標出模擬的時間點
    private sealed class LoggingRandomFactory(List<string> log) : IRandomSourceFactory
    {
        public IRandomSource Create()
        {
            log.Add("simulate");
            return new ScriptedRandom(0.0);
        }
    }

    private Task<long> AddToBagAsync(Character character, string itemId) =>
        inventory.AddAsync(character.Id, TestItems.Entry(0, itemId), CancellationToken);

    // 測試爆氣刃附帶爆氣第 2 級、發動率 100；角色 SP 0、沒學過、也沒有裝在技能欄
    [Fact]
    public async Task Advance_EquippedWeaponWithSkill_CastsItWithoutSp()
    {
        var character = await AddCharacterAsync(hero => hero with { ManaPoints = 0 });
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, await AddToBagAsync(character, "test-burst-blade"), null, CancellationToken);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        var cast = result.Events.OfType<SkillEvent>().First();
        Assert.Equal(("爆氣", 2, 0), (cast.SkillName, cast.Level, cast.ManaPointsCost));
    }

    // 規格 Scenario「An inactive weapon's skill does not activate」：爆氣刃改成需求力量 30，裸點力量 12 時失效、不發動；
    // 力量練到 30 之後的戰鬥照常發動
    [Fact]
    public async Task Advance_InactiveWeaponSkill_DoesNotCastUntilTheWeaponIsActive()
    {
        var content = ContentWith(("items.json", items =>
        {
            var blade = items.Single(item => (string?)item!["id"] == "test-burst-blade")!;
            blade["requires"] = new JsonObject { ["strength"] = 30 };
        }));
        var advance = ServiceWith(content);
        var character = await AddCharacterAsync(hero => hero with { ManaPoints = 0 });
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, await AddToBagAsync(character, "test-burst-blade"), null, CancellationToken);

        var inactive = await advance.AdvanceAsync(AccountId, CancellationToken);
        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        await repository.UpdateAsync(stored with { Base = stored.Base with { Strength = 30 } }, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(7));
        var active = await advance.AdvanceAsync(AccountId, CancellationToken);

        Assert.Empty(inactive.Events.OfType<SkillEvent>());
        Assert.Contains(active.Events.OfType<SkillEvent>(), cast => cast.SkillName == "爆氣");
    }

    [Fact]
    public async Task Advance_WeaponSkillInBag_DoesNotCast()
    {
        var character = await AddCharacterAsync();
        await AddToBagAsync(character, "test-burst-blade");

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Empty(result.Events.OfType<SkillEvent>());
    }

    // 設計「等待從它開始的時刻算起，兩種節奏共用同一段等待」的表：第 3 秒開始的一段等待，存成「結算到開始＋基本秒數」
    private Task<Character> AddWaitingCharacterAsync(SavedWait wait) => AddCharacterAsync(character => character with
    {
        HealthPoints = 350, ManaPoints = 91, NextLevelExperience = 1_000_000_000,
        LastSettledAt = Start.AddSeconds(3 + wait.WaitSeconds!.Value), SavedWait = wait,
    });

    private static readonly SavedWait RestAfterADefeat = new("rest", BattleTiming.RestWaitWhenDeadSeconds, 0, false, true);

    // 表第 1 列＋規格 battle-pacing「Entering during an idle wait」第 11 秒：戰敗後住宿（20）第 3 秒開始，第 11 秒進場沒有事件、剩 12 秒；
    // 倒數完（第 23 秒）推進就開打
    [Fact]
    public async Task Rest_EnteringDuringTheWatchedWait_CountsDownThenOpens()
    {
        await AddWaitingCharacterAsync(RestAfterADefeat);
        clock.Advance(TimeSpan.FromSeconds(11));

        var entered = await service.SettleAsync(AccountId, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(entered.WaitSecondsLeft));
        var opened = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((0, 0, 12.0), (entered.Events.Count, entered.Summary.Fights, entered.WaitSecondsLeft));
        Assert.Equal(Start.AddSeconds(23), clock.UtcNow);
        Assert.IsType<EncounterEvent>(opened.Events[0]);
        Assert.Equal(1, opened.Summary.Fights);
    }

    // 表第 2 列＋同情境第 27 秒：住宿已過看著的 20 秒、還沒到沒在看的 30 秒——進場沒有東西可結算、剩 0 秒，立刻推進在第 27 秒開打
    [Fact]
    public async Task Rest_EnteringBetweenTheTwoLengths_OpensAtOnce()
    {
        await AddWaitingCharacterAsync(RestAfterADefeat);
        clock.Advance(TimeSpan.FromSeconds(27));

        var entered = await service.SettleAsync(AccountId, CancellationToken);
        var opened = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((0, 0, 0.0), (entered.Events.Count, entered.Summary.Fights, entered.WaitSecondsLeft));
        Assert.Equal((1, 0.0), (opened.Summary.Fights, opened.Events[0].AtSeconds));
        Assert.IsType<EncounterEvent>(opened.Events[0]);
    }

    // 表第 3 列＋同情境第 40 秒：沒在看的那場在第 33 秒開打（進摘要），1.5 秒打完接 5 秒間隔 → 結算到 39.5、之後照那一場的等待算
    [Fact]
    public async Task Rest_EnteringAfterTheIdleLength_SettlesTheIdleFight()
    {
        await AddWaitingCharacterAsync(RestAfterADefeat);
        clock.Advance(TimeSpan.FromSeconds(40));

        var entered = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal((0, 1), (entered.Events.Count, entered.Summary.Fights));
        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal(Start.AddSeconds(39.5), stored.LastSettledAt, TimeSpan.FromMilliseconds(1));
        Assert.Equal(new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null), stored.SavedWait);
    }

    // 表第 4 列＋規格 battle-pacing「Leaving during a watched wait」：住宿（10）第 3 秒開始，看到第 8 秒離開沒再回來：
    // 沒在看的下一場在第 18 秒（3 + 15）開打，不是 13 → 第 20 秒結算時那場打完、結算到 24.5
    [Fact]
    public async Task Rest_LeavingDuringTheWatchedWait_BeginsAfterTheIdleLength()
    {
        await AddWaitingCharacterAsync(new SavedWait("rest", BattleTiming.RestWaitSeconds, 0, false, false));
        clock.Advance(TimeSpan.FromSeconds(8));
        await service.SettleAsync(AccountId, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(12));

        var settled = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal(1, settled.Summary.Fights);
        Assert.Equal(Start.AddSeconds(24.5), (await repository.FindByAccountAsync(AccountId, CancellationToken))!.LastSettledAt, TimeSpan.FromMilliseconds(1));
    }

    // 表第 5 列（間隔 5 秒、第 1.5 秒開始、第 8 秒才送到 advance：沒超過 9.0，第 8 秒開打）見 Advance_SettlesIdleFightsThenOpensOneEncounter 第 8 秒那列

    // 規格 battle-pacing「Automatic rest」情境 Rest waiting time：HP 50 低於住宿門檻。看著時推進開的住宿事件等 10 秒；
    // 沒在看時同樣的住宿存下的等待也是 10 秒（不是 15），結算到住宿開始＋10
    [Fact]
    public async Task Rest_IsTenSecondsAtBothPaces()
    {
        var watched = new AdventureServiceTests();
        await watched.AddCharacterAsync(character => character with { HealthPoints = 50 });
        await AddCharacterAsync(character => character with { HealthPoints = 50 });
        clock.Advance(TimeSpan.FromSeconds(1));

        var opened = await watched.service.AdvanceAsync(AccountId, CancellationToken);
        await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal(BattleTiming.RestWaitSeconds, Assert.IsType<RestEvent>(Assert.Single(opened.Events)).WaitSeconds);
        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal(BattleTiming.RestWaitSeconds, stored.SavedWait.WaitSeconds);
        Assert.Equal(Start.AddSeconds(BattleTiming.RestWaitSeconds), stored.LastSettledAt);
    }

    // 規格 adventure-catch-up「Switching between requests cannot fight more」：60 秒內每 0.25 秒交替送結算與推進，
    // 總場數不超過每次等待一過就推進的對照組（一擊必殺：0、6.5、…、58.5 共 10 場）
    [Fact]
    public async Task Alternating_settle_and_advance_cannot_fight_more_than_watching()
    {
        var watching = new AdventureServiceTests();
        await watching.AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000_000 });
        var watched = await watching.WatchAsync(60);
        await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000_000 });

        var fights = 0;
        for (var step = 0; step < 240; step++)
        {
            var result = step % 2 == 0
                ? await service.SettleAsync(AccountId, CancellationToken)
                : await service.AdvanceAsync(AccountId, CancellationToken);
            fights += result.Summary.Fights;
            clock.Advance(TimeSpan.FromSeconds(0.25));
        }

        Assert.Equal(10, watched.Summary.Fights);
        Assert.InRange(fights, 1, watched.Summary.Fights);
    }

    // 規格 adventure-catch-up「Two windows cannot fight more」（假時鐘）：兩個用戶端各自在自己的回應播完（等待走完）就送 advance，
    // 另外每 0.1 秒有一半機率多送一個；60 秒的總場數不超過單一用戶端每次等待一過就推進的對照組
    [Fact]
    public async Task Two_clients_and_extra_advances_cannot_fight_more_than_one_client()
    {
        var single = new AdventureServiceTests();
        await single.AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000_000 });
        var watched = await single.WatchAsync(60);
        await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000_000 });

        var end = Start.AddSeconds(60);
        var nextSend = new[] { Start, Start };
        var extra = new Random(7);
        var fights = 0;
        while (clock.UtcNow < end)
        {
            for (var client = 0; client < nextSend.Length; client++)
            {
                if (clock.UtcNow >= nextSend[client])
                {
                    var result = await service.AdvanceAsync(AccountId, CancellationToken);
                    fights += result.Summary.Fights;
                    nextSend[client] = clock.UtcNow.AddSeconds(Math.Max(result.WaitSecondsLeft, 0.1));
                }
            }

            if (extra.NextDouble() < 0.5)
            {
                fights += (await service.AdvanceAsync(AccountId, CancellationToken)).Summary.Fights;
            }

            clock.Advance(TimeSpan.FromSeconds(0.1));
        }

        Assert.InRange(fights, 1, watched.Summary.Fights);
    }

    // 規格 adventure-catch-up「An expired area pass」：禁區通行證在現在之前到期，推進不開遭遇、沒有事件、剩 0 秒
    [Fact]
    public async Task Advance_WithAnExpiredPass_OpensNothing()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1 });
        await passes.SaveAsync(character.Id, new AreaPass(17, Start.AddSeconds(-1)), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(1));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((0, 0, 0.0), (result.Events.Count, result.Summary.Fights, result.WaitSecondsLeft));
    }

    // 規格 adventure-catch-up「A little late is not idle time」：同上的角色第 2 秒結算（沒在看要到 2.5 秒才開打）：什麼都不結算、不寫入
    [Fact]
    public async Task Settle_BeforeTheIdleWaitIsOver_WritesNothing()
    {
        await AddCharacterAsync(character => character with { SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null) });
        clock.Advance(TimeSpan.FromSeconds(2));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal((0, 0), (result.Summary.Fights, result.Events.Count));
        Assert.Empty(log);
        Assert.Equal(0, (await repository.FindByAccountAsync(AccountId, CancellationToken))!.Version);
    }

    // 規格 adventure-catch-up「An idle battle under way is settled in full」＋battle-pacing「A lost fight that runs past the time available」：
    // 弱角色（沒有補給）間隔在第 5.5 秒開始、沒在看第 8 秒開打，第 10 秒結算：那場一路打到倒下（在第 10 秒之後），
    // 接著的倒下後住宿也算進來：存下那段住宿，結算到倒下＋20 秒
    [Fact]
    public async Task Settle_FinishesAnIdleFightThatRunsPastTheSettlement()
    {
        var character = await AddWeakCharacterAsync();
        await repository.UpdateAsync(
            character with { LastSettledAt = Start.AddSeconds(5.5), SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null) },
            CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(10));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal((1, 1, 0), (result.Summary.Fights, result.Summary.Losses, result.Events.Count));
        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal(new SavedWait("rest", BattleTiming.RestWaitWhenDeadSeconds, 0, false, true), stored.SavedWait);
        Assert.True(stored.LastSettledAt.AddSeconds(-BattleTiming.RestWaitWhenDeadSeconds) > clock.UtcNow);
    }

    // 規格 adventure-catch-up「A character without a stored wait」：沒有存等待的角色 10 秒後結算，第一場沒在看的遭遇就在結算到的時刻（第 0 秒），
    // 下一場在第 9 秒 → 2 場
    [Fact]
    public async Task Settle_WithoutAStoredWait_BeginsAtTheSettledTime()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(10));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal(2, result.Summary.Fights);
    }

    // 規格 adventure-catch-up「Entering the restricted place again」：通行證 3 小時前到期、之後沒結算過；
    // 先結算（例如移動前）把結算點移到現在，再用鑰匙進去、10 秒後推進：沒有那 3 小時裡的場次
    [Fact]
    public async Task Settle_AfterThePassExpired_NeverSettlesTheTimeWithoutAPass()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1, NextLevelExperience = 1_000_000_000 });
        await passes.SaveAsync(character.Id, new AreaPass(17, Start), CancellationToken);
        clock.Advance(TimeSpan.FromHours(3));

        var settled = await service.SettleAsync(AccountId, CancellationToken);
        await passes.SaveAsync(character.Id, new AreaPass(17, clock.UtcNow.AddHours(1)), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(10));
        var advanced = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(0, settled.Summary.Fights);
        Assert.InRange(advanced.Summary.Fights, 1, 2);
    }

    // 通行證在第 1 秒到期、HP 1 的角色在第 0 秒先住宿（基本 10 秒）：第 3 秒結算時結算點停在第 10 秒，不拉到現在；
    // 用鑰匙重進、第 4 秒推進也不開打（不得早於基本秒數開打）
    [Fact]
    public async Task Settle_AfterThePassExpiredDuringAWait_KeepsTheWait()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1, HealthPoints = 1, NextLevelExperience = 1_000_000_000 });
        await passes.SaveAsync(character.Id, new AreaPass(17, Start.AddSeconds(1)), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(3));

        var settled = await service.SettleAsync(AccountId, CancellationToken);
        await passes.SaveAsync(character.Id, new AreaPass(17, clock.UtcNow.AddHours(1)), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(1));
        var advanced = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(Start.AddSeconds(BattleTiming.RestWaitSeconds), settled.Character.LastSettledAt);
        Assert.Equal(0, advanced.Summary.Fights);
    }

    // 通行證已過期、結算點還在未來（第 10 秒）：第 3 秒結算不把結算點往回拉
    [Fact]
    public async Task Settle_AfterThePassExpiredBeforeTheSettledTime_KeepsTheSettledTime()
    {
        var character = await AddCharacterAsync(character => character with { PlaceId = 17, SubPlace = 1, LastSettledAt = Start.AddSeconds(10) });
        await passes.SaveAsync(character.Id, new AreaPass(17, Start.AddSeconds(1)), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(3));

        await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal(Start.AddSeconds(10), (await repository.FindByAccountAsync(AccountId, CancellationToken))!.LastSettledAt);
    }

    // 規格 adventure-catch-up：還沒進過冒險頁的角色，建角 60 秒後的先結算（移動、改設定等）什麼都不結算、不寫入
    [Fact]
    public async Task Settle_BeforeTheFirstEntry_SettlesAndWritesNothing()
    {
        var character = await AddCharacterAsync(character => character with { AwaitingFirstEntry = true });
        clock.Advance(TimeSpan.FromSeconds(60));

        var settled = await service.SettleAsync(AccountId, CancellationToken);

        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal(0, settled.Summary.Fights);
        Assert.Equal((character.Version, Start, true), (stored.Version, stored.LastSettledAt, stored.AwaitingFirstEntry));
    }

    // 規格 adventure-catch-up「A new character's first entry settles nothing」：建角 60 秒後第一次進場：不結算，結算點是現在，存下的等待是剛走完的活著住宿（10 秒）
    [Fact]
    public async Task Enter_FirstTime_StartsTheAdventureNow()
    {
        await AddCharacterAsync(character => character with { AwaitingFirstEntry = true });
        clock.Advance(TimeSpan.FromSeconds(60));

        var entered = await service.EnterAsync(AccountId, CancellationToken);

        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((0, 0L), (entered.Summary.Fights, entered.Offline.AwaySeconds));
        Assert.Equal((clock.UtcNow, SavedWait.FreeRest(BattleTiming.RestWaitSeconds), false), (stored.LastSettledAt, stored.SavedWait, stored.AwaitingFirstEntry));
    }

    // 第一次進場 0.05 秒後才 advance：開的是看著的那一場、帶事件，沒有沒在看的場次
    [Fact]
    public async Task Advance_JustAfterTheFirstEntry_OpensTheFirstFightWithEvents()
    {
        await AddCharacterAsync(character => character with { AwaitingFirstEntry = true, NextLevelExperience = 1_000_000_000 });
        await service.EnterAsync(AccountId, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(0.05));

        var advanced = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((1, true), (advanced.Summary.Fights, advanced.EventsCoverAll));
        Assert.Single(advanced.Events.OfType<EncounterEvent>());
    }

    // 第一個冒險請求是 advance：之前的 60 秒不結算，只開請求當下的那一場
    [Fact]
    public async Task Advance_FirstTime_OpensOnlyTheFightAtTheRequest()
    {
        await AddCharacterAsync(character => character with { AwaitingFirstEntry = true, NextLevelExperience = 1_000_000_000 });
        clock.Advance(TimeSpan.FromSeconds(60));

        var advanced = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(1, advanced.Summary.Fights);
        Assert.True(advanced.EventsCoverAll);
        Assert.False((await repository.FindByAccountAsync(AccountId, CancellationToken))!.AwaitingFirstEntry);
    }

    // 規格 battle-pacing：Offline and watched timing differ——每場第一下打倒、不住宿的角色在間隔（5 秒）中離開 65 秒：
    // 沒在看時遭遇在 2.5、11.5、…、56.5 共 7 場（看著是 10 場），最後一場 58 秒打完、結算到 63 秒
    [Fact]
    public async Task Offline_counts_fights_by_their_actual_length()
    {
        await AddCharacterAsync(character => character with
        {
            NextLevelExperience = 1_000_000_000, SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null),
        });
        clock.Advance(TimeSpan.FromSeconds(65));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal((65L, 7, 7), (result.Offline.AwaySeconds, result.Summary.Fights, result.Summary.Wins));
        Assert.Equal(Start.AddSeconds(63), (await repository.FindByAccountAsync(AccountId, CancellationToken))!.LastSettledAt, TimeSpan.FromMilliseconds(1));
    }
}
