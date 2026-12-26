using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminJobTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Jobs_UseCompleteFieldNames()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var berserker = await client.GetFromJsonAsync<JsonElement>("/admin/content/jobs/berserker", CancellationToken);
        var warrior = await client.GetFromJsonAsync<JsonElement>("/admin/content/jobs/warrior", CancellationToken);

        Assert.Equal("warrior", berserker.GetProperty("parentJobId").GetString());
        Assert.False(berserker.TryGetProperty("parentId", out _));
        Assert.Equal(JsonValueKind.Null, warrior.GetProperty("parentJobId").ValueKind);
        var strength = warrior.GetProperty("growth").GetProperty("strength");
        Assert.Equal(2, strength.GetProperty("minimum").GetInt32());
        Assert.Equal(3, strength.GetProperty("maximum").GetInt32());
    }

    // 規格 Scenario「Job record carries the new fields」；後台的列舉值照既有慣例是 PascalCase
    [Fact]
    public async Task Jobs_RecordCarriesMainStatHealthManaAndStartingValues()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var warrior = await directories.CreateClient(factory).GetFromJsonAsync<JsonElement>("/admin/content/jobs/warrior", CancellationToken);

        var growth = warrior.GetProperty("growth");
        var health = growth.GetProperty("maxHealthPoints");
        Assert.Equal("Strength", warrior.GetProperty("mainStat").GetString());
        Assert.Equal((40, 60), (health.GetProperty("minimum").GetInt32(), health.GetProperty("maximum").GetInt32()));
        Assert.Equal((350, 60), (warrior.GetProperty("startingHealthPoints").GetInt32(), warrior.GetProperty("startingManaPoints").GetInt32()));
        Assert.Equal(
            ["strength", "intelligence", "agility", "spirit", "maxHealthPoints", "maxManaPoints"],
            growth.EnumerateObject().Select(stat => stat.Name));
    }

    [Fact]
    public async Task Jobs_StatRequirementUsesTheStatName()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var jobs = await directories.CreateClient(factory).GetFromJsonAsync<JsonElement>("/admin/content/jobs", CancellationToken);

        var requirement = jobs.EnumerateArray().SelectMany(job => job.GetProperty("statRequirements").EnumerateArray()).First();

        Assert.Contains(requirement.GetProperty("stat").GetString(), new[] { "Strength", "Intelligence", "Agility", "Spirit" });
    }

    [Fact]
    public async Task Jobs_SaveWritesOnlyThatJob()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "jobs.json"), CancellationToken);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        warrior!["growth"]!["strength"] = new JsonObject { ["minimum"] = 2, ["maximum"] = 4 };

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var draft = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "jobs.json"), CancellationToken);
        var changed = Assert.Single(draft.Where((line, index) => line != official[index]));
        Assert.Contains("\"strength\": [2, 4]", changed);
    }

    [Fact]
    public async Task Jobs_RejectUnknownStat()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var job = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        job!["statRequirements"] = new JsonArray(new JsonObject { ["stat"] = "Luck", ["minimum"] = 1 });

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", job, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("statRequirements[0].stat", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格「Read a job's damage settings」：吟遊詩人的物理、魔法兩組權重與穩定度 70；改了穩定度只寫那一個職業
    [Fact]
    public async Task AdminJob_ReadsAndSavesDamageSettings()
    {
        using var directories = new AdminContentDirectories();
        directories.EditOfficial("jobs.json", file =>
            file["jobs"]!.AsArray().Single(job => (string?)job!["id"] == "bard")!["damage"] = JsonNode.Parse(
                """{"physicalWeights": {"agility": 0.4, "spirit": 0.2}, "magicWeights": {"spirit": 1.1, "intelligence": 0.6}, "stability": 70, "normalAttack": "Magic"}"""));
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "jobs.json"), CancellationToken);

        var minstrel = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/bard", CancellationToken);

        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"physicalWeights":{"strength":0,"intelligence":0,"agility":0.4,"spirit":0.2},"magicWeights":{"strength":0,"intelligence":0.6,"agility":0,"spirit":1.1},"stability":70,"normalAttack":"Magic"}"""),
            minstrel!["damage"]));

        minstrel["damage"]!["stability"] = 80;
        var response = await client.PutAsJsonAsync("/admin/content/jobs/bard", minstrel, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var draft = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "jobs.json"), CancellationToken);
        var changed = Assert.Single(draft.Where((line, index) => line != official[index]));
        Assert.Contains("\"id\": \"bard\"", changed);
        Assert.Contains("\"stability\": 80", changed);
    }

    // 規格 content-draft「A job's normal attack round-trips」：測試魔劍士的普通攻擊是兩面，不改就存檔那一行不變
    [Fact]
    public async Task Normal_attack_round_trips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "jobs.json"), CancellationToken);

        var spellblade = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/spellblade", CancellationToken);
        var response = await client.PutAsJsonAsync("/admin/content/jobs/spellblade", spellblade, CancellationToken);

        Assert.Equal("Both", spellblade!["damage"]!["normalAttack"]!.GetValue<string>());
        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "jobs.json"), CancellationToken));
    }

    // 缺陷：草稿的 normalAttack 寫成數字（1）時，讀職業列表回 500。應該照常列出（那一筆的普通攻擊是 null），草稿狀態回報檢查失敗
    [Fact]
    public async Task Job_list_reports_a_non_string_normal_attack()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        (await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken)).EnsureSuccessStatusCode();
        var path = Path.Combine(directories.Draft, "jobs.json");
        var text = await File.ReadAllTextAsync(path, CancellationToken);
        var at = text.IndexOf("\"normalAttack\": \"Physical\"", text.IndexOf("\"id\": \"warrior\"", StringComparison.Ordinal), StringComparison.Ordinal);
        await File.WriteAllTextAsync(path, string.Concat(text.AsSpan(0, at), "\"normalAttack\": 1", text.AsSpan(at + "\"normalAttack\": \"Physical\"".Length)), CancellationToken);

        var response = await client.GetAsync("/admin/content/jobs", CancellationToken);
        var draft = await client.GetFromJsonAsync<JsonElement>("/admin/draft", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var jobs = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        var listed = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "warrior");
        Assert.Equal(JsonValueKind.Null, listed.GetProperty("damage").GetProperty("normalAttack").ValueKind);
        Assert.False(draft.GetProperty("valid").GetBoolean());
    }

    // 缺陷：等級獎勵的 level 寫成 1.0 時，內容載入通過、後台卻讀不到任何職業。應該照常列出、草稿有效
    [Fact]
    public async Task Job_list_reads_a_bonus_level_written_with_a_decimal_point()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        (await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken)).EnsureSuccessStatusCode();
        var path = Path.Combine(directories.Draft, "jobs.json");
        var text = await File.ReadAllTextAsync(path, CancellationToken);
        var decimalLevel = text.Replace("{\"level\": 1, \"target\"", "{\"level\": 1.0, \"target\"", StringComparison.Ordinal);
        Assert.NotEqual(text, decimalLevel);
        await File.WriteAllTextAsync(path, decimalLevel, CancellationToken);

        var response = await client.GetAsync("/admin/content/jobs", CancellationToken);
        var draft = await client.GetFromJsonAsync<JsonElement>("/admin/draft", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var jobs = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        var listed = jobs.EnumerateArray().Single(job => job.GetProperty("id").GetString() == "warrior");
        Assert.Equal(1, listed.GetProperty("proficiencyLevelBonuses")[0].GetProperty("level").GetInt32());
        Assert.True(draft.GetProperty("valid").GetBoolean());
    }

    // 缺陷：草稿的戰士缺 magicWeights 時，存檔回成功、草稿卻仍缺那一組，載入檢查不過。存檔後草稿應該有效
    [Fact]
    public async Task Saving_a_job_whose_draft_lacks_a_weight_set_leaves_a_valid_draft()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        (await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken)).EnsureSuccessStatusCode();
        var path = Path.Combine(directories.Draft, "jobs.json");
        var text = await File.ReadAllTextAsync(path, CancellationToken);
        const string MagicWeights = "\"magicWeights\": {}, ";
        var at = text.IndexOf(MagicWeights, text.IndexOf("\"id\": \"warrior\"", StringComparison.Ordinal), StringComparison.Ordinal);
        await File.WriteAllTextAsync(path, text.Remove(at, MagicWeights.Length), CancellationToken);
        var before = await client.GetFromJsonAsync<JsonElement>("/admin/draft", CancellationToken);
        Assert.False(before.GetProperty("valid").GetBoolean());

        var reread = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", reread, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var after = await client.GetFromJsonAsync<JsonElement>("/admin/draft", CancellationToken);
        Assert.True(after.GetProperty("valid").GetBoolean());
    }

    // 規格 admin-console「A side without damage cannot be chosen」：魔法權重全 0 又選兩面時不寫草稿，回報 damage.normalAttack
    [Fact]
    public async Task Normal_attack_on_a_side_without_damage_is_refused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var fighter = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/martialist", CancellationToken);
        fighter!["damage"]!["magicWeights"] = JsonNode.Parse("""{"strength":0,"intelligence":0,"agility":0,"spirit":0}""");
        fighter["damage"]!["normalAttack"] = "Both";

        var response = await client.PutAsJsonAsync("/admin/content/jobs/martialist", fighter, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("damage.normalAttack", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格「An invalid damage setting is refused」：穩定度 0 不寫草稿，回報 damage.stability
    [Fact]
    public async Task AdminJob_RefusesStabilityZero()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var job = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        job!["damage"]!["stability"] = 0;

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", job, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("damage.stability", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格「Add a bonus and save」與「bonuses survive a round trip」：哨兵的補正讀得到、不改就存檔那一行不變；
    // 戰士加「力量、百分比、10」只寫進草稿
    [Fact]
    public async Task AdminJob_ReadsAndSavesBonuses()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "jobs.json"), CancellationToken);

        var sentinel = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/sentinel", CancellationToken);
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""[{"target":"Strength","kind":"Percent","value":-10},{"target":"PhysicalArmor","kind":"Percent","value":20},{"target":"Evasion","kind":"Flat","value":-3}]"""),
            sentinel!["bonuses"]));
        var unchanged = await client.PutAsJsonAsync("/admin/content/jobs/sentinel", sentinel, CancellationToken);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        Assert.Empty(warrior!["bonuses"]!.AsArray());
        warrior["bonuses"] = new JsonArray(new JsonObject { ["target"] = "Strength", ["kind"] = "Percent", ["value"] = 10 });
        var added = await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken);

        Assert.True(unchanged.IsSuccessStatusCode, $"{unchanged.StatusCode}");
        Assert.True(added.IsSuccessStatusCode, $"{added.StatusCode}");
        var draft = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "jobs.json"), CancellationToken);
        var changed = Assert.Single(draft.Where((line, index) => line != official[index]));
        Assert.Contains("\"id\": \"warrior\"", changed);
        Assert.Contains("\"bonuses\": [{\"target\": \"Strength\", \"kind\": \"Percent\", \"value\": 10}]", changed);
        Assert.Equal(official, await File.ReadAllLinesAsync(Path.Combine(directories.Official, "jobs.json"), CancellationToken));
    }

    // 規格「Job record carries level costs and requirements」：測試劍士的門檻與「測試戰士 Lv 3」條件，沒有舊欄位
    [Fact]
    public async Task GetJob_CarriesLevelCostsAndRequirements()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var berserker = await directories.CreateClient(factory).GetFromJsonAsync<JsonObject>("/admin/content/jobs/berserker", CancellationToken);

        Assert.True(JsonNode.DeepEquals(JsonNode.Parse("[4000, 6000, 9000, 13000, 18000]"), berserker!["proficiencyLevelCosts"]));
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse("""[{"jobId":"warrior","level":3}]"""), berserker["proficiencyRequirements"]));
        Assert.False(berserker.ContainsKey("unlockLevel"));
        Assert.False(berserker.ContainsKey("proficiencyRequired"));
    }

    // 規格「Saving a requirement for an unknown job is refused」：不寫草稿，回報那一筆條件
    [Fact]
    public async Task PutJob_UnknownRequirementJobIsRefused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var berserker = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/berserker", CancellationToken);
        berserker!["proficiencyRequirements"] = new JsonArray(new JsonObject { ["jobId"] = "no-such-job", ["level"] = 3 });

        var response = await client.PutAsJsonAsync("/admin/content/jobs/berserker", berserker, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("proficiencyRequirements[0]", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft：門檻不是五個正整數就拒絕，不寫草稿，回報 proficiencyLevelCosts
    [Fact]
    public async Task PutJob_FourLevelCostsAreRefused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var berserker = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/berserker", CancellationToken);
        berserker!["proficiencyLevelCosts"] = new JsonArray(4000, 6000, 9000, 13000);

        var response = await client.PutAsJsonAsync("/admin/content/jobs/berserker", berserker, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("proficiencyLevelCosts", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格「Duplicate target is refused」：第二列又是力量，不寫草稿，回報那一列
    [Fact]
    public async Task AdminJob_RefusesADuplicateBonusTarget()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var job = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        job!["bonuses"] = new JsonArray(
            new JsonObject { ["target"] = "Strength", ["kind"] = "Percent", ["value"] = 10 },
            new JsonObject { ["target"] = "Strength", ["kind"] = "Flat", ["value"] = 5 });

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", job, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("bonuses[1]", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「Job records carry level bonuses and the mastery skill」：戰士的等級獎勵（每筆帶 level）與奧義
    [Fact]
    public async Task GetJob_CarriesLevelBonusesAndMasterySkill()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var warrior = await directories.CreateClient(factory).GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);

        var official = JsonNode.Parse(await File.ReadAllTextAsync(Path.Combine(directories.Official, "jobs.json"), CancellationToken))!["jobs"]!
            .AsArray().Single(job => job!["id"]!.GetValue<string>() == "warrior")!;
        Assert.True(JsonNode.DeepEquals(official["proficiencyLevelBonuses"], warrior!["proficiencyLevelBonuses"]));
        Assert.Contains(warrior["proficiencyLevelBonuses"]!.AsArray(), bonus => bonus!["level"]!.GetValue<int>() == 5);
        Assert.Equal("warrior-mastery", warrior["masterySkillId"]!.GetValue<string>());
    }

    // 同一條需求「A percent with one decimal」：草稿寫 1.5
    [Fact]
    public async Task PutJob_KeepsAPercentWithOneDecimal()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        warrior!["proficiencyLevelBonuses"]![1] = new JsonObject { ["level"] = 2, ["target"] = "Strength", ["kind"] = "Percent", ["value"] = 1.5 };

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains(
            """{"level": 2, "target": "Strength", "kind": "Percent", "value": 1.5}""",
            await File.ReadAllTextAsync(Path.Combine(directories.Draft, "jobs.json"), CancellationToken));
    }

    // 同一條需求「A level without a bonus」：不寫草稿，回報 proficiencyLevelBonuses
    [Fact]
    public async Task PutJob_ALevelWithoutABonusIsRefused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        warrior!["proficiencyLevelBonuses"]!.AsArray().RemoveAt(4);

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("proficiencyLevelBonuses", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 同一條需求「Mastery skill that a job teaches」：爆氣（burst）是戰士學得到的技能，不能當奧義
    [Fact]
    public async Task PutJob_MasterySkillTaughtByAJobIsRefused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        warrior!["masterySkillId"] = "burst";

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("masterySkillId", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「Job records carry combat weights」Scenario「Saving valid weights」：讀到的每個權重都是數字（沒寫的是 0），
    // 命中改成力量 0.3＋敏捷 0.7 後，草稿只寫大於 0 的權重，其他職業的行不變
    [Fact]
    public async Task Save_ValidCombatWeights_WritesOnlyNonZero()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "jobs.json"), CancellationToken);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"strength":0,"intelligence":0,"agility":1,"spirit":0}"""), warrior!["combatWeights"]!["hit"]));
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse("""{"physical":150,"magic":130}"""), warrior["criticalDamage"]));

        warrior["combatWeights"]!["hit"] = new JsonObject { ["strength"] = 0.3, ["intelligence"] = 0, ["agility"] = 0.7, ["spirit"] = 0 };
        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var draft = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "jobs.json"), CancellationToken);
        var changed = Assert.Single(draft.Where((line, index) => line != official[index]));
        Assert.Contains("\"id\": \"warrior\"", changed);
        Assert.Contains("\"hit\": {\"strength\": 0.3, \"agility\": 0.7}, \"evasion\": {\"agility\": 1}", changed);
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"strength":0.3,"intelligence":0,"agility":0.7,"spirit":0}"""), saved!["combatWeights"]!["hit"]));
    }

    // Scenario「Saving invalid weights is rejected」：物理護甲用了精神
    [Fact]
    public async Task Save_InvalidCombatWeights_IsRejected()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        warrior!["combatWeights"]!["physicalArmor"]!["spirit"] = 0.2;

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("combatWeights.physicalArmor.spirit", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // Scenario「Saving critical damage out of range is rejected」：物理暴擊傷害 90
    [Fact]
    public async Task Save_CriticalDamageOutOfRange_IsRejected()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        warrior!["criticalDamage"]!["physical"] = 90;

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("criticalDamage.physical", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「A draft job that still carries a removed key」：草稿的戰士 damage 有兩組權重與穩定度，還留著已移除的 weights；
    // 原值存一次後 weights 不見了，草稿通過檢查
    [Fact]
    public async Task Saving_a_job_drops_removed_damage_keys_from_the_draft()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        (await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken)).EnsureSuccessStatusCode();
        var path = Path.Combine(directories.Draft, "jobs.json");
        var file = JsonNode.Parse(await File.ReadAllTextAsync(path, CancellationToken))!;
        DamageOf(file)["weights"] = new JsonObject { ["strength"] = 1 };
        await File.WriteAllTextAsync(path, file.ToJsonString(), CancellationToken);

        var response = await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken);

        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.GetProperty("error").ToString());
        Assert.False(DamageOf(JsonNode.Parse(await File.ReadAllTextAsync(path, CancellationToken))!).ContainsKey("weights"));

        static JsonObject DamageOf(JsonNode jobs) => jobs["jobs"]!.AsArray().Single(job => (string?)job!["id"] == "warrior")!["damage"]!.AsObject();
    }
}
