using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminMonsterTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static string OfficialContent => Path.Combine(BackendPaths.BackendDirectory, "content");

    private static string ReadDraft(AdminContentDirectories directories, string file) =>
        File.ReadAllText(Path.Combine(directories.Draft, file));

    private static async Task<JsonObject> GetMonsterAsync(HttpClient client, string id) =>
        (await client.GetFromJsonAsync<JsonObject>($"/admin/content/monsters/{id}", CancellationToken))!;

    [Fact]
    public async Task Monsters_UseCompleteFieldNames()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var monster = await client.GetFromJsonAsync<JsonElement>("/admin/content/monsters/test-wolf", CancellationToken);

        Assert.Equal(20, monster.GetProperty("physicalDamage").GetInt32());
        Assert.Equal(5, monster.GetProperty("magicArmor").GetInt32());
        Assert.False(monster.TryGetProperty("attack", out _));
        Assert.Equal(30, monster.GetProperty("encounterRate").GetInt32());
        Assert.Equal(95, monster.GetProperty("hitPoints").GetInt32());
        Assert.Equal("Water", monster.GetProperty("element").GetString());
        // 規格 content-draft：怪物紀錄有 money，沒有等級與地點（改由遭遇清單決定）
        Assert.Equal(4, monster.GetProperty("money").GetInt32());
        Assert.All(["level", "placeId", "subPlaceIndexes"], field => Assert.False(monster.TryGetProperty(field, out _)));
        var drop = monster.GetProperty("drops")[0];
        Assert.Equal("test-ore", drop.GetProperty("itemId").GetString());
        Assert.Equal(3, drop.GetProperty("dropRarity").GetInt32());
        var wraith = await client.GetFromJsonAsync<JsonElement>("/admin/content/monsters/test-wraith", CancellationToken);
        var skill = wraith.GetProperty("skills")[0];
        Assert.Equal("burst", skill.GetProperty("skillId").GetString());
        Assert.Equal(1, skill.GetProperty("level").GetInt32());
        Assert.Equal(10, skill.GetProperty("activationRate").GetInt32());
        Assert.False(monster.TryGetProperty("at", out _));
    }

    // 原樣存回時草稿寫出內容檔的完整鍵名、數值相同
    [Fact]
    public async Task AdminMonster_RecordKeepsItsFieldNamesAfterTheContentRename()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-wolf");
        Assert.Equal((20, 6, 9, 5, 95, 10), ((int)monster["physicalDamage"]!, (int)monster["magicDamage"]!, (int)monster["physicalArmor"]!,
            (int)monster["magicArmor"]!, (int)monster["hitPoints"]!, (int)monster["skillPoints"]!));

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var entry = Assert.Single(ReadDraft(directories, "monsters.json").Split('\n'), line => line.Contains("\"id\": \"test-wolf\","));
        Assert.Contains(
            "\"healthPoints\": 95, \"manaPoints\": 10, \"physicalDamage\": 20, \"magicDamage\": 6, \"physicalArmor\": 9, \"magicArmor\": 5, \"agility\": 13",
            entry);
        Assert.Contains("\"element\": 2, \"encounterRate\": 30", entry);
        Assert.Contains("{\"itemId\": \"test-ore\", \"dropRarity\": 3}", entry);
        Assert.Contains("\"strength\": 0, \"intelligence\": 0", entry);
    }

    [Fact]
    public async Task Monsters_ListNpcFields()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var monsters = await directories.CreateClient(factory).GetFromJsonAsync<JsonElement>("/admin/content/monsters", CancellationToken);

        var npc = monsters.EnumerateArray().Single(monster => monster.GetProperty("isNpc").GetBoolean());
        Assert.NotEqual(JsonValueKind.Null, npc.GetProperty("exclusiveMissionId").ValueKind);
        Assert.NotEqual(JsonValueKind.Null, npc.GetProperty("npcMessage").ValueKind);
    }

    [Theory]
    [InlineData("money", "\"high\"", "money")]
    [InlineData("element", "\"Lightning\"", "element")]
    [InlineData("element", "2", "element")]
    [InlineData("at", "19", "at")]
    public async Task Monsters_RejectBodyWithWrongShape(string field, string value, string named)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster[field] = JsonNode.Parse(value);

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(named, error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public Task Monsters_RejectBodyMissingARequiredField() => AssertMissingFieldRejectedAsync("money");

    // 規格 monster-experience「Monster records carry experience」：後台存怪物時 experience 必填
    [Fact]
    public Task 怪物紀錄缺experience存檔被拒() => AssertMissingFieldRejectedAsync("experience");

    // 拿掉怪物紀錄的一個欄位存檔：400、錯誤指出那個欄位、不產生草稿
    private async Task AssertMissingFieldRejectedAsync(string field)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster.Remove(field);

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(field, error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Monsters_RejectNestedFieldWithItsPath()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["drops"]![0]!.AsObject().Remove("dropRarity");

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("drops[0].dropRarity", error.GetProperty("field").GetString());
    }

    [Theory]
    [InlineData("skills")]
    [InlineData("drops")]
    public async Task Monsters_RejectNullListEntry(string list)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster[list] = new JsonArray((JsonNode?)null);

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal($"{list}[0]", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Monsters_RejectMissingSkill()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["skills"] = new JsonArray(new JsonObject { ["skillId"] = "no-such-skill", ["level"] = 1, ["activationRate"] = 10 });

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("skills[0].skillId", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Monsters_CreateRejectsMissingSkill()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["id"] = "test-copy";
        monster["skills"] = new JsonArray(
            new JsonObject { ["skillId"] = "burst", ["level"] = 1, ["activationRate"] = 10 },
            new JsonObject { ["skillId"] = "no-such-skill", ["level"] = 1, ["activationRate"] = 10 });

        var response = await client.PostAsJsonAsync("/admin/content/monsters", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("skills[1].skillId", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Monsters_SaveSkillsWithMonster()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        // 多一隻怪的技能列，才看得出別的列沒有動
        await File.WriteAllTextAsync(Path.Combine(directories.Official, "monster-skills.json"), """
            {
              "monsterSkills": [
                {"monsterId": "test-wolf", "skillId": "combo", "level": 2, "rate": 15},
                {"monsterId": "test-wraith", "skillId": "burst", "level": 1, "rate": 10}
              ]
            }

            """, CancellationToken);
        var client = directories.CreateClient(factory);
        var officialRows = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "monster-skills.json"), CancellationToken);
        var officialMonsters = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken);
        var monster = await GetMonsterAsync(client, "test-wraith");
        monster["money"] = 7;
        monster["skills"] = new JsonArray(new JsonObject { ["skillId"] = "iron-skin", ["level"] = 3, ["activationRate"] = 20 });

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wraith", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var rows = ReadDraft(directories, "monster-skills.json").TrimEnd('\n').Split('\n');
        Assert.Equal(officialRows.Length, rows.Length);
        var changed = Assert.Single(rows.Where((row, index) => row != officialRows[index]));
        Assert.Equal("""    {"monsterId": "test-wraith", "skillId": "iron-skin", "level": 3, "rate": 20}""", changed);
        var monsters = ReadDraft(directories, "monsters.json").TrimEnd('\n').Split('\n');
        var changedMonster = Assert.Single(monsters.Where((row, index) => row != officialMonsters[index]));
        Assert.Contains("\"id\": \"test-wraith\"", changedMonster);
        Assert.Contains("\"money\": 7", changedMonster);
    }

    [Fact]
    public async Task Monsters_RemovingEverySkillRemovesTheRows()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-wraith");
        monster["skills"] = new JsonArray();

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wraith", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.DoesNotContain("\"monsterId\": \"test-wraith\"", ReadDraft(directories, "monster-skills.json"));
        Assert.Empty((await GetMonsterAsync(client, "test-wraith"))["skills"]!.AsArray());
    }

    [Fact]
    public async Task Monsters_WriteFailureLeavesDraftUnchanged()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var host = directories.Configure(factory);
        var client = host.CreateClient();
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["money"] = 7;
        (await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken)).EnsureSuccessStatusCode();
        var monstersBefore = ReadDraft(directories, "monsters.json");
        var skillsBefore = ReadDraft(directories, "monster-skills.json");
        // 第二個檔案的暫存路徑被目錄佔住：寫到它時一定失敗
        var blocked = Path.Combine(directories.Draft, "monster-skills.json.writing");
        Directory.CreateDirectory(blocked);
        monster["money"] = 8;
        monster["skills"] = new JsonArray(new JsonObject { ["skillId"] = "burst", ["level"] = 1, ["activationRate"] = 10 });

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.Equal(monstersBefore, ReadDraft(directories, "monsters.json"));
        Assert.Equal(skillsBefore, ReadDraft(directories, "monster-skills.json"));
        Assert.False(File.Exists(Path.Combine(directories.Draft, "monsters.json.writing")));
    }

    [Fact]
    public async Task Monsters_InvalidEncounterRateStillSaved()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["encounterRate"] = 101;

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.False(status.GetProperty("valid").GetBoolean());
        Assert.Equal("怪物 test-sprite 的 encounterRate 必須在 0～100", status.GetProperty("error").GetString());
        Assert.Equal(101, (await GetMonsterAsync(client, "test-sprite"))["encounterRate"]!.GetValue<int>());
    }

    [Fact]
    public async Task Monsters_CreateAddsTheRecordAndItsSkillsLast()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["id"] = "test-new-monster";
        monster["skills"] = new JsonArray(new JsonObject { ["skillId"] = "burst", ["level"] = 1, ["activationRate"] = 10 });

        var response = await client.PostAsJsonAsync("/admin/content/monsters", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal("/admin/content/monsters/test-new-monster", response.Headers.Location?.ToString());
        Assert.Contains("""{"monsterId": "test-new-monster", "skillId": "burst", "level": 1, "rate": 10}""", ReadDraft(directories, "monster-skills.json"));
        var duplicate = await client.PostAsJsonAsync("/admin/content/monsters", monster, CancellationToken);
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
    }

    [Fact]
    public async Task Monsters_UpdateIdDifferentFromPathReturnsBadRequestNamingTheId()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("id", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Monsters_CreateWithBlankIdIsRejected()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["id"] = "  ";

        var response = await client.PostAsJsonAsync("/admin/content/monsters", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格「A monster without the optional fields round-trips」：沒寫命中、迴避、穩定度、穿甲的怪物，紀錄裡沒有這四個欄位，原樣存回草稿不變
    [Fact]
    public async Task AdminMonster_WithoutOptionalFieldsRoundTrips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken);
        var monster = await GetMonsterAsync(client, "test-wolf");
        Assert.DoesNotContain(new[] { "hit", "evasion", "stability", "armorPenetration" }, monster.ContainsKey);

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "monsters.json"), CancellationToken));
    }

    // 有填的可選欄位寫進內容檔
    [Fact]
    public async Task AdminMonster_SavesTheOptionalFields()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-wolf");
        monster["hit"] = 30;
        monster["stability"] = 85;
        monster["armorPenetration"] = 10;

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var saved = await GetMonsterAsync(client, "test-wolf");
        Assert.Equal((30, 85, 10), ((int)saved["hit"]!, (int)saved["stability"]!, (int)saved["armorPenetration"]!));
        Assert.False(saved.ContainsKey("evasion"));
    }

    // 規格「A negative rating is refused」：怪物的魔法抵抗 −1 不寫草稿，回報 magicResistance
    // 怪物的戰鬥值：填物理暴擊抵抗與異常狀態抵抗，存回去再讀出來一樣
    [Fact]
    public async Task AdminMonster_RatingsRoundTrip()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["physicalCriticalResistance"] = 80;
        monster["statusResistance"] = 150;

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var saved = await GetMonsterAsync(client, "test-sprite");
        Assert.Equal((80, 150), ((int)saved["physicalCriticalResistance"]!, (int)saved["statusResistance"]!));
        Assert.False(saved.ContainsKey("magicResistance"));
        var draft = JsonNode.Parse(await File.ReadAllTextAsync(Path.Combine(directories.Draft, "monsters.json"), CancellationToken))!;
        var entry = draft["monsters"]!.AsArray().Single(node => (string?)node!["id"] == "test-sprite")!;
        Assert.Equal((80, 150), ((int)entry["physicalCriticalResistance"]!, (int)entry["statusResistance"]!));
    }

    // 規格 content-draft「A decimal value survives reading and saving」：讀出再原樣存回，草稿檔逐位元組不變
    [Fact]
    public async Task AdminMonster_KeepsOneDecimalPlace()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var path = Path.Combine(directories.Official, "monsters.json");
        var official = (await File.ReadAllTextAsync(path, CancellationToken))
            .Replace("\"physicalDamage\": 20, \"magicDamage\": 6, \"physicalArmor\": 9", "\"physicalDamage\": 3.5, \"magicDamage\": 6, \"physicalArmor\": 2.1");
        Assert.Contains("\"physicalDamage\": 3.5", official);
        await File.WriteAllTextAsync(path, official, CancellationToken);
        var monster = await GetMonsterAsync(client, "test-wolf");
        Assert.Equal(3.5m, monster["physicalDamage"]!.GetValue<decimal>());

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, ReadDraft(directories, "monsters.json"));
    }

    // 規格 content-draft「A whole number is written as before」：送來的寫法是 100.0 也寫成 100
    [Theory]
    [InlineData("100")]
    [InlineData("100.0")]
    public async Task AdminMonster_WritesWholeNumbersWithoutADecimalPoint(string sent)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-wolf");
        monster["hitPoints"] = JsonNode.Parse(sent);

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Contains("\"id\": \"test-wolf\", \"name\": \"測試寒狼\", \"healthPoints\": 100, ", ReadDraft(directories, "monsters.json"));
    }

    // 規格 content-draft「Two decimal places are rejected」：20 個欄位都擋，錯誤指出那個欄位（HP、SP 在紀錄裡叫 hitPoints、skillPoints），草稿不變
    [Fact]
    public async Task AdminMonster_RejectsTwoDecimalPlaces()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        string[] fields =
        [
            "physicalArmor", "hitPoints", "skillPoints", "physicalDamage", "magicDamage", "magicArmor", "strength", "intelligence", "agility", "spirit",
            "experience", "money", "hit", "evasion", "physicalCritical", "magicCritical", "physicalCriticalResistance", "magicCriticalResistance",
            "magicResistance", "statusResistance",
        ];

        foreach (var field in fields)
        {
            var monster = await GetMonsterAsync(client, "test-wolf");
            monster[field] = 2.15m;

            var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", monster, CancellationToken);

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
            Assert.Equal(field, error.GetProperty("field").GetString());
            Assert.Contains("小數一位", error.GetProperty("message").GetString());
        }

        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「Reading and saving a monster keeps its experience」
    [Fact]
    public async Task 怪物紀錄讀寫保留experience()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken);
        var monster = await GetMonsterAsync(client, "test-wolf");
        Assert.Equal(28, monster["experience"]!.GetValue<int>());

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var draft = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "monsters.json"), CancellationToken);
        Assert.Contains("\"experience\": 28,", draft.Single(line => line.Contains("\"id\": \"test-wolf\"", StringComparison.Ordinal)), StringComparison.Ordinal);
        Assert.Equal(official, draft);
    }

    // 規格 content-draft「A negative experience is rejected」
    [Fact]
    public async Task 怪物experience為負存檔被拒()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["experience"] = -1;

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("experience", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task AdminMonster_RefusesANegativeRating()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["magicResistance"] = -1;

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("magicResistance", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「Untouched monsters keep their records」：沒寫稀有度的怪物，讀出有效值、不改就存逐字相同
    [Fact]
    public async Task AdminMonster_UnstatedRarityReadsTheEffectiveValues()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllTextAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken);
        var monster = await GetMonsterAsync(client, "test-bat");
        Assert.False(monster.ContainsKey("rarity"));
        Assert.False(monster.ContainsKey("hatchable"));
        Assert.Equal(("Common", true), ((string)monster["effectiveRarity"]!, (bool)monster["effectiveHatchable"]!));

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-bat", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, ReadDraft(directories, "monsters.json"));
    }

    // 規格 content-draft「Stating a rarity」
    [Fact]
    public async Task AdminMonster_StatedRarityIsWrittenAndReadBack()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "monster-13");
        monster["rarity"] = "Rare";
        monster["hatchable"] = false;

        var response = await client.PutAsJsonAsync("/admin/content/monsters/monster-13", monster, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var entry = JsonNode.Parse(ReadDraft(directories, "monsters.json"))!["monsters"]!.AsArray()
            .Single(node => (string?)node!["id"] == "monster-13")!;
        Assert.Equal(("Rare", false), ((string)entry["rarity"]!, (bool)entry["hatchable"]!));
        var saved = await GetMonsterAsync(client, "monster-13");
        Assert.Equal(("Rare", false), ((string)saved["effectiveRarity"]!, (bool)saved["effectiveHatchable"]!));
    }

    // 規格 content-draft「A mission monster cannot be made hatchable」
    [Fact]
    public async Task AdminMonster_RefusesAHatchableMissionMonster()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite-chief");
        Assert.Equal("test-chief-hunt", (string?)monster["exclusiveMissionId"]);
        Assert.False((bool)monster["effectiveHatchable"]!);
        monster["hatchable"] = true;

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite-chief", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("hatchable", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft 的 Monster records：地區蛋的地點不能沒有可孵的怪（測試平原有 test-sprite 與 test-wolf）
    [Fact]
    public async Task AdminMonster_RefusesLeavingAnEggPlaceWithoutAHatchableMonster()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var wolf = await GetMonsterAsync(client, "test-wolf");
        wolf["hatchable"] = false;
        var first = await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", wolf, CancellationToken);
        Assert.True(first.IsSuccessStatusCode, $"{first.StatusCode}");
        var before = ReadDraft(directories, "monsters.json");
        var sprite = await GetMonsterAsync(client, "test-sprite");
        sprite["hatchable"] = false;

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", sprite, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("hatchable", error.GetProperty("field").GetString());
        Assert.Equal(before, ReadDraft(directories, "monsters.json"));
    }

    // 後台存檔的稀有度：數字字串、逗號組合與不認得的名稱都拒絕，不寫草稿
    [Theory]
    [InlineData("3")]
    [InlineData("Uncommon, Rare")]
    [InlineData("Epic")]
    public async Task AdminMonster_RefusesAnUnknownRarity(string rarity)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["rarity"] = rarity;

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("rarity", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「A monster cannot have a random element」：Random 只是技能效果的屬性，怪物的屬性照「不認得的值」回 400、不寫草稿
    [Fact]
    public async Task Monsters_RejectTheRandomElement()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await GetMonsterAsync(client, "test-sprite");
        monster["element"] = "Random";

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(Directory.Exists(directories.Draft));
    }
}
