using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Api.Auth;
using EndlessBattle.Application.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.AspNetCore.Hosting;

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

    // 規格 Scenario「Job carries its main stat, growth and starting values」（正式內容）
    [Fact]
    public async Task PublicJobs_CarryMainStatGrowthAndStartingValues()
    {
        await using var official = new EndlessBattleApiFactory(database);
        var factory = official.WithWebHostBuilder(builder =>
            builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));

        var jobs = (await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken)).EnumerateArray().ToList();

        var warrior = jobs.Single(job => job.GetProperty("id").GetString() == "job-6");
        string Range(JsonElement range) => $"{range.GetProperty("minimum").GetInt32()}-{range.GetProperty("maximum").GetInt32()}";
        var growth = warrior.GetProperty("growth");
        Assert.Equal("strength", warrior.GetProperty("mainStat").GetString());
        Assert.Equal(("2-3", "40-60", "2-4"), (Range(growth.GetProperty("strength")), Range(growth.GetProperty("maxHealthPoints")), Range(growth.GetProperty("maxManaPoints"))));
        Assert.Equal((350, 60), (warrior.GetProperty("startingHealthPoints").GetInt32(), warrior.GetProperty("startingManaPoints").GetInt32()));
        var swordsman = jobs.Single(job => job.GetProperty("id").GetString() == "job-10");
        Assert.Equal(JsonValueKind.Null, swordsman.GetProperty("startingHealthPoints").ValueKind);
        Assert.Equal(JsonValueKind.Null, swordsman.GetProperty("startingManaPoints").ValueKind);
    }

    // 規格 tier-two-swordsman-skills「The job list shows 劍士」：job-10 叫劍士、要戰士熟練度 Lv 3，教十字斬、戰吼、斬鐵
    [Fact]
    public async Task PublicJobs_ListTheSwordsman()
    {
        await using var official = new EndlessBattleApiFactory(database);
        var factory = official.WithWebHostBuilder(builder =>
            builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var swordsman = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "job-10");
        Assert.Equal("劍士", swordsman.GetProperty("name").GetString());
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""[{"jobId":"job-6","name":"戰士","level":3}]"""),
            JsonNode.Parse(swordsman.GetProperty("proficiencyRequirements").GetRawText())));
        Assert.Equal(["十字斬", "戰吼", "斬鐵"], swordsman.GetProperty("skills").EnumerateArray().Select(skill => skill.GetProperty("name").GetString()));
    }

    // 規格 tier-two-fighter-skills「The job list shows 格鬥家」：job-15 叫格鬥家、上一階是盜賊、要盜賊與戰士熟練度 Lv 3，教流星拳、心眼、鐵布衫（奧義氣貫見 FighterSkillsTests）
    [Fact]
    public async Task PublicJobs_ListTheFighter()
    {
        await using var official = new EndlessBattleApiFactory(database);
        var factory = official.WithWebHostBuilder(builder =>
            builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var fighter = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "job-15");
        Assert.Equal(("格鬥家", "job-8"), (fighter.GetProperty("name").GetString(), fighter.GetProperty("parentId").GetString()));
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""[{"jobId":"job-8","name":"盜賊","level":3},{"jobId":"job-6","name":"戰士","level":3}]"""),
            JsonNode.Parse(fighter.GetProperty("proficiencyRequirements").GetRawText())));
        Assert.Equal(["流星拳", "心眼", "鐵布衫"], fighter.GetProperty("skills").EnumerateArray().Select(skill => skill.GetProperty("name").GetString()));
    }

    // 規格 tier-two-priest-skills「The job list shows 祈禱師」：job-13 叫祈禱師、要術士與樂手熟練度 Lv 3，教聖光、治癒術、默禱（奧義神恩見 PriestSkillsTests）
    [Fact]
    public async Task PublicJobs_ListThePriest()
    {
        await using var official = new EndlessBattleApiFactory(database);
        var factory = official.WithWebHostBuilder(builder =>
            builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var priest = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "job-13");
        Assert.Equal("祈禱師", priest.GetProperty("name").GetString());
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""[{"jobId":"job-7","name":"術士","level":3},{"jobId":"job-9","name":"樂手","level":3}]"""),
            JsonNode.Parse(priest.GetProperty("proficiencyRequirements").GetRawText())));
        Assert.Equal(["聖光", "治癒術", "默禱"], priest.GetProperty("skills").EnumerateArray().Select(skill => skill.GetProperty("name").GetString()));
    }

    // 規格 tier-two-elemental-swordsman「The job list shows both requirements」的條件部分：job-18 叫元素劍士、二階、上一階戰士，
    // 條件是戰士 Lv 3 在前、術士 Lv 3 在後，沒有起始 HP（教的技能見 3.3）
    [Fact]
    public async Task PublicJobs_ListBothConditionsOfTheElementalSwordsman()
    {
        await using var official = new EndlessBattleApiFactory(database);
        var factory = official.WithWebHostBuilder(builder =>
            builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var swordsman = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "job-18");
        Assert.Equal(("元素劍士", 2, "job-6"), (swordsman.GetProperty("name").GetString(), swordsman.GetProperty("tier").GetInt32(), swordsman.GetProperty("parentId").GetString()));
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""[{"jobId":"job-6","name":"戰士","level":3},{"jobId":"job-7","name":"術士","level":3}]"""),
            JsonNode.Parse(swordsman.GetProperty("proficiencyRequirements").GetRawText())));
        Assert.Equal(JsonValueKind.Null, swordsman.GetProperty("startingHealthPoints").ValueKind);
    }

    // 規格 tier-two-elemental-swordsman「The job list shows both requirements」的技能部分：job-18 教元素斬、元素汲取、元素護體
    [Fact]
    public async Task PublicJobs_ListTheElementalSwordsmansSkills()
    {
        await using var official = new EndlessBattleApiFactory(database);
        var factory = official.WithWebHostBuilder(builder =>
            builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var swordsman = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "job-18");
        Assert.Equal(["元素斬", "元素汲取", "元素護體"], swordsman.GetProperty("skills").EnumerateArray().Select(skill => skill.GetProperty("name").GetString()));
    }

    [Fact]
    public async Task PublicJobs_WarriorListsSkillsInTeachingOrder()
    {
        await using var official = new EndlessBattleApiFactory(database);
        var factory = official.WithWebHostBuilder(builder =>
            builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var warrior = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "job-6");
        var skills = warrior.GetProperty("skills").EnumerateArray().ToList();
        // 規格 public-game-data「Job carries its skills in teaching order」的 warrior skills 例子
        Assert.Equal(["重斬", "鐵壁"], skills.Select(skill => skill.GetProperty("name").GetString()));
        Assert.Equal(["skill-701", "skill-702"], skills.Select(skill => skill.GetProperty("id").GetString()));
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

    // 職業介紹冊只顯示名稱、入門或前置與描述，第一階職業教的每一招都要有描述
    [Fact]
    public async Task PublicJobs_StarterSkillsCarryDescriptions()
    {
        await using var official = new EndlessBattleApiFactory(database);
        var factory = official.WithWebHostBuilder(builder =>
            builder.UseSetting("Content:Directory", Path.Combine(BackendPaths.BackendDirectory, "content")));

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/jobs", CancellationToken);

        var starterSkills = jobs.EnumerateArray()
            .Where(job => job.GetProperty("tier").GetInt32() == 1)
            .SelectMany(job => job.GetProperty("skills").EnumerateArray())
            .ToList();
        // tier-one-job-skills：四個職業各教 2 招
        Assert.Equal(8, starterSkills.Count);
        Assert.All(starterSkills, skill => Assert.False(
            string.IsNullOrWhiteSpace(skill.GetProperty("description").GetString()),
            $"{skill.GetProperty("name").GetString()} 沒有描述"));
        var heavyStrike = starterSkills.First(skill => skill.GetProperty("id").GetString() == "skill-701");
        Assert.Equal("灌注全身的力氣，揮出沉重的一擊。", heavyStrike.GetProperty("description").GetString());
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
