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

    [Fact]
    public async Task Draft_FirstEditCopiesContentAndLeavesOfficialUntouched()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var host = directories.Configure(factory);
        var client = host.CreateClient();
        var officialItems = await File.ReadAllTextAsync(Path.Combine(directories.Official, "items.json"), CancellationToken);
        var sword = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-sword", CancellationToken);
        Assert.Equal(200, sword!["price"]!.GetValue<int>());
        sword["price"] = 250;

        var response = await client.PutAsJsonAsync("/admin/content/items/test-sword", sword, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(
            Directory.GetFiles(directories.Official, "*.json").Select(Path.GetFileName).Order(),
            Directory.GetFiles(directories.Draft, "*.json").Select(Path.GetFileName).Where(name => name != ".base.json").Order());
        Assert.Equal(officialItems, await File.ReadAllTextAsync(Path.Combine(directories.Official, "items.json"), CancellationToken));
        var changed = DifferentLines(officialItems, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken));
        var line = Assert.Single(changed);
        Assert.Contains("\"id\": \"test-sword\"", line);
        Assert.Contains("\"price\": 250", line);
        Assert.Equal(200, host.Services.GetRequiredService<IGameContent>().GetItem("test-sword").Price);
        var reread = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-sword", CancellationToken);
        Assert.Equal(250, reread!["price"]!.GetValue<int>());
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
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = (await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/test-wolf", CancellationToken))!;
        var skill = (await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken))!;

        Assert.False(monster.ContainsKey("jobExperience"));
        Assert.All(skill["levels"]!.AsArray(), level => Assert.False(level!.AsObject().ContainsKey("proficiencyRequired")));
        (await client.PutAsJsonAsync("/admin/content/monsters/test-wolf", monster, CancellationToken)).EnsureSuccessStatusCode();
        (await client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken)).EnsureSuccessStatusCode();
        Assert.DoesNotContain("\"jobExperience\"", await File.ReadAllTextAsync(Path.Combine(directories.Draft, "monsters.json"), CancellationToken));
        Assert.DoesNotContain("\"proficiency\"", await File.ReadAllTextAsync(Path.Combine(directories.Draft, "skills.json"), CancellationToken));
    }

    // 規格 content-draft「Skill records carry the elemental swordsman parts」「…the hexer parts」的「Round trip」：兩筆熟練度條件的職業與技能讀出來原樣存回，
    // 草稿與正式內容逐字相同；兩筆條件照原順序（各種技能零件的來回見 AdminSkillTests.Skills_with_every_part_round_trip）
    [Fact]
    public async Task JobWithTwoRequirements_ReadAndWrittenBack_EqualsTheReleasedContent()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        foreach (var path in new[] { "/admin/content/skills/burst", "/admin/content/jobs/spellblade" })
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

        var job = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/spellblade", CancellationToken);
        Assert.Equal(
            [("warrior", 3), ("sorcerer", 3)],
            job!["proficiencyRequirements"]!.AsArray().Select(requirement => (requirement!["jobId"]!.GetValue<string>(), requirement["level"]!.GetValue<int>())));
    }

    // 逐行比對，回傳草稿與正式內容不同的那幾行（草稿那一側）
    private static IReadOnlyList<string> DifferentLines(string official, string draft)
    {
        var before = official.Split('\n');
        var after = draft.Split('\n');
        Assert.Equal(before.Length, after.Length);
        return after.Where((line, index) => line != before[index]).ToList();
    }

    // 規格 content-draft「Writing while the draft is unreadable is refused, not a server error」：草稿的技能 element 是不存在的 Light 時，
    // 改技能、新增技能，以及存怪物（存檔檢查要讀技能）都回 409 與訊息，草稿檔不變
    [Fact]
    public async Task Write_WhileTheDraftIsUnreadable_IsRefusedAndChangesNothing()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/burst", CancellationToken);
        var added = skill!.DeepClone().AsObject();
        added["id"] = "test-added";
        var monster = await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/test-sprite", CancellationToken);
        (await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken)).EnsureSuccessStatusCode();
        var skillsFile = Path.Combine(directories.Draft, "skills.json");
        await File.WriteAllTextAsync(
            skillsFile,
            (await File.ReadAllTextAsync(skillsFile, CancellationToken)).Replace("\"element\": \"Random\"", "\"element\": \"Light\""),
            CancellationToken);
        monster!["money"] = 7;

        await AssertRefusedAsync(directories, () => client.PutAsJsonAsync("/admin/content/skills/burst", skill, CancellationToken));
        await AssertRefusedAsync(directories, () => client.PostAsJsonAsync("/admin/content/skills", added, CancellationToken));
        await AssertRefusedAsync(directories, () => client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken));
    }

    // 同一條規格的刪除：只有遭遇能刪，草稿的 encounters.json 有一列缺 monsterId
    [Fact]
    public async Task Delete_WhileTheDraftIsUnreadable_IsRefusedAndChangesNothing()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/test-sprite", CancellationToken);
        (await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken)).EnsureSuccessStatusCode();
        var file = Path.Combine(directories.Draft, "encounters.json");
        var encounters = JsonNode.Parse(await File.ReadAllTextAsync(file, CancellationToken))!;
        encounters["encounters"]![1]!.AsObject().Remove("monsterId");
        await File.WriteAllTextAsync(file, encounters.ToJsonString(), CancellationToken);

        await AssertRefusedAsync(directories, () => client.DeleteAsync("/admin/content/encounters/1:1:test-sprite", CancellationToken));
    }

    private static async Task AssertRefusedAsync(AdminContentDirectories directories, Func<Task<HttpResponseMessage>> write)
    {
        var before = await DraftFilesAsync();

        var response = await write();

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var refusal = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("invalidDraft", refusal.GetProperty("reason").GetString());
        Assert.NotEqual("", refusal.GetProperty("error").GetString()!);
        Assert.Equal(before, await DraftFilesAsync());

        async Task<Dictionary<string, string>> DraftFilesAsync()
        {
            var files = new Dictionary<string, string>();
            foreach (var path in Directory.GetFiles(directories.Draft))
            {
                files[Path.GetFileName(path)] = await File.ReadAllTextAsync(path, CancellationToken);
            }

            return files;
        }
    }
}
