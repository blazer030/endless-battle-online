using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminEncounterTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<List<JsonObject>> DraftRows(AdminContentDirectories directories)
    {
        var root = JsonNode.Parse(await File.ReadAllTextAsync(Path.Combine(directories.Draft, "encounters.json"), CancellationToken))!;
        return root["encounters"]!.AsArray().Select(row => row!.AsObject()).ToList();
    }

    private static async Task<JsonObject?> DraftRow(AdminContentDirectories directories, int placeId, int subPlace, string monsterId) =>
        (await DraftRows(directories)).SingleOrDefault(row =>
            (int)row["placeId"]! == placeId && (int?)row["subPlace"] == subPlace && (string)row["monsterId"]! == monsterId);

    // 規格 content-draft「Encounter rows are read, written and deleted」
    [Fact]
    public async Task Encounters_AreReadWrittenAndDeleted()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var row = await client.GetFromJsonAsync<JsonObject>("/admin/content/encounters/1:2:test-sprite", CancellationToken);

        Assert.Equal("1:2:test-sprite", (string)row!["id"]!);
        Assert.Equal(
            ["id", "placeId", "subPlace", "monsterId", "minimumLevel", "maximumLevel", "minimumStars"],
            row.Select(property => property.Key));
        Assert.Equal((1, 2, "test-sprite", 1, 1), ((int)row["placeId"]!, (int)row["subPlace"]!, (string)row["monsterId"]!, (int)row["minimumLevel"]!, (int)row["maximumLevel"]!));

        row["maximumLevel"] = 3;
        var put = await client.PutAsJsonAsync("/admin/content/encounters/1:2:test-sprite", row, CancellationToken);

        Assert.True(put.IsSuccessStatusCode, $"{put.StatusCode} {await put.Content.ReadAsStringAsync(CancellationToken)}");
        Assert.Equal(3, (int)(await DraftRow(directories, 1, 2, "test-sprite"))!["maximumLevel"]!);
        Assert.DoesNotContain("\"id\"", await File.ReadAllTextAsync(Path.Combine(directories.Draft, "encounters.json"), CancellationToken));

        var delete = await client.DeleteAsync("/admin/content/encounters/1:2:test-sprite", CancellationToken);

        Assert.True(delete.IsSuccessStatusCode, $"{delete.StatusCode}");
        Assert.Null(await DraftRow(directories, 1, 2, "test-sprite"));
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/admin/content/encounters/1:2:test-sprite", CancellationToken)).StatusCode);
    }

    [Fact]
    public async Task Encounters_DeletingAMissingRowReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).DeleteAsync("/admin/content/encounters/9:9:nobody", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 沒有分區的列 id 寫 0，新增時照樣算出來
    [Fact]
    public async Task Encounters_CreateARowWithoutASubPlace()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var row = new JsonObject { ["placeId"] = 20, ["subPlace"] = null, ["monsterId"] = "test-sprite", ["minimumLevel"] = 2, ["maximumLevel"] = 4, ["minimumStars"] = 1 };

        var response = await client.PostAsJsonAsync("/admin/content/encounters", row, CancellationToken);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal("/admin/content/encounters/20:0:test-sprite", response.Headers.Location?.ToString());
        var saved = Assert.Single(await DraftRows(directories), row => (int)row["placeId"]! == 20 && (string)row["monsterId"]! == "test-sprite");
        Assert.False(saved.ContainsKey("subPlace"));
    }

    // 規格 content-draft「Other kinds still cannot be deleted」
    [Fact]
    public async Task OtherKinds_CannotBeDeleted()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).DeleteAsync("/admin/content/monsters/test-sprite", CancellationToken);

        Assert.Contains(response.StatusCode, new[] { HttpStatusCode.NotFound, HttpStatusCode.MethodNotAllowed });
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「Monster, place and area records carry the new fields」
    [Fact]
    public async Task MonsterPlaceAndAreaRecords_CarryTheNewFields()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var worldFile = Path.Combine(directories.Official, "world.json");
        var world = JsonNode.Parse(await File.ReadAllTextAsync(worldFile, CancellationToken))!;
        world["places"]!.AsArray().Single(place => (int)place!["id"]! == 1)!["drops"] = new JsonArray(new JsonObject { ["itemId"] = "test-ore", ["dropRarity"] = 60 });
        await File.WriteAllTextAsync(worldFile, world.ToJsonString(), CancellationToken);
        var client = directories.CreateClient(factory);

        var monster = await client.GetFromJsonAsync<JsonElement>("/admin/content/monsters/test-wolf", CancellationToken);
        var place = await client.GetFromJsonAsync<JsonElement>("/admin/content/places/1", CancellationToken);
        var areas = await client.GetFromJsonAsync<JsonElement>("/admin/content/areas", CancellationToken);

        Assert.True(monster.TryGetProperty("money", out _));
        Assert.All(new[] { "level", "placeId", "subPlaceIndexes" }, field => Assert.False(monster.TryGetProperty(field, out _), field));
        var drop = Assert.Single(place.GetProperty("drops").EnumerateArray());
        Assert.Equal(("test-ore", 60), (drop.GetProperty("itemId").GetString(), drop.GetProperty("dropRarity").GetInt32()));
        Assert.Equal(1, areas[0].GetProperty("experienceMultiplier").GetDouble());
    }
}
