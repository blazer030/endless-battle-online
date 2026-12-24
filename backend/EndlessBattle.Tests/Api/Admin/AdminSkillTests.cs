using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminSkillTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static string OfficialContent => Path.Combine(BackendPaths.BackendDirectory, "content");

    [Fact]
    public async Task Skills_UseCompleteFieldNames()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);

        var skill = await directories.CreateClient(factory).GetFromJsonAsync<JsonElement>("/admin/content/skills/skill-1", CancellationToken);

        Assert.Equal("Active", skill.GetProperty("slotType").GetString());
        Assert.Equal("BeforeAttack", skill.GetProperty("timing").GetString());
        // 爆氣已不是一階職業教的技能（規格 tier-one-job-skills），沒有職業關聯
        Assert.Equal(0, skill.GetProperty("jobIds").GetArrayLength());
        Assert.Equal(JsonValueKind.Null, skill.GetProperty("prerequisite").ValueKind);
        var level = skill.GetProperty("levels")[0];
        Assert.Equal(500, level.GetProperty("learningCost").GetInt32());
        var condition = level.GetProperty("conditions")[0];
        Assert.Equal("Chance", condition.GetProperty("kind").GetString());
        Assert.Equal(40, condition.GetProperty("percent").GetInt32());
        var effect = level.GetProperty("effects")[0];
        Assert.Equal("StatChange", effect.GetProperty("kind").GetString());
        Assert.Equal("PhysicalDamage", effect.GetProperty("stat").GetString());
        Assert.False(effect.TryGetProperty("amount", out _));
    }

    [Fact]
    public async Task Skills_RejectUnknownSlotType()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        skill!["slotType"] = "Sometimes";

        var response = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("slotType", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Skills_RejectUnknownEffectKindAndFieldOfAnotherKind()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        skill!["levels"]![0]!["effects"] = new JsonArray(new JsonObject { ["kind"] = "Teleport", ["rounds"] = 1 });

        var unknownKind = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, unknownKind.StatusCode);
        var kindError = await unknownKind.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.StartsWith("levels[0].effects[0]", kindError.GetProperty("field").GetString(), StringComparison.Ordinal);

        skill["levels"]![0]!["effects"] = new JsonArray(new JsonObject { ["kind"] = "Silence", ["chance"] = 10, ["rounds"] = 1, ["stat"] = "PhysicalDamage" });

        var extraField = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, extraField.StatusCode);
        var fieldError = await extraField.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("levels[0].effects[0].stat", fieldError.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Theory]
    [InlineData("effects")]
    [InlineData("conditions")]
    [InlineData("costs")]
    public async Task Skills_RejectPartWithoutKind(string part)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        skill!["levels"]![0]![part] = new JsonArray(new JsonObject { ["percent"] = 10 });

        var response = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal($"levels[0].{part}[0]", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Skills_RejectNullNestedInALevel()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        skill!["levels"]![0]!["effects"] = new JsonArray((JsonNode?)null);

        var response = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("levels[0].effects[0]", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 連打效果的下數必填（只有出手那一筆的 hits 可省略）
    [Fact]
    public async Task MultiHit_without_hits_is_refused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/combo", CancellationToken);
        skill!["levels"]![0]!["effects"]![0]!.AsObject().Remove("hits");

        var response = await client.PutAsJsonAsync("/admin/content/skills/combo", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("levels[0].effects[0].hits", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Skills_RejectMissingJob()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        skill!["jobIds"] = new JsonArray("no-such-job");

        var response = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("jobIds[0]", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // job-17 教的 skill-783 改成 job-13 教：關聯檔只換那一列，技能檔只改那一筆
    [Fact]
    public async Task Skills_SaveJobsWithTheSkill()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var officialRows = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "job-skills.json"), CancellationToken);
        var officialSkills = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-783", CancellationToken);
        skill!["jobIds"] = new JsonArray("job-13");
        skill["name"] = "改名";

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-783", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var rows = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "job-skills.json"), CancellationToken);
        var changedRow = Assert.Single(rows.Where((row, index) => row != officialRows[index]));
        Assert.Equal("""    {"jobId": "job-13", "skillId": "skill-783"},""", changedRow);
        var skills = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);
        var changedSkill = Assert.Single(skills.Where((row, index) => row != officialSkills[index]));
        Assert.Contains("\"name\": \"改名\"", changedSkill);
    }

    // 規格 content-draft「A skill without a strike round-trips」：正式的攻擊技能（連擊）沒有 strike 鍵，不改就存檔那一筆不變
    [Fact]
    public async Task Skill_without_a_strike_round_trips()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        var combo = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-21", CancellationToken);
        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-21", combo, CancellationToken);

        Assert.All(combo!["levels"]!.AsArray(), level => Assert.False(level!.AsObject().ContainsKey("strikes")));
        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the tamer parts」的 Round trip：馴獸師的四招讀出、原樣寫回，草稿與正式內容相同
    [Theory]
    [InlineData("skill-781")]
    [InlineData("skill-782")]
    [InlineData("skill-783")]
    [InlineData("skill-612")]
    public async Task Tamer_skills_round_trip(string skillId)
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the ally parts」的 Round trip of the two skills：治癒術與祝福之曲讀出、原樣寫回，草稿與正式內容相同
    [Theory]
    [InlineData("skill-772")]
    [InlineData("skill-707")]
    public async Task Ally_skills_round_trip(string skillId)
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 後台紀錄帶條件 AllyHitPointsBelow 與三種 target Ally，存進草稿（有效）、讀回、再存不變
    [Fact]
    public async Task Ally_parts_round_trip()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/heal", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["conditions"] = new JsonArray(new JsonObject { ["kind"] = "AllyHitPointsBelow", ["percent"] = 60 });
            level["effects"]![0]!["target"] = "Ally";
            level["effects"]!.AsArray().Add(new JsonObject { ["kind"] = "Cleanse", ["count"] = 1, ["rounds"] = 0, ["target"] = "Ally" });
            level["effects"]!.AsArray().Add(new JsonObject
            {
                ["kind"] = "RestoreOverTime", ["resource"] = "HitPoints", ["percentOfMaximum"] = 5, ["rounds"] = 3, ["target"] = "Ally",
            });
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/heal", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/heal", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/heal", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Equal("Ally", saved!["levels"]![0]!["effects"]![2]!["target"]!.GetValue<string>());
        Assert.Contains("\"kind\": \"AllyHitPointsBelow\"", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「A broken ally part is rejected」：SP 的回復帶 target Ally → 400、訊息與載入相同、不寫草稿
    [Fact]
    public async Task Broken_ally_part_is_refused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/heal", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"]![0]!["resource"] = "SkillPoints";
            level["effects"]![0]!["target"] = "Ally";
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/heal", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Contains("技能 heal 第 1 級的效果 Restore 的 target Ally 只能回復 HitPoints", error.ToString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 一筆出手；hits 是 null 時不寫這個鍵
    private static JsonObject StrikeNode(int? hits, string? judgedAs = null)
    {
        var strike = new JsonObject { ["source"] = judgedAs is null ? "PhysicalDamage" : "Spirit", ["percent"] = 150 };
        if (hits is not null)
        {
            strike["hits"] = hits;
        }

        strike["damageType"] = "True";
        if (judgedAs is not null)
        {
            strike["judgedAs"] = judgedAs;
        }

        return strike;
    }

    private static JsonArray Strikes(params JsonObject[] entries) => new(entries);

    // 規格 content-draft「Records carry the normal attack and the strike」：每一級的出手設定照內容檔的寫法存進草稿，讀回來相同
    [Fact]
    public async Task Strike_round_trips()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        var levels = skill!["levels"]!.AsArray();
        for (var index = 0; index < levels.Count; index++)
        {
            levels[index]!["effects"] = new JsonArray(new JsonObject
            {
                ["kind"] = "StatChange", ["target"] = "Opponent", ["stat"] = "PhysicalArmor", ["percent"] = -10, ["rounds"] = 3,
            });
            levels[index]!["strikes"] = Strikes(StrikeNode(1, index == 0 ? "Physical" : null));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        Assert.True(JsonNode.DeepEquals(Strikes(StrikeNode(1, "Physical")), saved!["levels"]![0]!["strikes"]));
        Assert.True(JsonNode.DeepEquals(Strikes(StrikeNode(1)), saved["levels"]![1]!["strikes"]));
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);
        Assert.Contains("\"strikes\": [{\"source\": \"Spirit\", \"percent\": 150, \"hits\": 1, \"damageType\": \"True\", \"judgedAs\": \"Physical\"}]", draft);
    }

    // 規格 content-draft「A skill with two entries round-trips」：第一筆 hits 2、第二筆沒有 hits → 讀回相同順序，第二筆沒有 hits 鍵
    [Fact]
    public async Task Skill_with_two_strike_entries_round_trips()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"] = Strikes(StrikeNode(2), StrikeNode(hits: null));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        Assert.True(JsonNode.DeepEquals(Strikes(StrikeNode(2), StrikeNode(hits: null)), saved!["levels"]![0]!["strikes"]), saved["levels"]![0]!.ToJsonString());
    }

    // 規格 content-draft「A two-sided strike round-trips」：測試內容的雙面斬（BothDamage、物理 90、魔法 120）讀出原樣寫回，草稿與內容檔逐字相同
    [Fact]
    public async Task Two_sided_strike_round_trips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        var blade = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        var response = await client.PutAsJsonAsync("/admin/content/skills/two-sided-blade", blade, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 延後回合的問題掛在那一級的 strikeDelayRounds 欄位，不是出手清單
    [Theory]
    [InlineData(1, 2, "技能 two-sided-blade 第 1 級的 strikeDelayRounds 不能大於冷卻")]
    [InlineData(20, 11, "技能 two-sided-blade 第 1 級的 strikeDelayRounds 必須是 1～10")]
    public async Task A_broken_strike_delay_is_refused_at_its_field(int cooldown, int delay, string message)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var blade = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        blade!["levels"]![0]!["cooldown"] = cooldown;
        blade["levels"]![0]!["strikeDelayRounds"] = delay;

        var response = await client.PutAsJsonAsync("/admin/content/skills/two-sided-blade", blade, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(("levels[0].strikeDelayRounds", message), (error.GetProperty("field").GetString(), error.GetProperty("message").GetString()));
    }

    // 規格 content-draft「A draft with a broken two-sided strike is rejected」：缺 magicPercent → 不寫草稿，回報與內容載入相同的訊息
    [Fact]
    public async Task Broken_two_sided_strike_is_refused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var blade = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        blade!["levels"]![0]!["strikes"] = Strikes(new JsonObject { ["source"] = "BothDamage", ["physicalPercent"] = 90 });

        var response = await client.PutAsJsonAsync("/admin/content/skills/two-sided-blade", blade, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("levels[0].strikes", error.GetProperty("field").GetString());
        Assert.Equal("技能 two-sided-blade 第 1 級的出手設定（strikes）的來源是兩面時缺少 magicPercent", error.GetProperty("message").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 skill-strikes「A level with a strike needs no effect」（admin draft checks）：每一級只有出手設定、效果清空 → 存檔成功、草稿有效
    [Fact]
    public async Task Strike_only_level_round_trips()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray();
            level["strikes"] = Strikes(StrikeNode(1));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        Assert.Empty(saved!["levels"]![0]!["effects"]!.AsArray());
    }

    // 規格 skill-strikes「Strike settings are checked at load」：只有第 1 級有出手設定 → 欄位 levels、訊息與載入時相同、不寫草稿
    [Fact]
    public async Task Strike_on_some_levels_only_is_refused()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        skill!["levels"]![0]!["strikes"] = Strikes(StrikeNode(1));

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("levels", error.GetProperty("field").GetString());
        Assert.Equal("技能 skill-147 的出手設定（strikes）必須每一級都有或都沒有", error.GetProperty("message").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「An invalid strike is refused」：第 1 級的 hits 是 0 → 不寫草稿，回報與內容載入相同的訊息
    [Fact]
    public async Task Invalid_strike_is_refused()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        var levels = skill!["levels"]!.AsArray();
        for (var index = 0; index < levels.Count; index++)
        {
            levels[index]!["strikes"] = Strikes(StrikeNode(index == 0 ? 0 : 1));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("levels[0].strikes", error.GetProperty("field").GetString());
        Assert.Contains("技能 skill-147 第 1 級的出手設定（strikes）的 hits 必須至少 1", error.ToString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 缺陷：來源是普通攻擊的一筆沒有固定的判定面，命中的調整照兩面的一筆接受，不能讓檢查本身丟例外
    [Fact]
    public async Task Normal_attack_strike_with_a_hit_adjustment_is_accepted()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"] = Strikes(new JsonObject
            {
                ["source"] = "NormalAttack", ["percent"] = 100, ["modifiers"] = new JsonArray(new JsonObject { ["kind"] = "AlwaysHit" }),
            });
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
    }

    // 每一級：一筆出手（物理傷害 150%）帶 modifiers 與 onHit，效果帶 when
    private static void AddStrikeAdjustments(JsonObject skill)
    {
        foreach (var level in skill["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(new JsonObject
            {
                ["kind"] = "StatChange", ["target"] = "Caster", ["stat"] = "PhysicalDamage", ["percent"] = 50, ["rounds"] = 3, ["when"] = "AllStrikesHit",
            });
            level["strikes"] = Strikes(new JsonObject
            {
                ["source"] = "PhysicalDamage", ["percent"] = 150, ["damageType"] = "Physical",
                ["modifiers"] = new JsonArray(new JsonObject { ["kind"] = "HitRate", ["amount"] = -10 }),
                ["onHit"] = new JsonArray(new JsonObject { ["kind"] = "StatChange", ["target"] = "Opponent", ["stat"] = "PhysicalArmor", ["percent"] = -20, ["rounds"] = 3 }),
            });
        }
    }

    // 規格 content-draft「A skill with the new fields round-trips」：存進草稿後讀回、不改再存，草稿不變
    [Fact]
    public async Task Skill_with_modifiers_on_hit_and_when_round_trips()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        AddStrikeAdjustments(skill!);
        var first = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/skill-147", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.True(JsonNode.DeepEquals(skill!["levels"]![0]!["strikes"], saved!["levels"]![0]!["strikes"]), saved["levels"]![0]!.ToJsonString());
        Assert.Contains("\"when\": \"AllStrikesHit\"", draft);
        Assert.Contains("\"modifiers\": [{\"kind\": \"HitRate\", \"amount\": -10}]", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 skill-effects「An effect can require the caster's HP to be low」：後台紀錄帶 whileHitPointsBelow，存進草稿、讀回、再存不變
    [Fact]
    public async Task Health_point_threshold_round_trips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"]![0]!["whileHitPointsBelow"] = 30;
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Equal(30, saved!["levels"]![0]!["effects"]![0]!["whileHitPointsBelow"]!.GetValue<int>());
        Assert.Contains("\"whileHitPointsBelow\": 30", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 skill-effects「An effect can start when the caster evades」：後台紀錄帶 trigger，存進草稿、讀回、再存不變
    [Fact]
    public async Task Evasion_trigger_round_trips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"]![0]!["trigger"] = "Evaded";
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Equal("Evaded", saved!["levels"]![0]!["effects"]![0]!["trigger"]!.GetValue<string>());
        Assert.Contains("\"trigger\": \"Evaded\"", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 skill-strikes「An effect can keep the skill off cooldown」：後台紀錄帶 ResetCooldown 與 AnyStrikeCritical，存進草稿、讀回、再存不變
    [Fact]
    public async Task Reset_cooldown_round_trips()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(new JsonObject { ["kind"] = "ResetCooldown", ["when"] = "AnyStrikeCritical" });
            level["strikes"] = Strikes(StrikeNode(2));
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/skill-147", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.True(JsonNode.DeepEquals(skill["levels"]![0]!["effects"], saved!["levels"]![0]!["effects"]), saved["levels"]![0]!.ToJsonString());
        Assert.Contains("{\"kind\": \"ResetCooldown\", \"when\": \"AnyStrikeCritical\"}", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 skill-effects「Levels have their own effects」：最後一級多一個減傷，存檔後草稿有效
    [Fact]
    public async Task Levels_with_their_own_effects_are_saved_as_valid()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        skill!["levels"]!.AsArray().Last()!["effects"]!.AsArray()
            .Add(new JsonObject { ["kind"] = "DamageReduction", ["attackKind"] = "Physical", ["percent"] = 8, ["rounds"] = 0 });

        var response = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
    }

    // 規格 content-draft「A skill without the new fields round-trips」：沒有調整、命中後效果與時機的技能，草稿不寫這三個鍵
    [Fact]
    public async Task Skill_without_the_new_fields_writes_no_keys()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"] = Strikes(StrikeNode(1));
        }

        await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", saved, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        // 只看這一招：正式內容的其他技能（連擊 skill-705）有 when
        var draft = (await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken))
            .Single(line => line.Contains("\"id\": \"skill-147\""));
        Assert.DoesNotContain("\"modifiers\"", draft);
        Assert.DoesNotContain("\"onHit\"", draft);
        Assert.DoesNotContain("\"when\"", draft);
    }

    // 規格 content-draft「Saving applies the load checks」的例子表：拒絕、不寫草稿
    [Theory]
    [InlineData("magic-judged HitRate")]
    [InlineData("AlwaysCritical twice")]
    [InlineData("MultiHit on hit")]
    [InlineData("when without strikes")]
    [InlineData("unknown modifier kind")]
    public async Task Refused_strike_adjustment_records(string record)
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            var strike = record == "magic-judged HitRate" ? StrikeNode(1, "Magic") : StrikeNode(1);
            switch (record)
            {
                case "magic-judged HitRate":
                    strike["modifiers"] = new JsonArray(new JsonObject { ["kind"] = "HitRate", ["amount"] = -10 });
                    break;
                case "AlwaysCritical twice":
                    strike["modifiers"] = new JsonArray(new JsonObject { ["kind"] = "AlwaysCritical" }, new JsonObject { ["kind"] = "AlwaysCritical" });
                    break;
                case "MultiHit on hit":
                    strike["onHit"] = new JsonArray(new JsonObject { ["kind"] = "MultiHit", ["attackKind"] = "Physical", ["hits"] = 2, ["rounds"] = 1 });
                    break;
                case "unknown modifier kind":
                    strike["modifiers"] = new JsonArray(new JsonObject { ["kind"] = "Pierce" });
                    break;
            }

            if (record == "when without strikes")
            {
                level!["effects"]![0]!["when"] = "AnyStrikeHit";
            }
            else
            {
                level!["strikes"] = Strikes(strike);
            }
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 沒寫 hits 等於 1：19 下旁邊一筆沒寫 hits，共 20 下可以存；省略若當成 2 就會超過 20
    [Fact]
    public async Task Omitted_hits_count_as_one_toward_the_total()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"] = Strikes(StrikeNode(19), StrikeNode(null));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        Assert.True(JsonNode.DeepEquals(Strikes(StrikeNode(19), StrikeNode(null)), saved!["levels"]![0]!["strikes"]));
    }

    // 規格 skill-strikes「Strike settings are checked at load」：每一級都是空清單也不算有出手，存檔前拒絕
    [Fact]
    public async Task Empty_strikes_list_is_refused()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"] = Strikes();
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("levels[0].strikes", error.GetProperty("field").GetString());
        Assert.Contains("技能 skill-147 第 1 級的出手設定（strikes）不能是空清單", error.ToString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Null_strike_entry_is_refused()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"] = new JsonArray((JsonNode?)null);
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("levels[0].strikes[0]", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 下數極大時加總不能溢位成 500，要回一般的出手問題
    [Fact]
    public async Task Strikes_of_huge_hits_are_refused()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        var levels = skill!["levels"]!.AsArray();
        for (var index = 0; index < levels.Count; index++)
        {
            levels[index]!["strikes"] = index == 0 ? Strikes(StrikeNode(int.MaxValue), StrikeNode(int.MaxValue)) : Strikes(StrikeNode(1));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("levels[0].strikes", error.GetProperty("field").GetString());
        Assert.Contains("技能 skill-147 第 1 級的出手設定（strikes）的總下數不能超過 20", error.ToString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Skills_EffectThatBreaksARuleIsSavedAndReported()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        // 只有讀內容檔時才檢查的規則（削減 SP 的 amount、percentOfMaximum 恰好一項）：存進草稿、回報草稿無效。
        // 能力增減的「恰好一項」改在存檔前檢查（回 400，見 A_stat_change_without_exactly_one_amount_is_rejected），不再拿來當例子
        var effect = new JsonObject { ["kind"] = "ReduceSkillPoints", ["amount"] = 5, ["percentOfMaximum"] = 10, ["rounds"] = 0 };
        skill!["levels"]![0]!["effects"] = new JsonArray(effect);

        var response = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.False(status.GetProperty("valid").GetBoolean());
        Assert.Contains("ReduceSkillPoints 必須恰好有 amount、percentOfMaximum", status.GetProperty("error").GetString());
    }

    // 規格 skill-effects「A skill point cost can be a share of the current SP」：後台紀錄帶 percentOfCurrent、maximum，存進草稿、讀回、再存不變
    [Fact]
    public async Task Share_of_the_current_skill_points_round_trips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["costs"] = new JsonArray(new JsonObject { ["kind"] = "SkillPoints", ["percentOfCurrent"] = 10, ["maximum"] = 50 });
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/burst", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        var cost = saved!["levels"]![0]!["costs"]![0]!;
        Assert.Equal((10.0, 50), (cost["percentOfCurrent"]!.GetValue<double>(), cost["maximum"]!.GetValue<int>()));
        Assert.Contains("\"percentOfCurrent\": 10, \"maximum\": 50", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 skill-strikes「Damage can grow with the skill points spent」：後台紀錄帶 DamagePerSkillPointSpent，存進草稿、讀回、再存不變
    [Fact]
    public async Task Skill_point_growth_round_trips()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-701", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"]![0]!["modifiers"] = new JsonArray(new JsonObject { ["kind"] = "DamagePerSkillPointSpent", ["percent"] = 1.4 });
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/skill-701", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-701", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/skill-701", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains("\"modifiers\": [{\"kind\": \"DamagePerSkillPointSpent\", \"percent\": 1.4}]", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 skill-effects「Skills can follow the caster's magic hits」：後台紀錄帶時機 AfterMagicHit 與回復的 criticalMultiplier，存進草稿、讀回、再存不變
    [Fact]
    public async Task Magic_hit_restore_round_trips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        skill!["timing"] = "AfterMagicHit";
        foreach (var level in skill["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(new JsonObject
            {
                ["kind"] = "Restore", ["resource"] = "SkillPoints", ["percentOfDamage"] = 2, ["criticalMultiplier"] = 2, ["rounds"] = 0,
            });
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Equal("AfterMagicHit", saved!["timing"]!.GetValue<string>());
        Assert.Contains("\"timing\": \"AfterMagicHit\"", draft);
        Assert.Contains("\"percentOfDamage\": 2, \"criticalMultiplier\": 2", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 skill-effects「Restoring over rounds」：後台紀錄帶每回合回復，存進草稿、讀回、再存不變
    [Fact]
    public async Task Restore_over_rounds_round_trips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/heal", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(new JsonObject
            {
                ["kind"] = "RestoreOverTime", ["resource"] = "HitPoints",
                ["scaling"] = new JsonArray(new JsonObject { ["basis"] = "Spirit", ["ratio"] = 0.3 }), ["rounds"] = 3,
            });
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/heal", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/heal", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/heal", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains("{\"kind\": \"RestoreOverTime\", \"resource\": \"HitPoints\", \"scaling\": [{\"basis\": \"Spirit\", \"ratio\": 0.3}], \"rounds\": 3}", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 skill-strikes「Attack skill levels can define a strike」：來源是普通攻擊的一筆沒有 damageType、judgedAs，存進草稿、讀回、再存不變
    [Fact]
    public async Task Normal_attack_strike_round_trips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/combo", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray();
            level["strikes"] = new JsonArray(new JsonObject { ["source"] = "NormalAttack", ["percent"] = 20 });
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/combo", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/combo", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/combo", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains("\"strikes\": [{\"source\": \"NormalAttack\", \"percent\": 20}]", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft：後台紀錄帶時機 AfterNormalAttackHit 與輔助技能的出手清單，存進草稿、讀回、再存不變
    [Fact]
    public async Task Follow_up_skill_round_trips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        skill!["timing"] = "AfterNormalAttackHit";
        foreach (var level in skill["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray();
            level["strikes"] = new JsonArray(new JsonObject { ["source"] = "NormalAttack", ["percent"] = 20 });
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains("\"timing\": \"AfterNormalAttackHit\"", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the tier-one parts」：不耗 SP（測試技能 burst 的每一級換成只有這個效果）存進草稿、讀回、再存不變
    [Fact]
    public async Task Free_skill_points_round_trip()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(new JsonObject { ["kind"] = "FreeSkillPoints", ["rounds"] = 3 });
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/burst", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains("{\"kind\": \"FreeSkillPoints\", \"rounds\": 3}", draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the tier-one parts」：常駐的奧義效果（測試技能 iron-skin 換成只有這個效果）存進草稿、讀回、再存不變
    [Theory]
    [InlineData("""{"kind": "Endure", "uses": 1, "rounds": 0}""")]
    [InlineData("""{"kind": "ActsFirst", "rounds": 0}""")]
    [InlineData("""{"kind": "BuffAmplify", "percent": 10, "rounds": 0}""")]
    public async Task Always_on_mastery_effects_round_trip(string effect)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(effect));
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains(effect, draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「The new skills round-trip」：12 招逐一讀出、原樣寫回，發布後 skills.json 逐位元組相同
    [Fact]
    public async Task The_tier_one_skills_round_trip()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var before = await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);
        string[] skillIds = [.. Enumerable.Range(701, 8).Concat(Enumerable.Range(601, 4)).Select(number => $"skill-{number}")];

        foreach (var skillId in skillIds)
        {
            var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{skillId} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        var published = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.True(published.IsSuccessStatusCode, $"{published.StatusCode} {await published.Content.ReadAsStringAsync(CancellationToken)}");
        Assert.Equal(before, await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the swordsman parts」的 Round trip：劍士的四招逐一讀出、原樣寫回，發布後 skills.json 逐位元組相同
    [Fact]
    public async Task The_swordsman_skills_round_trip()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var before = await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        foreach (var skillId in new[] { "skill-711", "skill-712", "skill-713", "skill-605" })
        {
            var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{skillId} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        var published = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.True(published.IsSuccessStatusCode, $"{published.StatusCode} {await published.Content.ReadAsStringAsync(CancellationToken)}");
        Assert.Equal(before, await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the knight parts」的 Round trip：騎士的四招逐一讀出、原樣寫回，發布後 skills.json 逐位元組相同
    [Fact]
    public async Task The_knight_skills_round_trip()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var before = await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        foreach (var skillId in new[] { "skill-721", "skill-722", "skill-723", "skill-606" })
        {
            var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{skillId} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        var published = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.True(published.IsSuccessStatusCode, $"{published.StatusCode} {await published.Content.ReadAsStringAsync(CancellationToken)}");
        Assert.Equal(before, await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the assassin parts」的 Round trip：刺客的四招逐一讀出、原樣寫回，發布後 skills.json 逐位元組相同
    [Fact]
    public async Task The_assassin_skills_round_trip()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var before = await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        foreach (var skillId in new[] { "skill-731", "skill-732", "skill-733", "skill-609" })
        {
            var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{skillId} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        var published = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.True(published.IsSuccessStatusCode, $"{published.StatusCode} {await published.Content.ReadAsStringAsync(CancellationToken)}");
        Assert.Equal(before, await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken));
    }

    // 規格 admin-console：祈禱師的三招與神恩照原樣讀出、存回、發布後 skills.json 一個位元組都不變
    [Fact]
    public async Task The_priest_skills_round_trip()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var before = await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        foreach (var skillId in new[] { "skill-771", "skill-772", "skill-773", "skill-608" })
        {
            var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{skillId} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        var published = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.True(published.IsSuccessStatusCode, $"{published.StatusCode} {await published.Content.ReadAsStringAsync(CancellationToken)}");
        Assert.Equal(before, await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the bard parts」：吟遊詩人的三招與安可照原樣讀出、存回，草稿與正式內容相同，發布後 skills.json 一個位元組都不變
    [Fact]
    public async Task The_bard_skills_round_trip()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var before = await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        foreach (var skillId in new[] { "skill-751", "skill-752", "skill-753", "skill-611" })
        {
            var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{skillId} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        Assert.Equal(before, await File.ReadAllBytesAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
        var published = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.True(published.IsSuccessStatusCode, $"{published.StatusCode} {await published.Content.ReadAsStringAsync(CancellationToken)}");
        Assert.Equal(before, await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the fighter parts」的 Round trip：格鬥家的四招與斬鐵（skill-713）逐一讀出、原樣寫回，
    // 草稿的 skills.json 與正式內容逐位元組相同；斬鐵的累加沒有 rounds 與 resetOnMiss
    [Fact]
    public async Task The_fighter_skills_round_trip()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var before = await File.ReadAllBytesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        foreach (var skillId in new[] { "skill-761", "skill-762", "skill-763", "skill-610", "skill-713" })
        {
            var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{skillId} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        Assert.Equal(before, await File.ReadAllBytesAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
        var armorPiercing = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-713", CancellationToken);
        var stackings = armorPiercing!["levels"]!.AsArray()
            .SelectMany(level => level!["effects"]!.AsArray())
            .Select(effect => effect!["stacking"])
            .OfType<JsonObject>()
            .ToList();
        Assert.NotEmpty(stackings);
        Assert.All(stackings, stacking =>
        {
            Assert.False(stacking.ContainsKey("rounds"));
            Assert.False(stacking.ContainsKey("resetOnMiss"));
        });
    }

    // 規格 admin-console「Lengthen the opening of 奇襲」：skill-733 第 1 級兩個效果的 openingRounds 3 → 4，存檔後兩個都是 4
    [Fact]
    public async Task The_opening_of_the_surprise_attack_can_be_lengthened()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-733", CancellationToken);
        foreach (var effect in skill!["levels"]![0]!["effects"]!.AsArray())
        {
            effect!["openingRounds"] = 4;
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-733", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-733", CancellationToken);
        Assert.All(saved!["levels"]![0]!["effects"]!.AsArray(), effect => Assert.Equal(4, effect!["openingRounds"]!.GetValue<int>()));
    }

    // 規格 admin-console「Change the threshold of 要害狙擊」：skill-731 第 10 級的 DamageMultiplier 門檻 30 → 40
    [Fact]
    public async Task The_threshold_of_the_vital_snipe_can_be_changed()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-731", CancellationToken);
        skill!["levels"]![9]!["strikes"]![0]!["modifiers"]![1]!["opponentHitPointsBelow"] = 40;

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-731", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-731", CancellationToken);
        Assert.Equal("""{"kind":"DamageMultiplier","percent":130,"opponentHitPointsBelow":40}""", saved!["levels"]![9]!["strikes"]![0]!["modifiers"]![1]!.ToJsonString());
    }

    // 規格 content-draft「Skill records carry the assassin parts」：開場回合、必定命中／暴擊、斬殺，存進草稿、讀回、再存不變
    [Theory]
    [InlineData("iron-skin", """{"kind": "StatChange", "target": "Opponent", "stat": "HitRating", "percent": -15, "rounds": 0, "openingRounds": 3}""")]
    [InlineData("iron-skin", """{"kind": "Stun", "chance": 100, "rounds": 0, "openingRounds": 1}""")]
    [InlineData("iron-skin", """{"kind": "GuaranteedStrike", "alwaysHit": true, "alwaysCritical": true, "rounds": 0, "trigger": "Evaded"}""")]
    [InlineData("iron-skin", """{"kind": "Execute", "opponentHitPointsBelow": 15, "rounds": 0, "trigger": "CriticalHit"}""")]
    public async Task Assassin_effects_round_trip(string skillId, string effect)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(effect));
        }

        var first = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        var second = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains(effect, draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「A broken part is rejected」：常駐一級的能力增減帶 openingRounds 0 → 400、訊息點名技能與等級，草稿不變
    [Fact]
    public async Task A_broken_opening_is_rejected()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        skill!["levels"]![0]!["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "StatChange", "target": "Opponent", "stat": "HitRating", "percent": -15, "rounds": 0, "openingRounds": 0}"""));

        var response = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("技能 iron-skin 第 1 級", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「A broken part is rejected」（祈禱師零件）：常駐一級的低血回復 uses 0 → 400、訊息點名技能與等級，草稿不變
    [Fact]
    public async Task A_rescue_without_uses_is_rejected()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        skill!["levels"]![0]!["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "Rescue", "hitPointsBelow": 25, "percentOfMaximumHitPoints": 40, "uses": 0, "rounds": 0}"""));

        var response = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("技能 iron-skin 第 1 級的 Rescue 的 uses 至少要 1", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「A broken part is rejected」（吟遊詩人零件）：有發動條件的一級帶 whileBuffed 的每回合回復 → 400、訊息點名技能與等級，草稿不變
    [Fact]
    public async Task A_restore_waiting_for_a_buff_in_a_level_with_conditions_is_rejected()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        skill!["levels"]![0]!["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "RestoreOverTime", "resource": "HitPoints", "percentOfMaximum": 1, "rounds": 3, "whileBuffed": true}"""));

        var response = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("技能 burst 第 1 級的 RestoreOverTime 的 whileBuffed 只能放在沒有發動條件（常駐）的一級", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 缺陷：回復量的「恰好一項」只在讀內容檔時檢查——後台存得進兩項都沒有的每回合回復與回復，或默默丟掉多的那一項；
    // 現在存檔回 400、訊息點名技能與等級，草稿不變
    [Theory]
    [InlineData("""{"kind": "RestoreOverTime", "resource": "SkillPoints", "rounds": 3}""", "技能 iron-skin 第 1 級的效果 RestoreOverTime 必須恰好有 scaling、percentOfMaximum 其中一項")]
    [InlineData("""{"kind": "RestoreOverTime", "resource": "SkillPoints", "scaling": [{"basis": "Spirit", "ratio": 1}], "percentOfMaximum": 2, "rounds": 3}""", "技能 iron-skin 第 1 級的效果 RestoreOverTime 必須恰好有 scaling、percentOfMaximum 其中一項")]
    [InlineData("""{"kind": "Restore", "resource": "HitPoints", "rounds": 0}""", "技能 iron-skin 第 1 級的效果 Restore 必須恰好有 scaling、percentOfDamage、percentOfMaximum 其中一項")]
    [InlineData("""{"kind": "Restore", "resource": "HitPoints", "percentOfDamage": 20, "percentOfMaximum": 10, "rounds": 0}""", "技能 iron-skin 第 1 級的效果 Restore 必須恰好有 scaling、percentOfDamage、percentOfMaximum 其中一項")]
    public async Task A_restore_without_exactly_one_amount_is_rejected(string effect, string message)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        skill!["levels"]![0]!["conditions"] = new JsonArray(new JsonObject { ["kind"] = "Chance", ["percent"] = 100 });
        skill["levels"]![0]!["effects"] = new JsonArray(JsonNode.Parse(effect));

        var response = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains(message, await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 admin-console「The skill form edits the bard parts」：預覽顯示吟遊詩人零件產生的文字；壞掉的零件顯示和存檔相同的訊息
    [Theory]
    [InlineData("""{"kind": "CastAmplify", "chance": 30, "percent": 100, "rounds": 0}""", "施放輔助技能時 30% 機率，這次的增益效果 +100%", null)]
    [InlineData("""{"kind": "RestoreOverTime", "resource": "HitPoints", "percentOfMaximum": 1, "rounds": 0, "whileBuffed": true}""", "有增益時 每回合回復 HP 最大值×1%", null)]
    [InlineData("""{"kind": "StatChange", "target": "OwnSide", "stat": "HitRating", "percent": 10, "rounds": 0}""", "自己與寵物命中 +10%", null)]
    [InlineData("""{"kind": "Silence", "chance": 27, "rounds": 2, "chanceBonus": {"opponentHitPointsAbove": 50, "amount": 20}}""", "封鎖對手技能 機率 27%（對手 HP 高於 50% 時 +20），2 回合", null)]
    [InlineData("""{"kind": "CastAmplify", "chance": 101, "percent": 100, "rounds": 0}""", null, "第 1 級的 CastAmplify 的 chance 必須是 1～100")]
    [InlineData("""{"kind": "Silence", "chance": 27, "rounds": 2, "chanceBonus": {"opponentHitPointsAbove": 50, "amount": 0}}""", null, "第 1 級的 Silence 的 chanceBonus 的 amount 必須是 1～100")]
    public async Task Preview_shows_the_bard_parts(string effect, string? text, string? problem)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", PreviewOf(effect), CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        if (text is null)
        {
            Assert.Equal(problem, preview.GetProperty("problem").GetString());
        }
        else
        {
            Assert.Contains(text, preview.GetProperty("effects").GetString());
        }
    }

    // 缺陷：固定屬性帶 excludeDisadvantaged（含 false）存檔會被拒，預覽卻產生文字；現在回同一個問題、沒有文字
    [Theory]
    [InlineData("""{"kind": "DefenseElement", "element": "Earth", "excludeDisadvantaged": false, "rounds": 0}""", "第 1 級的 DefenseElement 的 excludeDisadvantaged 只能和 element Random 一起寫")]
    [InlineData("""{"kind": "AttackElement", "element": "Fire", "excludeDisadvantaged": true, "rounds": 0}""", "第 1 級的 AttackElement 的 excludeDisadvantaged 只能和 element Random 一起寫")]
    public async Task Preview_reports_a_fixed_element_with_the_exclusion(string effect, string problem)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", PreviewOf(effect), CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(JsonValueKind.Null, preview.GetProperty("effects").ValueKind);
        Assert.Equal(problem, preview.GetProperty("problem").GetString());
    }

    // 缺陷：預覽兩項都沒有的每回合回復與回復時產生文字出錯（500）；現在回 problem、沒有文字
    [Theory]
    [InlineData("""{"kind": "RestoreOverTime", "resource": "SkillPoints", "rounds": 0}""", "第 1 級的效果 RestoreOverTime 必須恰好有 scaling、percentOfMaximum 其中一項")]
    [InlineData("""{"kind": "Restore", "resource": "HitPoints", "rounds": 0}""", "第 1 級的效果 Restore 必須恰好有 scaling、percentOfDamage、percentOfMaximum 其中一項")]
    public async Task Preview_reports_a_restore_without_an_amount(string effect, string problem)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", PreviewOf(effect), CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(JsonValueKind.Null, preview.GetProperty("effects").ValueKind);
        Assert.Equal(problem, preview.GetProperty("problem").GetString());
    }

    // 缺陷：能力增減的 percent、amount、scaling「恰好一項」只在讀內容檔時檢查——後台存得進三項都沒有或兩項都有的能力增減；
    // 現在存檔回 400、訊息點名技能與等級，草稿不變
    [Theory]
    [InlineData("""{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "rounds": 3}""", "技能 iron-skin 第 1 級的效果 StatChange 必須恰好有 percent、amount、scaling 其中一項")]
    [InlineData("""{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 10, "amount": 5, "rounds": 3}""", "技能 iron-skin 第 1 級的效果 StatChange 必須恰好有 percent、amount、scaling 其中一項")]
    [InlineData("""{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "scaling": [], "rounds": 3}""", "技能 iron-skin 第 1 級的效果 StatChange 的 scaling 必須至少一項")]
    public async Task A_stat_change_without_exactly_one_amount_is_rejected(string effect, string message)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        skill!["levels"]![0]!["conditions"] = new JsonArray(new JsonObject { ["kind"] = "Chance", ["percent"] = 100 });
        skill["levels"]![0]!["effects"] = new JsonArray(JsonNode.Parse(effect));

        var response = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains(message, await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 skill-effects「The hexer parts are refused where they are not supported」：預覽回和存檔、載入同一個問題、沒有文字
    [Fact]
    public async Task Preview_reports_a_refused_hexer_part()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview",
            PreviewOf("""{"kind": "StatChange", "target": "Opponent", "stat": "SkillActivationChance", "percent": -50, "rounds": 0}"""), CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(JsonValueKind.Null, preview.GetProperty("effects").ValueKind);
        Assert.Equal("第 1 級的效果 StatChange 作用在對手的 SkillActivationChance 只能放在有發動條件的一級", preview.GetProperty("problem").GetString());
    }

    // 缺陷：預覽三項都沒有的能力增減時產生文字出錯（500）；現在回 problem、沒有文字
    [Fact]
    public async Task Preview_reports_a_stat_change_without_an_amount()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview",
            PreviewOf("""{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "rounds": 3}"""), CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(JsonValueKind.Null, preview.GetProperty("effects").ValueKind);
        Assert.Equal("第 1 級的效果 StatChange 必須恰好有 percent、amount、scaling 其中一項", preview.GetProperty("problem").GetString());
    }

    // 規格 skill-effects：GuaranteedStrike 的 alwaysHit、alwaysCritical 都要寫出來；草稿少一個鍵 → 400，草稿不變
    [Fact]
    public async Task A_guaranteed_strike_without_always_hit_is_rejected()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        skill!["levels"]![0]!["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "GuaranteedStrike", "alwaysCritical": true, "rounds": 0, "trigger": "Evaded"}"""));

        var response = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 admin-console 的三個情境的預覽：開場回合、門檻、斬殺的文字與遊戲相同
    [Theory]
    [InlineData("""{"kind": "StatChange", "target": "Opponent", "stat": "HitRating", "percent": -15, "rounds": 0, "openingRounds": 4}""", "開場 4 回合 對手命中 -15%")]
    [InlineData("""{"kind": "Execute", "opponentHitPointsBelow": 15, "rounds": 0, "trigger": "CriticalHit"}""", "暴擊後對手 HP 低於 15% 時直接擊倒")]
    public async Task Preview_writes_the_assassin_texts(string effect, string text)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", PreviewOf(effect), CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Contains(text, preview.GetProperty("effects").GetString());
    }

    // 規格 admin-console「Change the threshold of 要害狙擊」的預覽：門檻 40 的傷害倍率
    [Fact]
    public async Task Preview_writes_the_threshold_text()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = PreviewOf("""{"kind": "StatChange", "target": "Caster", "stat": "HitRating", "percent": -6, "rounds": 1}""");
        skill["role"] = "Attack";
        skill["level"]!["conditions"] = new JsonArray(new JsonObject { ["kind"] = "Chance", ["percent"] = 100 });
        skill["level"]!["strikes"] = JsonNode.Parse("""
            [{ "source": "PhysicalDamage", "percent": 210, "damageType": "Physical",
               "modifiers": [{ "kind": "AlwaysCritical" }, { "kind": "DamageMultiplier", "percent": 130, "opponentHitPointsBelow": 40 }] }]
            """);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Contains("對手 HP 低於 40% 時傷害 ×1.3", preview.GetProperty("effects").GetString());
    }

    // 規格 admin-console「The skill form edits the knight parts」：skill-722 第 9 級的反射加上 restore 3，存檔後的效果帶 restore
    [Fact]
    public async Task A_restore_can_be_added_to_a_reflect()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-722", CancellationToken);
        skill!["levels"]![8]!["effects"]![0]!["restore"] = new JsonObject { ["percentOfMaximumHitPoints"] = 3 };

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-722", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-722", CancellationToken);
        Assert.Equal("""{"kind":"Reflect","percent":153,"rounds":4,"restore":{"percentOfMaximumHitPoints":3}}""", saved!["levels"]![8]!["effects"]![0]!.ToJsonString());
    }

    // 規格 content-draft「Skill records carry the knight parts」：反射（含 restore）與單次傷害上限，存進草稿、讀回、再存不變
    [Theory]
    [InlineData("burst", """{"kind": "Reflect", "percent": 30, "rounds": 2}""")]
    [InlineData("burst", """{"kind": "Reflect", "percent": 60, "rounds": 4, "restore": {"percentOfMaximumHitPoints": 3}}""")]
    [InlineData("iron-skin", """{"kind": "DamageCap", "percentOfMaximumHitPoints": 25}""")]
    public async Task Knight_effects_round_trip(string skillId, string effect)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(effect));
        }

        var first = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        var second = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains(effect, draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「A broken part is reported」：反射的 rounds 0 → 和其他零件規則一樣在寫入時擋下，訊息點名技能與等級，草稿不變
    [Fact]
    public async Task A_broken_reflect_is_reported()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        skill!["levels"]![0]!["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "Reflect", "percent": 30, "rounds": 0}"""));

        var response = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("技能 burst 第 1 級的 Reflect 至少要持續 1 回合", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 admin-console「The skill form edits the knight parts」：常駐一級加上 25 的單次傷害上限，預覽與遊戲文字相同
    [Fact]
    public async Task Preview_writes_the_damage_cap_text()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", PreviewOf("""{"kind": "DamageCap", "percentOfMaximumHitPoints": 25}"""), CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("單次受到的傷害不超過最大 HP 的 25%", preview.GetProperty("effects").GetString());
    }

    // 規格 admin-console「Add the restore to 反擊」：帶 restore 3 的反射，預覽寫出每次反射的回復
    [Fact]
    public async Task Preview_writes_the_reflect_restore_text()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = PreviewOf("""{"kind": "Reflect", "percent": 60, "rounds": 4, "restore": {"percentOfMaximumHitPoints": 3}}""");
        skill["level"]!["conditions"] = new JsonArray(new JsonObject { ["kind"] = "Chance", ["percent"] = 100 });

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Contains("（每次反射回復最大 HP 3%）", preview.GetProperty("effects").GetString());
    }

    // 規格 content-draft「A wrong part is rejected on write」：鐵壁第 1 級的減傷加上 whileHitPointsBelow 100 → 不寫草稿
    [Fact]
    public async Task A_wrong_health_point_threshold_is_refused()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-702", CancellationToken);
        skill!["levels"]![0]!["effects"]![0]!["whileHitPointsBelow"] = 100;

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-702", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("skill-702 第 1 級", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「Skill records carry the swordsman parts」：出手的第二筆帶 when，存進草稿、讀回相同
    [Fact]
    public async Task Waiting_strike_entry_round_trips()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        JsonArray Waiting() => Strikes(StrikeNode(1), WithWhen(StrikeNode(1)));
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"] = Waiting();
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        Assert.True(JsonNode.DeepEquals(Waiting(), saved!["levels"]![0]!["strikes"]), saved["levels"]![0]!.ToJsonString());
        Assert.Contains("\"when\": \"AllPreviousStrikesHit\"", await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    private static JsonObject WithWhen(JsonObject strike)
    {
        strike["when"] = "AllPreviousStrikesHit";
        return strike;
    }

    // 規格 content-draft「A broken part is reported」：第一筆帶 when → 不寫草稿，回報與內容載入相同、點名技能與等級的訊息
    [Fact]
    public async Task A_first_strike_entry_that_waits_is_refused()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-147", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"] = Strikes(WithWhen(StrikeNode(1)), StrikeNode(1));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/skill-147", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("技能 skill-147 第 1 級的出手設定（strikes）的第一筆不能有 when", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「Skill records carry the swordsman parts」：常駐的無視護甲（含累加）與減少冷卻，存進草稿、讀回、再存不變
    [Theory]
    [InlineData("""{"kind": "ArmorIgnore", "percent": 25}""")]
    [InlineData("""{"kind": "ArmorIgnore", "percent": 2, "stacking": {"trigger": "AttackHit", "maximum": 5}}""")]
    [InlineData("""{"kind": "ReduceCooldown", "role": "Attack", "amount": 1, "trigger": "NormalAttackHit"}""")]
    public async Task Swordsman_always_on_effects_round_trip(string effect)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(effect));
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains(effect, draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the fighter parts」：視為普通攻擊的出手與累加的能力增減（含 rounds、resetOnMiss），存進草稿、讀回、再存不變
    [Fact]
    public async Task Fighter_parts_round_trip()
    {
        const string strike = """{"source": "PhysicalDamage", "percent": 64, "hits": 5, "damageType": "Physical", "countsAsNormalAttack": true}""";
        const string effect = """{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": {"trigger": "AttackHit", "maximum": 10, "rounds": 5, "resetOnMiss": true}}""";
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var attack = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        foreach (var level in attack!["levels"]!.AsArray())
        {
            level!["strikes"] = new JsonArray(JsonNode.Parse(strike));
        }

        var passive = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        foreach (var level in passive!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(effect));
        }

        foreach (var (id, skill) in new[] { ("two-sided-blade", attack), ("iron-skin", passive) })
        {
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{id}", skill, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);
        foreach (var id in new[] { "two-sided-blade", "iron-skin" })
        {
            var saved = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{id}", CancellationToken);
            var again = await client.PutAsJsonAsync($"/admin/content/skills/{id}", saved, CancellationToken);
            Assert.True(again.IsSuccessStatusCode, $"{again.StatusCode}");
        }

        Assert.Contains(strike, draft);
        Assert.Contains(effect, draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 同一條規格的「A broken part is rejected」「The flag on a follow-up skill is rejected」：400、訊息點名技能與等級，草稿不變
    [Theory]
    [InlineData("iron-skin", "技能 iron-skin 第 1 級的效果 StatChange 的 stacking.maximum 至少要 1")]
    [InlineData("skill-708", "技能 skill-708 第 1 級的出手設定（strikes）的時機是普通攻擊命中後，不能有 countsAsNormalAttack")]
    public async Task A_broken_fighter_part_is_rejected(string skillId, string message)
    {
        using var directories = new AdminContentDirectories(skillId == "skill-708" ? OfficialContent : null);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            if (skillId == "skill-708")
            {
                level!["strikes"]![0]!["countsAsNormalAttack"] = true;
            }
            else
            {
                level!["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": {"trigger": "AttackHit", "maximum": 0}}"""));
            }
        }

        var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains(message, await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「Skill records carry the swordsman parts」：持續效果的延長寫在效果最後，存進草稿、讀回、再存不變
    [Fact]
    public async Task Extension_round_trips()
    {
        const string effect = """{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 40, "rounds": 4, "extension": {"trigger": "AttackSkillHit", "rounds": 1, "maximum": 2}}""";
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(effect));
        }

        var first = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode} {await first.Content.ReadAsStringAsync(CancellationToken)}");
        var status = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(status.GetProperty("valid").GetBoolean(), status.ToString());
        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);

        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        var second = await client.PutAsJsonAsync("/admin/content/skills/burst", saved, CancellationToken);

        Assert.True(second.IsSuccessStatusCode, $"{second.StatusCode}");
        Assert.Contains(effect, draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 admin-console「The skill form edits the swordsman parts」：表單的效果預覽由後台產生，與遊戲裡的效果文字相同
    [Fact]
    public async Task Preview_writes_the_effect_text()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", PreviewOf(
            """{"kind": "ArmorIgnore", "percent": 2, "stacking": {"trigger": "AttackHit", "maximum": 5}}"""), CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("每次攻擊命中 再無視 2% 護甲（最多 5 層）", preview.GetProperty("effects").GetString());
        Assert.Equal(JsonValueKind.Null, preview.GetProperty("problem").ValueKind);
    }

    // 零件違反載入規則時不產生文字，回報與草稿檢查相同的問題
    [Fact]
    public async Task Preview_of_a_broken_part_reports_the_problem()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", PreviewOf(
            """{"kind": "ArmorIgnore", "percent": 0}"""), CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(JsonValueKind.Null, preview.GetProperty("effects").ValueKind);
        Assert.Contains("percent 必須大於 0", preview.GetProperty("problem").GetString());
    }

    [Fact]
    public async Task Preview_refuses_an_unknown_field()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var body = PreviewOf("""{"kind": "ArmorIgnore", "percent": 2}""");
        body["extra"] = 1;

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", body, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    // 出手設定違反規則（下數 0）、出手少了倍率：預覽一樣回報問題，不產生文字，也不出錯
    [Theory]
    [InlineData("""{"source": "PhysicalDamage", "percent": 150, "hits": 0, "damageType": "Physical"}""", "的 hits 必須至少 1")]
    [InlineData("""{"source": "PhysicalDamage", "damageType": "Physical"}""", "缺少 percent")]
    public async Task Preview_of_a_broken_strike_reports_the_problem(string strike, string problem)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var body = PreviewOf("""{"kind": "ArmorIgnore", "percent": 2}""");
        body["role"] = "Attack";
        body["level"]!["effects"] = new JsonArray();
        body["level"]!["strikes"] = new JsonArray(JsonNode.Parse(strike));

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", body, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(JsonValueKind.Null, preview.GetProperty("effects").ValueKind);
        Assert.Contains(problem, preview.GetProperty("problem").GetString());
    }

    // 規格 content-draft「Skill records carry the mage parts」的「A broken part is rejected」：例表七列各寫進一招測試內容的技能 → 400、訊息點名技能與等級，草稿不變。
    // when 與 strikeDelayRounds 都可以不寫：少了 when 的縮短冷卻是 400，不是例外
    [Theory]
    [InlineData("a support level with DamageToSkillPoints of percent 0", "技能 burst 第 1 級的 DamageToSkillPoints 的 percent 必須大於 0、最多 99")]
    [InlineData("a level with strikes, cooldown 1 and strikeDelayRounds 2", "技能 two-sided-blade 第 1 級的 strikeDelayRounds 不能大於冷卻")]
    [InlineData("a support level with ArmorSubstitution Physical and armor PhysicalArmor", "技能 burst 第 1 級的 ArmorSubstitution 的 armor 必須是另一種護甲")]
    [InlineData("a level with strikes and strikeDelayRounds 2 in a skill whose timing is AfterNormalAttackHit", "技能 iron-skin 第 1 級的時機是普通攻擊命中後，不能有 strikeDelayRounds")]
    [InlineData("a level with strikes and cooldown 10 holding both a ShortenCooldown and a ResetCooldown with when", "技能 two-sided-blade 第 1 級的 ShortenCooldown 不能和 ResetCooldown 放在同一級")]
    [InlineData("a level with strikes and cooldown 10 holding a ShortenCooldown without when", "技能 two-sided-blade 第 1 級的 ShortenCooldown 必須有 when")]
    [InlineData("an attack skill's level holding a DamageToSkillPoints of percent 50 and rounds 4", "技能 two-sided-blade 第 1 級的攻擊技能不能有 DamageToSkillPoints")]
    public async Task A_broken_mage_part_is_rejected(string row, string message)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skillId = message.Split(' ')[1];
        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        var level = skill!["levels"]![0]!.AsObject();
        switch (row)
        {
            case "a support level with DamageToSkillPoints of percent 0":
                level["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "DamageToSkillPoints", "percent": 0, "rounds": 4}"""));
                break;
            case "a level with strikes, cooldown 1 and strikeDelayRounds 2":
                level["cooldown"] = 1;
                level["strikeDelayRounds"] = 2;
                break;
            case "a support level with ArmorSubstitution Physical and armor PhysicalArmor":
                level["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "ArmorSubstitution", "damageType": "Physical", "armor": "PhysicalArmor", "rounds": 4}"""));
                break;
            case "a level with strikes and strikeDelayRounds 2 in a skill whose timing is AfterNormalAttackHit":
                skill["timing"] = "AfterNormalAttackHit";
                foreach (var each in skill["levels"]!.AsArray())
                {
                    each!["strikes"] = JsonNode.Parse("""[{"source": "NormalAttack", "percent": 20}]""");
                }

                level["strikeDelayRounds"] = 2;
                break;
            case "a level with strikes and cooldown 10 holding both a ShortenCooldown and a ResetCooldown with when":
                level["cooldown"] = 10;
                level["effects"] = JsonNode.Parse("""[{"kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical"}, {"kind": "ResetCooldown", "when": "AnyStrikeCritical"}]""");
                break;
            case "a level with strikes and cooldown 10 holding a ShortenCooldown without when":
                level["cooldown"] = 10;
                level["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "ShortenCooldown", "percent": 50}"""));
                break;
            default:
                level["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "DamageToSkillPoints", "percent": 50, "rounds": 4}"""));
                break;
        }

        var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains(message, await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 同一條規格：預覽對同樣的一級回 problem、不產生文字（延後大於冷卻、改扣 SP 100%、縮短冷卻沒有 when）；正確的一級產生文字
    [Theory]
    [InlineData("Attack", 1, 2, """{"kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical"}""", null, "第 1 級的 strikeDelayRounds 不能大於冷卻")]
    [InlineData("Support", 4, null, """{"kind": "DamageToSkillPoints", "percent": 100, "rounds": 4}""", null, "第 1 級的 DamageToSkillPoints 的 percent 必須大於 0、最多 99")]
    [InlineData("Attack", 10, null, """{"kind": "ShortenCooldown", "percent": 50}""", null, "第 1 級的 ShortenCooldown 必須有 when")]
    [InlineData("Attack", 10, 2, """{"kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical"}""", "2 回合後造成 400% 魔法傷害、任一下暴擊後 冷卻縮短 50%", null)]
    [InlineData("Support", 4, null, """{"kind": "ArmorSubstitution", "damageType": "Physical", "armor": "MagicArmor", "rounds": 4}""", "受到的物理傷害改用魔法護甲計算，4 回合", null)]
    public async Task Preview_reports_the_mage_parts(string role, int cooldown, int? delay, string effect, string? text, string? problem)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var request = PreviewOf(effect);
        request["role"] = role;
        var level = request["level"]!.AsObject();
        level["cooldown"] = cooldown;
        level["conditions"] = new JsonArray(new JsonObject { ["kind"] = "Chance", ["percent"] = 100 });
        if (role == "Attack")
        {
            level["strikes"] = JsonNode.Parse("""[{"source": "MagicDamage", "percent": 400, "damageType": "Magic"}]""");
        }

        if (delay is not null)
        {
            level["strikeDelayRounds"] = delay;
        }

        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", request, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal((text, problem), (preview.GetProperty("effects").GetString(), preview.GetProperty("problem").GetString()));
    }

    // 規格 content-draft「Skill records carry the mage parts」的讀出再寫回：正式內容的魔法連擊、魔力盾、專注、隕星經後台讀出寫回，內容檔逐字不變
    [Theory]
    [InlineData("skill-741")]
    [InlineData("skill-742")]
    [InlineData("skill-743")]
    [InlineData("skill-607")]
    public async Task Mage_skill_round_trips(string skillId)
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "skills.json"), CancellationToken);

        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        Assert.Equal(official, await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 admin-console「The skill form edits the mage parts」：正式內容的一級改過之後，預覽的文字
    [Theory]
    [InlineData("skill-607", 1, "delay 3", "3 回合後造成 400% 魔法傷害、任一下暴擊後 冷卻縮短 50%")]
    [InlineData("skill-742", 10, "SP share 40", "受到的傷害 40% 改扣 SP，4 回合")]
    [InlineData("skill-741", 10, "none", "造成 4 次 75% 魔法傷害，全部暴擊後再造成 75% 魔法傷害、自己魔法暴擊 +25%，1 回合")]
    [InlineData("skill-741", 1, "shortened cooldown 30 after any hit", "任一下命中後 冷卻縮短 30%")]
    public async Task Preview_writes_the_text_of_the_mage_skills(string skillId, int levelNumber, string edit, string text)
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var request = await LevelPreviewOf(client, skillId, levelNumber);
        var level = request["level"]!.AsObject();
        switch (edit)
        {
            case "delay 3":
                level["strikeDelayRounds"] = 3;
                break;
            case "SP share 40":
                level["effects"]!.AsArray().Single(effect => (string?)effect!["kind"] == "DamageToSkillPoints")!["percent"] = 40;
                break;
            case "shortened cooldown 30 after any hit":
                level["effects"]!.AsArray().Add(JsonNode.Parse("""{"kind": "ShortenCooldown", "percent": 30, "when": "AnyStrikeHit"}"""));
                break;
        }

        var preview = await PreviewAsync(client, request);

        Assert.Equal(JsonValueKind.Null, preview.GetProperty("problem").ValueKind);
        Assert.Contains(text, preview.GetProperty("effects").GetString());
    }

    // 規格「Add an armor substitution」：輔助技能有發動條件的一級加上改用另一種護甲
    [Fact]
    public async Task Preview_writes_an_added_armor_substitution()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var request = PreviewOf("""{"kind": "ArmorSubstitution", "damageType": "Magic", "armor": "PhysicalArmor", "rounds": 3}""");
        request["level"]!["conditions"] = new JsonArray(new JsonObject { ["kind"] = "Chance", ["percent"] = 100 });

        var preview = await PreviewAsync(client, request);

        Assert.Equal("受到的魔法傷害改用物理護甲計算，3 回合", preview.GetProperty("effects").GetString());
    }

    // 規格「The preview names a broken part」：五列各改正式內容的一級——預覽回問題、沒有文字；存檔 400、訊息點名技能與等級、草稿不變
    [Theory]
    [InlineData("skill-607", 1, "delay 11", "第 1 級的 strikeDelayRounds 必須是 1～10")]
    [InlineData("skill-607", 1, "cooldown 1", "第 1 級的 strikeDelayRounds 不能大於冷卻")]
    [InlineData("skill-742", 10, "SP share 100", "第 10 級的 DamageToSkillPoints 的 percent 必須大於 0、最多 99")]
    [InlineData("skill-742", 1, "the same armor", "第 1 級的 ArmorSubstitution 的 armor 必須是另一種護甲")]
    [InlineData("skill-607", 1, "no when", "第 1 級的 ShortenCooldown 必須有 when")]
    public async Task A_broken_mage_part_is_named_by_the_preview_and_refused(string skillId, int levelNumber, string edit, string problem)
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        var level = skill!["levels"]![levelNumber - 1]!.AsObject();
        var effects = level["effects"]!.AsArray();
        switch (edit)
        {
            case "delay 11":
                level["strikeDelayRounds"] = 11;
                break;
            case "cooldown 1":
                level["cooldown"] = 1;
                break;
            case "SP share 100":
                effects.Single(effect => (string?)effect!["kind"] == "DamageToSkillPoints")!["percent"] = 100;
                break;
            case "the same armor":
                effects.Single(effect => (string?)effect!["kind"] == "ArmorSubstitution")!["armor"] = "PhysicalArmor";
                break;
            case "no when":
                effects.Single(effect => (string?)effect!["kind"] == "ShortenCooldown")!.AsObject().Remove("when");
                break;
        }

        var preview = await PreviewAsync(client, new JsonObject
        {
            ["role"] = skill["role"]!.DeepClone(),
            ["timing"] = skill["timing"]!.DeepClone(),
            ["level"] = level.DeepClone(),
        });
        var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);

        Assert.Equal((JsonValueKind.Null, problem), (preview.GetProperty("effects").ValueKind, preview.GetProperty("problem").GetString()));
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains($"技能 {skillId} {problem}", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 後台讀出的技能的一級，照預覽的請求包起來
    private async Task<JsonObject> LevelPreviewOf(HttpClient client, string skillId, int levelNumber)
    {
        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        return new JsonObject
        {
            ["role"] = skill!["role"]!.DeepClone(),
            ["timing"] = skill["timing"]!.DeepClone(),
            ["level"] = skill["levels"]![levelNumber - 1]!.DeepClone(),
        };
    }

    private async Task<JsonElement> PreviewAsync(HttpClient client, JsonObject request)
    {
        var response = await client.PostAsJsonAsync("/admin/content/skills/preview", request, CancellationToken);
        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    private static JsonObject PreviewOf(string effect) => new()
    {
        ["role"] = "Support",
        ["timing"] = "BeforeAttack",
        ["level"] = new JsonObject
        {
            ["level"] = 1,
            ["learningCost"] = 0,
            ["cooldown"] = 0,
            ["conditions"] = new JsonArray(),
            ["costs"] = new JsonArray(),
            ["effects"] = new JsonArray(JsonNode.Parse(effect)),
        },
    };

    // 規格 content-draft「Skill records carry the elemental swordsman parts」：SP 低於＋下一擊（輔助、有條件）、隨機屬性與排除劣勢（常駐）、
    // 一部分轉真實傷害（攻擊技能的出手），存進草稿、內容有效、讀回、再存不變
    [Fact]
    public async Task Skills_ReadAndWriteTheElementalSwordsmanParts()
    {
        const string condition = """{"kind": "SkillPointsBelow", "percent": 50}""";
        const string nextHit = """{"kind": "NextHit", "damagePercent": 30, "alwaysCritical": true}""";
        const string element = """{"kind": "DefenseElement", "element": "Random", "excludeDisadvantaged": true, "rounds": 0}""";
        const string modifier = """{"kind": "TrueDamageShare", "percent": 30}""";
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var support = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        foreach (var level in support!["levels"]!.AsArray())
        {
            level!["conditions"] = new JsonArray(JsonNode.Parse(condition));
            level["effects"] = new JsonArray(JsonNode.Parse(nextHit));
        }

        var passive = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        foreach (var level in passive!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(element));
        }

        var attack = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        foreach (var level in attack!["levels"]!.AsArray())
        {
            level!["strikes"]![0]!["modifiers"] = new JsonArray(JsonNode.Parse(modifier));
        }

        foreach (var (id, skill) in new[] { ("burst", support), ("iron-skin", passive), ("two-sided-blade", attack) })
        {
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{id}", skill, CancellationToken);
            var body = await response.Content.ReadAsStringAsync(CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {body}");
            Assert.True(JsonDocument.Parse(body).RootElement.GetProperty("valid").GetBoolean(), body);
        }

        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);
        foreach (var id in new[] { "burst", "iron-skin", "two-sided-blade" })
        {
            var saved = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{id}", CancellationToken);
            var again = await client.PutAsJsonAsync($"/admin/content/skills/{id}", saved, CancellationToken);
            Assert.True(again.IsSuccessStatusCode, $"{again.StatusCode}");
        }

        Assert.Contains(condition, draft);
        Assert.Contains(nextHit, draft);
        Assert.Contains(element, draft);
        Assert.Contains(modifier, draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 同一條規格的「A broken part is rejected」：違反載入規則的零件 400、訊息點名技能與等級、不寫草稿
    [Theory]
    [InlineData("burst", """{"kind": "NextHit"}""", null, "技能 burst 第 1 級的 NextHit 必須有 damagePercent 或 alwaysCritical true")]
    [InlineData("burst", """{"kind": "NextHit", "damagePercent": 30}""", """{"kind": "SkillPointsBelow", "percent": 0}""", "技能 burst 第 1 級的條件 SkillPointsBelow 的 percent 必須是 1～100")]
    [InlineData("iron-skin", """{"kind": "DefenseElement", "element": "Earth", "excludeDisadvantaged": false, "rounds": 0}""", null, "技能 iron-skin 第 1 級的 DefenseElement 的 excludeDisadvantaged 只能和 element Random 一起寫")]
    [InlineData("burst", """{"kind": "AttackElement", "element": "Random", "rounds": 0}""", null, "技能 burst 第 1 級的 element Random 只能放在沒有發動條件（常駐）的一級")]
    public async Task Skills_RejectABrokenElementalSwordsmanPartAndKeepTheDraft(string skillId, string effect, string? condition, string message)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{skillId}", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(effect));
            if (condition is not null)
            {
                level["conditions"] = new JsonArray(JsonNode.Parse(condition));
            }
        }

        var response = await client.PutAsJsonAsync($"/admin/content/skills/{skillId}", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains(message, await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「Skill records carry the hexer parts」：疊層的持續傷害（攻擊技能出手的 onHit）、強化持續傷害（常駐）、
    // 對手的技能發動機率（輔助、有條件），存進草稿、內容有效、讀回、再存不變
    [Fact]
    public async Task Skills_ReadAndWriteTheHexerParts()
    {
        const string poison = """{"kind": "DamageOverTime", "scaling": [{"basis": "MagicDamage", "ratio": 0.1}], "rounds": 4, "layers": {"perApplication": 2, "maximum": 10}}""";
        const string boost = """{"kind": "DamageOverTimeBoost", "percent": 15, "critical": true, "rounds": 0}""";
        const string chance = """{"kind": "StatChange", "target": "Opponent", "stat": "SkillActivationChance", "percent": -50, "rounds": 5}""";
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var support = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        foreach (var level in support!["levels"]!.AsArray())
        {
            level!["conditions"] = new JsonArray(JsonNode.Parse("""{"kind": "Chance", "percent": 100}"""));
            level["effects"] = new JsonArray(JsonNode.Parse(chance));
        }

        var passive = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        foreach (var level in passive!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(boost));
        }

        var attack = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        foreach (var level in attack!["levels"]!.AsArray())
        {
            level!["strikes"]![0]!["onHit"] = new JsonArray(JsonNode.Parse(poison));
        }

        foreach (var (id, skill) in new[] { ("burst", support), ("iron-skin", passive), ("two-sided-blade", attack) })
        {
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{id}", skill, CancellationToken);
            var body = await response.Content.ReadAsStringAsync(CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {body}");
            Assert.True(JsonDocument.Parse(body).RootElement.GetProperty("valid").GetBoolean(), body);
        }

        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);
        foreach (var id in new[] { "burst", "iron-skin", "two-sided-blade" })
        {
            var saved = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{id}", CancellationToken);
            var again = await client.PutAsJsonAsync($"/admin/content/skills/{id}", saved, CancellationToken);
            Assert.True(again.IsSuccessStatusCode, $"{again.StatusCode}");
        }

        Assert.Contains(poison, draft);
        Assert.Contains(boost, draft);
        Assert.Contains(chance, draft);
        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the tamer parts」：攻擊技能的寵物補一下與擲登場、輔助技能的寵物條件與四種效果、常駐的回場與登場率，
    // 存進草稿、內容有效、讀回、再存不變
    [Fact]
    public async Task Skills_ReadAndWriteTheTamerParts()
    {
        const string assist = """{"kind": "PetAssist", "percent": 120, "alwaysHit": true, "bonus": {"petHitPointsAbove": 50, "percent": 30}, "rounds": 0}""";
        const string rolled = """{"kind": "PetEntry", "rolled": true, "rounds": 0, "when": "AnyStrikeHit"}""";
        const string condition = """{"kind": "PetAbsentOrHitPointsBelow", "percent": 50}""";
        const string supportEffects = """[{"kind": "PetRestore", "percentOfMaximumHitPoints": 15, "rounds": 0}, {"kind": "PetEntry", "rolled": false, "rounds": 0}, {"kind": "PetAlwaysActs", "rounds": 3}, {"kind": "StatChange", "target": "Pet", "stat": "MagicDamage", "percent": 25, "rounds": 1}]""";
        const string revive = """{"kind": "PetRevive", "uses": 1, "percentOfMaximumHitPoints": 30, "rounds": 0}""";
        const string entryRate = """{"kind": "StatChange", "target": "Pet", "stat": "EntryRate", "amount": 10, "rounds": 0}""";
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var support = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        foreach (var level in support!["levels"]!.AsArray())
        {
            level!["conditions"] = new JsonArray(JsonNode.Parse(condition));
            level["effects"] = JsonNode.Parse(supportEffects);
        }

        var passive = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        foreach (var level in passive!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(revive), JsonNode.Parse(entryRate));
        }

        var attack = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        foreach (var level in attack!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse(assist), JsonNode.Parse(rolled));
        }

        foreach (var (id, skill) in new[] { ("burst", support), ("iron-skin", passive), ("two-sided-blade", attack) })
        {
            var response = await client.PutAsJsonAsync($"/admin/content/skills/{id}", skill, CancellationToken);
            var body = await response.Content.ReadAsStringAsync(CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {body}");
            Assert.True(JsonDocument.Parse(body).RootElement.GetProperty("valid").GetBoolean(), body);
        }

        var draft = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken);
        foreach (var id in new[] { "burst", "iron-skin", "two-sided-blade" })
        {
            var saved = await client.GetFromJsonAsync<JsonObject>($"/admin/content/skills/{id}", CancellationToken);
            var again = await client.PutAsJsonAsync($"/admin/content/skills/{id}", saved, CancellationToken);
            Assert.True(again.IsSuccessStatusCode, $"{again.StatusCode}");
        }

        var read = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        Assert.Equal(30, read!["levels"]![0]!["effects"]![0]!["bonus"]!["percent"]!.GetValue<double>());
        foreach (var part in new[] { assist, rolled, condition, supportEffects[1..^1], revive, entryRate })
        {
            Assert.Contains(part, draft);
        }

        Assert.Equal(draft, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 同一條規格的「A broken part is rejected」：PetAlwaysActs 的 rounds 0，400、訊息點名技能與等級、不寫草稿
    [Fact]
    public async Task Skills_RejectABrokenTamerPartAndKeepTheDraft()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "PetAlwaysActs", "rounds": 0}"""));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("技能 burst 第 1 級的效果 PetAlwaysActs 的 rounds 至少要 1", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 同一條規格的「A broken part is rejected」：出手 onHit 的疊層每次 0 層，400、訊息點名技能與等級、不寫草稿
    [Fact]
    public async Task Skills_RejectABrokenHexerPartAndKeepTheDraft()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"]![0]!["onHit"] = new JsonArray(JsonNode.Parse(
                """{"kind": "DamageOverTime", "scaling": [{"basis": "MagicDamage", "ratio": 0.1}], "rounds": 4, "layers": {"perApplication": 0, "maximum": 10}}"""));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/two-sided-blade", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("技能 two-sided-blade 第 1 級", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.Contains("perApplication 至少要 1", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 同一條規格的「An effect cannot have no element」：效果的屬性沒有 None，解析時 400、不寫草稿（改型別前是存進草稿、回報內容無效）
    [Fact]
    public async Task Skills_RejectAnEffectWithoutAnElement()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["effects"] = new JsonArray(JsonNode.Parse("""{"kind": "DefenseElement", "element": "None", "rounds": 0}"""));
        }

        var response = await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 同一條規格的「The released content is read once the records know the parts」：暫存的正式內容副本加上用四種零件的三招後，
    // 列出技能、存一隻有技能的怪物、存一個有奧義的職業都照常成功
    [Fact]
    public async Task Skills_AreReadWhenTheContentUsesTheElementalSwordsmanParts()
    {
        const string swordsmanSkills = """
            {"id": "test-drain", "name": "汲取", "slotType": "Active", "timing": "BeforeAttack", "role": "Support", "description": "說明", "maxLevel": 1, "levels": [{"level": 1, "money": 500, "cooldown": 6, "conditions": [{"kind": "SkillPointsBelow", "percent": 50}], "costs": [], "effects": [{"kind": "NextHit", "damagePercent": 30, "alwaysCritical": true}]}]},
                {"id": "test-guard", "name": "護體", "slotType": "Passive", "timing": "BeforeAttack", "role": "Support", "description": "說明", "maxLevel": 1, "levels": [{"level": 1, "money": 500, "cooldown": 0, "conditions": [], "costs": [], "effects": [{"kind": "DefenseElement", "element": "Random", "excludeDisadvantaged": true, "rounds": 0}, {"kind": "AttackElement", "element": "Random", "rounds": 0}]}]},
                {"id": "test-slash", "name": "斬", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "說明", "maxLevel": 1, "levels": [{"level": 1, "money": 500, "cooldown": 3, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [], "effects": [], "strikes": [{"source": "PhysicalDamage", "percent": 150, "damageType": "Physical", "modifiers": [{"kind": "TrueDamageShare", "percent": 30}]}]}]},
            """;
        using var directories = new AdminContentDirectories(OfficialContent);
        var skillsFile = Path.Combine(directories.Official, "skills.json");
        var skills = await File.ReadAllTextAsync(skillsFile, CancellationToken);
        await File.WriteAllTextAsync(skillsFile, skills.Replace("\"skills\": [\n", "\"skills\": [\n    " + swordsmanSkills + "\n", StringComparison.Ordinal), CancellationToken);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var list = await client.GetAsync("/admin/content/skills", CancellationToken);
        Assert.True(list.IsSuccessStatusCode, $"{list.StatusCode} {await list.Content.ReadAsStringAsync(CancellationToken)}");
        Assert.Contains("test-drain", await list.Content.ReadAsStringAsync(CancellationToken));

        foreach (var path in new[] { "/admin/content/monsters/monster-10", "/admin/content/jobs/job-6" })
        {
            var record = await client.GetFromJsonAsync<JsonObject>(path, CancellationToken);
            var response = await client.PutAsJsonAsync(path, record, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{path} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }
    }
}
