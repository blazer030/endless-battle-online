using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using MySql.Data.MySqlClient;

namespace EndlessBattle.Tests.Api;

// 新戰士 2000 錢；burst lv1 要 500 錢
public class SkillEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<HttpClient> CreateClientWithCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var created = await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("習技")));
        created.EnsureSuccessStatusCode();
        return client;
    }

    private static async Task<long> CharacterIdAsync(EndlessBattleApiFactory factory, HttpClient client)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        return character!.Id;
    }

    private static async Task AddProficiencyAsync(EndlessBattleApiFactory factory, HttpClient client, string jobId, long proficiency)
    {
        var characterId = await CharacterIdAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>()
            .AddAsync(characterId, jobId, proficiency, CancellationToken);
    }

    private static async Task<JsonElement> ReadOkAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    private static async Task<IReadOnlyList<string>> ReadReasonsAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        return problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()!).ToList();
    }

    private static Task<HttpResponseMessage> PutSlotsAsync(HttpClient client, params object[] slots) =>
        client.PutAsJsonAsync("/api/skills/slots", new { slots }, CancellationToken);

    [Fact]
    public async Task Overview_ListsCurrentJobSkillsWithNextLevel()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var body = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);

        Assert.Equal("warrior", body.GetProperty("jobId").GetString());
        Assert.Empty(body.GetProperty("slots").EnumerateArray());
        var skills = body.GetProperty("skills").EnumerateArray().ToList();
        Assert.Equal(["burst", "iron-skin"], skills.Select(skill => skill.GetProperty("id").GetString()));
        var burst = skills[0];
        Assert.Equal("爆氣", burst.GetProperty("name").GetString());
        Assert.Equal("Active", burst.GetProperty("slotType").GetString());
        Assert.Equal(0, burst.GetProperty("level").GetInt32());
        Assert.Equal(5, burst.GetProperty("maxLevel").GetInt32());
        var next = burst.GetProperty("next");
        Assert.Equal(1, next.GetProperty("level").GetInt32());
        Assert.Equal(500, next.GetProperty("money").GetInt64());
        Assert.True(next.GetProperty("canLearn").GetBoolean());
        Assert.True(burst.GetProperty("taughtByCurrentJob").GetBoolean());
        Assert.True(next.GetProperty("enoughMoney").GetBoolean());
        Assert.False(next.TryGetProperty("reasons", out _));
        // 效果文字由條件、消耗、效果產生；未學時目前等級沒有效果文字；被動硬甲常駐
        Assert.Equal("機率 40%｜消耗 SP 5｜自己物理傷害 +1%，3 回合｜冷卻 6 回合", next.GetProperty("summary").GetString());
        Assert.Equal(JsonValueKind.Null, burst.GetProperty("summary").ValueKind);
        Assert.Equal("常駐｜自己物理護甲 +1%", skills[1].GetProperty("next").GetProperty("summary").GetString());
    }

    // 滿級時 next 為 null；直接寫入技能書，跳過五次學習
    [Fact]
    public async Task Overview_ShowsNoNextLevel_AtMaxLevel()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var characterId = await CharacterIdAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>()
                .UpsertAsync(characterId, new LearnedSkill("burst", 5), CancellationToken);
        }

        var body = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);

        var burst = body.GetProperty("skills").EnumerateArray().First(skill => skill.GetProperty("id").GetString() == "burst");
        Assert.Equal(5, burst.GetProperty("level").GetInt32());
        Assert.Equal(JsonValueKind.Null, burst.GetProperty("next").ValueKind);
    }

    // 狂暴爆氣（他職業技能，已學 lv1）要先把爆氣學到 3 級：回傳前置技能的 id、名稱與等級；沒有前置技能時為 null
    [Fact]
    public async Task Skills_ReturnPrerequisite()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var characterId = await CharacterIdAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>()
                .UpsertAsync(characterId, new LearnedSkill("advanced-burst", 1), CancellationToken);
        }

        var skills = (await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken)).GetProperty("skills").EnumerateArray()
            .ToDictionary(skill => skill.GetProperty("id").GetString()!);

        var prerequisite = skills["advanced-burst"].GetProperty("prerequisite");
        Assert.Equal("burst", prerequisite.GetProperty("skillId").GetString());
        Assert.Equal("爆氣", prerequisite.GetProperty("name").GetString());
        Assert.Equal(3, prerequisite.GetProperty("level").GetInt32());
        Assert.False(prerequisite.GetProperty("met").GetBoolean());
        Assert.False(skills["advanced-burst"].GetProperty("taughtByCurrentJob").GetBoolean());
        Assert.False(skills["advanced-burst"].GetProperty("next").GetProperty("canLearn").GetBoolean());
        Assert.Equal(JsonValueKind.Null, skills["burst"].GetProperty("prerequisite").ValueKind);
    }

    // 治癒（他職業技能，已學 lv1）：效果文字含 HP 條件、SP 消耗、回復量與冷卻；舊的 trigger、chance、rounds 欄位不再回傳
    [Fact]
    public async Task Skills_ReturnSummaryAndDescription()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var characterId = await CharacterIdAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>()
                .UpsertAsync(characterId, new LearnedSkill("heal", 1), CancellationToken);
        }

        var skills = (await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken)).GetProperty("skills").EnumerateArray()
            .ToDictionary(skill => skill.GetProperty("id").GetString()!);

        var heal = skills["heal"];
        Assert.Equal("HP 低於 50%｜消耗 SP 5｜回復 HP 智力×100%，1 回合｜冷卻 3 回合", heal.GetProperty("summary").GetString());
        Assert.False(string.IsNullOrEmpty(heal.GetProperty("description").GetString()));
        Assert.Equal("BeforeAttack", heal.GetProperty("timing").GetString());
        Assert.False(heal.TryGetProperty("trigger", out _));
        Assert.False(heal.TryGetProperty("chance", out _));
        Assert.False(heal.TryGetProperty("jobId", out _));
    }

    // 規格「Skill overview lists each held job's skills」：jobs 帶每個職業的技能與數值列，不帶原因代碼
    [Fact]
    public async Task Get_CarriesJobsWithoutReasons()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var characterId = await CharacterIdAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>().UpsertAsync(characterId, new LearnedSkill("combo", 1), CancellationToken);
        }

        var body = await ReadOkAsync(await client.GetAsync("/api/skills", CancellationToken));

        var jobs = body.GetProperty("jobs").EnumerateArray().ToList();
        Assert.Equal(["warrior", "thief"], jobs.Select(job => job.GetProperty("jobId").GetString()));
        Assert.True(jobs[0].GetProperty("current").GetBoolean());
        var burst = jobs[0].GetProperty("skills")[0];
        Assert.Equal(JsonValueKind.Null, burst.GetProperty("rows").ValueKind);
        var next = burst.GetProperty("next");
        Assert.Equal("Role", next.GetProperty("rows")[0].GetProperty("kind").GetString());
        Assert.False(next.TryGetProperty("reasons", out _));
        Assert.False(burst.TryGetProperty("reasons", out _));
    }

    // 規格 skill-learning「Skill level detail rows」、job-change「Job list carries each job's skills」：
    // 連擊有兩個效果，數值列一個效果一列，職業清單是同一份；摘要仍接成一句
    [Fact]
    public async Task Rows_CarryOneRowPerEffect()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var characterId = await CharacterIdAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>().UpsertAsync(characterId, new LearnedSkill("combo", 1), CancellationToken);
        }

        var overview = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);
        var jobs = await client.GetFromJsonAsync<JsonElement>("/api/jobs", CancellationToken);

        string[] expected = ["Role 攻擊", "Trigger 機率 40%", "Cost SP 5", "Effect 物理連擊 2 次，1 回合", "Effect 自己物理傷害 -1%，1 回合", "Cooldown 4 回合"];
        Assert.Equal(expected, RowsOf(ById(overview.GetProperty("jobs"), "jobId", "thief").GetProperty("skills")[0]));
        Assert.Equal(expected, RowsOf(ById(jobs, "id", "thief").GetProperty("skills")[0].GetProperty("levels")[0]));
        Assert.Equal(
            "機率 40%｜消耗 SP 5｜物理連擊 2 次，1 回合、自己物理傷害 -1%，1 回合｜冷卻 4 回合",
            ById(overview.GetProperty("skills"), "id", "combo").GetProperty("summary").GetString());

        static JsonElement ById(JsonElement list, string key, string id) =>
            list.EnumerateArray().Single(entry => entry.GetProperty(key).GetString() == id);
        static IEnumerable<string> RowsOf(JsonElement level) =>
            level.GetProperty("rows").EnumerateArray().Select(row => $"{row.GetProperty("kind").GetString()} {row.GetProperty("text").GetString()}");
    }

    // 規格 skill-learning「Learning the first level」：新戰士 2000 錢、沒有熟練度紀錄，burst Lv1 要 500 錢 → Lv1、剩 1500、熟練度不變
    [Fact]
    public async Task 學第一級只扣金幣()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var body = await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "burst" }, CancellationToken));

        Assert.Equal(1, body.GetProperty("skills").EnumerateArray().First(skill => skill.GetProperty("id").GetString() == "burst").GetProperty("level").GetInt32());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(1500, me.GetProperty("money").GetInt64());
        Assert.Empty(me.GetProperty("jobProficiency").EnumerateArray());
    }

    // 規格 skill-learning「Learning the next level」：burst Lv1、2000 錢，Lv2 要 2000 錢 → Lv2、剩 0；戰士熟練度 1000 不變
    [Fact]
    public async Task 升下一級只扣金幣()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddProficiencyAsync(factory, client, "warrior", 1000);
        var characterId = await CharacterIdAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>().UpsertAsync(characterId, new LearnedSkill("burst", 1), CancellationToken);
        }

        var body = await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "burst" }, CancellationToken));

        Assert.Equal(2, body.GetProperty("skills").EnumerateArray().First(skill => skill.GetProperty("id").GetString() == "burst").GetProperty("level").GetInt32());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(0, me.GetProperty("money").GetInt64());
        var warrior = Assert.Single(me.GetProperty("jobProficiency").EnumerateArray());
        Assert.Equal(1000, warrior.GetProperty("proficiency").GetInt64());
    }

    // 規格 skill-learning「Upgrading a previous job's skill」：戰士學過盜賊的 combo Lv1、2000 錢（Lv2 要 2000）→ Lv2、剩 0、仍是戰士
    [Fact]
    public async Task 轉職後升級以前學的技能()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var characterId = await CharacterIdAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>().UpsertAsync(characterId, new LearnedSkill("combo", 1), CancellationToken);
        }

        var body = await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "combo" }, CancellationToken));

        Assert.Equal(2, body.GetProperty("skills").EnumerateArray().First(skill => skill.GetProperty("id").GetString() == "combo").GetProperty("level").GetInt32());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(("warrior", 0L), (me.GetProperty("jobId").GetString(), me.GetProperty("money").GetInt64()));
    }

    // 規格 skill-learning「A previous job's unlearned skill」：戰士沒學過吟遊詩人的 lullaby → WRONG_JOB，什麼都不變
    [Fact]
    public async Task 沒學過的別職技能回WRONG_JOB()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var response = await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "lullaby" }, CancellationToken);

        Assert.Equal(["WRONG_JOB"], await ReadReasonsAsync(response));
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(2000, me.GetProperty("money").GetInt64());
    }

    // 規格 skill-learning「No skill-point fields」：頂層沒有 skillPoints；skills 與 jobs 的 next 沒有 proficiency、skillPoints、
    // enoughProficiency、enoughSkillPoints；jobs 沒有 skillPoints
    [Fact]
    public async Task 沒有技能點欄位()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddProficiencyAsync(factory, client, "warrior", 1000);

        var body = await ReadOkAsync(await client.GetAsync("/api/skills", CancellationToken));

        Assert.False(body.TryGetProperty("skillPoints", out _));
        var nexts = body.GetProperty("skills").EnumerateArray().Select(skill => skill.GetProperty("next"))
            .Concat(body.GetProperty("jobs").EnumerateArray().SelectMany(job => job.GetProperty("skills").EnumerateArray()).Select(skill => skill.GetProperty("next")))
            .ToList();
        Assert.Equal(4, nexts.Count);
        foreach (var next in nexts)
        {
            Assert.Equal(
                [],
                new[] { "proficiency", "skillPoints", "enoughProficiency", "enoughSkillPoints" }.Where(name => next.TryGetProperty(name, out _)));
        }

        Assert.All(body.GetProperty("jobs").EnumerateArray(), job => Assert.False(job.TryGetProperty("skillPoints", out _)));
    }

    // 規格 skill-learning「Money decides canLearn」的反面：499 錢學不起 burst Lv1（500）→ enoughMoney、canLearn 都是 false
    [Fact]
    public async Task 金幣不夠時canLearn為false()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using (var scope = factory.Services.CreateScope())
        {
            var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
            var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
            await characters.UpdateAsync(character! with { Money = 499 }, CancellationToken);
        }

        var body = await ReadOkAsync(await client.GetAsync("/api/skills", CancellationToken));

        var burst = body.GetProperty("jobs")[0].GetProperty("skills").EnumerateArray().Single(skill => skill.GetProperty("id").GetString() == "burst");
        Assert.Equal((false, false), (burst.GetProperty("next").GetProperty("enoughMoney").GetBoolean(), burst.GetProperty("next").GetProperty("canLearn").GetBoolean()));
        var legacy = body.GetProperty("skills").EnumerateArray().Single(skill => skill.GetProperty("id").GetString() == "burst").GetProperty("next");
        Assert.Equal((false, false), (legacy.GetProperty("enoughMoney").GetBoolean(), legacy.GetProperty("canLearn").GetBoolean()));
    }

    [Fact]
    public async Task Learn_ReturnsUpdatedOverview()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var body = await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "burst" }, CancellationToken));

        var burst = body.GetProperty("skills").EnumerateArray().First(skill => skill.GetProperty("id").GetString() == "burst");
        Assert.Equal(1, burst.GetProperty("level").GetInt32());
        Assert.Equal("機率 40%｜消耗 SP 5｜自己物理傷害 +1%，3 回合｜冷卻 6 回合", burst.GetProperty("summary").GetString());
        Assert.Equal(2, burst.GetProperty("next").GetProperty("level").GetInt32());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(1500, me.GetProperty("money").GetInt64());
        Assert.Empty(me.GetProperty("jobProficiency").EnumerateArray());
    }

    // advanced-burst 要先把 burst 學到 3 級；新戰士 burst 0 級，而且戰士不教這個技能（job-skills.json 只有劍士）
    [Fact]
    public async Task Learn_RefusesMissingPrerequisite()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var response = await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "advanced-burst" }, CancellationToken);

        Assert.Contains("PREREQUISITE", await ReadReasonsAsync(response));
    }

    [Theory]
    [InlineData("""{"skillId":"no-such-skill"}""")]
    [InlineData("""{}""")]
    public async Task Learn_Returns400_WhenSkillUnknown(string json)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var response = await client.PostAsync(
            "/api/skills/learn", new StringContent(json, Encoding.UTF8, "application/json"), CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    // 規格 skill-learning「Idle time before the change is fought with the old slots」：等待在 60 秒前結束、欄位 1 裝著爆氣的角色清空欄位 1：
    // 回應的欄位是空的，那 60 秒在換欄位前已經結算掉——同一刻進場沒有場次可結算
    [Fact]
    public async Task Slots_SettleTheAdventureBeforeSaving()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "burst" }, CancellationToken));
        await ReadOkAsync(await PutSlotsAsync(client, new { slot = 1, skillId = "burst" }));
        factory.Clock.Advance(TimeSpan.FromSeconds(60));

        var saved = await ReadOkAsync(await PutSlotsAsync(client));
        var entered = await ReadOkAsync(await client.PostAsync("/api/adventure/offline", null, CancellationToken));

        Assert.Empty(saved.GetProperty("slots").EnumerateArray());
        Assert.Equal(0, entered.GetProperty("summary").GetProperty("fights").GetInt32());
    }

    // 已學 burst（主動）與 iron-skin（被動）；stun 未學
    [Theory]
    [InlineData("""[{"slot":4,"skillId":"burst"}]""", "ACTIVE_IN_PASSIVE_SLOT")]
    [InlineData("""[{"slot":1,"skillId":"burst"},{"slot":2,"skillId":"burst"}]""", "DUPLICATE_SKILL")]
    [InlineData("""[{"slot":1,"skillId":"iron-skin"}]""", "PASSIVE_IN_ACTIVE_SLOT")]
    [InlineData("""[{"slot":1,"skillId":"stun"}]""", "NOT_LEARNED")]
    public async Task Slots_RejectInvalidLoadout_AndKeepExisting(string slotsJson, string reason)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "burst" }, CancellationToken));
        await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "iron-skin" }, CancellationToken));
        var saved = await ReadOkAsync(await PutSlotsAsync(client, new { slot = 1, skillId = "burst" }));
        Assert.Single(saved.GetProperty("slots").EnumerateArray());

        var rejected = await client.PutAsync(
            "/api/skills/slots", new StringContent($$"""{"slots":{{slotsJson}}}""", Encoding.UTF8, "application/json"), CancellationToken);

        Assert.Contains(reason, await ReadReasonsAsync(rejected));
        var body = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);
        var slot = Assert.Single(body.GetProperty("slots").EnumerateArray());
        Assert.Equal(1, slot.GetProperty("slot").GetInt32());
        Assert.Equal("burst", slot.GetProperty("skillId").GetString());
    }

    // 被動欄不限職業：戰士學了 iron-skin 後轉成盜賊，仍能把它裝進欄 4，轉職也不清掉已裝的被動
    [Fact]
    public async Task Slots_AcceptPassiveLearnedInAnotherJob()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "iron-skin" }, CancellationToken));
        await ReadOkAsync(await PutSlotsAsync(client, new { slot = 4, skillId = "iron-skin" }));

        await ReadOkAsync(await client.PostAsJsonAsync("/api/jobs/change", new { jobId = "thief" }, CancellationToken));
        var afterChange = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);
        var saved = await ReadOkAsync(await PutSlotsAsync(client, new { slot = 5, skillId = "iron-skin" }));

        Assert.Equal("thief", afterChange.GetProperty("jobId").GetString());
        Assert.Equal("iron-skin", Assert.Single(afterChange.GetProperty("slots").EnumerateArray()).GetProperty("skillId").GetString());
        Assert.Equal(5, Assert.Single(saved.GetProperty("slots").EnumerateArray()).GetProperty("slot").GetInt32());
    }

    // 規格 job-mastery-rewards：戰士練滿（50,000 點）後轉成術士，仍能把被動奧義 warrior-mastery 裝進欄 4
    [Fact]
    public async Task Slots_AcceptAMasteredMasterySkillInAnotherJob()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddProficiencyAsync(factory, client, "warrior", 50_000);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/jobs/change", new { jobId = "sorcerer" }, CancellationToken));

        var saved = await ReadOkAsync(await PutSlotsAsync(client, new { slot = 4, skillId = "warrior-mastery" }));

        var slot = Assert.Single(saved.GetProperty("slots").EnumerateArray());
        Assert.Equal(4, slot.GetProperty("slot").GetInt32());
        Assert.Equal("warrior-mastery", slot.GetProperty("skillId").GetString());
    }

    // 差一點沒練滿：奧義不算已學，欄位不變
    [Fact]
    public async Task Slots_RefuseAnUnmasteredMasterySkill()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddProficiencyAsync(factory, client, "warrior", 49_999);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/jobs/change", new { jobId = "sorcerer" }, CancellationToken));

        var rejected = await PutSlotsAsync(client, new { slot = 4, skillId = "warrior-mastery" });

        Assert.Equal(["NOT_LEARNED"], await ReadReasonsAsync(rejected));
        var body = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);
        Assert.Empty(body.GetProperty("slots").EnumerateArray());
    }

    // 規格 job-mastery-rewards「Learning a mastery skill」：沒有職業教它，回 WRONG_JOB，錢、熟練度、技能書都不變
    [Fact]
    public async Task Learn_MasterySkillIsRefused()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddProficiencyAsync(factory, client, "warrior", 50_000);
        var before = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        var rejected = await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "warrior-mastery" }, CancellationToken);

        Assert.Equal(["WRONG_JOB"], await ReadReasonsAsync(rejected));
        var after = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(before.GetProperty("money").GetInt64(), after.GetProperty("money").GetInt64());
        Assert.Equal(50_000, Assert.Single(after.GetProperty("jobProficiency").EnumerateArray()).GetProperty("proficiency").GetInt64());
        using var scope = factory.Services.CreateScope();
        Assert.Empty(await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>().ListAsync(await CharacterIdAsync(factory, client), CancellationToken));
    }

    // 規格 skill-learning「Mastered job that is not the current job」：術士的戰士那一筆，學過的技能之後是奧義（Lv 1／1、沒有下一級）；
    // 沒學過戰士任何技能也有戰士那一筆，只列奧義
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Skills_ListAMasteredMasterySkillLast(bool learnBurst)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddProficiencyAsync(factory, client, "warrior", 50_000);
        if (learnBurst)
        {
            await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "burst" }, CancellationToken));
        }

        await ReadOkAsync(await client.PostAsJsonAsync("/api/jobs/change", new { jobId = "sorcerer" }, CancellationToken));

        var body = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);
        var warrior = body.GetProperty("jobs").EnumerateArray().Single(job => job.GetProperty("jobId").GetString() == "warrior");
        var skills = warrior.GetProperty("skills").EnumerateArray().ToList();
        Assert.Equal(learnBurst ? ["burst", "warrior-mastery"] : ["warrior-mastery"], skills.Select(skill => skill.GetProperty("id").GetString()));
        Assert.Equal(learnBurst ? [false, true] : [true], skills.Select(skill => skill.GetProperty("mastery").GetBoolean()));
        var mastery = skills[^1];
        Assert.Equal((1, 1), (mastery.GetProperty("level").GetInt32(), mastery.GetProperty("maxLevel").GetInt32()));
        Assert.NotEmpty(mastery.GetProperty("rows").EnumerateArray());
        Assert.Equal(JsonValueKind.Null, mastery.GetProperty("prerequisite").ValueKind);
        Assert.Equal(JsonValueKind.Null, mastery.GetProperty("next").ValueKind);
    }

    // 兩個職業都練滿：每個奧義只出現在自己職業那一筆
    [Fact]
    public async Task Skills_ListEachMasterySkillUnderItsOwnJob()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddProficiencyAsync(factory, client, "warrior", 50_000);
        await AddProficiencyAsync(factory, client, "sorcerer", 50_000);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/jobs/change", new { jobId = "sorcerer" }, CancellationToken));

        var body = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);

        var masteries = body.GetProperty("jobs").EnumerateArray()
            .Select(job => (
                job.GetProperty("jobId").GetString(),
                job.GetProperty("skills").EnumerateArray()
                    .Where(skill => skill.GetProperty("mastery").GetBoolean())
                    .Select(skill => skill.GetProperty("id").GetString())
                    .ToList()))
            .ToDictionary(pair => pair.Item1!, pair => pair.Item2);
        Assert.Equal(["sorcerer-mastery"], masteries["sorcerer"]);
        Assert.Equal(["warrior-mastery"], masteries["warrior"]);
    }

    // 規格 skill-learning「Not mastered」：49,999 點的戰士，總覽沒有奧義，每個技能 mastery 都是 false
    [Fact]
    public async Task Skills_OmitAnUnmasteredMasterySkill()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await AddProficiencyAsync(factory, client, "warrior", 49_999);

        var body = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);

        var skills = body.GetProperty("jobs").EnumerateArray().SelectMany(job => job.GetProperty("skills").EnumerateArray()).ToList();
        Assert.NotEmpty(skills);
        Assert.DoesNotContain(skills, skill => skill.GetProperty("id").GetString() == "warrior-mastery");
        Assert.All(skills, skill => Assert.False(skill.GetProperty("mastery").GetBoolean()));
        Assert.DoesNotContain(body.GetProperty("skills").EnumerateArray(), skill => skill.GetProperty("id").GetString() == "warrior-mastery");
    }

    // 發動率由技能決定：請求帶的舊欄位 chance 直接忽略、回應沒有 chance；省略的欄位＝清空
    [Fact]
    public async Task Slots_IgnoreChanceAndClearOmitted()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "burst" }, CancellationToken));

        var body = await ReadOkAsync(await PutSlotsAsync(client, new { slot = 2, skillId = "burst", chance = 55 }));
        var slot = Assert.Single(body.GetProperty("slots").EnumerateArray());
        Assert.Equal(["slot", "skillId"], slot.EnumerateObject().Select(property => property.Name));

        var cleared = await ReadOkAsync(await PutSlotsAsync(client));
        Assert.Empty(cleared.GetProperty("slots").EnumerateArray());
    }

    // 先找角色再找技能：沒有角色時一律 404
    [Fact]
    public async Task Learn_Returns404_WhenNoCharacter_EvenIfSkillUnknown()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.PostAsJsonAsync("/api/skills/learn", new { skillId = "no-such-skill" }, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Overview_Returns404_WhenNoCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.GetAsync("/api/skills", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Overview_RequiresAuthentication()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().GetAsync("/api/skills", CancellationToken);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    // spec game-api-contract：Missing field
    [Fact]
    public async Task Learn_MissingSkillId_RequestInvalid()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.PostAsJsonAsync("/api/skills/learn", new { }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["REQUEST_INVALID"], await response.ReadReasonsAsync());
    }

    // 規格 tier-two-hexer-skills「job-19 teaches three skills」的「A character who learned the old 施毒 loses it」：正式內容（已沒有 skill-434）的戰士
    // 學過 skill-434 Lv 2 放在技能欄 1、重斬 Lv 1 放在技能欄 2；套用移除舊施毒的 migration 後，技能總覽沒有 skill-434、欄 1 是空的、欄 2 不變，下一場戰鬥跑得完
    [Fact]
    public async Task A_character_who_learned_the_old_poison_loses_it()
    {
        await using var api = new EndlessBattleApiFactory(database);
        await using var factory = api.WithWebHostBuilder(builder => builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("施毒"), "job-6"))).EnsureSuccessStatusCode();
        await client.EnterAdventureAsync();
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
        var character = (await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken))!;
        await ExecuteAsync($"""
            INSERT INTO character_skills (character_id, skill_id, level) VALUES ({character.Id}, 'skill-434', 2), ({character.Id}, 'skill-701', 1);
            INSERT INTO character_skill_slots (character_id, slot, skill_id) VALUES ({character.Id}, 1, 'skill-434'), ({character.Id}, 2, 'skill-701');
            """);

        await ExecuteAsync(await File.ReadAllTextAsync(Path.Combine(BackendPaths.BackendDirectory, "db", "dml", "V000000040__remove_old_poison_skill.sql"), CancellationToken));

        var overview = await ReadOkAsync(await client.GetAsync("/api/skills", CancellationToken));
        Assert.DoesNotContain("skill-434", overview.GetProperty("skills").EnumerateArray().Select(skill => skill.GetProperty("id").GetString()));
        Assert.Contains("skill-701", overview.GetProperty("skills").EnumerateArray().Select(skill => skill.GetProperty("id").GetString()));
        Assert.Equal([(2, "skill-701")], overview.GetProperty("slots").EnumerateArray().Select(slot => (slot.GetProperty("slot").GetInt32(), slot.GetProperty("skillId").GetString())));
        var current = (await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken))!;
        await characters.UpdateAsync(current with { LastSettledAt = api.Clock.UtcNow.AddSeconds(-1.5), SavedWait = new SavedWait("interval", 5, null, null, null) }, CancellationToken);
        var advanced = await ReadOkAsync(await client.PostAsync("/api/adventure/advance", null, CancellationToken));
        Assert.Equal(1, advanced.GetProperty("summary").GetProperty("fights").GetInt32());
    }

    private async Task ExecuteAsync(string sql)
    {
        await using var connection = new MySqlConnection(database.ConnectionString);
        await connection.OpenAsync(CancellationToken);
        await new MySqlScript(connection, sql).ExecuteAsync(CancellationToken);
    }
}
