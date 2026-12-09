using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

public class AdventureEndpointsTests(MySqlDatabaseFixture database)
{

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<HttpClient> CreateClientWithCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var created = await client.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody($"行者{Random.Shared.Next(100000, 999999)}"), CancellationToken);
        created.EnsureSuccessStatusCode();
        return client;
    }

    private static async Task<JsonElement> AdvanceAsync(HttpClient client)
    {
        var response = await client.PostAsync("/api/adventure/advance", null, CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    // 經驗差 1 就升級：第一場的獎勵讓角色升一級，事件帶這一級的 HP、SP 上限成長（測試戰士 40～60、2～4）
    [Fact]
    public async Task Advance_LevelUpEventCarriesHealthAndManaGrowth()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with { Experience = character.NextLevelExperience });
        factory.Clock.Advance(TimeSpan.FromSeconds(30));

        var levelUp = EventsOfType(await AdvanceAsync(client), "levelUp")[0];

        Assert.InRange(levelUp.GetProperty("maxHealthPointsGrowth").GetInt32(), 40, 60);
        Assert.InRange(levelUp.GetProperty("maxManaPointsGrowth").GetInt32(), 2, 4);
    }

    // 設計「API 欄位」：levelUp 事件帶這一級加到現職的熟練度；新戰士沒有加成 → 400，摘要的 proficiency 是這次的合計
    [Fact]
    public async Task 升級事件帶熟練度()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with { Experience = character.NextLevelExperience });
        factory.Clock.Advance(TimeSpan.FromSeconds(30));

        var body = await AdvanceAsync(client);

        var levelUps = EventsOfType(body, "levelUp");
        Assert.All(levelUps, levelUp => Assert.Equal(400, levelUp.GetProperty("proficiency").GetInt64()));
        Assert.Equal(400L * levelUps.Count, body.GetProperty("summary").GetProperty("proficiency").GetInt64());
    }

    // 規格 game-api-contract「A level-up event that completes the job」：戰士 49,800（Lv 4，合計 50,000），經驗差兩級，
    // 第一場勝場連升兩級 → 第一個事件加 200、4 → 5、帶不屈，第二個加 0、5 → 5、沒有名稱，兩個都帶職業名（測試內容叫測試戰士）
    [Fact]
    public async Task 升級事件帶職業與熟練度等級()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddWarriorProficiencyAsync(factory, client, 49_800);
        await UpdateCharacterAsync(factory, client, character => character with
        {
            Experience = character.NextLevelExperience + ExperienceCurve.NextLevelExperienceFor(2),
        });
        factory.Clock.Advance(TimeSpan.FromSeconds(15));

        var body = await AdvanceAsync(client);

        var levelUps = EventsOfType(body, "levelUp").Take(2).Select(levelUp => (
            levelUp.GetProperty("proficiency").GetInt64(),
            levelUp.GetProperty("jobName").GetString(),
            levelUp.GetProperty("proficiencyLevelBefore").GetInt32(),
            levelUp.GetProperty("proficiencyLevelAfter").GetInt32(),
            levelUp.GetProperty("masterySkillName").GetString()));
        Assert.Equal([(200L, "測試戰士", 4, 5, "不屈"), (0L, "測試戰士", 5, 5, null)], levelUps);
    }

    // 規格 level-up-popup「Three levels in one offline settlement」：經驗剛好填滿三級，第一場勝場就連升三級（在事件窗口之前）；
    // 回報的等級、成長是結算前後角色的差，熟練度等於摘要的熟練度
    [Fact]
    public async Task 升三級的回報等於角色前後的差()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with
        {
            Experience = character.NextLevelExperience + ExperienceCurve.NextLevelExperienceFor(2) + ExperienceCurve.NextLevelExperienceFor(3),
        });
        var before = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        factory.Clock.Advance(TimeSpan.FromMinutes(2));

        var body = await (await client.PostAsync("/api/adventure/offline", null, CancellationToken)).Content.ReadFromJsonAsync<JsonElement>(CancellationToken);

        var after = body.GetProperty("character");
        var levelUp = body.GetProperty("levelUp");
        var summary = body.GetProperty("summary");
        Assert.True(summary.GetProperty("levelsGained").GetInt32() >= 3);
        Assert.Equal(
            (before.GetProperty("level").GetInt32(), after.GetProperty("level").GetInt32()),
            (levelUp.GetProperty("levelBefore").GetInt32(), levelUp.GetProperty("levelAfter").GetInt32()));
        Assert.Equal(summary.GetProperty("levelsGained").GetInt32(), levelUp.GetProperty("levelAfter").GetInt32() - levelUp.GetProperty("levelBefore").GetInt32());
        Assert.Equal(summary.GetProperty("proficiency").GetInt64(), levelUp.GetProperty("proficiency").GetInt64());
        foreach (var stat in new[] { "strength", "intelligence", "agility", "spirit" })
        {
            Assert.Equal(
                after.GetProperty("baseStats").GetProperty(stat).GetInt32() - before.GetProperty("baseStats").GetProperty(stat).GetInt32(),
                levelUp.GetProperty("growth").GetProperty(stat).GetInt32());
        }

        Assert.Equal(
            after.GetProperty("baseMaxHealthPoints").GetInt32() - before.GetProperty("baseMaxHealthPoints").GetInt32(),
            levelUp.GetProperty("maxHealthPointsGrowth").GetInt32());
        Assert.Equal(
            after.GetProperty("baseMaxManaPoints").GetInt32() - before.GetProperty("baseMaxManaPoints").GetInt32(),
            levelUp.GetProperty("maxManaPointsGrowth").GetInt32());
        Assert.Equal(
            ("warrior", after.GetProperty("jobName").GetString(), 0, JsonValueKind.Null),
            (levelUp.GetProperty("jobId").GetString(), levelUp.GetProperty("jobName").GetString(),
                levelUp.GetProperty("proficiencyLevelBefore").GetInt32(), levelUp.GetProperty("masterySkillName").ValueKind));
    }

    // 規格 level-up-popup「No level gained」：沒升級是 null
    [Fact]
    public async Task 沒升級的回報是null()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with { NextLevelExperience = 1_000_000_000 });
        factory.Clock.Advance(TimeSpan.FromSeconds(30));

        var body = await AdvanceAsync(client);

        Assert.Equal(JsonValueKind.Null, body.GetProperty("levelUp").ValueKind);
    }

    [Fact]
    public async Task Advance_AfterFifteenSeconds_ReturnsEventsAndPersistsGains()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 50 });
        factory.Clock.Advance(TimeSpan.FromSeconds(15));

        var body = await AdvanceAsync(client);

        // Hp 50 低於自動住宿門檻，先住宿 10 秒再開打
        var events = body.GetProperty("events").EnumerateArray().ToList();
        Assert.Equal("rest", events[0].GetProperty("type").GetString());
        Assert.False(events[0].GetProperty("defeated").GetBoolean());
        Assert.Equal("encounter", events[1].GetProperty("type").GetString());
        Assert.Contains(events, battleEvent => battleEvent.GetProperty("type").GetString() == "round");
        Assert.Contains(events, battleEvent => battleEvent.GetProperty("type").GetString() == "attack");
        Assert.True(body.GetProperty("eventsCoverAll").GetBoolean());
        var summary = body.GetProperty("summary");
        Assert.True(summary.GetProperty("fights").GetInt32() >= 1);
        Assert.Equal(
            events.Count(battleEvent => battleEvent.GetProperty("type").GetString() == "encounter"),
            summary.GetProperty("fights").GetInt32());

        var character = body.GetProperty("character");
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(character.ToString(), me.ToString());
    }

    // 新角色先住宿 10 秒再開打；不用住宿的一場打完後有間隔事件（等 5 秒），下一個遭遇就在它之後 5 秒
    [Fact]
    public async Task Advance_reports_the_interval_before_the_next_fight()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(30));

        var body = await AdvanceAsync(client);

        var events = body.GetProperty("events").EnumerateArray().ToList();
        var interval = events.FindIndex(battleEvent => battleEvent.GetProperty("type").GetString() == "interval");
        Assert.True(interval >= 0);
        Assert.Equal(5, events[interval].GetProperty("waitSeconds").GetDouble());
        var next = events.Skip(interval + 1).First(battleEvent => battleEvent.GetProperty("type").GetString() is "encounter" or "npc");
        Assert.Equal(events[interval].GetProperty("atSeconds").GetDouble() + 5, next.GetProperty("atSeconds").GetDouble(), 9);
    }

    // 10 秒都在事件窗口內，每次住宿都有事件；新角色一開始就先住宿
    [Fact]
    public async Task Advance_SummaryIncludesRestCounts()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(10));

        var body = await AdvanceAsync(client);

        var summary = body.GetProperty("summary");
        Assert.Equal(EventsOfType(body, "rest").Count, summary.GetProperty("rests").GetInt32());
        Assert.Equal(JsonValueKind.Number, summary.GetProperty("restCost").ValueKind);
        Assert.Equal(JsonValueKind.Number, summary.GetProperty("restPenalties").ValueKind);
    }

    private static async Task<JsonElement> OfflineAsync(HttpClient client)
    {
        var response = await client.PostAsync("/api/adventure/offline", null, CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    // 離開一小時：回應有 advance 的全部欄位，另外帶離開期間報告
    [Fact]
    public async Task Offline_AfterAnHour_ReturnsAdvanceFieldsAndOfflineReport()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(3600));

        var body = await OfflineAsync(client);

        Assert.NotEmpty(EventsOfType(body, "encounter"));
        // 摘要算進整個小時，遠多於 30 秒事件窗口裡的幾場
        Assert.True(body.GetProperty("summary").GetProperty("fights").GetInt32() > 100);
        var offline = body.GetProperty("offline");
        Assert.Equal(3600, offline.GetProperty("awaySeconds").GetInt64());
        Assert.False(offline.GetProperty("capped").GetBoolean());
        Assert.Equal(1, offline.GetProperty("levelBefore").GetInt32());
        Assert.Equal(JsonValueKind.Number, offline.GetProperty("discardedItems").ValueKind);
        foreach (var name in new[] { "items", "missions", "captured" })
        {
            Assert.Equal(JsonValueKind.Array, offline.GetProperty(name).ValueKind);
        }

        Assert.NotEmpty(offline.GetProperty("items").EnumerateArray());
        var item = offline.GetProperty("items")[0];
        Assert.True(item.GetProperty("quantity").GetInt32() > 0);
        Assert.False(string.IsNullOrEmpty(item.GetProperty("itemId").GetString()));
        Assert.False(string.IsNullOrEmpty(item.GetProperty("name").GetString()));
    }

    // offline 的頂層欄位＝advance 的全部頂層欄位＋offline；advance 多了欄位而 offline 沒跟上時這條會失敗
    [Fact]
    public async Task Offline_HasEveryTopLevelFieldOfAdvance()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(10));

        static List<string> FieldsOf(JsonElement body) => body.EnumerateObject().Select(property => property.Name).Order(StringComparer.Ordinal).ToList();
        var offline = FieldsOf(await OfflineAsync(client));
        var advance = FieldsOf(await AdvanceAsync(client));

        Assert.Equal(advance.Append("offline").Order(StringComparer.Ordinal), offline);
    }

    // 同一刻打兩次：第二次沒有任何時間可以結算（上一場打完的時刻在現在之後）
    [Fact]
    public async Task Offline_TwiceAtTheSameMoment_ReturnsEmptyOffline()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(10));
        await OfflineAsync(client);

        var body = await OfflineAsync(client);

        Assert.Empty(body.GetProperty("events").EnumerateArray());
        Assert.Equal(0, body.GetProperty("summary").GetProperty("fights").GetInt32());
        var offline = body.GetProperty("offline");
        Assert.Equal((0L, false), (offline.GetProperty("awaySeconds").GetInt64(), offline.GetProperty("capped").GetBoolean()));
        Assert.Equal(body.GetProperty("character").GetProperty("level").GetInt32(), offline.GetProperty("levelBefore").GetInt32());
        Assert.Equal(0, offline.GetProperty("discardedItems").GetInt32());
        Assert.All(new[] { "items", "missions", "captured" }, name => Assert.Empty(offline.GetProperty(name).EnumerateArray()));
    }

    [Fact]
    public async Task Offline_WithoutCharacter_Returns404CharacterNotFound()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.PostAsync("/api/adventure/offline", null, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(["CHARACTER_NOT_FOUND"], await response.ReadReasonsAsync());
    }

    private static async Task UpdateCharacterAsync(EndlessBattleApiFactory factory, HttpClient client, Func<Character, Character> change)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
        var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        await characters.UpdateAsync(change(character!), CancellationToken);
    }

    // 倒下（HP 0）：1 秒時的推進結算 0 秒起住宿 20 秒
    private static async Task<HttpClient> DefeatedAndSettledAsync(EndlessBattleApiFactory factory)
    {
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 0, LastSettledAt = factory.Clock.UtcNow });
        factory.Clock.Advance(TimeSpan.FromSeconds(1));
        await AdvanceAsync(client);
        return client;
    }

    // 規格 Entering during a rest after a defeat：8 秒時進冒險頁，沒有事件、剩 12 秒、等待是那段倒下後的住宿
    [Fact]
    public async Task Offline_DuringTheRestAfterADefeat_ReportsTheRest()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await DefeatedAndSettledAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(7));

        var body = await OfflineAsync(client);

        Assert.Empty(body.GetProperty("events").EnumerateArray());
        Assert.Equal(12, body.GetProperty("waitSecondsLeft").GetDouble(), 9);
        var wait = body.GetProperty("waitEvent");
        Assert.Equal("rest", wait.GetProperty("type").GetString());
        Assert.True(wait.GetProperty("defeated").GetBoolean());
        Assert.Equal(20, wait.GetProperty("waitSeconds").GetDouble());
    }

    // 規格 Advancing during the wait between fights：不住宿的一場打完後等 5 秒；間隔開始後 2 秒推進，剩 3 秒、等待是那個間隔
    [Fact]
    public async Task Advance_DuringTheInterval_ReportsTheInterval()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with
        {
            LastSettledAt = factory.Clock.UtcNow,
            Settings = character.Settings with { RestHealthPointsPercent = AdventureSettings.Skip, RestManaPointsPercent = AdventureSettings.Skip },
        });
        factory.Clock.Advance(TimeSpan.FromSeconds(1));
        var settled = await AdvanceAsync(client);
        var interval = EventsOfType(settled, "interval").Single();
        factory.Clock.Advance(TimeSpan.FromSeconds(interval.GetProperty("atSeconds").GetDouble() + 2 - 1));

        var body = await AdvanceAsync(client);

        Assert.Empty(body.GetProperty("events").EnumerateArray());
        Assert.Equal(3, body.GetProperty("waitSecondsLeft").GetDouble(), 6);
        var wait = body.GetProperty("waitEvent");
        Assert.Equal("interval", wait.GetProperty("type").GetString());
        Assert.Equal(5, wait.GetProperty("waitSeconds").GetDouble());
    }

    // 有事件的回應：等待是這次事件收尾的那一個
    [Fact]
    public async Task Advance_WithEvents_ReportsTheirClosingWait()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 0, LastSettledAt = factory.Clock.UtcNow });
        factory.Clock.Advance(TimeSpan.FromSeconds(1));

        var body = await AdvanceAsync(client);

        var events = body.GetProperty("events").EnumerateArray().ToList();
        Assert.Equal(events[^1].ToString(), body.GetProperty("waitEvent").ToString());
        Assert.Equal(19, body.GetProperty("waitSecondsLeft").GetDouble(), 6);
    }

    // 規格 No wait left：倒下後的住宿在 20 秒走完，那一刻推進沒有事件，剩 0 秒、沒有等待
    [Fact]
    public async Task Advance_AfterTheWaitEnded_ReportsNoWait()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await DefeatedAndSettledAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(19));

        var body = await AdvanceAsync(client);

        Assert.Empty(body.GetProperty("events").EnumerateArray());
        Assert.Equal(0, body.GetProperty("waitSecondsLeft").GetDouble());
        Assert.Equal(JsonValueKind.Null, body.GetProperty("waitEvent").ValueKind);
    }

    // 規格 A character from before this change：沒有存下的等待、離結算時刻還有 3 秒
    [Fact]
    public async Task Advance_WithoutAStoredWait_ReportsOnlyTheSecondsLeft()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with
        {
            LastSettledAt = factory.Clock.UtcNow.AddSeconds(3),
            SavedWait = SavedWait.None,
        });

        var body = await AdvanceAsync(client);

        Assert.Empty(body.GetProperty("events").EnumerateArray());
        Assert.Equal(3, body.GetProperty("waitSecondsLeft").GetDouble(), 6);
        Assert.Equal(JsonValueKind.Null, body.GetProperty("waitEvent").ValueKind);
    }

    // 離開期間報告只有 offline 會回
    [Fact]
    public async Task Advance_HasNoOfflineField()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(3600));

        var body = await AdvanceAsync(client);

        Assert.True(body.TryGetProperty("summary", out _));
        Assert.False(body.TryGetProperty("offline", out _));
    }

    // 規格「Attack events carry one entry per part」：每份有種類、命中、暴擊、抵抗與傷害，合計是事件的 damage；戰士只有一份物理
    [Fact]
    public async Task Advance_AttackEventsCarryParts()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(30));

        var body = await AdvanceAsync(client);

        var playerAttacks = EventsOfType(body, "attack")
            .Where(attack => attack.GetProperty("attacker").GetString() == "Player" && !attack.GetProperty("stunned").GetBoolean())
            .ToList();
        Assert.NotEmpty(playerAttacks);
        Assert.All(playerAttacks, attack =>
        {
            var part = Assert.Single(attack.GetProperty("parts").EnumerateArray());
            Assert.Equal("Physical", part.GetProperty("kind").GetString());
            Assert.Equal(JsonValueKind.False, part.GetProperty("resisted").ValueKind);
            Assert.True(part.TryGetProperty("hit", out _));
            Assert.True(part.TryGetProperty("critical", out _));
            Assert.Equal(attack.GetProperty("damage").GetInt32(), part.GetProperty("damage").GetInt32());
            Assert.DoesNotContain(new[] { "kind", "hit", "critical" }, name => attack.TryGetProperty(name, out _));
        });
    }

    [Fact]
    public async Task Advance_EventsUseCompleteNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        // Hp 50 低於自動住宿門檻，才會有住宿事件
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 50 });
        factory.Clock.Advance(TimeSpan.FromSeconds(30));

        var body = await AdvanceAsync(client);

        var encounter = EventsOfType(body, "encounter")[0];
        foreach (var name in new[]
                 {
                     "monsterHealthPoints", "monsterMaxHealthPoints", "playerHealthPoints", "playerMaxHealthPoints", "playerManaPoints",
                     "playerMaxManaPoints",
                 })
        {
            Assert.True(encounter.TryGetProperty(name, out _), name);
        }

        Assert.All(EventsOfType(body, "attack"), attack => Assert.True(attack.TryGetProperty("targetHealthPointsAfter", out _)));
        var reward = EventsOfType(body, "reward")[0];
        Assert.True(reward.TryGetProperty("experience", out _));
        Assert.False(reward.TryGetProperty("jobExperience", out _));
        Assert.True(EventsOfType(body, "rest")[0].TryGetProperty("experiencePenalty", out _));
        var summary = body.GetProperty("summary");
        Assert.True(summary.TryGetProperty("experience", out _));
        Assert.True(summary.TryGetProperty("proficiency", out _));
        Assert.False(summary.TryGetProperty("jobExperience", out _));
        var abbreviated = new[] { "monsterHp", "playerHp", "playerSp", "targetHpAfter", "exp", "jobExp", "expPenalty" };
        Assert.All(
            body.GetProperty("events").EnumerateArray().Append(summary),
            element => Assert.DoesNotContain(abbreviated, name => element.TryGetProperty(name, out _)));
    }

    // 名稱照內容檔：遭遇的每隻怪物都帶著內容裡的名字
    [Fact]
    public async Task Advance_EncounterCarriesMonsterName()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(20));

        var body = await AdvanceAsync(client);

        var encounters = EventsOfType(body, "encounter");
        Assert.NotEmpty(encounters);
        Assert.All(encounters, encounter => Assert.Equal(
            TestGameContent.Instance.GetMonster(encounter.GetProperty("monsterId").GetString()!).Name,
            encounter.GetProperty("monsterName").GetString()));
    }

    private static List<JsonElement> EventsOfType(JsonElement body, string type) => body.GetProperty("events").EnumerateArray()
        .Where(battleEvent => battleEvent.GetProperty("type").GetString() == type)
        .ToList();

    // 走 API 學習（只花金幣）與裝備；新角色 HP、SP 是滿的，第一場開頭就施放 burst（耗 5）。
    // 只推進 2 秒：沒穿裝備防禦 0，打久了會住宿回滿 SP，看不出消耗
    [Fact]
    public async Task Advance_UsesEquippedSkills()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        // 沒穿裝備物理護甲 0，測試雪精兩下就打倒新角色、倒下回城會補滿 SP；把 HP 拉高，SP 才看得出技能的消耗
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 5000, BaseMaxHealthPoints = 5000 });
        (await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "burst" }, CancellationToken)).EnsureSuccessStatusCode();
        (await client.PutAsJsonAsync("/api/skills/slots", new { slots = new[] { new { slot = 1, skillId = "burst" } } }, CancellationToken))
            .EnsureSuccessStatusCode();
        factory.Clock.Advance(TimeSpan.FromSeconds(2));

        var body = await AdvanceAsync(client);

        var casts = EventsOfType(body, "skill");
        Assert.NotEmpty(casts);
        Assert.All(casts, cast => Assert.Equal("burst", cast.GetProperty("skillId").GetString()));
        Assert.Equal(casts.Count, body.GetProperty("summary").GetProperty("skillsCast").GetInt32());
        var result = body.GetProperty("character");
        Assert.True(result.GetProperty("manaPoints").GetInt32() < result.GetProperty("stats").GetProperty("maxManaPoints").GetInt32());
    }

    [Fact]
    public async Task Advance_WithoutSkills_StillWorks()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(20));

        var body = await AdvanceAsync(client);

        Assert.NotEmpty(EventsOfType(body, "encounter"));
        Assert.Empty(EventsOfType(body, "skill"));
        Assert.Equal(0, body.GetProperty("summary").GetProperty("skillsCast").GetInt32());
    }

    // 兩個測試戰士，一個力量改成 40（另一個是建角的 15）：同樣的種子，力量高的最大一擊比較重
    [Fact]
    public async Task Advance_UsesCharacterStats()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var strong = await factory.CreateAuthenticatedClientAsync();
        var weak = await factory.CreateAuthenticatedClientAsync();
        (await strong.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody($"力士{Random.Shared.Next(100000, 999999)}", jobId: "warrior"))).EnsureSuccessStatusCode();
        (await weak.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody($"弱士{Random.Shared.Next(100000, 999999)}", jobId: "warrior"))).EnsureSuccessStatusCode();
        await UpdateCharacterAsync(factory, strong, character => character with { Base = character.Base with { Strength = 40 } });
        // 新角色先住宿 10 秒，15 秒才打得到第一場
        factory.Clock.Advance(TimeSpan.FromSeconds(15));

        var strongBody = await AdvanceAsync(strong);
        var weakBody = await AdvanceAsync(weak);

        Assert.True(MaxPlayerDamage(strongBody) > MaxPlayerDamage(weakBody));
    }

    private static int MaxPlayerDamage(JsonElement body) => body.GetProperty("events").EnumerateArray()
        .Where(battleEvent => battleEvent.GetProperty("type").GetString() == "attack"
            && string.Equals(battleEvent.GetProperty("attacker").GetString(), "player", StringComparison.OrdinalIgnoreCase))
        .Max(battleEvent => battleEvent.GetProperty("damage").GetInt32());

    [Fact]
    public async Task Advance_ReturnsNothing_WhenClockIsBehindLastSettlement()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(-5));

        var body = await AdvanceAsync(client);

        Assert.Empty(body.GetProperty("events").EnumerateArray());
        Assert.Equal(0, body.GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.Equal(0, body.GetProperty("summary").GetProperty("experience").GetInt64());
    }

    // 離線 6 小時：上萬場一次算完；事件只含最後 30 秒開始的場次，結算到最後一場打完，馬上再推進是空的
    [Fact]
    public async Task Advance_SixHours_ReturnsSummaryQuickly()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var created = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        factory.Clock.Advance(TimeSpan.FromHours(6));

        var stopwatch = Stopwatch.StartNew();
        var body = await AdvanceAsync(client);
        stopwatch.Stop();

        Assert.True(stopwatch.ElapsedMilliseconds < 2000, $"推進花了 {stopwatch.ElapsedMilliseconds} ms");
        const double totalSeconds = 6 * 3600;
        var events = body.GetProperty("events").EnumerateArray().ToList();
        Assert.NotEmpty(events);
        Assert.All(events, battleEvent => Assert.True(battleEvent.GetProperty("atSeconds").GetDouble() >= totalSeconds - 30));
        Assert.False(body.GetProperty("eventsCoverAll").GetBoolean());
        var summary = body.GetProperty("summary");
        Assert.True(summary.GetProperty("fights").GetInt32() > 1000);
        Assert.True(summary.GetProperty("levelsGained").GetInt32() > 0);
        Assert.True(body.GetProperty("character").GetProperty("level").GetInt32() > 1);
        string[] baseStats = ["strength", "intelligence", "agility", "spirit"];
        var statsBefore = created.GetProperty("stats");
        var statsAfter = body.GetProperty("character").GetProperty("stats");
        Assert.Contains(baseStats, stat => statsAfter.GetProperty(stat).GetInt32() > statsBefore.GetProperty(stat).GetInt32());

        // 回應不含 lastSettledAt：馬上再推進是空的 → 已結算到現在之後；再過 60 秒有新的一場 → 結算點不晚於現在 + 60 秒
        var immediatelyAfter = await AdvanceAsync(client);
        Assert.Empty(immediatelyAfter.GetProperty("events").EnumerateArray());
        factory.Clock.Advance(TimeSpan.FromSeconds(60));
        var minuteLater = await AdvanceAsync(client);
        Assert.Contains(minuteLater.GetProperty("events").EnumerateArray(), battleEvent => battleEvent.GetProperty("type").GetString() is "encounter" or "rest");
    }

    // 規格 job-proficiency-levels「One level in a battle」：經驗差 1 就升級，第一場勝場升一級；60 秒內的經驗不夠升第二級。
    // 現職戰士加 400，摘要的熟練度也是 400
    [Theory]
    [InlineData(0, 400, 400)]
    // 「Proficiency points stop at the total of the five costs」：49,990 只加到 50,000
    [InlineData(49_990, 10, 50_000)]
    // 「Nothing is added at the total」：已經 50,000 時升級加 0
    [InlineData(50_000, 0, 50_000)]
    public async Task Advance_LevelUpAddsProficiencyUpToTheTotal(long before, long added, long after)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        if (before > 0)
        {
            await AddWarriorProficiencyAsync(factory, client, before);
        }

        await UpdateCharacterAsync(factory, client, character => character with { Experience = character.NextLevelExperience });
        factory.Clock.Advance(TimeSpan.FromSeconds(60));

        var body = await AdvanceAsync(client);

        Assert.Equal(1, body.GetProperty("summary").GetProperty("levelsGained").GetInt32());
        Assert.Equal(added, body.GetProperty("summary").GetProperty("proficiency").GetInt64());
        Assert.Equal(after, (await WarriorProficiencyAsync(client)).GetProperty("proficiency").GetInt64());
    }

    // 規格 job-proficiency-levels「A battle without a level-up」：60 秒的勝場都沒升級 → 熟練度不變
    [Fact]
    public async Task Advance_BattlesWithoutALevelUpAddNoProficiency()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddWarriorProficiencyAsync(factory, client, 1_000);
        await UpdateCharacterAsync(factory, client, character => character with { NextLevelExperience = 1_000_000_000 });
        factory.Clock.Advance(TimeSpan.FromSeconds(60));

        var body = await AdvanceAsync(client);

        Assert.True(body.GetProperty("summary").GetProperty("wins").GetInt32() > 0);
        Assert.Equal(0, body.GetProperty("summary").GetProperty("levelsGained").GetInt32());
        Assert.Equal(0, body.GetProperty("summary").GetProperty("proficiency").GetInt64());
        Assert.Equal(1_000, (await WarriorProficiencyAsync(client)).GetProperty("proficiency").GetInt64());
    }

    private static async Task AddWarriorProficiencyAsync(EndlessBattleApiFactory factory, HttpClient client, long proficiency)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>()
            .AddAsync(character!.Id, "warrior", proficiency, CancellationToken);
    }

    private static async Task<JsonElement> WarriorProficiencyAsync(HttpClient client)
    {
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        return me.GetProperty("jobProficiency").EnumerateArray().Single(job => job.GetProperty("jobId").GetString() == "warrior");
    }

    // 接取 test-hunt（擊敗測試雪精 ×3）後推進 20 秒：進度事件以 "mission" 為 discriminator 序列化，摘要帶 missionKills
    [Fact]
    public async Task Advance_SerializesMissionProgress()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        (await client.PostAsJsonAsync("/api/missions/accept", new { missionId = "test-hunt" }, CancellationToken)).EnsureSuccessStatusCode();
        factory.Clock.Advance(TimeSpan.FromSeconds(20));

        var body = await AdvanceAsync(client);

        var progress = EventsOfType(body, "mission");
        Assert.NotEmpty(progress);
        Assert.All(progress, mission => Assert.Equal(
            ("test-hunt", "測試討伐", "test-sprite", 3),
            (mission.GetProperty("missionId").GetString(), mission.GetProperty("title").GetString(),
                mission.GetProperty("monsterId").GetString(), mission.GetProperty("required").GetInt32())));
        Assert.Equal(Enumerable.Range(1, progress.Count), progress.Select(mission => mission.GetProperty("progress").GetInt32()));
        Assert.True(body.GetProperty("eventsCoverAll").GetBoolean());
        Assert.Equal(progress.Count, body.GetProperty("summary").GetProperty("missionKills").GetInt32());
    }

    [Fact]
    public async Task Advance_NpcEncounter_SavesProgress()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        // 防禦只看裝備：沒穿裝備會被測試寒狼一擊打倒，固定種子下每次推進都重複同一段；把 HP 拉高讓冒險往下走
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 5000, BaseMaxHealthPoints = 5000 });
        (await client.PostAsJsonAsync("/api/missions/accept", new { missionId = "test-npc-visit" }, CancellationToken)).EnsureSuccessStatusCode();
        factory.Clock.Advance(TimeSpan.FromMinutes(10));

        var body = await AdvanceAsync(client);

        Assert.Equal(1, body.GetProperty("summary").GetProperty("missionKills").GetInt32());
        var board = await client.GetFromJsonAsync<JsonElement>("/api/missions", CancellationToken);
        var mission = board.GetProperty("active").EnumerateArray().Single(entry => entry.GetProperty("id").GetString() == "test-npc-visit");
        Assert.Equal(1, mission.GetProperty("kills").EnumerateArray().Single().GetProperty("progress").GetInt32());
        Assert.True(mission.GetProperty("ready").GetBoolean());
    }

    // 技能不足時擊殺滿了也不能回報，戰報要知道；Lv2 剛好達標
    [Theory]
    [InlineData(0, true)]
    [InlineData(2, false)]
    public async Task Advance_MissionEvent_ReportsSkillTooLow(int learned, bool tooLow)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        if (learned > 0)
        {
            var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
            using var scope = factory.Services.CreateScope();
            var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
                .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>()
                .UpsertAsync(character!.Id, new LearnedSkill("burst", learned), CancellationToken);
        }

        (await client.PostAsJsonAsync("/api/missions/accept", new { missionId = "test-skill-gate" }, CancellationToken)).EnsureSuccessStatusCode();
        JsonElement? progress = null;
        for (var attempt = 0; attempt < 60 && progress is null; attempt++)
        {
            factory.Clock.Advance(TimeSpan.FromSeconds(10));
            var found = EventsOfType(await AdvanceAsync(client), "mission");
            progress = found.Count > 0 ? found[0] : null;
        }

        Assert.NotNull(progress);
        Assert.True(progress.Value.GetProperty("completed").GetBoolean());
        Assert.Equal(tooLow, progress.Value.GetProperty("skillTooLow").GetBoolean());
    }

    // 剛接取就遇到 NPC 的那批事件：npc 以 "npc" 為 discriminator 序列化，帶名稱與訊息。
    // 每次推進都從同一個種子開始擲骰，一次推進 30 秒（仍在事件窗口內）才打得到好幾場、輪得到信使
    [Fact]
    public async Task Advance_SerializesNpcEncounter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        // 防禦只看裝備：沒穿裝備會被測試寒狼一擊打倒，固定種子下每次推進都重複同一段；把 HP 拉高讓冒險往下走
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 5000, BaseMaxHealthPoints = 5000 });
        (await client.PostAsJsonAsync("/api/missions/accept", new { missionId = "test-npc-visit" }, CancellationToken)).EnsureSuccessStatusCode();
        JsonElement? npc = null;
        for (var attempt = 0; attempt < 60 && npc is null; attempt++)
        {
            factory.Clock.Advance(TimeSpan.FromSeconds(30));
            var found = EventsOfType(await AdvanceAsync(client), "npc");
            npc = found.Count > 0 ? found[0] : null;
        }

        Assert.NotNull(npc);
        Assert.Equal(
            ("test-herald", "測試信使", "信送到了。"),
            (npc.Value.GetProperty("monsterId").GetString(), npc.Value.GetProperty("name").GetString(), npc.Value.GetProperty("message").GetString()));
    }

    [Fact]
    public async Task Advance_Returns404_WhenNoCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.PostAsync("/api/adventure/advance", null, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task OpenApiDocument_DescribesPolymorphicEvents()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var document = await factory.CreateClient().GetStringAsync("/openapi/v1.json", CancellationToken);

        Assert.Contains("/api/adventure/advance", document);
        Assert.Contains("\"encounter\"", document);
        Assert.Contains("\"attack\"", document);
    }
}
