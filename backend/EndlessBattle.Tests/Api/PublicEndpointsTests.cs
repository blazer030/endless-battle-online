using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Api.Auth;
using EndlessBattle.Application.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

public class PublicEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Fact]
    public async Task PublicSettings_RespondsWithoutToken()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().GetAsync("/api/public/settings", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var settings = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["1:男", "2:女"], Options(settings, "sexes"));
        Assert.Equal(["1:中央大陸", "2:魔法王國", "3:蠻荒邊境", "4:末日王城"], Options(settings, "births"));
        // 規格 public-game-data「Public character options」：角色沒有屬性，不回屬性清單
        Assert.False(settings.TryGetProperty("elements", out _));
    }

    [Fact]
    public async Task PublicSettings_IgnoresExpiredToken()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var anonymous = await factory.CreateClient().GetStringAsync("/api/public/settings", CancellationToken);
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", ExpiredToken());

        // 先確認這張 token 真的被拒絕
        var protectedResponse = await client.GetAsync("/api/accounts/me", CancellationToken);
        Assert.Equal(HttpStatusCode.Unauthorized, protectedResponse.StatusCode);

        var response = await client.GetAsync("/api/public/settings", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(anonymous, await response.Content.ReadAsStringAsync(CancellationToken));
    }

    // 規格 public-game-data：劍士一項（戰士、Lv 3），戰士沒有條件，沒有解鎖等級與需要的熟練度；不用登入
    [Fact]
    public async Task PublicJobs_CarryProficiencyRequirements()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var jobs = (await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken))
            .EnumerateArray().ToDictionary(job => job.GetProperty("id").GetString()!);

        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""[{"jobId":"warrior","name":"測試戰士","level":3}]"""),
            JsonNode.Parse(jobs["berserker"].GetProperty("proficiencyRequirements").GetRawText())));
        Assert.Empty(jobs["warrior"].GetProperty("proficiencyRequirements").EnumerateArray());
        Assert.All(jobs.Values, job => Assert.All(
            ["unlockLevel", "proficiencyRequired"],
            removed => Assert.False(job.TryGetProperty(removed, out _), removed)));
    }

    [Fact]
    public async Task PublicJobs_RespondsWithoutToken()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().GetAsync("/api/public/jobs", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var jobs = (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).EnumerateArray().ToList();
        Assert.Equal(["warrior", "sorcerer", "berserker", "thief", "bard", "martialist", "beastmaster", "spellblade", "sentinel"], jobs.Select(job => job.GetProperty("id").GetString()));
        var sentinel = jobs.Single(job => job.GetProperty("id").GetString() == "sentinel");
        Assert.Contains(
            sentinel.GetProperty("bonuses").EnumerateArray(),
            bonus => bonus.GetProperty("target").GetString() == "PhysicalArmor" && bonus.GetProperty("kind").GetString() == "Percent" && bonus.GetProperty("value").GetInt32() == 20);
        var berserker = jobs[2];
        Assert.Equal(2, berserker.GetProperty("tier").GetInt32());
        Assert.Equal("warrior", berserker.GetProperty("parentId").GetString());
        var requirement = Assert.Single(berserker.GetProperty("statRequirements").EnumerateArray());
        Assert.Equal("strength", requirement.GetProperty("stat").GetString());
        Assert.Equal(60, requirement.GetProperty("minimum").GetInt32());
        Assert.Equal(JsonValueKind.Null, jobs[0].GetProperty("parentId").ValueKind);
    }

    // TestContent 測試戰士：str [2,3]、smart [0,1]、agi [1,2]、spirit [0,1]、hp [40,60]、sp [2,4]
    [Fact]
    public async Task PublicJobs_GrowthUsesFullStatNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var growth = jobs.EnumerateArray().First().GetProperty("growth");
        Assert.Equal(
            ["strength 2-3", "intelligence 0-1", "agility 1-2", "spirit 0-1", "maxHealthPoints 40-60", "maxManaPoints 2-4"],
            growth.EnumerateObject().Select(stat => $"{stat.Name} {stat.Value.GetProperty("minimum").GetInt32()}-{stat.Value.GetProperty("maximum").GetInt32()}"));
    }

    // 規格 Scenario「Job carries its main stat, growth and starting values」
    [Fact]
    public async Task PublicJobs_CarryMainStatGrowthAndStartingValues()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var jobs = (await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken)).EnumerateArray().ToList();

        var warrior = jobs.Single(job => job.GetProperty("id").GetString() == "warrior");
        string Range(JsonElement range) => $"{range.GetProperty("minimum").GetInt32()}-{range.GetProperty("maximum").GetInt32()}";
        var growth = warrior.GetProperty("growth");
        Assert.Equal("strength", warrior.GetProperty("mainStat").GetString());
        Assert.Equal(("2-3", "40-60", "2-4"), (Range(growth.GetProperty("strength")), Range(growth.GetProperty("maxHealthPoints")), Range(growth.GetProperty("maxManaPoints"))));
        Assert.Equal((350, 60), (warrior.GetProperty("startingHealthPoints").GetInt32(), warrior.GetProperty("startingManaPoints").GetInt32()));
        var berserker = jobs.Single(job => job.GetProperty("id").GetString() == "berserker");
        Assert.Equal(JsonValueKind.Null, berserker.GetProperty("startingHealthPoints").ValueKind);
        Assert.Equal(JsonValueKind.Null, berserker.GetProperty("startingManaPoints").ValueKind);
    }

    // 規格 public-game-data「Public job list with skills」：要兩個一階職業的二階職業，條件照內容的順序列出，沒有起始 HP
    [Fact]
    public async Task PublicJobs_ListBothConditionsOfATierTwoJob()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var spellblade = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "spellblade");
        Assert.Equal(("測試魔劍士", 2, "warrior"), (spellblade.GetProperty("name").GetString(), spellblade.GetProperty("tier").GetInt32(), spellblade.GetProperty("parentId").GetString()));
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""[{"jobId":"warrior","name":"測試戰士","level":3},{"jobId":"sorcerer","name":"測試術士","level":3}]"""),
            JsonNode.Parse(spellblade.GetProperty("proficiencyRequirements").GetRawText())));
        Assert.Equal(JsonValueKind.Null, spellblade.GetProperty("startingHealthPoints").ValueKind);
    }

    [Fact]
    public async Task PublicJobs_WarriorListsSkillsInTeachingOrder()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var warrior = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "warrior");
        var skills = warrior.GetProperty("skills").EnumerateArray().ToList();
        // 規格 public-game-data「Job carries its skills in teaching order」
        Assert.Equal(["爆氣", "硬甲"], skills.Select(skill => skill.GetProperty("name").GetString()));
        Assert.Equal(["burst", "iron-skin"], skills.Select(skill => skill.GetProperty("id").GetString()));
        Assert.All(skills, skill =>
        {
            Assert.Equal(5, skill.GetProperty("maxLevel").GetInt32());
            Assert.Equal(JsonValueKind.Null, skill.GetProperty("prerequisite").ValueKind);
            Assert.Equal(Enumerable.Range(1, 5), skill.GetProperty("levels").EnumerateArray().Select(level => level.GetProperty("level").GetInt32()));
        });
    }

    // 規格 public-game-data「Public job list with skills」：測試內容的測試劍士（berserker）學狂暴爆氣，前置爆氣 Lv 3，最高 5 級
    [Fact]
    public async Task PublicJobs_SkillCarriesItsPrerequisite()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var berserker = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "berserker");
        var advancedBurst = berserker.GetProperty("skills").EnumerateArray().Single(skill => skill.GetProperty("id").GetString() == "advanced-burst");
        Assert.Equal(5, advancedBurst.GetProperty("maxLevel").GetInt32());
        var prerequisite = advancedBurst.GetProperty("prerequisite");
        Assert.Equal(("burst", "爆氣", 3), (prerequisite.GetProperty("skillId").GetString(), prerequisite.GetProperty("name").GetString(), prerequisite.GetProperty("level").GetInt32()));
        Assert.Equal(5, advancedBurst.GetProperty("levels").GetArrayLength());
        Assert.Equal(JsonValueKind.String, advancedBurst.GetProperty("description").ValueKind);
    }

    // 規格 public-game-data「A skill carries its slot type」：值和 GET /api/jobs 同一個技能的相同
    [Fact]
    public async Task PublicJobs_SkillsCarryTheirSlotType()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(ApiClientExtensions.NewUsername()[..12]))).EnsureSuccessStatusCode();

        async Task<List<(string?, string?)>> SlotTypesAsync(string path) =>
            (await client.GetFromJsonAsync<JsonElement>(path, CancellationToken)).EnumerateArray()
                .SelectMany(job => job.GetProperty("skills").EnumerateArray())
                .Select(skill => (skill.GetProperty("id").GetString(), skill.GetProperty("slotType").GetString()))
                .ToList();
        var slotTypes = await SlotTypesAsync("/api/public/jobs");

        Assert.Contains(("burst", "Active"), slotTypes);
        Assert.Contains(slotTypes, skill => skill.Item2 == "Passive");
        Assert.Equal(await SlotTypesAsync("/api/jobs"), slotTypes);
    }

    // 職業介紹冊顯示的技能描述照內容帶出
    [Fact]
    public async Task PublicJobs_SkillsCarryTheirDescriptions()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var warrior = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "warrior");
        Assert.Equal(
            ["提升物理攻擊力，持續數回合", "提升物理防禦力"],
            warrior.GetProperty("skills").EnumerateArray().Select(skill => skill.GetProperty("description").GetString()));
    }

    [Fact]
    public async Task PublicJobs_LevelSummaryMatchesSkillPage()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(ApiClientExtensions.NewUsername()[..12]))).EnsureSuccessStatusCode();

        // 技能頁：還沒學的技能，下一級（Lv1）的效果文字
        var skillPage = await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken);
        var pageSummaries = skillPage.GetProperty("skills").EnumerateArray()
            .ToDictionary(skill => skill.GetProperty("id").GetString()!, skill => skill.GetProperty("next").GetProperty("summary").GetString());
        var jobs = await client.GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);
        var warrior = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "warrior");

        var jobSummaries = warrior.GetProperty("skills").EnumerateArray()
            .ToDictionary(skill => skill.GetProperty("id").GetString()!, skill => skill.GetProperty("levels")[0].GetProperty("summary").GetString());
        Assert.NotEmpty(jobSummaries);
        Assert.Equal(pageSummaries.Where(entry => jobSummaries.ContainsKey(entry.Key)).OrderBy(entry => entry.Key), jobSummaries.OrderBy(entry => entry.Key));

        // 其餘各級：技能頁升級後顯示的文字同樣來自 SkillSummary
        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        foreach (var skill in warrior.GetProperty("skills").EnumerateArray())
        {
            var definition = content.GetSkill(skill.GetProperty("id").GetString()!);
            Assert.Equal(
                definition.Levels.Select(level => SkillSummary.Of(level, definition.Timing)),
                skill.GetProperty("levels").EnumerateArray().Select(level => level.GetProperty("summary").GetString()));
        }
    }

    // 規格 public-game-data「Public job data for the information page」
    [Fact]
    public async Task Info_jobs_are_readable_without_a_token()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().GetAsync("/api/public/info/jobs", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var jobs = (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).EnumerateArray();
        Assert.Equal(
            ["warrior", "sorcerer", "berserker", "thief", "bard", "martialist", "beastmaster", "spellblade", "sentinel"],
            jobs.Select(job => job.GetProperty("id").GetString()));
    }

    private static async Task<JsonElement> InfoJobAsync(EndlessBattleApiFactory factory, string jobId) =>
        (await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/info/jobs", CancellationToken))
            .EnumerateArray().Single(job => job.GetProperty("id").GetString() == jobId);

    private static void AssertJson(string expected, JsonElement actual) =>
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(expected), JsonNode.Parse(actual.GetRawText())), actual.GetRawText());

    // 規格 Scenario「A job carries what the page computes from」；內容規則要求每一級都有獎勵，1～4 級放別的能力
    [Fact]
    public async Task A_job_carries_what_the_page_computes_from()
    {
        var content = EditedTestContent.Load(("jobs.json", file =>
        {
            var warrior = file["jobs"]!.AsArray().Single(job => job!["id"]!.GetValue<string>() == "warrior")!;
            warrior["damage"]!["magicWeights"] = JsonNode.Parse("""{"intelligence":0.6}""");
            warrior["proficiencyLevelCosts"] = JsonNode.Parse("[100,200,400,800,1600]");
            foreach (var bonus in warrior["proficiencyLevelBonuses"]!.AsArray().Take(4))
            {
                bonus!["target"] = "Hit";
            }
        }));
        await using var factory = new EndlessBattleApiFactory(database) { Content = content };

        var job = await InfoJobAsync(factory, "warrior");

        AssertJson(
            """
            {
              "physicalWeights": { "strength": 1.2, "intelligence": 0, "agility": 0.4, "spirit": 0 },
              "magicWeights": { "strength": 0, "intelligence": 0.6, "agility": 0, "spirit": 0 },
              "stability": 100,
              "normalAttack": "Physical"
            }
            """,
            job.GetProperty("damage"));
        AssertJson("[100,200,400,800,1600]", job.GetProperty("proficiencyLevelCosts"));
        AssertJson(
            """{ "level": 5, "target": "Strength", "kind": "Flat", "value": 10 }""",
            Assert.Single(job.GetProperty("proficiencyLevelBonuses").EnumerateArray(), bonus => bonus.GetProperty("level").GetInt32() == 5));
        AssertJson("""{ "physical": 150, "magic": 130 }""", job.GetProperty("criticalDamage"));
        AssertJson("""{ "strength": 0.2, "intelligence": 0, "agility": 0, "spirit": 0 }""", job.GetProperty("combatWeights").GetProperty("physicalArmor"));
        Assert.Equal(10, job.GetProperty("combatWeights").EnumerateObject().Count());
        Assert.Equal(("測試戰士", 1, "strength"), (job.GetProperty("name").GetString(), job.GetProperty("tier").GetInt32(), job.GetProperty("mainStat").GetString()));
        Assert.Equal((350, 60), (job.GetProperty("startingHealthPoints").GetInt32(), job.GetProperty("startingManaPoints").GetInt32()));
        AssertJson("""{ "minimum": 40, "maximum": 60 }""", job.GetProperty("growth").GetProperty("maxHealthPoints"));
        Assert.Equal(JsonValueKind.Array, job.GetProperty("bonuses").ValueKind);
    }

    // 規格 Scenario「Requirements carry the job's name」
    [Fact]
    public async Task Requirements_carry_the_job_name()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var berserker = await InfoJobAsync(factory, "berserker");

        AssertJson("""[{ "jobId": "warrior", "name": "測試戰士", "level": 3 }]""", berserker.GetProperty("proficiencyRequirements"));
        AssertJson("""[{ "stat": "strength", "minimum": 60 }]""", berserker.GetProperty("statRequirements"));
        Assert.Equal(JsonValueKind.Null, berserker.GetProperty("startingHealthPoints").ValueKind);
        Assert.Equal(JsonValueKind.Null, berserker.GetProperty("startingManaPoints").ValueKind);
        AssertJson("[]", (await InfoJobAsync(factory, "warrior")).GetProperty("proficiencyRequirements"));
    }

    // 規格 Scenario「Skills end with the mastery skill」
    [Fact]
    public async Task Skills_end_with_the_mastery_skill()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var warrior = await InfoJobAsync(factory, "warrior");

        Assert.Equal(
            [("burst", false), ("iron-skin", false), ("warrior-mastery", true)],
            warrior.GetProperty("skills").EnumerateArray().Select(skill => (skill.GetProperty("id").GetString(), skill.GetProperty("mastery").GetBoolean())));
        // 沒有奧義的職業只有教的技能
        Assert.Equal(["combo"], (await InfoJobAsync(factory, "thief")).GetProperty("skills").EnumerateArray().Select(skill => skill.GetProperty("id").GetString()));
    }

    // 規格 Scenario「Skill levels carry the cost and the information rows」：跟登入後的技能頁比
    [Fact]
    public async Task Skill_levels_carry_the_cost_and_the_information_rows()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(ApiClientExtensions.NewUsername()[..12]))).EnsureSuccessStatusCode();
        var pageSkill = (await client.GetFromJsonAsync<JsonElement>("/api/skills", CancellationToken))
            .GetProperty("jobs")[0].GetProperty("skills").EnumerateArray().Single(skill => skill.GetProperty("id").GetString() == "burst");

        var burst = (await InfoJobAsync(factory, "warrior")).GetProperty("skills")[0];

        var levels = burst.GetProperty("levels").EnumerateArray().ToList();
        Assert.Equal([1, 2, 3, 4, 5], levels.Select(level => level.GetProperty("level").GetInt32()));
        // 還沒學的技能，技能頁的下一級就是 Lv 1
        var next = pageSkill.GetProperty("next");
        AssertJson(next.GetProperty("rows").GetRawText(), levels[0].GetProperty("rows"));
        Assert.Equal(next.GetProperty("money").GetInt64(), levels[0].GetProperty("money").GetInt64());
        // 其餘各級：技能頁升級後顯示的列同樣來自 SkillSummary
        var definition = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent")).GetSkill("burst");
        Assert.Equal(
            definition.Levels.Select(level => (level.Money, string.Join("|", SkillSummary.RowsOf(level, definition.Role, definition.Timing).Select(row => $"{row.Kind} {row.Text}")))),
            levels.Select(level => (
                level.GetProperty("money").GetInt64(),
                string.Join("|", level.GetProperty("rows").EnumerateArray().Select(row => $"{row.GetProperty("kind").GetString()} {row.GetProperty("text").GetString()}")))));
        Assert.Equal(
            ("爆氣", "Active", "提升物理攻擊力，持續數回合", 5),
            (burst.GetProperty("name").GetString(), burst.GetProperty("type").GetString(), burst.GetProperty("description").GetString(), burst.GetProperty("maxLevel").GetInt32()));
        Assert.True(burst.TryGetProperty("icon", out _));
    }

    // 規格 Scenario「The creation job list is a separate endpoint」
    [Fact]
    public async Task The_creation_job_list_is_a_separate_endpoint()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        Assert.All(jobs.EnumerateArray(), job => Assert.Equal(
            [
                "id", "name", "tier", "parentId", "statRequirements", "mainStat", "growth", "startingHealthPoints", "startingManaPoints", "skills",
                "bonuses", "proficiencyRequirements",
            ],
            job.EnumerateObject().Select(field => field.Name)));
        Assert.Equal(
            ["id", "name", "description", "slotType", "maxLevel", "prerequisite", "levels"],
            jobs[0].GetProperty("skills")[0].EnumerateObject().Select(field => field.Name));
    }

    private static IEnumerable<string> Options(JsonElement settings, string name) =>
        settings.GetProperty(name).EnumerateArray().Select(option => $"{option.GetProperty("id").GetInt32()}:{option.GetProperty("name").GetString()}");

    // 用測試簽章金鑰簽一張 60 天前發的 token（有效期 30 天，已過期）
    private static string ExpiredToken()
    {
        var options = Microsoft.Extensions.Options.Options.Create(new JwtOptions { SigningKey = "test-only-signing-key-0123456789abcdef0123" });
        return new JwtTokenIssuer(options, new ShiftedTimeProvider(TimeSpan.FromDays(-60))).Issue(1);
    }

    private sealed class ShiftedTimeProvider(TimeSpan offset) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => System.GetUtcNow() + offset;
    }
}
