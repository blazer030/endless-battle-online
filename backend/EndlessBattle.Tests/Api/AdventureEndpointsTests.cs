using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Skills;
using EndlessBattle.Application.World;
using EndlessBattle.Api.Endpoints;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.AspNetCore.Http.Json;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace EndlessBattle.Tests.Api;

public class AdventureEndpointsTests(MySqlDatabaseFixture database)
{

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 建角後馬上進一次冒險頁：之後撥時鐘的時間照一般角色結算
    internal static async Task<HttpClient> CreateClientWithCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await CreateClientWithNewCharacterAsync(factory);
        await client.EnterAdventureAsync();
        return client;
    }

    // 還沒進過冒險頁的新角色
    private static async Task<HttpClient> CreateClientWithNewCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var created = await client.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody(TestNames.Unique("行者")), CancellationToken);
        created.EnsureSuccessStatusCode();
        return client;
    }

    internal static async Task<JsonElement> AdvanceAsync(HttpClient client)
    {
        var response = await client.PostAsync("/api/adventure/advance", null, CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    // 規格 adventure-catch-up「One request, one battle」「A request before the wait is over」：等待（間隔 5 秒）在 1.5 秒前結束的角色送 advance，
    // 在請求當下開一場、整場算完：事件只有這一場（第 0 秒的遭遇到收尾的間隔或住宿），之後要等的秒數從請求時刻算起；緊接著再送一次什麼都不開
    [Fact]
    public async Task Advance_AfterTheWait_OpensOneEncounterAtTheRequest()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with
        {
            LastSettledAt = factory.Clock.UtcNow.AddSeconds(-1.5),
            SavedWait = new SavedWait("interval", 5, null, null, null),
        });

        var body = await AdvanceAsync(client);

        var events = body.GetProperty("events").EnumerateArray().ToList();
        Assert.Equal("encounter", events[0].GetProperty("type").GetString());
        Assert.Equal(0, events[0].GetProperty("atSeconds").GetDouble());
        Assert.Single(EventsOfType(body, "encounter"));
        var closing = events[^1];
        Assert.Contains(closing.GetProperty("type").GetString(), new[] { "interval", "rest" });
        Assert.True(body.GetProperty("eventsCoverAll").GetBoolean());
        Assert.Equal(1, body.GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.Equal(
            closing.GetProperty("atSeconds").GetDouble() + closing.GetProperty("waitSeconds").GetDouble(), body.GetProperty("waitSecondsLeft").GetDouble(), 6);

        var again = await AdvanceAsync(client);

        Assert.Empty(again.GetProperty("events").EnumerateArray());
        Assert.True(again.GetProperty("waitSecondsLeft").GetDouble() > 0);
    }

    // 經驗差 1 就升級：第一場的獎勵讓角色升一級，事件帶這一級的 HP、SP 上限成長（測試戰士 40～60、2～4）
    [Fact]
    public async Task Advance_LevelUpEventCarriesHealthAndManaGrowth()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with { Experience = character.NextLevelExperience });

        var levelUp = EventsOfType(await WatchAsync(factory, client, 30), "levelUp")[0];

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

        var bodies = await WatchAsync(factory, client, 30);

        var levelUps = EventsOfType(bodies, "levelUp");
        Assert.NotEmpty(levelUps);
        Assert.All(levelUps, levelUp => Assert.Equal(400, levelUp.GetProperty("proficiency").GetInt64()));
        Assert.Equal(400L * levelUps.Count, bodies.Sum(body => body.GetProperty("summary").GetProperty("proficiency").GetInt64()));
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

        var bodies = await WatchAsync(factory, client, 15);

        var levelUps = EventsOfType(bodies, "levelUp").Take(2).Select(levelUp => (
            levelUp.GetProperty("proficiency").GetInt64(),
            levelUp.GetProperty("jobName").GetString(),
            levelUp.GetProperty("proficiencyLevelBefore").GetInt32(),
            levelUp.GetProperty("proficiencyLevelAfter").GetInt32(),
            levelUp.GetProperty("masterySkillName").GetString()));
        Assert.Equal([(200L, "測試戰士", 4, 5, "不屈"), (0L, "測試戰士", 5, 5, null)], levelUps);
    }

    // 規格 level-up-popup「Three levels in one offline settlement」：經驗剛好填滿三級，第一場勝場就連升三級（離線結算，沒有事件）；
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

        var bodies = await WatchAsync(factory, client, 15);

        // Hp 50 低於自動住宿門檻：第一次推進只住宿 10 秒，住完再推進才開打
        var resting = bodies[0].GetProperty("events").EnumerateArray().ToList();
        Assert.Equal("rest", Assert.Single(resting).GetProperty("type").GetString());
        Assert.False(resting[0].GetProperty("defeated").GetBoolean());
        var fighting = bodies[1].GetProperty("events").EnumerateArray().ToList();
        Assert.Equal("encounter", fighting[0].GetProperty("type").GetString());
        Assert.Contains(fighting, battleEvent => battleEvent.GetProperty("type").GetString() == "round");
        Assert.Contains(fighting, battleEvent => battleEvent.GetProperty("type").GetString() == "attack");
        Assert.All(bodies, body => Assert.True(body.GetProperty("eventsCoverAll").GetBoolean()));
        Assert.Equal(EventsOfType(bodies, "encounter").Count, bodies.Sum(body => body.GetProperty("summary").GetProperty("fights").GetInt32()));

        var character = bodies[^1].GetProperty("character");
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(character.ToString(), me.ToString());
    }

    // 規格 Interval after a won fight：不用住宿的一場打完後，間隔事件（等 5 秒）是那次回應的最後一個事件，
    // 剩下的秒數就是間隔走完；間隔走完再推進，下一個遭遇在那次回應的第 0 秒
    [Fact]
    public async Task Advance_reports_the_interval_before_the_next_fight()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var bodies = await WatchAsync(factory, client, 30);

        var index = bodies.FindIndex(body => EventsOfType(body, "interval").Count > 0);
        Assert.InRange(index, 0, bodies.Count - 2);
        var interval = bodies[index].GetProperty("events").EnumerateArray().Last();
        Assert.Equal(("interval", 5.0), (interval.GetProperty("type").GetString(), interval.GetProperty("waitSeconds").GetDouble()));
        Assert.Equal(interval.GetProperty("atSeconds").GetDouble() + 5, bodies[index].GetProperty("waitSecondsLeft").GetDouble(), 9);
        var next = bodies[index + 1].GetProperty("events")[0];
        Assert.Contains(next.GetProperty("type").GetString(), new[] { "encounter", "npc" });
        Assert.Equal(0, next.GetProperty("atSeconds").GetDouble());
    }

    // Hp 50 低於自動住宿門檻：推進開的是一次住宿，摘要的住宿次數與事件一致
    [Fact]
    public async Task Advance_SummaryIncludesRestCounts()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 50 });

        var body = await AdvanceAsync(client);

        var summary = body.GetProperty("summary");
        Assert.Equal(1, summary.GetProperty("rests").GetInt32());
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

    // 規格 adventure-catch-up「A new character's first entry settles nothing」：建角 60 秒後第一次進場：沒有摘要、離開期間報告是空的，
    // 那 60 秒不結算；接著的 advance 開這個角色的第一場、帶事件
    [Fact]
    public async Task Offline_ForANewCharacter_SettlesNothingAndTheAdvanceOpensTheFirstFight()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithNewCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(60));

        var entered = await OfflineAsync(client);
        var advanced = await AdvanceAsync(client);

        Assert.Empty(entered.GetProperty("events").EnumerateArray());
        Assert.Equal(0, entered.GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.Equal(0, entered.GetProperty("offline").GetProperty("awaySeconds").GetInt64());
        Assert.Equal(0, entered.GetProperty("waitSecondsLeft").GetDouble());
        Assert.Single(EventsOfType(advanced, "encounter"));
        Assert.Equal(1, advanced.GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.True(advanced.GetProperty("eventsCoverAll").GetBoolean());
    }

    // 第一次進場後 advance 晚一點才到（往返慢）：那一場仍是看著開的、帶事件，摘要沒有沒在看的場次
    [Theory]
    [InlineData(0.05)]
    [InlineData(1)]
    [InlineData(3)]
    public async Task Advance_ALittleAfterTheFirstEntry_OpensTheFirstFightWithEvents(double lateSeconds)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithNewCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(40));
        await OfflineAsync(client);
        factory.Clock.Advance(TimeSpan.FromSeconds(lateSeconds));

        var advanced = await AdvanceAsync(client);

        Assert.Single(EventsOfType(advanced, "encounter"));
        Assert.Equal(1, advanced.GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.True(advanced.GetProperty("eventsCoverAll").GetBoolean());
    }

    // 規格 adventure-catch-up「Time before the first entry is never made up」：建角一小時後先改設定、再移動、再進場：三個請求都不結算
    [Fact]
    public async Task NewCharacter_SettingsAndMoveBeforeTheFirstEntry_SettleNothing()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithNewCharacterAsync(factory);
        var created = await StoredCharacterAsync(factory, client);
        factory.Clock.Advance(TimeSpan.FromHours(1));

        var settings = await client.PutAsJsonAsync("/api/characters/me/settings", new
        {
            potionHealthPointsPercent = 15, potionManaPointsPercent = 100, restHealthPointsPercent = 50, restManaPointsPercent = 15, escapeHealthPointsPercent = 0,
        }, CancellationToken);
        settings.EnsureSuccessStatusCode();
        var afterSettings = await StoredCharacterAsync(factory, client);
        var moved = await client.PutAsJsonAsync("/api/world/location", new { placeId = 2, subPlace = 3 }, CancellationToken);
        moved.EnsureSuccessStatusCode();
        var afterMove = await StoredCharacterAsync(factory, client);
        var entered = await OfflineAsync(client);

        Assert.Equal((created.LastSettledAt, created.Experience), (afterSettings.LastSettledAt, afterSettings.Experience));
        Assert.Equal((created.LastSettledAt, created.Experience), (afterMove.LastSettledAt, afterMove.Experience));
        Assert.Equal(0, entered.GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.Equal(0, entered.GetProperty("offline").GetProperty("awaySeconds").GetInt64());
        Assert.Equal(factory.Clock.UtcNow, (await StoredCharacterAsync(factory, client)).LastSettledAt);
    }

    // 現有角色（已經進過冒險頁）行為不變：進場之後離開 60 秒，再進場結算那 60 秒
    [Fact]
    public async Task Offline_AfterTheFirstEntry_SettlesTheTimeAway()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithNewCharacterAsync(factory);
        await OfflineAsync(client);
        factory.Clock.Advance(TimeSpan.FromSeconds(60));

        var entered = await OfflineAsync(client);

        Assert.True(entered.GetProperty("summary").GetProperty("fights").GetInt32() > 0);
        Assert.Equal(60, entered.GetProperty("offline").GetProperty("awaySeconds").GetInt64());
    }

    // 兩個視窗同時第一次進場：結算點與旗標在同一次角色更新、同一個版本鎖；不會各開一場，之後的 advance 只開一場
    [Fact]
    public async Task Offline_TwoFirstEntriesAtOnce_StartTheAdventureOnce()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithNewCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(60));

        var responses = await Task.WhenAll(
            client.PostAsync("/api/adventure/offline", null, CancellationToken),
            client.PostAsync("/api/adventure/offline", null, CancellationToken));
        var advances = await Task.WhenAll(
            client.PostAsync("/api/adventure/advance", null, CancellationToken),
            client.PostAsync("/api/adventure/advance", null, CancellationToken));

        Assert.All(responses, response => Assert.Contains(response.StatusCode, new[] { HttpStatusCode.OK, HttpStatusCode.Conflict }));
        Assert.Contains(responses, response => response.StatusCode == HttpStatusCode.OK);
        foreach (var response in responses.Where(response => response.StatusCode == HttpStatusCode.OK))
        {
            var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
            Assert.Equal(0, body.GetProperty("summary").GetProperty("fights").GetInt32());
        }

        var fights = 0;
        foreach (var response in advances.Where(response => response.StatusCode == HttpStatusCode.OK))
        {
            var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
            fights += body.GetProperty("summary").GetProperty("fights").GetInt32();
        }

        Assert.Equal(1, fights);
        Assert.False((await StoredCharacterAsync(factory, client)).AwaitingFirstEntry);
    }

    // 規格 adventure-catch-up「Returning after an hour」：離開一小時進場，沒在看的場次只進摘要、沒有事件；回應有 advance 的全部欄位，另外帶離開期間報告
    [Fact]
    public async Task Offline_AfterAnHour_ReturnsAdvanceFieldsAndOfflineReport()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(3600));

        var body = await OfflineAsync(client);

        Assert.Empty(body.GetProperty("events").EnumerateArray());
        Assert.False(body.GetProperty("eventsCoverAll").GetBoolean());
        Assert.True(body.GetProperty("summary").GetProperty("fights").GetInt32() > 100);
        var offline = body.GetProperty("offline");
        Assert.Equal(3600, offline.GetProperty("awaySeconds").GetInt64());
        Assert.False(offline.GetProperty("capped").GetBoolean());
        Assert.Equal(1, offline.GetProperty("levelBefore").GetInt32());
        Assert.Equal(JsonValueKind.Number, offline.GetProperty("discardedItems").ValueKind);
        foreach (var name in new[] { "items", "missions" })
        {
            Assert.Equal(JsonValueKind.Array, offline.GetProperty(name).ValueKind);
        }

        Assert.NotEmpty(offline.GetProperty("items").EnumerateArray());
        var item = offline.GetProperty("items")[0];
        Assert.True(item.GetProperty("quantity").GetInt32() > 0);
        Assert.False(string.IsNullOrEmpty(item.GetProperty("itemId").GetString()));
        Assert.False(string.IsNullOrEmpty(item.GetProperty("name").GetString()));
    }

    // 規格 region-eggs「Pets are not captured in battle」：離開一小時（上百場勝場）進場，摘要沒有 petsCaptured、離開期間報告沒有 captured，寵物數不變；
    // 看著打一場，事件沒有 capture 類型
    [Fact]
    public async Task Offline_ReportsNoCaptures()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(3600));

        var body = await OfflineAsync(client);

        Assert.True(body.GetProperty("summary").GetProperty("wins").GetInt32() > 100);
        Assert.False(body.GetProperty("summary").TryGetProperty("petsCaptured", out _));
        Assert.False(body.GetProperty("offline").TryGetProperty("captured", out _));
        var pets = await client.GetFromJsonAsync<JsonElement>("/api/pets", CancellationToken);
        Assert.Empty(pets.GetProperty("pets").EnumerateArray());

        // 離線最後一場最長打 41 秒、之後住宿最長 20 秒，等過這段才會再開一場
        factory.Clock.Advance(TimeSpan.FromSeconds(70));
        var watched = await AdvanceAsync(client);
        Assert.NotEmpty(watched.GetProperty("events").EnumerateArray());
        Assert.DoesNotContain(watched.GetProperty("events").EnumerateArray(), battleEvent => battleEvent.GetProperty("type").GetString() == "capture");
    }

    // 規格 pets「Winning fights with a carried pet raises intimacy」：離開一小時（上百場勝場）進場，攜帶中的寵物的親密度與累計勝場照勝場數寫回；
    // 獸欄裡的寵物不變
    [Fact]
    public async Task Pet_intimacy_wins_are_saved_after_advance()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var characterId = (await StoredCharacterAsync(factory, client)).Id;
        using (var scope = factory.Services.CreateScope())
        {
            var repository = scope.ServiceProvider.GetRequiredService<IPetRepository>();
            await repository.AddAsync(characterId, TestPets.Create("小雪", "test-sprite", intimacy: 10, carried: true) with { IntimacyWins = 30 }, CancellationToken);
            await repository.AddAsync(characterId, TestPets.Create("小狼", "test-sprite", intimacy: 10, carried: false) with { IntimacyWins = 30 }, CancellationToken);
        }

        factory.Clock.Advance(TimeSpan.FromSeconds(3600));
        var body = await OfflineAsync(client);

        var wins = body.GetProperty("summary").GetProperty("wins").GetInt32();
        Assert.True(wins > 100);
        using var check = factory.Services.CreateScope();
        var saved = await check.ServiceProvider.GetRequiredService<IPetRepository>().ListAsync(characterId, CancellationToken);
        var carried = saved.Single(pet => pet.Carried);
        Assert.Equal((10 + (30 + wins) / 50, (30 + wins) % 50), (carried.Intimacy, carried.IntimacyWins));
        Assert.Equal((10, 30), (saved.Single(pet => !pet.Carried).Intimacy, saved.Single(pet => !pet.Carried).IntimacyWins));
    }

    // 缺陷：攜帶中的寵物的物種從內容移除後，推進冒險整個失敗。改成當作沒帶寵物：照常回 200，遭遇不帶寵物
    [Fact]
    public async Task Advance_with_a_carried_pet_of_a_removed_species_fights_without_it()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var characterId = (await StoredCharacterAsync(factory, client)).Id;
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<IPetRepository>()
                .AddAsync(characterId, TestPets.Create("小白", "removed-species", carried: true), CancellationToken);
        }

        var encounter = EventsOfType(await WatchAsync(factory, client, 10), "encounter")[0];

        Assert.Equal(JsonValueKind.Null, encounter.GetProperty("petName").ValueKind);
    }

    // 規格 pet-combat「Battle events report the pet」例子「Encounter with a pet」「Encounter without a pet」：
    // 帶 Lv 11 的寵物，遭遇事件帶名字、物種、等級、最大 HP（物種在那一級乘親密度比例）與 petOnField false；沒帶寵物時五欄都是 null
    [Fact]
    public async Task Encounter_with_pet_reports_level_and_max_health()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var withoutPet = EventsOfType(await WatchAsync(factory, client, 10), "encounter")[0];
        foreach (var field in new[] { "petName", "petMonsterId", "petLevel", "petMaxHealthPoints", "petOnField" })
        {
            Assert.Equal(JsonValueKind.Null, withoutPet.GetProperty(field).ValueKind);
        }

        var characterId = (await StoredCharacterAsync(factory, client)).Id;
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<IPetRepository>()
                .AddAsync(characterId, TestPets.Create("小白", "test-sprite", intimacy: 40, carried: true) with { Level = 11 }, CancellationToken);
        }

        var encounter = EventsOfType(await WatchAsync(factory, client, 10), "encounter")[0];

        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        var maxHealthPoints = PetAbilities.Of(content.GetMonster("test-sprite"), 11, 40).HealthPoints;
        Assert.Equal(
            ("小白", "test-sprite", 11, maxHealthPoints, false),
            (encounter.GetProperty("petName").GetString(), encounter.GetProperty("petMonsterId").GetString(), encounter.GetProperty("petLevel").GetInt32(),
                encounter.GetProperty("petMaxHealthPoints").GetInt32(), encounter.GetProperty("petOnField").GetBoolean()));
        Assert.False(encounter.TryGetProperty("petGuard", out _));
    }

    // 規格 pet-combat「Battle events report the pet」：寵物用登場、不動、倒下三種事件；攻擊事件帶 attacker 與 target、技能事件帶 caster、opponent 與 silenceRounds；
    // 沒有 petGuard、petAttack。測試用的亂數每場重來，看實際戰鬥湊不齊三種事件，所以用 API 的序列化設定把領域事件轉成回應來比對，再看 OpenAPI 文件
    [Fact]
    public async Task Events_use_the_three_new_pet_kinds()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var options = factory.Services.GetRequiredService<IOptions<JsonOptions>>().Value.SerializerOptions;
        JsonElement Serialized(BattleEvent battleEvent) =>
            JsonSerializer.SerializeToElement(BattleEventResponse.From(battleEvent), options);

        var enter = Serialized(new PetEnterEvent(1.5, "小白", 228, 228));
        Assert.Equal(("petEnter", "小白", 228, 228),
            (enter.GetProperty("type").GetString(), enter.GetProperty("petName").GetString(), enter.GetProperty("healthPoints").GetInt32(), enter.GetProperty("maxHealthPoints").GetInt32()));
        var idle = Serialized(new PetIdleEvent(2, "小白", Stunned: true));
        Assert.Equal(("petIdle", "小白", true), (idle.GetProperty("type").GetString(), idle.GetProperty("petName").GetString(), idle.GetProperty("stunned").GetBoolean()));
        var defeat = Serialized(new PetDefeatEvent(3, "小白"));
        Assert.Equal(("petDefeat", "小白"), (defeat.GetProperty("type").GetString(), defeat.GetProperty("petName").GetString()));

        // 例子「A hit on the pet」：怪物的 40 打在 228 的寵物上 → 188
        var hit = Serialized(new AttackEvent(4, CombatSide.Monster, [], 40, 1, 188) { Target = CombatSide.Pet });
        Assert.Equal(("Monster", "Pet", 188),
            (hit.GetProperty("attacker").GetString(), hit.GetProperty("target").GetString(), hit.GetProperty("targetHealthPointsAfter").GetInt32()));
        // 例子「A tick of poison on the pet」「A silence on the pet」
        var poison = Serialized(new SkillEvent(5, CombatSide.Monster, "poison", "毒", SkillRole.Support, 1, 10, 0, Damage: 25, OpponentHealthPointsAfter: 163, Lasting: true)
        {
            Opponent = CombatSide.Pet,
        });
        Assert.Equal(("Monster", true, "Pet", 25, 163, 0),
            (poison.GetProperty("caster").GetString(), poison.GetProperty("lasting").GetBoolean(), poison.GetProperty("opponent").GetString(),
                poison.GetProperty("damage").GetInt32(), poison.GetProperty("opponentHealthPointsAfter").GetInt32(), poison.GetProperty("silenceRounds").GetInt32()));
        var silence = Serialized(new SkillEvent(6, CombatSide.Monster, "seal", "封印", SkillRole.Support, 1, 10, 0, Triggered: true) { Opponent = CombatSide.Pet, SilenceRounds = 2 });
        Assert.Equal(("Pet", 2), (silence.GetProperty("opponent").GetString(), silence.GetProperty("silenceRounds").GetInt32()));
        var buff = Serialized(new SkillEvent(7, CombatSide.Pet, "guard", "守護", SkillRole.Support, 1, 10, 5));
        Assert.Equal(("Pet", JsonValueKind.Null), (buff.GetProperty("caster").GetString(), buff.GetProperty("opponent").ValueKind));

        var document = await factory.CreateClient().GetStringAsync("/openapi/v1.json", CancellationToken);
        Assert.Contains("\"petEnter\"", document);
        Assert.Contains("\"petIdle\"", document);
        Assert.Contains("\"petDefeat\"", document);
        Assert.DoesNotContain("\"petGuard\"", document);
        Assert.DoesNotContain("\"petAttack\"", document);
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

    // 規格 adventure-catch-up 例子「Two advances for the same wait」：等待在第 6.5 秒結束、一擊必殺的角色，第 6.6 秒與第 6.7 秒各到一個 advance：
    // 第一個帶一場的事件，第二個沒有事件、還要等約 6.4 秒，角色只拿到一場的獎勵
    [Fact]
    public async Task Advance_TwoAdvancesForTheSameWait_OpenOneEncounter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with
        {
            NextLevelExperience = 1_000_000_000,
            LastSettledAt = factory.Clock.UtcNow.AddSeconds(-0.1),
            SavedWait = new SavedWait("interval", 5, null, null, null),
        });
        var before = await StoredCharacterAsync(factory, client);

        var first = await AdvanceAsync(client);
        factory.Clock.Advance(TimeSpan.FromSeconds(0.1));
        var second = await AdvanceAsync(client);

        Assert.Single(EventsOfType(first, "encounter"));
        Assert.Empty(second.GetProperty("events").EnumerateArray());
        Assert.Equal(first.GetProperty("waitSecondsLeft").GetDouble() - 0.1, second.GetProperty("waitSecondsLeft").GetDouble(), 6);
        var after = await StoredCharacterAsync(factory, client);
        var summary = first.GetProperty("summary");
        Assert.Equal(
            (before.Experience + summary.GetProperty("experience").GetInt64(), before.Money + summary.GetProperty("money").GetInt64()),
            (after.Experience, after.Money));
    }

    // 規格 adventure-catch-up「Two windows cannot fight more」：兩個視窗在等待剛過時同時送 advance（真資料庫、重複幾輪）：
    // 只有一個回應帶事件，另一個是沒有事件的回應或 409；角色的經驗與金錢只多那一場的量
    [Fact]
    public async Task Advance_ConcurrentAdvances_OpenOneEncounter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        for (var round = 0; round < 5; round++)
        {
            await UpdateCharacterAsync(factory, client, character => character with
            {
                NextLevelExperience = 1_000_000_000,
                LastSettledAt = factory.Clock.UtcNow.AddSeconds(-0.1),
                SavedWait = new SavedWait("interval", 5, null, null, null),
            });
            var before = await StoredCharacterAsync(factory, client);

            var responses = await Task.WhenAll(
                client.PostAsync("/api/adventure/advance", null, CancellationToken),
                client.PostAsync("/api/adventure/advance", null, CancellationToken));

            Assert.All(responses, response => Assert.Contains(response.StatusCode, new[] { HttpStatusCode.OK, HttpStatusCode.Conflict }));
            var bodies = new List<JsonElement>();
            foreach (var response in responses.Where(response => response.StatusCode == HttpStatusCode.OK))
            {
                bodies.Add(await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken));
            }

            var opened = Assert.Single(bodies, body => body.GetProperty("events").GetArrayLength() > 0);
            Assert.Single(EventsOfType(opened, "encounter"));
            var after = await StoredCharacterAsync(factory, client);
            var summary = opened.GetProperty("summary");
            Assert.Equal(
                (before.Experience + summary.GetProperty("experience").GetInt64(), before.Money + summary.GetProperty("money").GetInt64()),
                (after.Experience, after.Money));
            factory.Clock.Advance(TimeSpan.FromSeconds(30));
        }
    }

    // 規格 adventure-catch-up「Entering opens no encounter」：等待（間隔 5 秒）在 1 秒前結束時進場：沒在看的下一場還沒到、也不開遭遇——
    // 沒有事件、剩 0 秒，資料庫的角色沒被改
    [Fact]
    public async Task Offline_RightAfterTheWait_OpensNothing()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with
        {
            LastSettledAt = factory.Clock.UtcNow.AddSeconds(-1),
            SavedWait = new SavedWait("interval", 5, null, null, null),
        });
        var before = await StoredCharacterAsync(factory, client);

        var body = await OfflineAsync(client);

        Assert.Empty(body.GetProperty("events").EnumerateArray());
        Assert.Equal(0, body.GetProperty("waitSecondsLeft").GetDouble());
        Assert.Equal(before, await StoredCharacterAsync(factory, client));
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
        Assert.All(new[] { "items", "missions" }, name => Assert.Empty(offline.GetProperty(name).EnumerateArray()));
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

    // 旅館入住在 1 秒後結束、等待剛走完就送 advance：開的那一場在入住期間，經驗＝round(沒住時 × 1.1)。
    // 兩個角色同一刻、同一個種子打同一場，只差一個住學徒閣樓
    [Fact]
    public async Task Advance_RightAfterTheWait_UsesAStayEndingSoon()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var lodged = await CreateClientWithCharacterAsync(factory);
        var plain = await CreateClientWithCharacterAsync(factory);
        var booked = await lodged.PostAsJsonAsync("/api/inn/book", new { roomId = "apprentice-loft" }, CancellationToken);
        booked.EnsureSuccessStatusCode();
        var endsAt = (await booked.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("lodging").GetProperty("endsAt").GetDateTimeOffset();
        factory.Clock.Advance(endsAt.AddSeconds(-1) - factory.Clock.UtcNow);
        foreach (var client in new[] { lodged, plain })
        {
            await UpdateCharacterAsync(factory, client, character => character with
            {
                LastSettledAt = factory.Clock.UtcNow,
                SavedWait = new SavedWait("interval", 5, null, null, null),
            });
        }

        var withStay = EventsOfType(await AdvanceAsync(lodged), "reward").Single().GetProperty("experience").GetInt64();
        var withoutStay = EventsOfType(await AdvanceAsync(plain), "reward").Single().GetProperty("experience").GetInt64();

        Assert.True(withoutStay > 0);
        Assert.Equal((long)Math.Round(withoutStay * 1.1, MidpointRounding.AwayFromZero), withStay);
    }

    private static async Task<Character> StoredCharacterAsync(EndlessBattleApiFactory factory, HttpClient client)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
        return (await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken))!;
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
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 0, LastSettledAt = factory.Clock.UtcNow, SavedWait = SavedWait.None });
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
        var settled = await AdvanceAsync(client);
        var interval = EventsOfType(settled, "interval").Single();
        factory.Clock.Advance(TimeSpan.FromSeconds(interval.GetProperty("atSeconds").GetDouble() + 2));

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

        var body = await AdvanceAsync(client);

        var events = body.GetProperty("events").EnumerateArray().ToList();
        Assert.Equal(events[^1].ToString(), body.GetProperty("waitEvent").ToString());
        Assert.Equal(20, body.GetProperty("waitSecondsLeft").GetDouble(), 6);
    }

    // 規格 No wait left：倒下後的住宿在 20 秒走完，那一刻進場（advance 會開打，所以用 offline）沒有事件，剩 0 秒、沒有等待
    [Fact]
    public async Task Offline_AfterTheWaitEnded_ReportsNoWait()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await DefeatedAndSettledAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(19));

        var body = await OfflineAsync(client);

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

        var bodies = await WatchAsync(factory, client, 30);

        var playerAttacks = EventsOfType(bodies, "attack")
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

    // 規格 combat-formulas「Attack events carry one entry per part」：普通攻擊每一份的 damageType 等於 kind
    [Fact]
    public async Task Attack_event_parts_carry_the_damage_type()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var bodies = await WatchAsync(factory, client, 30);

        var parts = EventsOfType(bodies, "attack").SelectMany(attack => attack.GetProperty("parts").EnumerateArray()).ToList();
        Assert.NotEmpty(parts);
        Assert.All(parts, part => Assert.Equal(part.GetProperty("kind").GetString(), part.GetProperty("damageType").GetString()));
    }

    [Fact]
    public async Task Advance_EventsUseCompleteNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        // Hp 50 低於自動住宿門檻，才會有住宿事件
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 50 });

        var bodies = await WatchAsync(factory, client, 30);

        var encounter = EventsOfType(bodies, "encounter")[0];
        foreach (var name in new[]
                 {
                     "monsterHealthPoints", "monsterMaxHealthPoints", "playerHealthPoints", "playerMaxHealthPoints", "playerManaPoints",
                     "playerMaxManaPoints",
                 })
        {
            Assert.True(encounter.TryGetProperty(name, out _), name);
        }

        Assert.All(EventsOfType(bodies, "attack"), attack => Assert.True(attack.TryGetProperty("targetHealthPointsAfter", out _)));
        var reward = EventsOfType(bodies, "reward")[0];
        Assert.True(reward.TryGetProperty("experience", out _));
        Assert.False(reward.TryGetProperty("jobExperience", out _));
        Assert.True(EventsOfType(bodies, "rest")[0].TryGetProperty("experiencePenalty", out _));
        var summary = bodies[0].GetProperty("summary");
        Assert.True(summary.TryGetProperty("experience", out _));
        Assert.True(summary.TryGetProperty("proficiency", out _));
        Assert.False(summary.TryGetProperty("jobExperience", out _));
        var abbreviated = new[] { "monsterHp", "playerHp", "playerSp", "targetHpAfter", "exp", "jobExp", "expPenalty" };
        Assert.All(
            bodies.SelectMany(body => body.GetProperty("events").EnumerateArray().Append(body.GetProperty("summary"))),
            element => Assert.DoesNotContain(abbreviated, name => element.TryGetProperty(name, out _)));
    }

    // 名稱照內容檔：遭遇的每隻怪物都帶著內容裡的名字
    [Fact]
    public async Task Advance_EncounterCarriesMonsterName()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var encounters = EventsOfType(await WatchAsync(factory, client, 20), "encounter");
        Assert.NotEmpty(encounters);
        Assert.All(encounters, encounter => Assert.Equal(
            TestGameContent.Instance.GetMonster(encounter.GetProperty("monsterId").GetString()!).Name,
            encounter.GetProperty("monsterName").GetString()));
    }

    private static List<JsonElement> EventsOfType(JsonElement body, string type) => body.GetProperty("events").EnumerateArray()
        .Where(battleEvent => battleEvent.GetProperty("type").GetString() == type)
        .ToList();

    private static List<JsonElement> EventsOfType(IEnumerable<JsonElement> bodies, string type) => bodies.SelectMany(body => EventsOfType(body, type)).ToList();

    // 看著的玩家：每次推進後等回應說的秒數再推進，直到 seconds 秒用完；推進開不了遭遇也不用等時停下
    private static async Task<List<JsonElement>> WatchAsync(EndlessBattleApiFactory factory, HttpClient client, double seconds)
    {
        var end = factory.Clock.UtcNow.AddSeconds(seconds);
        var bodies = new List<JsonElement>();
        while (factory.Clock.UtcNow < end)
        {
            var body = await AdvanceAsync(client);
            bodies.Add(body);
            var wait = body.GetProperty("waitSecondsLeft").GetDouble();
            if (wait == 0 && body.GetProperty("events").GetArrayLength() == 0)
            {
                break;
            }

            factory.Clock.Advance(TimeSpan.FromSeconds(wait));
        }

        return bodies;
    }

    // 走 API 學習（只花金幣）與裝備；HP、SP 滿的角色推進開的那一場開頭就施放 burst（耗 5）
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

        var bodies = await WatchAsync(factory, client, 20);

        Assert.NotEmpty(EventsOfType(bodies, "encounter"));
        Assert.Empty(EventsOfType(bodies, "skill"));
        Assert.All(bodies, body => Assert.Equal(0, body.GetProperty("summary").GetProperty("skillsCast").GetInt32()));
    }

    // 兩個測試戰士，一個力量改成 40（另一個是建角的 15）：同樣的種子，力量高的最大一擊比較重
    [Fact]
    public async Task Advance_UsesCharacterStats()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var strong = await factory.CreateAuthenticatedClientAsync();
        var weak = await factory.CreateAuthenticatedClientAsync();
        (await strong.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("力士"), jobId: "warrior"))).EnsureSuccessStatusCode();
        (await weak.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("弱士"), jobId: "warrior"))).EnsureSuccessStatusCode();
        await UpdateCharacterAsync(factory, strong, character => character with { Base = character.Base with { Strength = 40 } });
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

    // 規格 job-bonuses「Inactive equipment」：爆氣刃（附帶爆氣、發動率 100）需求力量 30，力量 29 時失效。
    // 一次推進裡，沒在看的時間先打一場（沒發動）、升級後力量達標，請求當下開的那一場就有爆氣
    [Fact]
    public async Task Advance_AWeaponThatBecomesActiveMidSettlement_CastsItsSkillInTheNextFight()
    {
        await using var factory = new EndlessBattleApiFactory(database)
        {
            Random = new LowestRandomFactory(),
            Content = EditedTestContent.Load(("items.json", file =>
                file["items"]!.AsArray().Single(item => (string?)item!["id"] == "test-burst-blade")!["requires"] = new JsonObject { ["strength"] = 30 })),
        };
        var client = await CreateClientWithCharacterAsync(factory);
        var character = await StoredCharacterAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            var blade = await scope.ServiceProvider.GetRequiredService<IInventoryRepository>()
                .AddAsync(character.Id, TestItems.Entry(0, "test-burst-blade"), CancellationToken);
            await scope.ServiceProvider.GetRequiredService<IEquipmentRepository>().SetSlotAsync(character.Id, EquipmentSlot.Weapon, blade, null, CancellationToken);
        }

        await UpdateCharacterAsync(factory, client, stored => stored with
        {
            Base = stored.Base with { Strength = 29 },
            Experience = stored.NextLevelExperience,
            LastSettledAt = factory.Clock.UtcNow,
            SavedWait = new SavedWait("interval", 5, null, null, null),
        });
        factory.Clock.Advance(TimeSpan.FromSeconds(9.5));

        var body = await AdvanceAsync(client);

        var summary = body.GetProperty("summary");
        Assert.Equal((2, 1, 1), (summary.GetProperty("fights").GetInt32(), summary.GetProperty("levelsGained").GetInt32(), summary.GetProperty("skillsCast").GetInt32()));
        Assert.Equal("爆氣", Assert.Single(EventsOfType(body, "skill")).GetProperty("skillName").GetString());
    }

    private sealed class LowestRandomFactory : IRandomSourceFactory
    {
        public IRandomSource Create() => new ScriptedRandom(0.0);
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

    // 接取 test-hunt（擊敗測試雪精 ×3）後看著 20 秒：進度事件以 "mission" 為 discriminator 序列化，摘要帶 missionKills
    [Fact]
    public async Task Advance_SerializesMissionProgress()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        (await client.PostAsJsonAsync("/api/missions/accept", new { missionId = "test-hunt" }, CancellationToken)).EnsureSuccessStatusCode();

        var bodies = await WatchAsync(factory, client, 20);

        var progress = EventsOfType(bodies, "mission");
        Assert.NotEmpty(progress);
        Assert.All(progress, mission => Assert.Equal(
            ("test-hunt", "測試討伐", "test-sprite", 3),
            (mission.GetProperty("missionId").GetString(), mission.GetProperty("title").GetString(),
                mission.GetProperty("monsterId").GetString(), mission.GetProperty("required").GetInt32())));
        Assert.Equal(Enumerable.Range(1, progress.Count), progress.Select(mission => mission.GetProperty("progress").GetInt32()));
        Assert.All(bodies, body => Assert.True(body.GetProperty("eventsCoverAll").GetBoolean()));
        Assert.Equal(progress.Count, bodies.Sum(body => body.GetProperty("summary").GetProperty("missionKills").GetInt32()));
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
        await using var factory = new EndlessBattleApiFactory(database) { Random = new SequentialSeedRandomFactory(42) };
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
            var body = await AdvanceAsync(client);
            var found = EventsOfType(body, "mission");
            progress = found.Count > 0 ? found[0] : null;
            factory.Clock.Advance(TimeSpan.FromSeconds(body.GetProperty("waitSecondsLeft").GetDouble()));
        }

        Assert.NotNull(progress);
        Assert.True(progress.Value.GetProperty("completed").GetBoolean());
        Assert.Equal(tooLow, progress.Value.GetProperty("skillTooLow").GetBoolean());
    }

    // 剛接取就遇到 NPC 的那次推進：npc 以 "npc" 為 discriminator 序列化，帶名稱與訊息。
    // 一次推進只開一場，每次推進換下一個種子，才輪得到信使
    [Fact]
    public async Task Advance_SerializesNpcEncounter()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Random = new SequentialSeedRandomFactory(42) };
        var client = await CreateClientWithCharacterAsync(factory);
        // 防禦只看裝備：沒穿裝備會被測試寒狼一擊打倒，固定種子下每次推進都重複同一段；把 HP 拉高讓冒險往下走
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 5000, BaseMaxHealthPoints = 5000 });
        (await client.PostAsJsonAsync("/api/missions/accept", new { missionId = "test-npc-visit" }, CancellationToken)).EnsureSuccessStatusCode();
        JsonElement? npc = null;
        for (var attempt = 0; attempt < 60 && npc is null; attempt++)
        {
            var body = await AdvanceAsync(client);
            var found = EventsOfType(body, "npc");
            npc = found.Count > 0 ? found[0] : null;
            factory.Clock.Advance(TimeSpan.FromSeconds(body.GetProperty("waitSecondsLeft").GetDouble()));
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
