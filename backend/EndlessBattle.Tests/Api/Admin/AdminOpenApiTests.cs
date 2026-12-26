using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminOpenApiTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<IReadOnlyList<string>> PathsOf(string document)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.WithWebHostBuilder(builder => builder.UseSetting("Admin:Enabled", "true")).CreateClient();
        var body = await client.GetFromJsonAsync<JsonElement>($"/openapi/{document}.json", CancellationToken);
        return body.GetProperty("paths").EnumerateObject().Select(path => path.Name).ToList();
    }

    [Fact]
    public async Task GameDocument_HasNoAdminPaths()
    {
        var paths = await PathsOf("v1");

        Assert.Contains("/api/health", paths);
        Assert.DoesNotContain(paths, path => path.StartsWith("/admin/", StringComparison.Ordinal));
    }

    [Fact]
    public async Task AdminDocument_DescribesEveryContentRecord()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.WithWebHostBuilder(builder => builder.UseSetting("Admin:Enabled", "true")).CreateClient();

        var document = await client.GetFromJsonAsync<JsonElement>("/openapi/admin.json", CancellationToken);

        var schemas = document.GetProperty("components").GetProperty("schemas").EnumerateObject().Select(schema => schema.Name).ToList();
        foreach (var record in new[] { "ItemRecord", "MonsterRecord", "JobRecord", "SkillRecord", "AreaRecord", "PlaceRecord", "MissionSummaryRecord" })
        {
            Assert.Contains(record, schemas);
        }
    }

    [Fact]
    public async Task AdminDocument_HasOnlyAdminPaths()
    {
        var paths = await PathsOf("admin");

        foreach (var kind in new[] { "items", "monsters", "jobs", "skills", "areas", "places", "missions" })
        {
            Assert.Contains($"/admin/content/{kind}", paths);
        }

        Assert.DoesNotContain("/admin/content/{kind}", paths);
        Assert.Contains("/admin/draft", paths);
        Assert.Contains("/admin/reports", paths);
        Assert.All(paths, path => Assert.StartsWith("/admin/", path, StringComparison.Ordinal));
    }

    // 新增被拒的 409 有兩種形狀：id 重複（ContentFieldError）與草稿讀不成紀錄（PublishRefusal），文件兩種都要寫
    [Theory]
    [InlineData("items")]
    [InlineData("monsters")]
    [InlineData("jobs")]
    [InlineData("skills")]
    [InlineData("areas")]
    [InlineData("places")]
    [InlineData("encounters")]
    public async Task AdminDocument_DescribesBothConflictsOfACreate(string kind)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.WithWebHostBuilder(builder => builder.UseSetting("Admin:Enabled", "true")).CreateClient();

        var document = await client.GetFromJsonAsync<JsonElement>("/openapi/admin.json", CancellationToken);

        var conflict = document.GetProperty("paths").GetProperty($"/admin/content/{kind}").GetProperty("post").GetProperty("responses").GetProperty("409");
        var schema = conflict.GetProperty("content").GetProperty("application/json").GetProperty("schema");
        Assert.True(schema.TryGetProperty("oneOf", out var shapes), schema.GetRawText());
        Assert.Equal(
            ["#/components/schemas/ContentFieldError", "#/components/schemas/PublishRefusal"],
            shapes.EnumerateArray().Select(shape => shape.GetProperty("$ref").GetString()!));
    }
}
