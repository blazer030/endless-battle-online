using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminDraftPublishTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task EditSpriteAsync(HttpClient client, Action<JsonObject> change)
    {
        var monster = await client.GetFromJsonAsync<JsonObject>("/admin/content/monsters/test-sprite", CancellationToken);
        change(monster!);
        var response = await client.PutAsJsonAsync("/admin/content/monsters/test-sprite", monster, CancellationToken);
        response.EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task Publish_ValidDraftWritesBackAndRemovesTheDraft()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        await EditSpriteAsync(client, monster => monster["money"] = 7);
        var draftMonsters = await File.ReadAllTextAsync(Path.Combine(directories.Draft, "monsters.json"), CancellationToken);

        var response = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(body.GetProperty("restartRequired").GetBoolean());
        Assert.Equal(draftMonsters, await File.ReadAllTextAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken));
        Assert.False(Directory.Exists(directories.Draft));
        var status = await client.GetFromJsonAsync<JsonElement>("/admin/draft", CancellationToken);
        Assert.False(status.GetProperty("exists").GetBoolean());
    }

    [Fact]
    public async Task Publish_InvalidDraftIsRefusedWithTheLoaderError()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var officialMonsters = await File.ReadAllTextAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken);
        await EditSpriteAsync(client, monster => monster["encounterRate"] = 101);

        var response = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("invalidDraft", body.GetProperty("reason").GetString());
        Assert.Equal("怪物 test-sprite 的 encounterRate 必須在 0～100", body.GetProperty("error").GetString());
        Assert.Equal(officialMonsters, await File.ReadAllTextAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken));
        Assert.True(Directory.Exists(directories.Draft));
    }

    // 規格 battle-turn-flow admin-console「An invalid role is not published」：被動欄的硬甲改成攻擊技能，發布被拒、訊息點名技能
    [Fact]
    public async Task Publish_PassiveSkillWithTheAttackRoleIsRefused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/iron-skin", CancellationToken);
        skill!["role"] = "Attack";
        (await client.PutAsJsonAsync("/admin/content/skills/iron-skin", skill, CancellationToken)).EnsureSuccessStatusCode();

        var response = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(("invalidDraft", "技能 iron-skin 的攻擊技能只能放主動欄"), (body.GetProperty("reason").GetString(), body.GetProperty("error").GetString()));
    }

    // 規格 skill-strikes「Where the flag is accepted」：countsAsNormalAttack 寫成 null 不是沒寫，發布被拒、訊息點名技能與欄位。
    // 後台存檔的 countsAsNormalAttack 是 bool?，送 null 等於沒寫，所以直接把草稿檔改成 null 再發布
    [Fact]
    public async Task Publish_StrikeFlagOfNullIsRefused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var skill = await client.GetFromJsonAsync<JsonObject>("/admin/content/skills/two-sided-blade", CancellationToken);
        foreach (var level in skill!["levels"]!.AsArray())
        {
            level!["strikes"] = new JsonArray(JsonNode.Parse("""{"source": "PhysicalDamage", "percent": 64, "hits": 5, "damageType": "Physical", "countsAsNormalAttack": true}"""));
        }
        (await client.PutAsJsonAsync("/admin/content/skills/two-sided-blade", skill, CancellationToken)).EnsureSuccessStatusCode();
        var draftSkills = Path.Combine(directories.Draft, "skills.json");
        var draft = await File.ReadAllTextAsync(draftSkills, CancellationToken);
        Assert.Contains("\"countsAsNormalAttack\": true", draft);
        await File.WriteAllTextAsync(draftSkills, draft.Replace("\"countsAsNormalAttack\": true", "\"countsAsNormalAttack\": null"), CancellationToken);

        var response = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("invalidDraft", body.GetProperty("reason").GetString());
        Assert.Contains("two-sided-blade 第 1 級的出手設定（strikes）的 countsAsNormalAttack 必須是 true 或 false", body.GetProperty("error").GetString());
    }

    [Fact]
    public async Task Publish_OfficialContentChangedAfterTheDraftIsRefused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        await EditSpriteAsync(client, monster => monster["money"] = 7);
        var officialItemsPath = Path.Combine(directories.Official, "items.json");
        var changedItems = await File.ReadAllTextAsync(officialItemsPath, CancellationToken) + "\n";
        await File.WriteAllTextAsync(officialItemsPath, changedItems, CancellationToken);
        var officialMonsters = await File.ReadAllTextAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken);

        var response = await client.PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("officialChanged", body.GetProperty("reason").GetString());
        Assert.Equal(["items.json"], body.GetProperty("changedFiles").EnumerateArray().Select(file => file.GetString()));
        Assert.Equal(changedItems, await File.ReadAllTextAsync(officialItemsPath, CancellationToken));
        Assert.Equal(officialMonsters, await File.ReadAllTextAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken));
        Assert.True(Directory.Exists(directories.Draft));
    }

    [Fact]
    public async Task Publish_WithoutDraftReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).PostAsync("/admin/draft/publish", null, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Discard_RemovesTheDraftAndLeavesOfficialUntouched()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var officialMonsters = await File.ReadAllTextAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken);
        await EditSpriteAsync(client, monster => monster["money"] = 7);

        var response = await client.DeleteAsync("/admin/draft", CancellationToken);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.False(Directory.Exists(directories.Draft));
        Assert.Equal(officialMonsters, await File.ReadAllTextAsync(Path.Combine(directories.Official, "monsters.json"), CancellationToken));
    }

    [Fact]
    public async Task Discard_WithoutDraftReturnsNotFound()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).DeleteAsync("/admin/draft", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
