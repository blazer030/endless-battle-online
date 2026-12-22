using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

// 規格 content-draft「Records carry the liberation fields」；用測試內容（沒有任何新欄位）
public class LiberationRecordTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static Task<JsonObject?> GetAsync(HttpClient client, string path) => client.GetFromJsonAsync<JsonObject>($"/admin/content/{path}", CancellationToken);

    private static async Task SaveAsync(HttpClient client, string path, JsonNode record)
    {
        var response = await client.PutAsJsonAsync($"/admin/content/{path}", record, CancellationToken);
        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
    }

    private static JsonNode DraftEntry(AdminContentDirectories directories, string file, string array, Func<JsonNode, bool> matches) =>
        JsonNode.Parse(File.ReadAllText(Path.Combine(directories.Draft, file)))![array]!.AsArray().Single(entry => matches(entry!))!;

    private static JsonNode DraftCentral(AdminContentDirectories directories) =>
        DraftEntry(directories, "world.json", "areas", area => (string)area["id"]! == "central");

    private static void AssertJson(string expected, JsonNode? actual) =>
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(expected), actual), $"預期 {expected}\n實際 {actual?.ToJsonString()}");

    private static JsonObject SecondStar(string liberation, int levelBonus = 12) => JsonNode.Parse(
        $$"""{ "levelBonus": {{levelBonus}}, "experienceMultiplier": 1.2, "liberation": {{liberation}} }""")!.AsObject();

    private const string GuardianHunt = """
        { "title": "解放測試大陸・2 星", "kills": [{ "monsterId": "test-guardian", "count": 30, "minimumMonsterLevel": null }], "deliver": [] }
        """;

    // 沒有新欄位的內容讀到預設值，原樣存回草稿逐字相同
    [Fact]
    public async Task Content_without_the_fields_reads_defaults_and_saves_unchanged()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var area = await GetAsync(client, "areas/central");
        var row = await GetAsync(client, "encounters/20:0:test-guardian");
        var monster = await GetAsync(client, "monsters/test-sprite");

        AssertJson("""[{ "levelBonus": 0, "experienceMultiplier": 1, "liberation": null }]""", area!["stars"]);
        Assert.Equal(1, (int)row!["minimumStars"]!);
        AssertJson("""[{ "itemId": "test-supply", "dropRarity": 1, "minimumMonsterLevel": null, "maximumMonsterLevel": null }]""", monster!["drops"]);
        await SaveAsync(client, "areas/central", area);
        await SaveAsync(client, "encounters/20:0:test-guardian", row);
        await SaveAsync(client, "monsters/test-sprite", monster);
        foreach (var file in new[] { "world.json", "encounters.json", "monsters.json" })
        {
            Assert.Equal(File.ReadAllText(Path.Combine(directories.Official, file)), File.ReadAllText(Path.Combine(directories.Draft, file)));
        }
    }

    [Fact]
    public async Task Edited_fields_are_written_to_the_draft()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var area = await GetAsync(client, "areas/central");
        area!["stars"]!.AsArray().Add(SecondStar(GuardianHunt));
        await SaveAsync(client, "areas/central", area);
        var row = await GetAsync(client, "encounters/1:1:test-wolf");
        row!["minimumStars"] = 2;
        await SaveAsync(client, "encounters/1:1:test-wolf", row);
        var monster = await GetAsync(client, "monsters/test-sprite");
        monster!["drops"]![0]!["minimumMonsterLevel"] = 15;
        await SaveAsync(client, "monsters/test-sprite", monster);
        var place = await GetAsync(client, "places/20");
        place!["drops"] = JsonNode.Parse("""[{ "itemId": "test-ore", "dropRarity": 3, "minimumMonsterLevel": null, "maximumMonsterLevel": 9 }]""");
        await SaveAsync(client, "places/20", place);

        // 「Saving a liberation mission」：沒有 deliver、沒有 minimumMonsterLevel
        AssertJson(
            """
            [
              { "levelBonus": 0, "experienceMultiplier": 1 },
              { "levelBonus": 12, "experienceMultiplier": 1.2, "liberation": { "title": "解放測試大陸・2 星", "kills": [{ "monsterId": "test-guardian", "count": 30 }] } }
            ]
            """,
            DraftCentral(directories)["stars"]);
        Assert.Equal("1:1:test-wolf", (string)row["id"]!);
        Assert.Equal(2, (int)DraftEntry(directories, "encounters.json", "encounters", entry =>
            (int)entry["placeId"]! == 1 && (int?)entry["subPlace"] == 1 && (string)entry["monsterId"]! == "test-wolf")["minimumStars"]!);
        AssertJson(
            """[{ "itemId": "test-supply", "dropRarity": 1, "minimumMonsterLevel": 15 }]""",
            DraftEntry(directories, "monsters.json", "monsters", entry => (string)entry["id"]! == "test-sprite")["drops"]);
        AssertJson(
            """[{ "itemId": "test-ore", "dropRarity": 3, "maximumMonsterLevel": 9 }]""",
            DraftEntry(directories, "world.json", "places", entry => (int)entry["id"]! == 20)["drops"]);
        var reread = await GetAsync(client, "areas/central");
        Assert.True(JsonNode.DeepEquals(area["stars"], reread!["stars"]));
    }

    // 有繳交、有最低等級的解放任務也讀得回來；檔案裡明寫的空清單留著
    [Fact]
    public async Task Written_liberations_are_read_back_and_kept()
    {
        using var directories = new AdminContentDirectories();
        var world = Path.Combine(directories.Official, "world.json");
        var root = JsonNode.Parse(File.ReadAllText(world))!.AsObject();
        root["areas"]![0]!["stars"] = JsonNode.Parse("""
            [
              { "levelBonus": 0, "experienceMultiplier": 1 },
              { "levelBonus": 12, "experienceMultiplier": 1.2, "liberation": { "title": "二", "kills": [], "deliver": [{ "itemId": "test-ore", "quantity": 5 }] } },
              { "levelBonus": 26, "experienceMultiplier": 1.4, "liberation": { "title": "三", "kills": [{ "monsterId": "test-guardian", "count": 3, "minimumMonsterLevel": 13 }], "deliver": [] } }
            ]
            """);
        File.WriteAllText(world, EndlessBattle.Infrastructure.Content.ContentFileFormatter.Format(root));
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var area = await GetAsync(client, "areas/central");
        await SaveAsync(client, "areas/central", area!);

        AssertJson("""{ "title": "二", "kills": [], "deliver": [{ "itemId": "test-ore", "quantity": 5 }] }""", area!["stars"]![1]!["liberation"]);
        AssertJson("""{ "title": "三", "kills": [{ "monsterId": "test-guardian", "count": 3, "minimumMonsterLevel": 13 }], "deliver": [] }""", area["stars"]![2]!["liberation"]);
        Assert.Equal(File.ReadAllText(world), File.ReadAllText(Path.Combine(directories.Draft, "world.json")));
    }

    // 第二顆星沒有解放任務、加級 -1：400，草稿不變
    [Theory]
    [InlineData("null", 12, "stars[1].liberation")]
    [InlineData(GuardianHunt, -1, "stars[1].levelBonus")]
    [InlineData("""{ "title": "二", "kills": [{ "monsterId": "nobody", "count": 1, "minimumMonsterLevel": null }], "deliver": [] }""", 12, "stars[1].liberation.kills[0].monsterId")]
    public async Task An_invalid_star_is_refused(string liberation, int levelBonus, string field)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var area = await GetAsync(client, "areas/central");
        area!["stars"]!.AsArray().Add(SecondStar(liberation, levelBonus));

        var response = await client.PutAsJsonAsync("/admin/content/areas/central", area, CancellationToken);

        await AssertRefusedAsync(directories, response, field);
    }

    private static async Task AssertRefusedAsync(AdminContentDirectories directories, HttpResponseMessage response, string field)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(field, (string)(await response.Content.ReadFromJsonAsync<JsonObject>(CancellationToken))!["field"]!);
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 測試大陸只有 1 星：要 2 星的列放不進去
    [Theory]
    [InlineData(0)]
    [InlineData(2)]
    public async Task An_encounter_beyond_the_stars_of_its_area_is_refused(int minimumStars)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var row = await GetAsync(client, "encounters/1:1:test-wolf");
        row!["minimumStars"] = minimumStars;

        await AssertRefusedAsync(directories, await client.PutAsJsonAsync("/admin/content/encounters/1:1:test-wolf", row, CancellationToken), "minimumStars");
    }

    // 測試守衛是測試神廟唯一的列：改成 2 星以上，那裡 1 星時就沒有自己的怪
    [Fact]
    public async Task The_only_one_star_row_of_a_place_cannot_ask_for_more_stars()
    {
        using var directories = new AdminContentDirectories();
        var world = Path.Combine(directories.Official, "world.json");
        var root = JsonNode.Parse(File.ReadAllText(world))!.AsObject();
        var stars = new JsonArray(JsonNode.Parse("""{ "levelBonus": 0, "experienceMultiplier": 1 }"""), SecondStar(GuardianHunt));
        root["areas"]!.AsArray().Single(area => area!["placeIds"]!.AsArray().Any(id => (int)id! == 20))!["stars"] = stars;
        File.WriteAllText(world, EndlessBattle.Infrastructure.Content.ContentFileFormatter.Format(root));
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var row = await GetAsync(client, "encounters/20:0:test-guardian");
        row!["minimumStars"] = 2;

        await AssertRefusedAsync(directories, await client.PutAsJsonAsync("/admin/content/encounters/20:0:test-guardian", row, CancellationToken), "minimumStars");
    }

    [Theory]
    [InlineData("monsters/test-sprite", 0, null, "drops[0].minimumMonsterLevel")]
    [InlineData("monsters/test-sprite", null, 0, "drops[0].maximumMonsterLevel")]
    [InlineData("places/20", 9, 8, "drops[0].minimumMonsterLevel")]
    public async Task Broken_drop_levels_are_refused(string path, int? minimum, int? maximum, string field)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var record = await GetAsync(client, path);
        record!["drops"] = new JsonArray(new JsonObject
        {
            ["itemId"] = "test-ore",
            ["dropRarity"] = 3,
            ["minimumMonsterLevel"] = minimum,
            ["maximumMonsterLevel"] = maximum,
        });

        await AssertRefusedAsync(directories, await client.PutAsJsonAsync($"/admin/content/{path}", record, CancellationToken), field);
    }

    // 有列要 2 星才出現時，不能把第 2 顆星刪掉
    [Fact]
    public async Task Removing_a_star_a_row_still_needs_is_refused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var area = await GetAsync(client, "areas/central");
        area!["stars"]!.AsArray().Add(SecondStar(GuardianHunt));
        await SaveAsync(client, "areas/central", area);
        var row = await GetAsync(client, "encounters/1:1:test-wolf");
        row!["minimumStars"] = 2;
        await SaveAsync(client, "encounters/1:1:test-wolf", row);
        area["stars"]!.AsArray().RemoveAt(1);

        var response = await client.PutAsJsonAsync("/admin/content/areas/central", area, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(2, DraftCentral(directories)["stars"]!.AsArray().Count);
    }

    // 少送 stars 不會默默清掉星數
    [Fact]
    public async Task A_record_without_the_stars_is_refused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var area = await GetAsync(client, "areas/central");
        area!.Remove("stars");

        Assert.Equal(HttpStatusCode.BadRequest, (await client.PutAsJsonAsync("/admin/content/areas/central", area, CancellationToken)).StatusCode);
    }
}
