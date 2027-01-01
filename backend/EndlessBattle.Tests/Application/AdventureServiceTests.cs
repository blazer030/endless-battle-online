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
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Concurrency;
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
    private readonly InMemoryAwayReportRepository awayReports = new();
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
        unitOfWork = new InMemoryUnitOfWork(repository, proficiencies, inventory, missions, pets, mercenaries, buffs, awayReports);
        service = new AdventureService(
            repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, buffs, lodgings, new InMemoryAreaStarsRepository(), awayReports, Content, clock, new ScriptedRandomFactory(), unitOfWork, new CharacterSettlementGate(), new SilentSettlementLog());
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 用同一組儲存庫、換一份內容的服務
    private AdventureService ServiceWith(JsonGameContent content) => new(
        repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, buffs, lodgings, new InMemoryAreaStarsRepository(), awayReports, content, clock, new ScriptedRandomFactory(), unitOfWork, new CharacterSettlementGate(), new SilentSettlementLog());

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

    // 108000 秒（30 小時）：只模擬離開後的前 86400 秒，但 AwaySeconds 是完整的離開時間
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

    // 規格 character-stats：升級後的上限要含「升級才恢復有效」的裝備。測試生命鎖甲（HP 上限 +100）需要力量 30，力量 29 時失效、升一級後有效
    [Fact]
    public async Task 冒險升級回滿到含恢復有效裝備的上限()
    {
        var character = await AddCharacterAsync(hero => hero with { Base = hero.Base with { Strength = 29 }, Experience = 999, HealthPoints = 100, ManaPoints = 0 });
        var mail = await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-life-mail", 1), CancellationToken);
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Body, mail, CancellationToken);

        var saved = (await service.AdvanceAsync(AccountId, CancellationToken)).Character;

        Assert.Equal((2, saved.BaseMaxHealthPoints + 100, saved.BaseMaxManaPoints), (saved.Level, saved.HealthPoints, saved.ManaPoints));
    }

    // 同一次結算接著打的場次與回傳的裝備加成都用升級後的：多出來的 HP 不會被升級前的上限夾掉。
    // 離線 60 秒打好幾場，第一場就升到 Lv2（測試生命鎖甲同上），雪精都在第 1 回合倒下、打不到角色
    [Fact]
    public async Task 升級後同一次結算接著用新的裝備加成()
    {
        var character = await AddCharacterAsync(hero => hero with { Base = hero.Base with { Strength = 29 }, Experience = 999 });
        var mail = await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-life-mail", 1), CancellationToken);
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Body, mail, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(60));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        Assert.True(result.Summary.Fights > 1);
        Assert.Equal((2, 100), (result.Character.Level, result.Equipment.Total.MaxHealthPoints));
        Assert.Equal(result.Character.BaseMaxHealthPoints + 100, result.Character.HealthPoints);
    }

    // 傭兵代打造成的升級也一樣：角色自己在請求當下開的那一場，上限已經含恢復有效的裝備
    [Fact]
    public async Task 傭兵代打升級後冒險用新的裝備加成()
    {
        var character = await AddCharacterAsync(hero => hero with { Base = hero.Base with { Strength = 29 }, Experience = 999 });
        var mail = await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-life-mail", 1), CancellationToken);
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Body, mail, CancellationToken);
        await DeployMercenaryAsync(character, 3, clock.UtcNow);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((1, 2), (result.Mercenary!.LevelsGained, result.Character.Level));
        var encounter = Assert.Single(result.Events.OfType<EncounterEvent>());
        Assert.Equal(result.Character.BaseMaxHealthPoints + 100, encounter.PlayerMaxHealthPoints);
        Assert.Equal((100, encounter.PlayerMaxHealthPoints), (result.Equipment.Total.MaxHealthPoints, result.Character.HealthPoints));
    }

    // 測試戰士熟練度 3600，升一級 +400 到 Lv1（力量 +10）：力量 19 本來撐不起測試生命鎖甲的需求 30，算上這次新拿到的等級獎勵才有效。
    // 離線 60 秒打好幾場、第一場就升級；傭兵代打的那一列由傭兵升級，冒險接著用
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task 升級新拿到的熟練度獎勵算進裝備是否有效(bool byMercenary)
    {
        var character = await AddCharacterAsync(hero => hero with { Base = hero.Base with { Strength = 19 }, Experience = 999 });
        await proficiencies.AddAsync(character.Id, "warrior", 3600, CancellationToken);
        var mail = await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-life-mail", 1), CancellationToken);
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Body, mail, CancellationToken);
        if (byMercenary)
        {
            await DeployMercenaryAsync(character, 3, clock.UtcNow);
        }

        clock.Advance(TimeSpan.FromSeconds(60));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal(byMercenary ? 1 : 0, result.Mercenary?.LevelsGained ?? 0);
        Assert.Equal((2, 100), (result.Character.Level, result.Equipment.Total.MaxHealthPoints));
        Assert.Equal(result.Character.BaseMaxHealthPoints + 100, result.Character.HealthPoints);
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

    // 規格範例：測試雪精一場必掉鐵礦石、香菇、鐵礦石、香菇、毒蜂的針（topr 1 不擲骰）。材料分類 40 格全滿：鐵礦石 ×97、香菇 ×98、其餘 ×99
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
        for (var index = 0; index < 38; index++)
        {
            await inventory.AddAsync(character.Id, TestItems.Entry(0, "test-ore", 99), CancellationToken);
        }

        var result = await ServiceWith(content).AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal([new OfflineItem("test-iron-ore", "鐵礦石", 2), new OfflineItem("test-mushroom", "香菇", 1)], result.Offline.Items);
        Assert.Equal(2, result.Offline.DiscardedItems);
        Assert.Equal(3, result.Summary.Drops);
    }

    // 規格 bag-capacity「The sixteenth material fits」
    [Fact]
    public async Task AdvanceAsync_KeepsTheSixteenthMaterial()
    {
        var content = ContentWith(
            ("items.json", items =>
            {
                foreach (var index in Enumerable.Range(1, 16))
                {
                    items.Add(JsonNode.Parse($$"""{"id": "material-{{index}}", "name": "素材{{index}}", "category": "Material", "price": 10, "shopLevel": 1, "shopSellable": false}"""));
                }
            }),
            ("monsters.json", monsters => NodeOf(monsters, "test-sprite")["drops"] = JsonNode.Parse("""[{"itemId": "material-16", "dropRarity": 1}]""")));
        var character = await AddCharacterAsync();
        foreach (var index in Enumerable.Range(1, 15))
        {
            await inventory.AddAsync(character.Id, TestItems.Entry(0, $"material-{index}", 1), CancellationToken);
        }

        var result = await ServiceWith(content).AdvanceAsync(AccountId, CancellationToken);

        var drop = Assert.Single(result.Events.OfType<RewardEvent>().SelectMany(reward => reward.Drops));
        Assert.Equal(("material-16", false), (drop.ItemId, drop.Discarded));
        Assert.Contains(("material-16", 1), await BagAsync(character.Id));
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
            repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, buffs, lodgings, new InMemoryAreaStarsRepository(), awayReports, Content, clock, new LoggingRandomFactory(unitOfWork.Log), unitOfWork, new CharacterSettlementGate(), new SilentSettlementLog());

        await advance.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(["simulate", "begin", "commit"], unitOfWork.Log);
    }

    // 規格 adventure-catch-up「A finished pass is stored even when its request was cancelled」：讀完資料、開始模擬時請求被取消，算完的照樣存下
    [Fact]
    public async Task Enter_CancelledWhileSimulating_StoresThePass()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(7200));
        using var cancelled = new CancellationTokenSource();
        var enter = new AdventureService(
            repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, buffs, lodgings, new InMemoryAreaStarsRepository(), awayReports, Content, clock, new HookRandomFactory(cancelled.Cancel), unitOfWork, new CharacterSettlementGate(), new SilentSettlementLog());

        await enter.EnterAsync(AccountId, cancelled.Token);

        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.True(stored!.LastSettledAt >= Start.AddSeconds(7190), $"結算到 {stored.LastSettledAt}");
        Assert.Equal(["begin", "commit"], unitOfWork.Log);
    }

    // 同一條規格：還沒開始模擬就取消的請求什麼都不存
    [Fact]
    public async Task Enter_CancelledBeforeSimulating_StoresNothing()
    {
        var added = await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(7200));

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => service.EnterAsync(AccountId, new CancellationToken(canceled: true)));

        Assert.Equal(added, await repository.FindByAccountAsync(AccountId, CancellationToken));
        Assert.Empty(unitOfWork.Log);
    }

    // 看著 21 秒：HP 0 → 第一次推進先住宿 20 秒回滿 350／91；第 20 秒再推進開的那場擊倒雪精：999 + 14 > 1000 → Lv2 剩 13，成長取下限（力量 2、敏捷 1、HP 40、SP 2），升級回滿到 390／93。
    [Fact]
    public async Task Advance_PersistsHpAndLevel()
    {
        await AddCharacterAsync(character => character with { HealthPoints = 0, ManaPoints = 0, Experience = 999 });

        var result = await WatchAsync(21);

        Assert.IsType<RestEvent>(result.Events[0]);
        var stored = await repository.FindByAccountAsync(AccountId, CancellationToken);
        Assert.Equal(390, stored!.HealthPoints);
        Assert.Equal(93, stored.ManaPoints);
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

    // 雪精改成 rock（hp 60、at 40、df 1000，同 AdventureSimulatorTests 的超限場）、角色力量與敏捷 0（每下 1 點）、HP 180、穿物理護甲 1000 的鎧甲（每下挨 4）：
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
        var character = await AddCharacterAsync(character => character with { Base = character.Base with { Strength = 0, Agility = 0 }, HealthPoints = 180 });
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Body, await AddToBagAsync(character, "test-armor"), CancellationToken);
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

    // 規格 adventure-catch-up「Thirty hours offline」：最後一次玩家請求與結算點都在 108000 秒前，只模擬其後的 86400 秒，
    // 跟直接從那一刻照沒在看的節奏模擬 24 小時相同；後 21600 秒捨棄，結算點是請求時刻、沒有保存的等待
    [Fact]
    public async Task Settle_ThirtyHoursAway_SettlesTheFirstDayAndDiscardsTheRest()
    {
        var character = await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(108_000));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        var expected = AdventureSimulator.Run(
            character, Content.GetJob("warrior"), [], Content.GetPlace(1), Content.EncountersOf(1), Content.GetItem, [],
            Start, Start.AddSeconds(86_400), new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null,
            waitMultiplier: BattleTiming.IdleWaitMultiplier, reportEvents: false);
        // 摘要的掉落是進背包的件數：8656 件補給品只放得下 15 格 × 99 = 1485
        Assert.Equal(expected.Summary, result.Summary with { Drops = 0 });
        Assert.Equal(1485, result.Summary.Drops);
        Assert.True(result.Summary.Fights > 1000);
        Assert.True(result.Offline.Capped);
        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((clock.UtcNow, clock.UtcNow, SavedWait.None), (stored.LastSettledAt, stored.LastSeenAt, stored.SavedWait));
    }

    // 規格「A pass stops after four hours」：36000 秒前離開，進場一次只結算前 14400 秒，跟直接模擬那 14400 秒相同
    [Fact]
    public async Task Enter_TenHoursAway_SettlesOnlyTheFirstFourHours()
    {
        var character = await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(36_000));

        var result = await service.EnterAsync(AccountId, CancellationToken);

        var expected = AdventureSimulator.Run(
            character, Content.GetJob("warrior"), [], Content.GetPlace(1), Content.EncountersOf(1), Content.GetItem, [],
            Start, Start.AddSeconds(14_400), new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null,
            waitMultiplier: BattleTiming.IdleWaitMultiplier, reportEvents: false);
        Assert.Equal(expected.Summary with { Drops = 0 }, result.Summary with { Drops = 0 });
        Assert.False(result.Offline.Capped);
        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((expected.ReadyAt, clock.UtcNow), (stored.LastSettledAt, stored.LastSeenAt));
        Assert.InRange(stored.LastSettledAt, Start.AddSeconds(14_390), Start.AddSeconds(14_420));
    }

    // 傭兵的時間軸結算到同一個終點
    [Fact]
    public async Task Enter_TenHoursAway_StopsTheMercenaryAtTheSameEnd()
    {
        var character = await AddCharacterAsync();
        await DeployMercenaryAsync(character, remaining: 1_000, Start.AddSeconds(100));
        clock.Advance(TimeSpan.FromSeconds(36_000));

        await service.EnterAsync(AccountId, CancellationToken);

        Assert.Equal(Start.AddSeconds(14_500), (await mercenaries.FindAsync(character.Id, CancellationToken))!.NextFightAt);
    }

    // 規格「A short absence is one pass」
    [Fact]
    public async Task Enter_AnHourAway_SettlesTheWholeHourAtOnce()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(3_600));

        var result = await service.EnterAsync(AccountId, CancellationToken);

        Assert.InRange(result.Character.LastSettledAt, clock.UtcNow.AddSeconds(-BattleTiming.FightIntervalSeconds), clock.UtcNow.AddSeconds(20));
    }

    // 規格「The limit does not move while catching up」：超過離開上限的請求，補到上限之前不改最後一次玩家請求的時刻
    [Fact]
    public async Task Enter_ThirtyHoursAway_KeepsTheLastSeenMomentUntilCaughtUp()
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(108_000));

        var passes = new List<AdvanceResult>();
        do
        {
            passes.Add(await service.EnterAsync(AccountId, CancellationToken));
        }
        while (!passes[^1].Offline.Capped && passes.Count < 10);

        // 86400 秒是六段；每段停在最後一個等待的看著長度，差的幾秒可能多出一段
        Assert.InRange(passes.Count, 6, 7);
        Assert.All(passes[..^1], pass => Assert.Equal(Start, pass.Character.LastSeenAt));
        Assert.Equal((clock.UtcNow, clock.UtcNow, true), (passes[^1].Character.LastSeenAt, passes[^1].Character.LastSettledAt, passes[^1].Offline.Capped));
    }

    // 規格「Changing a skill slot keeps the gains for later」：不回報的先結算把收穫留著，下一次進場整份回報、回報完就清掉
    [Fact]
    public async Task Enter_AfterASettleFirstRequest_ReportsWhatItSettled()
    {
        var character = await AddCharacterAsync(character => character with { Experience = 999 });
        clock.Advance(TimeSpan.FromSeconds(3_600));
        var settled = await service.SettleAsync(AccountId, CancellationToken);
        Assert.NotNull(await awayReports.FindAsync(character.Id, CancellationToken));

        var entered = await service.EnterAsync(AccountId, CancellationToken);

        Assert.Equal(settled.Summary, entered.Summary);
        Assert.True(entered.Summary.Fights > 0);
        Assert.Equal((3_600L, 1), (entered.Offline.AwaySeconds, entered.Offline.LevelBefore));
        Assert.Equal(settled.Offline.Items, entered.Offline.Items);
        Assert.Equal((1, entered.Character.Level), (entered.LevelUp!.LevelBefore, entered.LevelUp.LevelAfter));
        Assert.Null(await awayReports.FindAsync(character.Id, CancellationToken));
        var again = await service.EnterAsync(AccountId, CancellationToken);
        Assert.Equal((AdvanceSummary.Empty, 0L), (again.Summary, again.Offline.AwaySeconds));
    }

    // 規格「A pass that settles nothing SHALL NOT create a pending away report」：等待還沒過
    [Fact]
    public async Task Settle_WithoutAnyBattle_CreatesNoReport()
    {
        var character = await AddWaitingCharacterAsync(settledSecond: 6.5);
        clock.Advance(TimeSpan.FromSeconds(4));

        await service.SettleAsync(AccountId, CancellationToken);

        Assert.Null(await awayReports.FindAsync(character.Id, CancellationToken));
    }

    // 只捨棄時間、什麼都沒打：記得超過上限，之後交付時說得出來
    [Fact]
    public async Task Settle_OnlyDiscarding_RemembersThatItWasCapped()
    {
        var character = await AddWaitingCharacterAsync(settledSecond: 86_403);
        clock.Advance(TimeSpan.FromSeconds(90_000));

        await service.SettleAsync(AccountId, CancellationToken);

        var pending = (await awayReports.FindAsync(character.Id, CancellationToken))!;
        Assert.Equal((AdvanceSummary.Empty, true, Start.AddSeconds(86_403)), (pending.Summary, pending.Capped, pending.StartedAt));
    }

    private Task<Character> AddWaitingCharacterAsync(double settledSecond) => AddCharacterAsync(character => character with
    {
        LastSettledAt = Start.AddSeconds(settledSecond), SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null),
    });

    // 規格「The mercenary's fights from several passes」：4 場加 3 場 → 7 場、列最後五場
    [Fact]
    public async Task Enter_AfterSeveralSettlements_AddsUpTheMercenarysFights()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000 });
        await DeployMercenaryAsync(character, remaining: 10, Start.AddSeconds(100));
        clock.Advance(TimeSpan.FromSeconds(450));
        await service.SettleAsync(AccountId, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(300));
        await service.SettleAsync(AccountId, CancellationToken);

        var report = (await service.EnterAsync(AccountId, CancellationToken)).Mercenary!;

        Assert.Equal((7, 7, 49L, 14L, 3), (report.Fights, report.Wins, report.Experience, report.Money, report.Remaining));
        Assert.Equal([300, 400, 500, 600, 700], report.Recent.Select(fight => (int)(fight.At - Start).TotalSeconds));
    }

    // 規格「An advance that settles a missed fight leaves nothing pending」：推進的摘要含還沒回報的收穫，之後的進場不再回報
    [Fact]
    public async Task Advance_DeliversThePendingReport()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000 });
        clock.Advance(TimeSpan.FromSeconds(20));
        var settled = await service.SettleAsync(AccountId, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(7));

        var advanced = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(settled.Summary.Fights + 1, advanced.Summary.Fights);
        Assert.Single(advanced.Events.OfType<EncounterEvent>());
        Assert.False(advanced.EventsCoverAll);
        Assert.Null(await awayReports.FindAsync(character.Id, CancellationToken));
        Assert.Equal(AdvanceSummary.Empty, (await service.EnterAsync(AccountId, CancellationToken)).Summary);
    }

    // 沒東西可結算的推進也交付
    [Fact]
    public async Task Advance_WithNothingToSettle_StillDeliversThePendingReport()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000 });
        clock.Advance(TimeSpan.FromSeconds(20));
        var settled = await service.SettleAsync(AccountId, CancellationToken);

        var advanced = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Empty(advanced.Events);
        Assert.Equal((settled.Summary, false), (advanced.Summary, advanced.EventsCoverAll));
        Assert.Null(await awayReports.FindAsync(character.Id, CancellationToken));
    }

    // 規格「When `caughtUp` is false … the pending away report SHALL be kept」：進場補完前每次都是到目前為止的合計，補完那次才清掉
    [Fact]
    public async Task Enter_TenHoursAway_KeepsTheReportUntilCaughtUp()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000_000 });
        clock.Advance(TimeSpan.FromSeconds(36_000));

        var results = new List<AdvanceResult>();
        for (var pass = 1; pass <= 3; pass++)
        {
            results.Add(await service.EnterAsync(AccountId, CancellationToken));
            Assert.Equal(pass < 3, await awayReports.FindAsync(character.Id, CancellationToken) is not null);
        }

        Assert.Equal([false, false, true], results.Select(result => result.CaughtUp));
        Assert.All(results, result => Assert.Equal((36_000L, 1), (result.Offline.AwaySeconds, result.Offline.LevelBefore)));
        Assert.True(results[0].Summary.Fights < results[1].Summary.Fights && results[1].Summary.Fights < results[2].Summary.Fights);
        Assert.InRange(results[2].Summary.Fights, 3_990, 4_010);
    }

    // 規格「When the character changed job while the report was pending」：等級與成長全算，熟練度只算後面那個職業
    [Fact]
    public async Task Enter_AfterAJobChangeInBetween_ReportsTheLaterJobsProficiency()
    {
        await AddCharacterAsync(character => character with { Experience = 999 });
        clock.Advance(TimeSpan.FromSeconds(5));
        var first = await service.SettleAsync(AccountId, CancellationToken);
        await repository.UpdateAsync(first.Character with { JobId = "sorcerer", Experience = first.Character.NextLevelExperience - 1 }, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(9));

        var levelUp = (await service.EnterAsync(AccountId, CancellationToken)).LevelUp!;

        Assert.Equal((1, 3, "sorcerer"), (levelUp.LevelBefore, levelUp.LevelAfter, levelUp.JobId));
        Assert.Equal((await proficiencies.ListAsync(first.Character.Id, CancellationToken)).Single(entry => entry.JobId == "sorcerer").Proficiency, levelUp.Proficiency);
    }

    // 轉職之後沒再升級：前一個職業升的級與成長照樣回報，熟練度換成現在的職業（還沒得到）
    [Fact]
    public async Task Enter_AfterAJobChangeWithoutLevelUps_ReportsNoProficiencyOfTheEarlierJob()
    {
        await AddCharacterAsync(character => character with { Experience = 999 });
        clock.Advance(TimeSpan.FromSeconds(5));
        var first = await service.SettleAsync(AccountId, CancellationToken);
        await repository.UpdateAsync(first.Character with { JobId = "sorcerer" }, CancellationToken);

        var levelUp = (await service.EnterAsync(AccountId, CancellationToken)).LevelUp!;

        Assert.Equal(
            first.LevelUp! with { JobId = "sorcerer", JobName = levelUp.JobName, Proficiency = 0, ProficiencyLevelBefore = levelUp.ProficiencyLevelBefore, ProficiencyLevelAfter = levelUp.ProficiencyLevelBefore, MasterySkillName = null },
            levelUp);
    }

    // 規格「An item that has since been removed from the content SHALL be reported by its id」；已放棄的任務不列
    [Fact]
    public async Task Enter_ReportsARemovedItemByItsIdAndLeavesOutAbandonedMissions()
    {
        var character = await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000 });
        await AddMissionAsync(character, ActiveRecord("test-hunt"));
        clock.Advance(TimeSpan.FromSeconds(20));
        var settled = await service.SettleAsync(AccountId, CancellationToken);
        Assert.Equal("test-hunt", Assert.Single(settled.Offline.Missions).MissionId);
        await missions.RemoveAsync(character.Id, "test-hunt", CancellationToken);
        var pending = (await awayReports.FindAsync(character.Id, CancellationToken))!;
        await awayReports.SaveAsync(character.Id, pending with { Items = [new AwayItem("removed-item", 2)] }, CancellationToken);

        var entered = await service.EnterAsync(AccountId, CancellationToken);

        Assert.Equal([new OfflineItem("removed-item", "removed-item", 2)], entered.Offline.Items);
        Assert.Empty(entered.Offline.Missions);
    }

    // 已經結算到離開上限（例如排程結算的）：回來時沒有東西可打，只捨棄上限之後的時間；傭兵也從請求時刻之後的格點接著打
    [Fact]
    public async Task Settle_AlreadySettledToTheAwayLimit_OnlyDiscards()
    {
        var limit = Start.AddSeconds(86_400);
        var character = await AddCharacterAsync(character => character with
        {
            LastSettledAt = limit.AddSeconds(3), SavedWait = new SavedWait("interval", BattleTiming.FightIntervalSeconds, null, null, null),
        });
        await DeployMercenaryAsync(character, remaining: 10, limit.AddSeconds(50));
        clock.Advance(TimeSpan.FromSeconds(86_400 + 1_000));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal((AdvanceSummary.Empty, true), (result.Summary, result.Offline.Capped));
        Assert.Null(result.Mercenary);
        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        Assert.Equal((clock.UtcNow, clock.UtcNow, SavedWait.None), (stored.LastSettledAt, stored.LastSeenAt, stored.SavedWait));
        var contract = (await mercenaries.FindAsync(character.Id, CancellationToken))!;
        Assert.Equal((10, limit.AddSeconds(1_050)), (contract.Remaining, contract.NextFightAt));
    }

    // 上限前開打的最後一場打到請求時刻之後：中間沒有時間可捨棄，等待照舊、不算超過上限
    [Fact]
    public async Task Settle_WhenTheLastFightPassesTheRequest_DiscardsNothing()
    {
        await AddCharacterAsync(character => character with { LastSettledAt = Start.AddSeconds(86_399) });
        clock.Advance(TimeSpan.FromSeconds(86_402));

        var result = await service.SettleAsync(AccountId, CancellationToken);

        Assert.Equal((1, false), (result.Summary.Fights, result.Offline.Capped));
        Assert.Equal(Start.AddSeconds(86_399 + 6.5), result.Character.LastSettledAt, TimeSpan.FromMilliseconds(1));
    }

    // 規格「A watching player is never capped」：每段等待一過就推進，看了 30 小時也沒有捨棄任何時間
    [Fact]
    public async Task Advance_WatchingForThirtyHours_IsNeverCapped()
    {
        await AddCharacterAsync(character => character with { NextLevelExperience = 1_000_000_000 });

        var watched = await WatchAsync(108_000);

        Assert.DoesNotContain(watched.Results, result => result.Offline.Capped);
        Assert.Equal((int)Math.Ceiling(108_000 / 6.5), watched.Summary.Fights);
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
        Assert.Equal(character with { LastSeenAt = clock.UtcNow }, result.Character);
        Assert.Empty(log);
    }

    // 規格 adventure-catch-up「Offline time is capped at 24 hours」：advance、offline 與先結算的動作都把最後一次玩家請求設成請求時刻
    [Theory]
    [InlineData(PlayerRequest.Advance)]
    [InlineData(PlayerRequest.Enter)]
    [InlineData(PlayerRequest.SettleFirst)]
    public async Task A_player_request_moves_the_last_seen_moment(PlayerRequest request)
    {
        await AddCharacterAsync();
        clock.Advance(TimeSpan.FromSeconds(600));

        var result = await SendAsync(request);

        Assert.Equal(clock.UtcNow, result.Character.LastSeenAt);
        Assert.Equal(clock.UtcNow, (await repository.FindByAccountAsync(AccountId, CancellationToken))!.LastSeenAt);
    }

    // 規格「A request before the wait is over」：沒東西可結算時只存最後一次玩家請求的時刻，角色版本不動
    [Theory]
    [InlineData(PlayerRequest.Advance)]
    [InlineData(PlayerRequest.Enter)]
    [InlineData(PlayerRequest.SettleFirst)]
    public async Task A_request_with_nothing_to_settle_stores_only_the_last_seen_moment(PlayerRequest request)
    {
        var added = await AddCharacterAsync(character => character with { LastSettledAt = Start.AddSeconds(6.5) });
        clock.Advance(TimeSpan.FromSeconds(4));

        var result = await SendAsync(request);

        var expected = added with { LastSeenAt = clock.UtcNow };
        Assert.Equal(expected, await repository.FindByAccountAsync(AccountId, CancellationToken));
        Assert.Equal(expected, result.Character);
        Assert.Empty(log);
    }

    public enum PlayerRequest
    {
        Advance,
        Enter,
        SettleFirst,
    }

    private Task<AdvanceResult> SendAsync(PlayerRequest request) => request switch
    {
        PlayerRequest.Advance => service.AdvanceAsync(AccountId, CancellationToken),
        PlayerRequest.Enter => service.EnterAsync(AccountId, CancellationToken),
        _ => service.SettleAsync(AccountId, CancellationToken),
    };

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
    // 盜賊物理是敏捷×1.0＋力量×0.6：力量 42 → 上限 37、下限 24，暴擊 36 一擊倒雪精
    [Fact]
    public async Task Advance_KeepsSkillsOfOtherJobs()
    {
        var character = await AddCharacterAsync(character => character with { JobId = "thief", Base = character.Base with { Strength = 42 } });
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
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, sword, CancellationToken);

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
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, await AddToBagAsync(character, "test-great-sword"), CancellationToken);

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
    // 1 秒只開打一場：HP 掉到 52.5 以下的下一回合開頭喝 test-supply（HP 50、SP 25），喝到倒下為止
    private async Task<Character> AddWeakCharacterAsync(int? agility = null, string? healthPotion = "test-supply", int? manaPotionPercent = null)
    {
        var character = await AddCharacterAsync(character => character with
        {
            Base = character.Base with { Strength = 0, Intelligence = 1, Agility = agility ?? 0 },
            BaseMaxManaPoints = 58,
            Settings = AdventureSettings.Default with
            {
                HealthPotionItemId = healthPotion,
                ManaPotionItemId = manaPotionPercent is null ? null : "test-supply",
                PotionManaPointsPercent = manaPotionPercent ?? 0,
            },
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
            await equipment.SetSlotAsync(character.Id, slot, await AddToBagAsync(character, itemId), CancellationToken);
        }
    }

    // 測試雪精必掉 test-supply，test-large-supply 沒有怪掉
    private Task<long> GivePotionsAsync(Character character, int quantity, string itemId = "test-supply") =>
        inventory.AddAsync(character.Id, TestItems.Entry(0, itemId, quantity), CancellationToken);

    private async Task<IReadOnlyList<(long Id, int Quantity)>> PotionStacksAsync(Character character, string itemId = "test-supply") =>
        [.. (await inventory.ListAsync(character.Id, CancellationToken)).Where(entry => entry.ItemId == itemId).Select(entry => (entry.Id, entry.Quantity))];

    // 規格 auto-potions「Potions are drunk from the bag, the health potion first」：從編號最小的那一疊開始扣，扣完的移除；事件的剩餘數量是背包的總數
    [Fact]
    public async Task Potions_are_taken_from_the_first_stacks_of_the_bag()
    {
        var character = await AddWeakCharacterAsync(healthPotion: "test-large-supply");
        await GivePotionsAsync(character, 1, "test-large-supply");
        var second = await GivePotionsAsync(character, 20, "test-large-supply");

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        var used = result.Summary.PotionsUsed;
        Assert.True(used > 1);
        Assert.Equal(Enumerable.Range(1, used).Select(count => 21 - count), result.Events.OfType<PotionEvent>().Select(potion => potion.Remaining));
        Assert.Equal([(second, 21 - used)], await PotionStacksAsync(character, "test-large-supply"));
    }

    // 情境「The bag runs out」：只有 1 瓶，第一次低於門檻喝掉，之後都沒得喝；那一疊離開背包，選擇保留
    [Fact]
    public async Task The_bag_runs_out()
    {
        var character = await AddWeakCharacterAsync(agility: 1);
        await GivePotionsAsync(character, 1);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(1, result.Summary.PotionsUsed);
        Assert.Empty(await PotionStacksAsync(character));
        Assert.Equal("test-supply", result.Character.Settings.HealthPotionItemId);
    }

    // 沒在看的時間連打好幾場也從同一個背包拿，數量逐場往下帶
    [Fact]
    public async Task Fights_settled_while_away_drink_from_the_same_bag()
    {
        var character = await AddWeakCharacterAsync(healthPotion: "test-large-supply");
        await GivePotionsAsync(character, 12, "test-large-supply");
        clock.Advance(TimeSpan.FromHours(1));

        var result = await service.EnterAsync(AccountId, CancellationToken);

        Assert.True(result.Summary.Fights > 1);
        Assert.Equal(12, result.Summary.PotionsUsed);
        Assert.Empty(await PotionStacksAsync(character, "test-large-supply"));
    }

    // 兩種都選同一種道具：喝掉的瓶數只扣一次
    [Fact]
    public async Task The_same_potion_chosen_twice_is_taken_once_per_drink()
    {
        var character = await AddWeakCharacterAsync(manaPotionPercent: 100);
        var stack = await GivePotionsAsync(character, 40);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.True(result.Summary.PotionsUsed > 0);
        var found = result.Events.OfType<RewardEvent>().SelectMany(reward => reward.Drops).Count(drop => drop.ItemId == "test-supply");
        Assert.Equal([(stack, 40 - result.Summary.PotionsUsed + found)], await PotionStacksAsync(character));
    }

    // 穿在身上的不算、沒選藥水就不喝，背包不動
    [Fact]
    public async Task Without_a_chosen_potion_the_bag_stays()
    {
        var character = await AddWeakCharacterAsync(healthPotion: null);
        var stack = await GivePotionsAsync(character, 5);

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal(0, result.Summary.PotionsUsed);
        Assert.Equal([(stack, 5)], await PotionStacksAsync(character));
    }

    // 選好的道具已從內容移除：當作沒選，冒險照常
    [Fact]
    public async Task A_chosen_potion_removed_from_the_content_is_not_drunk()
    {
        await AddWeakCharacterAsync(healthPotion: "removed-item");

        Assert.Equal(0, (await service.AdvanceAsync(AccountId, CancellationToken)).Summary.PotionsUsed);
    }

    [Fact]
    public async Task Advance_TakesNoPotion_WhenCharacterUpdateConflicts()
    {
        var character = await AddWeakCharacterAsync();
        var stack = await GivePotionsAsync(character, 1);
        inventory.Writes.Clear();
        repository.FailNextUpdate = true;
        clock.Advance(TimeSpan.FromSeconds(1));

        await Assert.ThrowsAsync<ConflictException>(() => service.AdvanceAsync(AccountId, CancellationToken));

        Assert.Empty(inventory.Writes);
        Assert.Equal([(stack, 1)], await PotionStacksAsync(character));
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
            repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, buffs, lodgings, new InMemoryAreaStarsRepository(), awayReports, Content, clock,
            new HookRandomFactory(() =>
            {
                missions.RemoveAsync(character.Id, "test-hunt", CancellationToken).GetAwaiter().GetResult();
                repository.UpdateAsync(character, CancellationToken).GetAwaiter().GetResult();
                log.Clear();
            }),
            unitOfWork, new CharacterSettlementGate(), new SilentSettlementLog());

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

    // 兩隻寵物、只有小雪攜帶：每場遭遇都帶小雪（寵物登場佔一個動作，場次數不在這裡比）
    [Fact]
    public async Task Advance_UsesCarriedPetOnly()
    {
        var character = await AddCharacterAsync();
        await pets.AddAsync(character.Id, TestPets.Create("小狼", "test-wolf", carried: false), CancellationToken);
        await pets.AddAsync(character.Id, TestPets.Create("小雪", "test-sprite", carried: true), CancellationToken);

        var result = await WatchAsync(20);

        var encounters = result.Events.OfType<EncounterEvent>().ToList();
        Assert.NotEmpty(encounters);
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

    // 攜帶中的寵物的物種已從內容移除：當作沒帶寵物，事件與完全沒有寵物的角色相同
    [Fact]
    public async Task Advance_WithCarriedPetOfRemovedSpeciesMatchesNoPets()
    {
        var character = await AddCharacterAsync();
        await pets.AddAsync(character.Id, TestPets.Create("小白", "removed-species", carried: true), CancellationToken);
        var baseline = new AdventureServiceTests();
        await baseline.AddCharacterAsync();

        var result = await WatchAsync(20);
        var expected = await baseline.WatchAsync(20);

        Assert.Equivalent(expected.Events, result.Events, strict: true);
    }

    // 規格 region-eggs「A win rolls no capture」：背包有選好的藥水 ×20、看著 20 秒 4 場勝場：沒有新寵物，也沒有寫寵物
    [Fact]
    public async Task Advance_CapturesNoPetsWithAChosenPotion()
    {
        var character = await AddCharacterAsync(character => character with { Settings = AdventureSettings.Default with { HealthPotionItemId = "test-supply" } });
        await GivePotionsAsync(character, 20);
        log.Clear();

        var result = await WatchAsync(20);

        Assert.Equal(4, result.Summary.Wins);
        Assert.Empty(await pets.ListAsync(character.Id, CancellationToken));
        Assert.DoesNotContain(log, entry => entry.StartsWith("pet:", StringComparison.Ordinal));
    }

    // 攜帶的寵物 HungerSince 1 小時前（超過 900 秒四次）：模擬之後擲 rand(8,12) = 8，只扣一次飽腹、親密度不變；獸欄的寵物不扣。
    // 寫入在角色之後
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
        Assert.Equal((5, 72, clock.UtcNow), (carried.Intimacy, carried.Satiety, carried.HungerSince));
        Assert.Equal(stabled with { Id = stabledId }, stored.Single(pet => pet.Id == stabledId));
        Assert.Equal([$"pet:update:{carriedId}"], log.Where(entry => entry.StartsWith("pet:update:", StringComparison.Ordinal)));
        Assert.True(log.IndexOf($"pet:update:{carriedId}") > log.IndexOf("update"));
        Assert.True(log.IndexOf($"pet:update:{carriedId}") > log.IndexOf($"pet:add:{carriedId}"));
    }

    // 規格 pets「Hunger lowers satiety only」：一個請求跑了好幾段，飢餓也只結算一次
    [Fact]
    public async Task Settle_SeveralPasses_TicksHungerOnce()
    {
        var character = await AddCharacterAsync();
        var id = await pets.AddAsync(character.Id, TestPets.Create() with { HungerSince = Start }, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(36_000));

        await service.SettleAsync(AccountId, CancellationToken);

        var pet = (await pets.ListAsync(character.Id, CancellationToken)).Single(pet => pet.Id == id);
        Assert.Equal((TestPets.Create().Satiety - 8, clock.UtcNow), (pet.Satiety, pet.HungerSince));
    }

    // 沒到 900 秒：不結算飢餓，飽腹與計時起點不變（打贏的場數照樣寫回親密度累計）
    [Fact]
    public async Task Advance_LeavesFedPetAlone()
    {
        var character = await AddCharacterAsync();
        await pets.AddAsync(character.Id, TestPets.Create() with { HungerSince = Start }, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(20));

        var result = await service.AdvanceAsync(AccountId, CancellationToken);

        var pet = (await pets.ListAsync(character.Id, CancellationToken)).Single();
        Assert.Equal((80, Start), (pet.Satiety, pet.HungerSince));
        Assert.Equal(result.Summary.Wins, pet.IntimacyWins);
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
        Assert.Equal([now.AddSeconds(-200), now.AddSeconds(-100), now], report.Recent.Select(fight => fight.At));
        Assert.All(report.Recent, fight => Assert.Equal(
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
            repository, proficiencies, skillBook, loadout, sharedInventory, sharedEquipment, missions, pets, mercenaries, buffs, lodgings, new InMemoryAreaStarsRepository(), awayReports, Content, clock,
            new ScriptedRandomFactory(), new InMemoryUnitOfWork(repository, proficiencies, sharedInventory, missions, pets, mercenaries, buffs), new CharacterSettlementGate(), new SilentSettlementLog());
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

        Assert.Equal("test-ore", Assert.Single(result.Mercenary!.Recent).Drops[^1]);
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

        Assert.Equal(["test-supply"], Assert.Single(result.Mercenary!.Recent).Drops);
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
        Assert.Single(report.Recent);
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

    // 推進讀到出擊中的合約與飢餓到期的攜帶寵物之後，玩家同時解僱了傭兵（刪除合約、角色版本 +1）：
    // 推進 409，飢餓、合約次數都不寫，合約也不會被重建
    [Fact]
    public async Task Advance_WritesNoCompanionState_WhenCharacterUpdateConflicts()
    {
        var character = await AddCharacterAsync();
        await pets.AddAsync(character.Id, TestPets.Create() with { HungerSince = Start.AddHours(-1) }, CancellationToken);
        var petsBefore = await pets.ListAsync(character.Id, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(20));
        await DeployMercenaryAsync(character, remaining: 10, clock.UtcNow.AddSeconds(-200));
        var advance = new AdventureService(
            repository, proficiencies, skillBook, loadout, inventory, equipment, missions, pets, mercenaries, buffs, lodgings, new InMemoryAreaStarsRepository(), awayReports, Content, clock,
            new HookRandomFactory(() =>
            {
                mercenaries.RemoveAsync(character.Id, CancellationToken).GetAwaiter().GetResult();
                repository.UpdateAsync(character, CancellationToken).GetAwaiter().GetResult();
                log.Clear();
            }),
            unitOfWork, new CharacterSettlementGate(), new SilentSettlementLog());

        await Assert.ThrowsAsync<ConflictException>(() => advance.AdvanceAsync(AccountId, CancellationToken));

        Assert.DoesNotContain(log, entry => entry.StartsWith("pet:", StringComparison.Ordinal) || entry.StartsWith("mercenary:", StringComparison.Ordinal));
        Assert.Null(await mercenaries.FindAsync(character.Id, CancellationToken));
        Assert.Equal(petsBefore, await pets.ListAsync(character.Id, CancellationToken));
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
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, await AddToBagAsync(character, "test-burst-blade"), CancellationToken);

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
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, await AddToBagAsync(character, "test-burst-blade"), CancellationToken);

        var inactive = await advance.AdvanceAsync(AccountId, CancellationToken);
        var stored = (await repository.FindByAccountAsync(AccountId, CancellationToken))!;
        await repository.UpdateAsync(stored with { Base = stored.Base with { Strength = 30 } }, CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(7));
        var active = await advance.AdvanceAsync(AccountId, CancellationToken);

        Assert.Empty(inactive.Events.OfType<SkillEvent>());
        Assert.Contains(active.Events.OfType<SkillEvent>(), cast => cast.SkillName == "爆氣");
    }

    // 規格 job-bonuses「Inactive equipment」：爆氣刃需求力量 30，力量 29 時失效。離線 60 秒，第一場沒發動、打完升級後力量達標，
    // 同一次結算接著的每一場都發動
    [Fact]
    public async Task 結算中升級讓武器恢復有效後的戰鬥就發動附帶技能()
    {
        var content = ContentWith(("items.json", items => NodeOf(items, "test-burst-blade")["requires"] = new JsonObject { ["strength"] = 30 }));
        var character = await AddCharacterAsync(hero => hero with { Base = hero.Base with { Strength = 29 }, Experience = 999 });
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, await AddToBagAsync(character, "test-burst-blade"), CancellationToken);
        clock.Advance(TimeSpan.FromSeconds(60));

        var result = await ServiceWith(content).SettleAsync(AccountId, CancellationToken);

        Assert.Equal(1, result.Summary.LevelsGained);
        Assert.True(result.Summary.Fights > 1);
        Assert.Equal(result.Summary.Fights - 1, result.Summary.SkillsCast);
    }

    // 傭兵代打造成的升級也一樣：接著開的那一場，爆氣刃已經恢復有效
    [Fact]
    public async Task 傭兵代打升級讓武器恢復有效後的冒險就發動附帶技能()
    {
        var content = ContentWith(("items.json", items => NodeOf(items, "test-burst-blade")["requires"] = new JsonObject { ["strength"] = 30 }));
        var character = await AddCharacterAsync(hero => hero with { Base = hero.Base with { Strength = 29 }, Experience = 999 });
        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Weapon, await AddToBagAsync(character, "test-burst-blade"), CancellationToken);
        await DeployMercenaryAsync(character, 3, clock.UtcNow);

        var result = await ServiceWith(content).AdvanceAsync(AccountId, CancellationToken);

        Assert.Equal((1, 1), (result.Mercenary!.LevelsGained, result.Summary.Fights));
        Assert.Contains(result.Events.OfType<SkillEvent>(), cast => cast.SkillName == "爆氣");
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
