using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 新戰士：Lv1、str 12、warrior 熟練度 0
public class JobEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<HttpClient> CreateClientWithCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("轉職")))).EnsureSuccessStatusCode();
        return client;
    }

    private static Task<HttpResponseMessage> ChangeAsync(HttpClient client, string jobId) =>
        client.PostAsJsonAsync("/api/jobs/change", new { jobId }, CancellationToken);

    [Fact]
    public async Task Jobs_ListMarksCurrentAndEligibility()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var jobs = (await client.GetFromJsonAsync<JsonElement>("/api/jobs", CancellationToken)).EnumerateArray().ToList();

        JsonElement Find(string id) => jobs.First(job => job.GetProperty("id").GetString() == id);
        Assert.True(Find("warrior").GetProperty("current").GetBoolean());
        Assert.False(Find("thief").GetProperty("current").GetBoolean());
        Assert.True(Find("thief").GetProperty("eligible").GetBoolean());
        var berserker = Find("berserker");
        Assert.False(berserker.GetProperty("eligible").GetBoolean());
        Assert.Equal("測試戰士", berserker.GetProperty("parentName").GetString());
        Assert.Equal(60, berserker.GetProperty("statRequirements")[0].GetProperty("minimum").GetInt32());
        Assert.Equal(3, berserker.GetProperty("growth").GetProperty("strength").GetProperty("minimum").GetInt32());
        Assert.False(berserker.GetProperty("statRequirements")[0].GetProperty("met").GetBoolean());
        Assert.False(berserker.TryGetProperty("reasons", out _));
        Assert.False(Find("warrior").GetProperty("eligible").GetBoolean());
    }

    // 規格 combat-stat-weights「The inventory reports the current job's combat weights」：職業清單不帶權重與暴擊傷害，遊戲不顯示
    [Fact]
    public async Task Jobs_DoNotCarryCombatWeights()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var jobs = (await client.GetFromJsonAsync<JsonElement>("/api/jobs", CancellationToken)).EnumerateArray().ToList();

        Assert.NotEmpty(jobs);
        Assert.All(jobs, job => Assert.All(["combatWeights", "criticalDamage"], name => Assert.False(job.TryGetProperty(name, out _), name)));
    }

    // 規格「A job reports which conditions are met」：舊欄位（解鎖等級、需要的熟練度、兩個達成旗標、百分比）都拿掉了
    [Fact]
    public async Task Jobs_HaveNoRemovedFields()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var jobs = (await client.GetFromJsonAsync<JsonElement>("/api/jobs", CancellationToken)).EnumerateArray().ToList();

        Assert.All(jobs, job => Assert.All(
            ["unlockLevel", "proficiencyRequired", "levelMet", "parentProficiencyMet", "proficiencyPercent"],
            removed => Assert.False(job.TryGetProperty(removed, out _), removed)));
    }

    // 新戰士：熟練度 0；戰士教爆氣、硬甲（未學），劍士的狂暴爆氣前置爆氣 3；每級數值列帶 kind／text、職業清單沒有原因代碼
    [Fact]
    public async Task List_CarriesSkillsWithoutReasons()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var jobs = (await client.GetFromJsonAsync<JsonElement>("/api/jobs", CancellationToken)).EnumerateArray().ToList();

        JsonElement Find(string id) => jobs.First(job => job.GetProperty("id").GetString() == id);
        var warrior = Find("warrior");
        Assert.Equal(0, warrior.GetProperty("proficiency").GetInt64());
        var skills = warrior.GetProperty("skills").EnumerateArray().ToList();
        Assert.Equal(["burst", "iron-skin"], skills.Select(skill => skill.GetProperty("id").GetString()));
        var burst = skills[0];
        Assert.Equal(("爆氣", "Active", 5, 0), (
            burst.GetProperty("name").GetString(), burst.GetProperty("slotType").GetString(),
            burst.GetProperty("maxLevel").GetInt32(), burst.GetProperty("level").GetInt32()));
        Assert.Equal(JsonValueKind.Null, burst.GetProperty("icon").ValueKind);
        Assert.Equal(JsonValueKind.Null, burst.GetProperty("prerequisite").ValueKind);
        var levels = burst.GetProperty("levels").EnumerateArray().ToList();
        Assert.Equal([1, 2, 3, 4, 5], levels.Select(level => level.GetProperty("level").GetInt32()));
        var firstRow = levels[0].GetProperty("rows")[0];
        Assert.Equal("Role", firstRow.GetProperty("kind").GetString());
        Assert.False(string.IsNullOrEmpty(firstRow.GetProperty("text").GetString()));
        var advanced = Find("berserker").GetProperty("skills")[0];
        var prerequisite = advanced.GetProperty("prerequisite");
        Assert.Equal(("burst", "爆氣", 3), (
            prerequisite.GetProperty("skillId").GetString(), prerequisite.GetProperty("name").GetString(), prerequisite.GetProperty("level").GetInt32()));
        Assert.All(jobs, job => Assert.False(job.TryGetProperty("reasons", out _)));
    }

    // 測試劍士：成長 str [3, 4]、需求 str 60
    [Fact]
    public async Task Jobs_UseCompleteGrowthNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var jobs = (await client.GetFromJsonAsync<JsonElement>("/api/jobs", CancellationToken)).EnumerateArray();

        var berserker = jobs.First(job => job.GetProperty("id").GetString() == "berserker");
        var strength = berserker.GetProperty("growth").GetProperty("strength");
        Assert.Equal((3, 4), (strength.GetProperty("minimum").GetInt32(), strength.GetProperty("maximum").GetInt32()));
        Assert.False(berserker.GetProperty("growth").TryGetProperty("str", out _));
        Assert.Equal("strength", berserker.GetProperty("statRequirements")[0].GetProperty("stat").GetString());
    }

    // 規格 Scenario「Growth and main stat」：測試術士與正式術士一樣是主能力智力、每級 SP 8～12
    [Fact]
    public async Task Jobs_GrowthHasNoRemovedStats()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var jobs = (await client.GetFromJsonAsync<JsonElement>("/api/jobs", CancellationToken)).EnumerateArray().ToList();

        var sorcerer = jobs.Single(job => job.GetProperty("id").GetString() == "sorcerer");
        var mana = sorcerer.GetProperty("growth").GetProperty("maxManaPoints");
        Assert.Equal("intelligence", sorcerer.GetProperty("mainStat").GetString());
        Assert.Equal((8, 12), (mana.GetProperty("minimum").GetInt32(), mana.GetProperty("maximum").GetInt32()));
        Assert.Equal((250, 120), (sorcerer.GetProperty("startingHealthPoints").GetInt32(), sorcerer.GetProperty("startingManaPoints").GetInt32()));
        Assert.All(jobs, job => Assert.Equal(
            ["strength", "intelligence", "agility", "spirit", "maxHealthPoints", "maxManaPoints"],
            job.GetProperty("growth").EnumerateObject().Select(stat => stat.Name)));
    }

    // 測試劍士要求力量 60：轉職失敗的錯誤照舊帶能力代碼
    [Fact]
    public async Task Change_StatReasonNamesTheStatInFull()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var response = await ChangeAsync(client, "berserker");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("STAT_TOO_LOW:strength", await response.ReadReasonsAsync());
    }

    [Fact]
    public async Task Change_Returns400_WhenIneligible()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var response = await ChangeAsync(client, "berserker");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Contains("PROFICIENCY_LEVEL_TOO_LOW:warrior", problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
    }

    [Fact]
    public async Task Change_SwitchesJobAndKeepsLevel()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var before = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        var response = await ChangeAsync(client, "thief");

        response.EnsureSuccessStatusCode();
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("thief", body.GetProperty("jobId").GetString());
        Assert.Equal("盜賊", body.GetProperty("jobName").GetString());
        foreach (var field in new[] { "level", "experience", "money" })
        {
            Assert.Equal(before.GetProperty(field).GetInt64(), body.GetProperty(field).GetInt64());
        }

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal("thief", me.GetProperty("jobId").GetString());
    }

    // 規格 job-change「A job change only changes the job」＋job-proficiency-levels「Only the current job gains」：
    // 戰士 5,000 轉成盜賊，經驗差 1 就升級，推進 5 秒（第一場勝場升一級）→ 盜賊 400、戰士仍是 5,000
    [Fact]
    public async Task 轉職後升級熟練度給新職業()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", 5_000);
        (await ChangeAsync(client, "thief")).EnsureSuccessStatusCode();
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Exp, character => character.NextExp), CancellationToken);
        }

        factory.Clock.Advance(TimeSpan.FromSeconds(5));
        var advance = await client.PostAsync("/api/adventure/advance", null, CancellationToken);

        advance.EnsureSuccessStatusCode();
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(2, me.GetProperty("level").GetInt32());
        var points = me.GetProperty("jobProficiency").EnumerateArray().ToDictionary(job => job.GetProperty("jobId").GetString()!, job => job.GetProperty("proficiency").GetInt64());
        Assert.Equal(new Dictionary<string, long> { ["warrior"] = 5_000, ["thief"] = 400 }, points);
    }

    [Fact]
    public async Task Change_Returns400_ForSameJob()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var response = await ChangeAsync(client, "warrior");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["SAME_JOB"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
    }

    [Fact]
    public async Task Jobs_Returns404_WhenNoCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/api/jobs", CancellationToken)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await ChangeAsync(client, "thief")).StatusCode);
    }

    [Fact]
    public async Task Change_Returns400_WhenJobIdBlank()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        Assert.Equal(HttpStatusCode.BadRequest, (await ChangeAsync(client, " ")).StatusCode);
        Assert.Equal(
            HttpStatusCode.BadRequest,
            (await client.PostAsJsonAsync("/api/jobs/change", new { }, CancellationToken)).StatusCode);
    }

    [Fact]
    public async Task Jobs_RequiresAuthentication()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/jobs", CancellationToken)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await ChangeAsync(client, "thief")).StatusCode);
    }

    // 規格 job-change「Parent job below the required level」：戰士 18,999 點（Lv 2）轉劍士 → 400，仍是戰士（測試內容的劍士另要力量 60，先補足）
    [Fact]
    public async Task ChangeJob_ParentBelowRequiredLevelIsRefused()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevelAndStrengthAsync(characterId, level: 5, strength: 60);
        await AddProficiencyAsync(factory, characterId, "warrior", 18_999);

        var response = await ChangeAsync(client, "berserker");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["PROFICIENCY_LEVEL_TOO_LOW:warrior"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal("warrior", me.GetProperty("jobId").GetString());
    }

    // 規格「Eligible change at a low character level」：5 等戰士、戰士 19,000 點（Lv 3）→ 200，成為劍士
    [Fact]
    public async Task ChangeJob_EligibleAtLowCharacterLevel()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevelAndStrengthAsync(characterId, level: 5, strength: 60);
        await AddProficiencyAsync(factory, characterId, "warrior", 19_000);

        var response = await ChangeAsync(client, "berserker");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("berserker", body.GetProperty("jobId").GetString());
        Assert.Equal(5, body.GetProperty("level").GetInt32());
    }

    // 規格「A job that requires two jobs」：測試魔劍士要戰士 Lv 3 與術士 Lv 3；只有戰士 Lv 3 時 400，兩個都 Lv 3 時 200
    [Fact]
    public async Task ChangeJob_RequiresEveryListedJob()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", 19_000);

        var refused = await ChangeAsync(client, "spellblade");
        await AddProficiencyAsync(factory, characterId, "sorcerer", 19_000);
        var accepted = await ChangeAsync(client, "spellblade");

        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
        var problem = await refused.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["PROFICIENCY_LEVEL_TOO_LOW:sorcerer"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
        Assert.Equal(HttpStatusCode.OK, accepted.StatusCode);
    }

    // 規格 job-change「Proficiency level and progress」：戰士 12,450 點 → Lv 2、這一級 2,450、下一級要 9,000；沒當過的術士 0／0／0／4,000
    [Fact]
    public async Task Jobs_ReportProficiencyLevelAndProgress()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", 12_450);

        var jobs = await JobsByIdAsync(client);

        Assert.Equal((12_450L, 2, 2_450L, 9_000L), Progress(jobs["warrior"]));
        Assert.Equal((0L, 0, 0L, 4_000L), Progress(jobs["sorcerer"]));
    }

    // 規格「A job at level 5」：50,000 點 → Lv 5、這一級 0、下一級 null；超過合計的舊存檔讀成 50,000
    [Theory]
    [InlineData(50_000)]
    [InlineData(62_000)]
    public async Task Jobs_LevelFiveHasNoNextLevel(long points)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", points);

        var warrior = (await JobsByIdAsync(client))["warrior"];

        Assert.Equal(50_000, warrior.GetProperty("proficiency").GetInt64());
        Assert.Equal(5, warrior.GetProperty("proficiencyLevel").GetInt32());
        Assert.Equal(0, warrior.GetProperty("proficiencyInLevel").GetInt64());
        Assert.Equal(JsonValueKind.Null, warrior.GetProperty("proficiencyForNextLevel").ValueKind);
    }

    // 規格 job-proficiency-levels：超過合計的舊存檔在角色資料裡也讀成合計
    [Fact]
    public async Task Me_ProficiencyAboveTheSumReadsAsTheSum()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", 62_000);

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        var warrior = Assert.Single(me.GetProperty("jobProficiency").EnumerateArray());
        Assert.Equal(50_000, warrior.GetProperty("proficiency").GetInt64());
    }

    // 規格 job-mastery-rewards 情境「A bonus stays after changing job」：術士練過戰士到 Lv 3，力量比沒有熟練度時多 30
    [Fact]
    public async Task Me_StatsIncludeReachedLevelBonuses()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("獎勵");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name, "sorcerer"))).EnsureSuccessStatusCode();
        await using var context = database.CreateDbContext();
        var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
        var before = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        await AddProficiencyAsync(factory, characterId, "warrior", 19_000);

        var after = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        Assert.Equal("sorcerer", after.GetProperty("jobId").GetString());
        Assert.Equal(
            before.GetProperty("stats").GetProperty("strength").GetInt32() + 30,
            after.GetProperty("stats").GetProperty("strength").GetInt32());
    }

    // 規格 job-change「Equipment and level bonuses count toward a stat requirement」：測試劍士要戰士 Lv 3、力量 60。
    // 自己力量 26＋戰士 Lv 3 的等級獎勵 30＝56，再戴上力量 +50 的戒指＝106；不戴戒指就只有 56
    private async Task<(HttpClient Client, long CharacterId, long Ring)> CreateStrongWarriorAsync(EndlessBattleApiFactory factory, bool wearRing)
    {
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", 19_000);
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.BaseStr, 26), CancellationToken);
        var ring = await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, TestItems.Entry(0, "test-power-ring", 1), CancellationToken);
        if (wearRing)
        {
            (await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = ring }, CancellationToken)).EnsureSuccessStatusCode();
        }

        return (client, characterId, ring);
    }

    [Fact]
    public async Task ChangeJob_EquipmentAndLevelBonusesCountTowardStats()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _, _) = await CreateStrongWarriorAsync(factory, wearRing: true);

        var response = await ChangeAsync(client, "berserker");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    // 同一需求「Below the requirement without the ring」
    [Fact]
    public async Task ChangeJob_BelowWithoutTheRing()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _, _) = await CreateStrongWarriorAsync(factory, wearRing: false);

        var response = await ChangeAsync(client, "berserker");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["STAT_TOO_LOW:strength"], await response.ReadReasonsAsync());
    }

    // 同一需求「Stats fall after the change」：轉成劍士後卸下戒指，力量掉回 56，仍是劍士
    [Fact]
    public async Task ChangeJob_StaysAfterStatsFall()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _, _) = await CreateStrongWarriorAsync(factory, wearRing: true);
        (await ChangeAsync(client, "berserker")).EnsureSuccessStatusCode();

        (await client.PostAsJsonAsync("/api/inventory/unequip", new { slot = "Accessory" }, CancellationToken)).EnsureSuccessStatusCode();

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal("berserker", me.GetProperty("jobId").GetString());
        Assert.Equal(56, me.GetProperty("stats").GetProperty("strength").GetInt32());
    }

    // 職業清單的 statRequirements[].met 與 eligible 跟轉職用同一個數字：戴戒指時力量條件達成、能轉
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Jobs_StatRequirementsUseTheAdjustedStats(bool wearRing)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _, _) = await CreateStrongWarriorAsync(factory, wearRing);

        var berserker = (await JobsByIdAsync(client))["berserker"];

        var strength = Assert.Single(berserker.GetProperty("statRequirements").EnumerateArray());
        Assert.Equal(wearRing, strength.GetProperty("met").GetBoolean());
        Assert.Equal(wearRing, berserker.GetProperty("eligible").GetBoolean());
    }

    // 規格「Requirements with the character's levels」：戰士 Lv 2 時，劍士的條件是戰士 Lv 3、目前 2、沒達成；戰士沒有條件
    [Fact]
    public async Task Jobs_RequirementsCarryTheCharactersLevels()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", 10_000);

        var jobs = await JobsByIdAsync(client);

        var requirement = Assert.Single(jobs["berserker"].GetProperty("proficiencyRequirements").EnumerateArray());
        Assert.Equal("warrior", requirement.GetProperty("jobId").GetString());
        Assert.Equal("測試戰士", requirement.GetProperty("name").GetString());
        Assert.Equal((3, 2), (requirement.GetProperty("level").GetInt32(), requirement.GetProperty("currentLevel").GetInt32()));
        Assert.False(requirement.GetProperty("met").GetBoolean());
        Assert.Empty(jobs["warrior"].GetProperty("proficiencyRequirements").EnumerateArray());
    }

    // 規格「A job reports which conditions are met」：測試魔劍士要戰士 Lv 3 與術士 Lv 3；戰士 19,000 點（Lv 3）、術士 0 → 第一項達成、第二項沒有，不能轉
    [Fact]
    public async Task Jobs_RequirementMetIsReportedPerEntry()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", 19_000);

        var spellblade = (await JobsByIdAsync(client))["spellblade"];

        var requirements = spellblade.GetProperty("proficiencyRequirements").EnumerateArray().ToList();
        Assert.Equal(["warrior", "sorcerer"], requirements.Select(requirement => requirement.GetProperty("jobId").GetString()));
        Assert.Equal([true, false], requirements.Select(requirement => requirement.GetProperty("met").GetBoolean()));
        Assert.False(spellblade.GetProperty("eligible").GetBoolean());
    }

    private static async Task<Dictionary<string, JsonElement>> JobsByIdAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<JsonElement>("/api/jobs", CancellationToken)).EnumerateArray().ToDictionary(job => job.GetProperty("id").GetString()!);

    private static (long Proficiency, int Level, long InLevel, long? ForNextLevel) Progress(JsonElement job) => (
        job.GetProperty("proficiency").GetInt64(),
        job.GetProperty("proficiencyLevel").GetInt32(),
        job.GetProperty("proficiencyInLevel").GetInt64(),
        job.GetProperty("proficiencyForNextLevel").ValueKind == JsonValueKind.Null ? null : job.GetProperty("proficiencyForNextLevel").GetInt64());

    private async Task SetLevelAndStrengthAsync(long characterId, int level, int strength)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Level, level).SetProperty(character => character.BaseStr, strength), CancellationToken);
    }

    private static async Task AddProficiencyAsync(EndlessBattleApiFactory factory, long characterId, string jobId, long proficiency)
    {
        using var scope = factory.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().AddAsync(characterId, jobId, proficiency, CancellationToken);
    }

    private async Task<(HttpClient Client, long CharacterId)> CreateClientWithCharacterIdAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("轉職");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await using var context = database.CreateDbContext();
        var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
        return (client, characterId);
    }

    private async Task<long> GiveAsync(long characterId, string itemId, int quantity = 1)
    {
        await using var context = database.CreateDbContext();
        return await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, TestItems.Entry(0, itemId, quantity), CancellationToken);
    }

    private static async Task<JsonElement> InventoryAsync(HttpClient client) =>
        await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

    private static JsonElement Items(JsonElement inventory, string category) =>
        inventory.GetProperty("bag").EnumerateArray().Single(bag => bag.GetProperty("category").GetString() == category).GetProperty("items");

    // 裝上 16 把劍中的 1 把（背包武器 15 格全滿）：轉職照樣 200，劍留在身上
    [Fact]
    public async Task JobChange_SucceedsWithFullBag()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");
        for (var index = 0; index < 15; index++)
        {
            await GiveAsync(characterId, "test-sword");
        }

        (await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = sword }, CancellationToken)).EnsureSuccessStatusCode();

        var response = await ChangeAsync(client, "thief");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var equipped = Assert.Single((await InventoryAsync(client)).GetProperty("equipment").EnumerateArray());
        Assert.Equal(sword, equipped.GetProperty("item").GetProperty("inventoryId").GetInt64());
    }

    // 武器與補給（從 10 個那格分出 4 個）：轉職回 200，裝備欄與背包都和轉職前一樣
    [Fact]
    public async Task Change_KeepsEquipment()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");
        var supply = await GiveAsync(characterId, "test-supply", 10);
        (await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = sword }, CancellationToken)).EnsureSuccessStatusCode();
        (await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = supply, quantity = 4 }, CancellationToken)).EnsureSuccessStatusCode();
        var before = await InventoryAsync(client);

        var response = await ChangeAsync(client, "thief");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var after = await InventoryAsync(client);
        Assert.Equal(before.GetProperty("equipment").GetRawText(), after.GetProperty("equipment").GetRawText());
        Assert.Equal(before.GetProperty("bag").GetRawText(), after.GetProperty("bag").GetRawText());
    }

    // 規格 Example「current HP follows a lower maximum」：基礎 HP 上限 900、目前 1,000，穿著需求力量 30、HP 上限 +100 的鎖甲，力量 30；
    // 轉到力量 −10% 的測試哨兵（30×0.9＝27）後鎖甲失效，上限與目前都是 900；轉回戰士上限回到 1,000，目前仍是 900
    [Fact]
    public async Task JobChange_LowersCurrentHealthPointsToTheNewMaximum()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.BaseStr, 30).SetProperty(character => character.MaxHp, 900), CancellationToken);
        }

        var mail = await GiveAsync(characterId, "test-life-mail");
        (await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = mail }, CancellationToken)).EnsureSuccessStatusCode();
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Hp, 1000), CancellationToken);
        }

        (await ChangeAsync(client, "sentinel")).EnsureSuccessStatusCode();
        var weakened = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        (await ChangeAsync(client, "warrior")).EnsureSuccessStatusCode();
        var restored = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        Assert.Equal((900, 900), (weakened.GetProperty("stats").GetProperty("maxHealthPoints").GetInt32(), weakened.GetProperty("healthPoints").GetInt32()));
        Assert.Equal((1000, 900), (restored.GetProperty("stats").GetProperty("maxHealthPoints").GetInt32(), restored.GetProperty("healthPoints").GetInt32()));
    }

    // 規格 job-mastery-rewards「Job list for a character at level 2」：戰士 10,000 點 → Lv 2，五個等級獎勵照等級排、前兩筆 reached
    [Fact]
    public async Task Jobs_ReportLevelBonusesWithReached()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", 10_000);

        var bonuses = (await JobsByIdAsync(client))["warrior"].GetProperty("proficiencyLevelBonuses").EnumerateArray().ToList();

        Assert.Equal([1, 2, 3, 4, 5], bonuses.Select(bonus => bonus.GetProperty("level").GetInt32()));
        Assert.Equal([true, true, false, false, false], bonuses.Select(bonus => bonus.GetProperty("reached").GetBoolean()));
        Assert.All(bonuses, bonus => Assert.Equal(("Strength", "Flat", 10), (bonus.GetProperty("target").GetString(), bonus.GetProperty("kind").GetString(), bonus.GetProperty("value").GetInt32())));
    }

    // 規格 job-mastery-rewards「A job with two bonuses in level 5」：六筆、最後兩筆都是 Lv 5；百分比的小數照樣回報
    [Fact]
    public async Task Jobs_ReportEveryBonusOfALevel()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateClientWithCharacterIdAsync(factory);

        var bonuses = (await JobsByIdAsync(client))["spellblade"].GetProperty("proficiencyLevelBonuses").EnumerateArray().ToList();

        Assert.Equal([1, 2, 3, 4, 5, 5], bonuses.Select(bonus => bonus.GetProperty("level").GetInt32()));
        Assert.Equal(("Strength", 1.5m), (bonuses[^1].GetProperty("target").GetString(), bonuses[^1].GetProperty("value").GetDecimal()));
    }

    // 奧義：49,999 點還沒會、50,000 點會了；欄位與技能資料同一套，數值列是唯一一級的；沒有奧義的職業是 null
    [Theory]
    [InlineData(49_999, false)]
    [InlineData(50_000, true)]
    public async Task Jobs_ReportTheMasterySkill(long points, bool mastered)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await AddProficiencyAsync(factory, characterId, "warrior", points);

        var jobs = await JobsByIdAsync(client);

        var mastery = jobs["warrior"].GetProperty("masterySkill");
        Assert.Equal(
            ("warrior-mastery", "不屈", "Passive", "BeforeAttack", "戰士的奧義：物理傷害提升", mastered),
            (mastery.GetProperty("id").GetString(), mastery.GetProperty("name").GetString(), mastery.GetProperty("slotType").GetString(),
                mastery.GetProperty("timing").GetString(), mastery.GetProperty("description").GetString(), mastery.GetProperty("mastered").GetBoolean()));
        Assert.Equal(JsonValueKind.Null, mastery.GetProperty("icon").ValueKind);
        Assert.NotEmpty(mastery.GetProperty("rows").EnumerateArray());
        Assert.Equal(JsonValueKind.Null, jobs["thief"].GetProperty("masterySkill").ValueKind);
    }

    // 規格 Example「bonus entry」：職業清單每個職業帶補正；沒有補正的是空清單
    [Fact]
    public async Task Jobs_ListCarriesEachJobsBonuses()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var jobs = (await client.GetFromJsonAsync<JsonElement>("/api/jobs", CancellationToken)).EnumerateArray().ToDictionary(job => job.GetProperty("id").GetString()!);

        Assert.Contains(
            jobs["sentinel"].GetProperty("bonuses").EnumerateArray(),
            bonus => bonus.GetProperty("target").GetString() == "PhysicalArmor" && bonus.GetProperty("kind").GetString() == "Percent" && bonus.GetProperty("value").GetInt32() == 20);
        Assert.Empty(jobs["warrior"].GetProperty("bonuses").EnumerateArray());
    }

    // 角色回應的 stats 是補正後的值：力量 12 的角色轉成測試哨兵（力量 −10%）後 10.8 → 11，baseStats 仍是 12
    [Fact]
    public async Task Character_StatsAreAdjustedByTheJob()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.BaseStr, 12), CancellationToken);
        }

        (await ChangeAsync(client, "sentinel")).EnsureSuccessStatusCode();
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        Assert.Equal((11, 12), (me.GetProperty("stats").GetProperty("strength").GetInt32(), me.GetProperty("baseStats").GetProperty("strength").GetInt32()));
    }

    // 兩個角色同時轉職（各自過角色的版本鎖）：彼此的鎖不能互相卡住，10 輪全部 200
    [Fact]
    public async Task JobChange_TwoCharactersAtOnce_BothSucceed()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var players = new[] { await CreateClientWithCharacterIdAsync(factory), await CreateClientWithCharacterIdAsync(factory) };

        for (var round = 0; round < 10; round++)
        {
            var current = round % 2 == 0 ? "warrior" : "thief";
            foreach (var (_, characterId) in players)
            {
                await using var context = database.CreateDbContext();
                await new SkillLoadoutRepository(context).ReplaceAsync(
                    characterId, [new SkillSlot(1, current == "warrior" ? "burst" : "combo"), new SkillSlot(4, "iron-skin")], CancellationToken);
            }

            var target = current == "warrior" ? "thief" : "warrior";
            var responses = await Task.WhenAll(players.Select(player => ChangeAsync(player.Client, target)));

            Assert.All(responses, response => Assert.Equal(HttpStatusCode.OK, response.StatusCode));
        }
    }

    // 正式內容（job-6 戰士、job-7 術士、job-8 盜賊、job-18 元素劍士、job-19 咒術師）的 API 主機
    private static WebApplicationFactory<Program> WithOfficialContent(EndlessBattleApiFactory factory) =>
        factory.WithWebHostBuilder(builder => builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));

    private async Task<(HttpClient Client, long CharacterId)> CreateOfficialCharacterAsync(WebApplicationFactory<Program> factory, string jobId)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("元素");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name, jobId))).EnsureSuccessStatusCode();
        await using var context = database.CreateDbContext();
        var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
        return (client, characterId);
    }

    private static async Task AddOfficialProficiencyAsync(WebApplicationFactory<Program> factory, long characterId, string jobId, long proficiency)
    {
        if (proficiency == 0)
        {
            return;
        }

        using var scope = factory.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().AddAsync(characterId, jobId, proficiency, CancellationToken);
    }

    // 規格 tier-two-elemental-swordsman「Both first-tier jobs are needed」：熟練度 Lv 2 是 10,000 點、Lv 3 是 19,000 點
    [Theory]
    [InlineData("job-6", 19_000, 0, "PROFICIENCY_LEVEL_TOO_LOW:job-7")]
    [InlineData("job-7", 10_000, 19_000, "PROFICIENCY_LEVEL_TOO_LOW:job-6")]
    [InlineData("job-8", 0, 0, "PROFICIENCY_LEVEL_TOO_LOW:job-6,PROFICIENCY_LEVEL_TOO_LOW:job-7")]
    [InlineData("job-7", 19_000, 19_000, null)]
    public async Task ChangeToElementalSwordsman_NeedsBothJobs(string startingJobId, long warriorPoints, long sorcererPoints, string? reasons)
    {
        await using var api = new EndlessBattleApiFactory(database);
        await using var factory = WithOfficialContent(api);
        var (client, characterId) = await CreateOfficialCharacterAsync(factory, startingJobId);
        await AddOfficialProficiencyAsync(factory, characterId, "job-6", warriorPoints);
        await AddOfficialProficiencyAsync(factory, characterId, "job-7", sorcererPoints);

        var response = await ChangeAsync(client, "job-18");

        if (reasons is null)
        {
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
            Assert.Equal("job-18", me.GetProperty("jobId").GetString());
            var jobs = await JobsByIdAsync(client);
            Assert.Equal("元素劍士", jobs["job-18"].GetProperty("name").GetString());
            return;
        }

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(reasons.Split(','), problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
        Assert.Equal(startingJobId, (await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)).GetProperty("jobId").GetString());
    }

    // 規格同一份的「Mastery is reached at proficiency level 5」：元素劍士熟練度 50,000 點（Lv 5）→ 會了奧義元素共鳴，技能總覽的元素劍士一欄也列出它
    [Fact]
    public async Task MasteringTheElementalSwordsman_GrantsSkill613()
    {
        await using var api = new EndlessBattleApiFactory(database);
        await using var factory = WithOfficialContent(api);
        var (client, characterId) = await CreateOfficialCharacterAsync(factory, "job-6");
        await AddOfficialProficiencyAsync(factory, characterId, "job-18", 49_999);
        var before = (await JobsByIdAsync(client))["job-18"].GetProperty("masterySkill");
        await AddOfficialProficiencyAsync(factory, characterId, "job-18", 1);

        var mastery = (await JobsByIdAsync(client))["job-18"].GetProperty("masterySkill");
        var overview = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);

        Assert.Equal(("skill-613", "元素共鳴", false, true),
            (mastery.GetProperty("id").GetString(), mastery.GetProperty("name").GetString(), before.GetProperty("mastered").GetBoolean(), mastery.GetProperty("mastered").GetBoolean()));
        var group = overview.GetProperty("jobs").EnumerateArray().Single(job => job.GetProperty("jobId").GetString() == "job-18");
        var listed = group.GetProperty("skills").EnumerateArray().Single(skill => skill.GetProperty("id").GetString() == "skill-613");
        Assert.Equal((1, true), (listed.GetProperty("level").GetInt32(), listed.GetProperty("mastery").GetBoolean()));
    }

    // 規格 tier-two-hexer-skills「Both jobs are needed」：術士轉咒術師；熟練度 Lv 2 是 10,000 點、Lv 3 是 19,000 點、Lv 5 是 50,000 點
    [Theory]
    [InlineData(19_000, 19_000, null)]
    [InlineData(19_000, 10_000, "PROFICIENCY_LEVEL_TOO_LOW:job-8")]
    [InlineData(10_000, 50_000, "PROFICIENCY_LEVEL_TOO_LOW:job-7")]
    [InlineData(0, 0, "PROFICIENCY_LEVEL_TOO_LOW:job-7,PROFICIENCY_LEVEL_TOO_LOW:job-8")]
    public async Task ChangeToHexer_NeedsBothJobs(long sorcererPoints, long thiefPoints, string? reasons)
    {
        await using var api = new EndlessBattleApiFactory(database);
        await using var factory = WithOfficialContent(api);
        var (client, characterId) = await CreateOfficialCharacterAsync(factory, "job-7");
        await AddOfficialProficiencyAsync(factory, characterId, "job-7", sorcererPoints);
        await AddOfficialProficiencyAsync(factory, characterId, "job-8", thiefPoints);

        var response = await ChangeAsync(client, "job-19");

        if (reasons is null)
        {
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
            Assert.Equal("job-19", me.GetProperty("jobId").GetString());
            Assert.Equal("咒術師", (await JobsByIdAsync(client))["job-19"].GetProperty("name").GetString());
            return;
        }

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(reasons.Split(','), problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
        Assert.Equal("job-7", (await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)).GetProperty("jobId").GetString());
    }

    // 規格 tier-two-tamer-skills「樂手 alone is not enough」：樂手轉馴獸師；熟練度 Lv 2 是 10,000 點、Lv 3 是 19,000 點
    [Theory]
    [InlineData(19_000, 10_000, "PROFICIENCY_LEVEL_TOO_LOW:job-8")]
    [InlineData(10_000, 19_000, "PROFICIENCY_LEVEL_TOO_LOW:job-9")]
    [InlineData(19_000, 19_000, null)]
    public async Task ChangeToTamer_NeedsTheMinstrelAndTheThief(long minstrelPoints, long thiefPoints, string? reasons)
    {
        await using var api = new EndlessBattleApiFactory(database);
        await using var factory = WithOfficialContent(api);
        var (client, characterId) = await CreateOfficialCharacterAsync(factory, "job-9");
        await AddOfficialProficiencyAsync(factory, characterId, "job-9", minstrelPoints);
        await AddOfficialProficiencyAsync(factory, characterId, "job-8", thiefPoints);

        var response = await ChangeAsync(client, "job-17");

        if (reasons is null)
        {
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
            Assert.Equal("job-17", me.GetProperty("jobId").GetString());
            Assert.Equal("馴獸師", (await JobsByIdAsync(client))["job-17"].GetProperty("name").GetString());
            return;
        }

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(reasons.Split(','), problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
        Assert.Equal("job-9", (await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)).GetProperty("jobId").GetString());
    }

    // 規格同一份的「A 馴獸師 from before the change stays」：盜賊熟練度 0 的馴獸師升一級的那場勝場之後，仍是馴獸師、熟練度照加
    [Fact]
    public async Task ATamerWithoutTheThiefStaysATamer()
    {
        await using var api = new EndlessBattleApiFactory(database);
        await using var factory = WithOfficialContent(api);
        var (client, characterId) = await CreateOfficialCharacterAsync(factory, "job-9");
        using (var scope = factory.Services.CreateScope())
        {
            var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
            var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
            var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
            await characters.UpdateAsync(character! with { JobId = "job-17", Experience = character.NextLevelExperience }, CancellationToken);
        }

        api.Clock.Advance(TimeSpan.FromSeconds(60));
        var body = await AdventureEndpointsTests.AdvanceAsync(client);

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.True(body.GetProperty("summary").GetProperty("levelsGained").GetInt32() >= 1);
        Assert.Equal("job-17", me.GetProperty("jobId").GetString());
        Assert.True(me.GetProperty("jobProficiency").EnumerateArray().Single(job => job.GetProperty("jobId").GetString() == "job-17").GetProperty("proficiency").GetInt64() > 0);
        Assert.DoesNotContain(me.GetProperty("jobProficiency").EnumerateArray(), job => job.GetProperty("jobId").GetString() == "job-8" && job.GetProperty("proficiency").GetInt64() > 0);
    }

    // 規格「The job list shows both conditions」：術士 Lv 3（19,000 點）、盜賊 Lv 1（4,000 點）→ 咒術師不能轉，術士一項達成、盜賊一項沒有，上一階是術士
    [Fact]
    public async Task JobList_ShowsBothConditionsOfTheHexer()
    {
        await using var api = new EndlessBattleApiFactory(database);
        await using var factory = WithOfficialContent(api);
        var (client, characterId) = await CreateOfficialCharacterAsync(factory, "job-7");
        await AddOfficialProficiencyAsync(factory, characterId, "job-7", 19_000);
        await AddOfficialProficiencyAsync(factory, characterId, "job-8", 4_000);

        var hexer = (await JobsByIdAsync(client))["job-19"];

        Assert.False(hexer.GetProperty("eligible").GetBoolean());
        Assert.Equal("job-7", hexer.GetProperty("parentId").GetString());
        Assert.Equal(
            [("job-7", "術士", 3, 3, true), ("job-8", "盜賊", 3, 1, false)],
            hexer.GetProperty("proficiencyRequirements").EnumerateArray().Select(requirement => (
                requirement.GetProperty("jobId").GetString(), requirement.GetProperty("name").GetString(), requirement.GetProperty("level").GetInt32(),
                requirement.GetProperty("currentLevel").GetInt32(), requirement.GetProperty("met").GetBoolean())));
    }

    // 規格 tier-two-hexer-skills「The job list shows the skills」：正式內容的職業清單裡，咒術師教施毒、虛弱印記、厄運三招，奧義是蝕骨
    [Fact]
    public async Task JobList_ShowsTheHexersSkillsAndMastery()
    {
        await using var api = new EndlessBattleApiFactory(database);
        await using var factory = WithOfficialContent(api);
        var (client, _) = await CreateOfficialCharacterAsync(factory, "job-7");

        var hexer = (await JobsByIdAsync(client))["job-19"];

        Assert.Equal(
            [("skill-801", "施毒"), ("skill-802", "虛弱印記"), ("skill-803", "厄運")],
            hexer.GetProperty("skills").EnumerateArray().Select(skill => (skill.GetProperty("id").GetString(), skill.GetProperty("name").GetString())));
        var mastery = hexer.GetProperty("masterySkill");
        Assert.Equal(("skill-614", "蝕骨"), (mastery.GetProperty("id").GetString(), mastery.GetProperty("name").GetString()));
    }
}
