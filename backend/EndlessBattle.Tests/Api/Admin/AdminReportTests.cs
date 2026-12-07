using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminReportTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static int StatTotalAt(JsonElement report, int placeId) =>
        report.GetProperty("matchups").EnumerateArray()
            .First(row => row.GetProperty("placeId").GetInt32() == placeId)
            .GetProperty("statTotal").GetInt32();

    [Fact]
    public async Task Report_DraftIsComputedFromTheDraftContent()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var cave = await client.GetFromJsonAsync<JsonObject>("/admin/content/places/2", CancellationToken);
        cave!["recommendedLevel"] = new JsonObject { ["minimum"] = 7, ["maximum"] = 15 };
        (await client.PutAsJsonAsync("/admin/content/places/2", cave, CancellationToken)).EnsureSuccessStatusCode();

        var official = await client.PostAsJsonAsync("/admin/reports", new { source = "official" }, CancellationToken);
        var draft = await client.PostAsJsonAsync("/admin/reports", new { source = "draft", skillLevel = "first" }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, official.StatusCode);
        Assert.Equal(HttpStatusCode.OK, draft.StatusCode);
        var officialReport = await official.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        var draftReport = await draft.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        // 推薦等級下限 6 → 7，多一級成長，總點數變多
        Assert.True(StatTotalAt(draftReport, 2) > StatTotalAt(officialReport, 2));
        Assert.Equal("First", draftReport.GetProperty("assumptions").GetProperty("skillLevel").GetString());
        Assert.Equal("Max", officialReport.GetProperty("assumptions").GetProperty("skillLevel").GetString());
    }

    [Fact]
    public async Task Baseline_GetWithoutASavedBaselineReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).GetAsync("/admin/reports/baseline?skillLevel=Max", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Baseline_PutThenGetReturnsTheOfficialReportAndSaveTime()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var saved = await client.PutAsync("/admin/reports/baseline", content: null, CancellationToken);
        var max = await client.GetAsync("/admin/reports/baseline?skillLevel=Max", CancellationToken);
        var first = await client.GetAsync("/admin/reports/baseline?skillLevel=First", CancellationToken);
        var official = await client.PostAsJsonAsync("/admin/reports", new { source = "official" }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, saved.StatusCode);
        Assert.Equal(HttpStatusCode.OK, max.StatusCode);
        var savedAt = (await saved.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("savedAt").GetDateTimeOffset();
        Assert.Equal(factory.Clock.UtcNow, savedAt);
        var maxBody = await max.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(savedAt, maxBody.GetProperty("savedAt").GetDateTimeOffset());
        Assert.Equal(
            (await official.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetRawText(),
            maxBody.GetProperty("report").GetRawText());
        var firstBody = await first.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("First", firstBody.GetProperty("report").GetProperty("assumptions").GetProperty("skillLevel").GetString());
        Assert.True(File.Exists(directories.BaselineFile));
    }

    [Fact]
    public async Task Baseline_StaysTheSameAfterTheOfficialContentChanges()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        (await client.PutAsync("/admin/reports/baseline", content: null, CancellationToken)).EnsureSuccessStatusCode();
        var before = await (await client.PostAsJsonAsync("/admin/reports", new { source = "official" }, CancellationToken))
            .Content.ReadFromJsonAsync<JsonElement>(CancellationToken);

        // 存了基準之後，正式內容的測試洞窟推薦等級改成 7 起
        var world = Path.Combine(directories.Official, "world.json");
        var root = JsonNode.Parse(File.ReadAllText(world))!.AsObject();
        root["places"]!.AsArray().Single(place => place!["id"]!.GetValue<int>() == 2)!["recommended"] = new JsonArray(7, 15);
        File.WriteAllText(world, root.ToJsonString());

        var baseline = await client.GetFromJsonAsync<JsonElement>("/admin/reports/baseline?skillLevel=Max", CancellationToken);
        var official = await client.PostAsJsonAsync("/admin/reports", new { source = "official" }, CancellationToken);

        Assert.Equal(StatTotalAt(before, 2), StatTotalAt(baseline.GetProperty("report"), 2));
        Assert.True(StatTotalAt(await official.Content.ReadFromJsonAsync<JsonElement>(CancellationToken), 2) > StatTotalAt(before, 2));
    }

    [Fact]
    public async Task Report_DraftWithoutADraftReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).PostAsJsonAsync("/admin/reports", new { source = "draft" }, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Report_InvalidDraftReturnsConflictWithTheLoaderError()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/test-sprite", CancellationToken);
        monster!["placeId"] = 9;
        (await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken)).EnsureSuccessStatusCode();

        var response = await client.PostAsJsonAsync("/admin/reports", new { source = "draft" }, CancellationToken);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("怪物 test-sprite 引用了不存在的地區：9", body.GetProperty("error").GetString());
    }
}
