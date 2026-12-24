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
        var monster = (await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/monster-10", CancellationToken))!;
        var skill = (await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/skill-1", CancellationToken))!;

        Assert.False(monster.ContainsKey("jobExperience"));
        Assert.All(skill["levels"]!.AsArray(), level => Assert.False(level!.AsObject().ContainsKey("proficiencyRequired")));
        (await client.PutAsJsonAsync("/admin/content/monsters/monster-10", monster, CancellationToken)).EnsureSuccessStatusCode();
        (await client.PutAsJsonAsync("/admin/content/skills/skill-1", skill, CancellationToken)).EnsureSuccessStatusCode();
        Assert.DoesNotContain("\"jobExperience\"", await File.ReadAllTextAsync(Path.Combine(directories.Draft, "monsters.json"), CancellationToken));
        Assert.DoesNotContain("\"proficiency\"", await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 逐行比對，回傳草稿與正式內容不同的那幾行（草稿那一側）
    // 規格 content-draft「Skill records carry the elemental swordsman parts」的「Round trip」：元素劍士的三招、奧義與 job-18 讀出來原樣存回，
    // 草稿與正式內容逐字相同；job-18 的兩筆熟練度條件照原順序
    [Fact]
    public async Task ElementalSwordsmanRecords_ReadAndWrittenBack_EqualTheReleasedContent()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        foreach (var path in new[]
                 {
                     "/admin/content/skills/skill-791", "/admin/content/skills/skill-792", "/admin/content/skills/skill-793",
                     "/admin/content/skills/skill-613", "/admin/content/jobs/job-18",
                 })
        {
            var record = await client.GetFromJsonAsync<JsonObject>(path, CancellationToken);
            var response = await client.PutAsJsonAsync(path, record, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{path} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        foreach (var file in new[] { "skills.json", "jobs.json", "job-skills.json" })
        {
            Assert.Equal(
                await File.ReadAllTextAsync(Path.Combine(directories.Official, file), CancellationToken),
                await File.ReadAllTextAsync(Path.Combine(directories.Draft, file), CancellationToken));
        }

        var job = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/job-18", CancellationToken);
        Assert.Equal(
            [("job-6", 3), ("job-7", 3)],
            job!["proficiencyRequirements"]!.AsArray().Select(requirement => (requirement!["jobId"]!.GetValue<string>(), requirement["level"]!.GetValue<int>())));
    }

    // 規格 content-draft「Skill records carry the hexer parts」的「Round trip」：咒術師的三招、奧義與 job-19 讀出來原樣存回，
    // 草稿與正式內容逐字相同；job-19 的兩筆熟練度條件照原順序
    [Fact]
    public async Task HexerRecords_ReadAndWrittenBack_EqualTheReleasedContent()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        foreach (var path in new[]
                 {
                     "/admin/content/skills/skill-801", "/admin/content/skills/skill-802", "/admin/content/skills/skill-803",
                     "/admin/content/skills/skill-614", "/admin/content/jobs/job-19",
                 })
        {
            var record = await client.GetFromJsonAsync<JsonObject>(path, CancellationToken);
            var response = await client.PutAsJsonAsync(path, record, CancellationToken);
            Assert.True(response.IsSuccessStatusCode, $"{path} {response.StatusCode} {await response.Content.ReadAsStringAsync(CancellationToken)}");
        }

        foreach (var file in new[] { "skills.json", "jobs.json", "job-skills.json" })
        {
            Assert.Equal(
                await File.ReadAllTextAsync(Path.Combine(directories.Official, file), CancellationToken),
                await File.ReadAllTextAsync(Path.Combine(directories.Draft, file), CancellationToken));
        }

        var job = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/job-19", CancellationToken);
        Assert.Equal(
            [("job-7", 3), ("job-8", 3)],
            job!["proficiencyRequirements"]!.AsArray().Select(requirement => (requirement!["jobId"]!.GetValue<string>(), requirement["level"]!.GetValue<int>())));
    }

    private static IReadOnlyList<string> DifferentLines(string official, string draft)
    {
        var before = official.Split('\n');
        var after = draft.Split('\n');
        Assert.Equal(before.Length, after.Length);
        return after.Where((line, index) => line != before[index]).ToList();
    }
}
