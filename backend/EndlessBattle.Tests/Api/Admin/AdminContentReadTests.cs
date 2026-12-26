using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminContentReadTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Theory]
    [InlineData("items", 49, "test-sword")]
    [InlineData("monsters", 8, "test-sprite")]
    [InlineData("jobs", 9, "warrior")]
    [InlineData("skills", 60, "burst")]
    [InlineData("areas", 2, "central")]
    [InlineData("places", 4, "1")]
    [InlineData("encounters", 12, "1:1:test-sprite")]
    public async Task List_ReturnsEveryRecordOfTheKind(string kind, int count, string firstId)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var records = await directories.CreateClient(factory).GetFromJsonAsync<JsonElement>($"/admin/content/{kind}", CancellationToken);

        Assert.Equal(count, records.GetArrayLength());
        Assert.Equal(firstId, records[0].GetProperty("id").ToString());
    }

    [Fact]
    public async Task List_UnsupportedKindReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).GetAsync("/admin/content/recipes", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Get_ReturnsTheRecordWithAllFields()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var record = await directories.CreateClient(factory).GetFromJsonAsync<JsonElement>("/admin/content/places/2", CancellationToken);

        Assert.Equal(2, record.GetProperty("id").GetInt32());
        Assert.True(record.TryGetProperty("name", out _));
    }

    [Fact]
    public async Task Get_MissingRecordReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).GetAsync("/admin/content/items/no-such-item", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // 規格 content-draft「Reading an unreadable draft is refused, not a server error」：草稿的技能 element 寫成不存在的 Light，
    // 技能清單與單筆都回 409 與訊息；其他種類照讀，草稿檢查照樣回 valid: false
    [Fact]
    public async Task Read_AnUnreadableDraft_IsRefusedWithTheMessage()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var sprite = await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/test-sprite", CancellationToken);
        (await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", sprite, CancellationToken)).EnsureSuccessStatusCode();
        var skillsFile = Path.Combine(directories.Draft, "skills.json");
        var skills = await File.ReadAllTextAsync(skillsFile, CancellationToken);
        Assert.Contains("\"element\": \"Random\"", skills);
        await File.WriteAllTextAsync(skillsFile, skills.Replace("\"element\": \"Random\"", "\"element\": \"Light\""), CancellationToken);

        foreach (var path in new[] { "/admin/content/skills", "/admin/content/skills/burst" })
        {
            var response = await client.GetAsync(path, CancellationToken);

            Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
            var refusal = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
            Assert.Equal("invalidDraft", refusal.GetProperty("reason").GetString());
            Assert.NotEqual("", refusal.GetProperty("error").GetString()!);
        }

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/admin/content/items", CancellationToken)).StatusCode);
        var draft = await client.GetFromJsonAsync<JsonElement>("/admin/draft", CancellationToken);
        Assert.False(draft.GetProperty("valid").GetBoolean());
    }

    // 缺陷：值的型別不對、缺欄位、清單裡有 null 時讀取回 500。都要回 409 與訊息；草稿檢查回 valid: false
    [Theory]
    [InlineData("jobs.json", "\"stability\": 75", "\"stability\": \"高\"", new[] { "jobs", "jobs/warrior" })]
    [InlineData("missions.json", "\"title\":", "\"titel\":", new[] { "missions" })]
    [InlineData("items.json", "\"items\": [", "\"items\": [null,", new[] { "items", "items/test-sword" })]
    public async Task Read_ADraftWithAWrongTypeOrAMissingField_IsRefused(string fileName, string written, string broken, string[] paths)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var sprite = await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/test-sprite", CancellationToken);
        (await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", sprite, CancellationToken)).EnsureSuccessStatusCode();
        var file = Path.Combine(directories.Draft, fileName);
        var text = await File.ReadAllTextAsync(file, CancellationToken);
        Assert.Contains(written, text);
        await File.WriteAllTextAsync(file, text.Replace(written, broken), CancellationToken);

        foreach (var path in paths)
        {
            var response = await client.GetAsync($"/admin/content/{path}", CancellationToken);

            Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
            var refusal = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
            Assert.Equal("invalidDraft", refusal.GetProperty("reason").GetString());
            Assert.NotEqual("", refusal.GetProperty("error").GetString()!);
        }

        var draft = await client.GetFromJsonAsync<JsonElement>("/admin/draft", CancellationToken);
        Assert.False(draft.GetProperty("valid").GetBoolean());
    }
}
