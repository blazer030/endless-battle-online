using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Content;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminContentUpdateTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static string OfficialContent => Path.Combine(BackendPaths.BackendDirectory, "content");

    [Fact]
    public async Task Draft_FirstEditCopiesContentAndLeavesOfficialUntouched()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var host = directories.Configure(factory);
        var client = host.CreateClient();
        var officialItems = await File.ReadAllTextAsync(Path.Combine(directories.Official, "items.json"), CancellationToken);
        var sword = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/item-2", CancellationToken);
        Assert.Equal(6, sword!["price"]!.GetValue<int>());
        sword["price"] = 8;

        var response = await client.PutAsJsonAsync("/admin/content/items/item-2", sword, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(
            Directory.GetFiles(directories.Official, "*.json").Select(Path.GetFileName).Order(),
            Directory.GetFiles(directories.Draft, "*.json").Select(Path.GetFileName).Where(name => name != ".base.json").Order());
        Assert.Equal(officialItems, await File.ReadAllTextAsync(Path.Combine(directories.Official, "items.json"), CancellationToken));
        var changed = DifferentLines(officialItems, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken));
        var line = Assert.Single(changed);
        Assert.Contains("\"id\": \"item-2\"", line);
        Assert.Contains("\"price\": 8", line);
        Assert.Equal(6, host.Services.GetRequiredService<IGameContent>().GetItem("item-2").Price);
        var reread = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/item-2", CancellationToken);
        Assert.Equal(8, reread!["price"]!.GetValue<int>());
    }

    [Fact]
    public async Task Update_IdDifferentFromPathReturnsBadRequest()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", new JsonObject { ["id"] = "test-wolf" }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Update_MissingRecordReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        var monster = await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/test-sprite", CancellationToken);
        monster!["id"] = "no-such";

        var response = await client.PutAsJsonAsync("/admin/content/monsters/no-such", monster, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 需求「Structured fields are edited item by item」：怪物的職業經驗與技能每一級的熟練度已從內容移除，
    // 後台讀到的紀錄沒有這兩個欄位，原樣存回後草稿也沒有這兩個鍵
    [Fact]
    public async Task 存檔後怪物沒有jobExperience且技能等級沒有proficiency()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = (await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/monster-1", CancellationToken))!;
        var skill = (await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-1", CancellationToken))!;

        Assert.False(monster.ContainsKey("jobExperience"));
        Assert.All(skill["levels"]!.AsArray(), level => Assert.False(level!.AsObject().ContainsKey("proficiencyRequired")));
        (await client.PutAsJsonAsync("/admin/content/monsters/monster-1", monster, CancellationToken)).EnsureSuccessStatusCode();
        (await client.PutAsJsonAsync("/admin/content/skills/skill-1", skill, CancellationToken)).EnsureSuccessStatusCode();
        Assert.DoesNotContain("\"jobExperience\"", await File.ReadAllTextAsync(Path.Combine(directories.Draft, "monsters.json"), CancellationToken));
        Assert.DoesNotContain("\"proficiency\"", await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 逐行比對，回傳草稿與正式內容不同的那幾行（草稿那一側）
    private static IReadOnlyList<string> DifferentLines(string official, string draft)
    {
        var before = official.Split('\n');
        var after = draft.Split('\n');
        Assert.Equal(before.Length, after.Length);
        return after.Where((line, index) => line != before[index]).ToList();
    }
}
