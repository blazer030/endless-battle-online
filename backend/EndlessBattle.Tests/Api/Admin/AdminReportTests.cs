using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Balance;
using EndlessBattle.Tests.Support;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminReportTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static (HttpClient Client, SampleBalanceReports Reports) ReportClient(AdminContentDirectories directories, EndlessBattleApiFactory factory)
    {
        var reports = new SampleBalanceReports();
        var client = directories.Configure(factory).WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<IBalanceReportBuilder>();
            services.AddSingleton<IBalanceReportBuilder>(reports);
        })).CreateClient();
        return (client, reports);
    }

    private static int StatTotalAt(JsonElement report, int placeId) =>
        report.GetProperty("matchups").EnumerateArray()
            .First(row => row.GetProperty("placeId").GetInt32() == placeId)
            .GetProperty("statTotal").GetInt32();

    private static async Task ChangeDraftCaveLevel(HttpClient client)
    {
        var cave = await client.GetFromJsonAsync<JsonObject>("/admin/content/places/2", CancellationToken);
        cave!["recommendedLevel"] = new JsonObject { ["minimum"] = 7, ["maximum"] = 15 };
        (await client.PutAsJsonAsync("/admin/content/places/2", cave, CancellationToken)).EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task Report_DraftIsComputedFromTheDraftContent()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);
        await ChangeDraftCaveLevel(client);

        var official = await client.PostAsJsonAsync("/admin/reports", new { source = "official" }, CancellationToken);
        var draft = await client.PostAsJsonAsync("/admin/reports", new { source = "draft" }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, official.StatusCode);
        Assert.Equal(HttpStatusCode.OK, draft.StatusCode);
        var officialReport = await official.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        var draftReport = await draft.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(6, StatTotalAt(officialReport, 2));
        Assert.Equal(7, StatTotalAt(draftReport, 2));
        Assert.Equal("Max", draftReport.GetProperty("assumptions").GetProperty("skillLevel").GetString());
        Assert.Equal("Max", officialReport.GetProperty("assumptions").GetProperty("skillLevel").GetString());
        Assert.Equal(2, builder.Built);
    }

    [Theory]
    [InlineData("first", "balanced", "First", 101)]
    [InlineData("max", "balanced", "Max", 201)]
    [InlineData("max", "strength", "Max", 202)]
    public async Task Report_UsesOnlyTheRequestedContentAndOptions(string skillLevel, string statProfile, string expectedLevel, int expectedDamage)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);
        await ChangeDraftCaveLevel(client);

        var response = await client.PostAsJsonAsync("/admin/reports", new { source = "draft", skillLevel, statProfile }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var report = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(7, StatTotalAt(report, 2));
        Assert.Equal(expectedLevel, report.GetProperty("assumptions").GetProperty("skillLevel").GetString());
        Assert.Equal(statProfile, report.GetProperty("assumptions").GetProperty("statProfile").GetString());
        Assert.Equal(expectedDamage, report.GetProperty("matchups")[0].GetProperty("damagePerSecond").GetDouble());
        Assert.Equal(1, builder.Built);
    }

    [Fact]
    public async Task Baseline_GetWithoutASavedBaselineReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);

        var response = await client.GetAsync("/admin/reports/baseline?skillLevel=Max", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(0, builder.Built);
    }

    // Fixtures 裡凍結的基準檔（舊公式時存的）複製一份當存好的基準，原檔不動；不用現算 10 份報告
    private static void UseSavedBaseline(AdminContentDirectories directories)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(directories.BaselineFile)!);
        File.Copy(Path.Combine(BackendPaths.BackendDirectory, "EndlessBattle.Tests", "Fixtures", "seven-stat-baseline.json"), directories.BaselineFile);
    }

    // 規格 Scenario「The earlier baseline still reads」
    [Fact]
    public async Task Baseline_SavedBeforeTheNewFormulasStillReads()
    {
        using var directories = new AdminContentDirectories();
        UseSavedBaseline(directories);
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);

        var response = await client.GetAsync("/admin/reports/baseline", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(0, builder.Built);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(DateTimeOffset.Parse("2026-12-07T10:18:45.198913+00:00"), body.GetProperty("savedAt").GetDateTimeOffset());
        Assert.NotEmpty(body.GetProperty("report").GetProperty("matchups").EnumerateArray());
    }

    // 規格 balance-report「Save then read the baseline」：使用真的端點、檔案與查詢，每組假資料有獨立可辨識的數字。
    [Fact]
    public async Task Baseline_RoundTripsEveryProfileWithoutSimulation()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);
        await ChangeDraftCaveLevel(client);

        var saved = await client.PutAsync("/admin/reports/baseline", content: null, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, saved.StatusCode);
        var savedAt = (await saved.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("savedAt").GetDateTimeOffset();
        Assert.Equal(factory.Clock.UtcNow, savedAt);
        Assert.True(File.Exists(directories.BaselineFile));
        (string Profile, int First, int Max)[] cases = [
            ("balanced", 101, 201), ("strength", 102, 202), ("intelligence", 103, 203),
            ("agility", 104, 204), ("spirit", 105, 205),
        ];
        foreach (var (profile, first, max) in cases)
        {
            foreach (var (level, expected) in new[] { ("First", first), ("Max", max) })
            {
                var query = $"?skillLevel={level}&statProfile={profile}";
                var body = await client.GetFromJsonAsync<JsonElement>("/admin/reports/baseline" + query, CancellationToken);
                Assert.Equal(savedAt, body.GetProperty("savedAt").GetDateTimeOffset());
                var report = body.GetProperty("report");
                Assert.Equal(level, report.GetProperty("assumptions").GetProperty("skillLevel").GetString());
                Assert.Equal(profile, report.GetProperty("assumptions").GetProperty("statProfile").GetString());
                Assert.Equal(6, StatTotalAt(report, 2)); // 只存正式版，草稿是 7
                Assert.Equal(expected, report.GetProperty("matchups")[0].GetProperty("damagePerSecond").GetDouble());
            }
        }
        Assert.Equal(10, builder.Built);
    }

    // 規格 balance-report「Baseline stays when content changes」
    [Fact]
    public async Task Baseline_StaysTheSameAfterTheOfficialContentChanges()
    {
        using var directories = new AdminContentDirectories();
        UseSavedBaseline(directories);
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);
        var before = await client.GetStringAsync("/admin/reports/baseline?skillLevel=Max", CancellationToken);

        // 存了基準之後，正式內容的測試平原推薦等級改成 30 起
        var world = Path.Combine(directories.Official, "world.json");
        var root = JsonNode.Parse(File.ReadAllText(world))!.AsObject();
        root["places"]!.AsArray().Single(place => place!["id"]!.GetValue<int>() == 1)!["recommended"] = new JsonArray(30, 40);
        File.WriteAllText(world, root.ToJsonString());

        var after = await client.GetStringAsync("/admin/reports/baseline?skillLevel=Max", CancellationToken);
        var official = await client.PostAsJsonAsync("/admin/reports", new { source = "official" }, CancellationToken);

        Assert.Equal(before, after);
        using var baseline = JsonDocument.Parse(after);
        var saved = StatTotalAt(baseline.RootElement.GetProperty("report"), 1);
        Assert.Equal(80, saved);
        // 用改過的內容重算會是另一個數字：讀到的是存檔
        Assert.Equal(30, StatTotalAt(await official.Content.ReadFromJsonAsync<JsonElement>(CancellationToken), 1));
        Assert.Equal(1, builder.Built);
    }

    [Fact]
    public async Task Report_UnknownStatProfileReturnsBadRequest()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);

        var response = await client
            .PostAsJsonAsync("/admin/reports", new { source = "official", statProfile = "luck" }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(0, builder.Built);
    }

    [Fact]
    public async Task Report_StatProfileChangesTheMatchups()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);

        var balanced = await client.PostAsJsonAsync("/admin/reports", new { source = "official" }, CancellationToken);
        var strength = await client.PostAsJsonAsync("/admin/reports", new { source = "official", statProfile = "strength" }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, strength.StatusCode);
        var balancedReport = await balanced.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        var strengthReport = await strength.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("balanced", balancedReport.GetProperty("assumptions").GetProperty("statProfile").GetString());
        Assert.Equal("strength", strengthReport.GetProperty("assumptions").GetProperty("statProfile").GetString());
        Assert.Equal(StatTotalAt(balancedReport, 2), StatTotalAt(strengthReport, 2));
        Assert.Equal(201, balancedReport.GetProperty("matchups")[0].GetProperty("damagePerSecond").GetDouble());
        Assert.Equal(202, strengthReport.GetProperty("matchups")[0].GetProperty("damagePerSecond").GetDouble());
        Assert.Equal(2, builder.Built);
        Assert.NotEqual(balancedReport.GetProperty("matchups").GetRawText(), strengthReport.GetProperty("matchups").GetRawText());
    }

    // 規格 balance-report「Baseline per stat profile」：從存好的基準挑出要的那一份；存的內容對不對由 RoundTripsEveryProfile 那一條驗
    [Theory]
    [InlineData("?skillLevel=First&statProfile=strength", "First", "strength")]
    [InlineData("?skillLevel=Max&statProfile=strength", "Max", "strength")]
    [InlineData("?statProfile=agility", "Max", "agility")]
    [InlineData("?skillLevel=First", "First", "balanced")]
    public async Task Baseline_GetReturnsTheReportOfTheRequestedStatProfile(string query, string skillLevel, string statProfile)
    {
        using var directories = new AdminContentDirectories();
        UseSavedBaseline(directories);
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);

        var response = await client.GetAsync($"/admin/reports/baseline{query}", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(0, builder.Built);
        var assumptions = (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("report").GetProperty("assumptions");
        Assert.Equal(
            (skillLevel, statProfile),
            (assumptions.GetProperty("skillLevel").GetString(), assumptions.GetProperty("statProfile").GetString()));
    }

    // 規格的情境：能力項目改了以後，舊基準裡沒有新清單的某一種分配方式；這裡直接從基準檔拿掉偏力量的報告
    [Fact]
    public async Task Baseline_GetForAProfileTheBaselineDoesNotHoldReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        UseSavedBaseline(directories);
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);
        var root = JsonNode.Parse(File.ReadAllText(directories.BaselineFile))!.AsObject();
        var reports = root["reports"]!.AsArray();
        foreach (var report in reports.Where(report => report!["assumptions"]!["statProfile"]!.GetValue<string>() == "strength").ToList())
        {
            reports.Remove(report);
        }

        File.WriteAllText(directories.BaselineFile, root.ToJsonString());

        var strength = await client.GetAsync("/admin/reports/baseline?skillLevel=Max&statProfile=strength", CancellationToken);
        var balanced = await client.GetAsync("/admin/reports/baseline?skillLevel=Max", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, strength.StatusCode);
        Assert.Equal(HttpStatusCode.OK, balanced.StatusCode);
        Assert.Equal(0, builder.Built);
    }

    [Fact]
    public async Task Report_DraftWithoutADraftReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);

        var response = await client.PostAsJsonAsync("/admin/reports", new { source = "draft" }, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(0, builder.Built);
    }

    [Fact]
    public async Task Report_InvalidDraftReturnsConflictWithTheLoaderError()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, builder) = ReportClient(directories, factory);
        var monster = await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/test-sprite", CancellationToken);
        monster!["encounterRate"] = 101;
        (await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken)).EnsureSuccessStatusCode();

        var response = await client.PostAsJsonAsync("/admin/reports", new { source = "draft" }, CancellationToken);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(0, builder.Built);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("怪物 test-sprite 的 encounterRate 必須在 0～100", body.GetProperty("error").GetString());
    }
}
