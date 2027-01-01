using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

// 規格 monster-star-settings「The admin edits a monster's star settings」；測試內容只有 test-decimal-beast 有各星的設定
public class MonsterStarRecordTests(MySqlDatabaseFixture database)
{
    private const string Path = "/admin/content/monsters/test-sprite";

    private const string Drop = """{ "itemId": "test-ore", "dropRarity": 3, "minimumMonsterLevel": null, "maximumMonsterLevel": null }""";

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static JsonObject? DraftMonster(AdminContentDirectories directories, string id) =>
        JsonNode.Parse(File.ReadAllText(System.IO.Path.Combine(directories.Draft, "monsters.json")))!["monsters"]!.AsArray().Single(monster => (string)monster!["id"]! == id)!.AsObject();

    private static void AssertJson(string expected, JsonNode? actual) =>
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(expected), actual), $"預期 {expected}\n實際 {actual?.ToJsonString()}");

    [Fact]
    public async Task Monsters_with_and_without_star_settings_and_npcs_save_unchanged()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);

        foreach (var id in new[] { "test-sprite", "test-decimal-beast", "test-herald" })
        {
            var monster = await client.GetFromJsonAsync<JsonObject>($"/admin/content/monsters/{id}", CancellationToken);
            Assert.Equal(id != "test-decimal-beast", monster!["stars"]!.AsArray().Count == 0);
            (await client.PutAsJsonAsync($"/admin/content/monsters/{id}", monster, CancellationToken)).EnsureSuccessStatusCode();
        }

        Assert.Equal(
            File.ReadAllText(System.IO.Path.Combine(directories.Official, "monsters.json")), File.ReadAllText(System.IO.Path.Combine(directories.Draft, "monsters.json")));
    }

    // 「Adding a star entry」，順便確認照星數排、拿掉之後不寫 stars
    [Fact]
    public async Task Star_entries_are_written_in_star_order()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = await client.GetFromJsonAsync<JsonObject>(Path, CancellationToken);
        monster!["stars"] = JsonNode.Parse($$"""[{ "star": 3, "drops": [] }, { "star": 2, "drops": [{{Drop}}] }]""");

        (await client.PutAsJsonAsync(Path, monster, CancellationToken)).EnsureSuccessStatusCode();

        AssertJson(
            """[{ "star": 2, "drops": [{ "itemId": "test-ore", "dropRarity": 3 }] }, { "star": 3, "drops": [] }]""", DraftMonster(directories, "test-sprite")!["stars"]);
        monster["stars"] = new JsonArray();
        (await client.PutAsJsonAsync(Path, monster, CancellationToken)).EnsureSuccessStatusCode();
        Assert.False(DraftMonster(directories, "test-sprite")!.ContainsKey("stars"));
    }

    [Theory]
    [InlineData("""[{ "star": 0, "drops": [] }]""", "stars[0].star")]
    [InlineData("""[{ "star": 2, "drops": [] }, { "star": 2, "drops": [] }]""", "stars[1].star")]
    [InlineData(
        """[{ "star": 1, "drops": [] }, { "star": 2, "drops": [{ "itemId": "test-ore", "dropRarity": 3, "minimumMonsterLevel": 9, "maximumMonsterLevel": 8 }] }]""",
        "stars[1].drops[0].minimumMonsterLevel")]
    public async Task Broken_star_settings_are_refused(string stars, string field)
    {
        var (response, hasDraft) = await PutAsync(monster => monster["stars"] = JsonNode.Parse(stars));

        Assert.Equal((HttpStatusCode.BadRequest, false), (response.StatusCode, hasDraft));
        Assert.Equal(field, (string)(await response.Content.ReadFromJsonAsync<JsonObject>(CancellationToken))!["field"]!);
    }

    // 道具不存在、掉落難度小於 1 時跟原本的掉落一樣：存得進草稿，草稿標成不合格、不能發布
    [Theory]
    [InlineData("no-such-item", 3)]
    [InlineData("test-ore", 0)]
    public async Task A_drop_of_a_star_must_pass_the_checks_of_the_monsters_own_drops(string itemId, int rarity)
    {
        var drops = $$"""[{ "itemId": "{{itemId}}", "dropRarity": {{rarity}}, "minimumMonsterLevel": null, "maximumMonsterLevel": null }]""";

        Assert.False(await IsDraftValidAsync(monster => monster["drops"] = JsonNode.Parse(drops)));
        Assert.False(await IsDraftValidAsync(monster => monster["stars"] = JsonNode.Parse($$"""[{ "star": 2, "drops": {{drops}} }]""")));
        Assert.True(await IsDraftValidAsync(_ => { }));
    }

    private async Task<bool> IsDraftValidAsync(Action<JsonObject> edit)
    {
        var (response, _) = await PutAsync(edit);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<JsonObject>(CancellationToken))!["valid"]!.GetValue<bool>();
    }

    // 少送 stars、star 或 drops 不會默默清掉設定
    [Theory]
    [InlineData(null)]
    [InlineData("""[{ "drops": [] }]""")]
    [InlineData("""[{ "star": 2 }]""")]
    public async Task A_record_without_the_fields_is_refused(string? stars)
    {
        var (response, hasDraft) = await PutAsync(monster =>
        {
            monster.Remove("stars");
            if (stars is not null)
            {
                monster["stars"] = JsonNode.Parse(stars);
            }
        });

        Assert.Equal((HttpStatusCode.BadRequest, false), (response.StatusCode, hasDraft));
    }

    private async Task<(HttpResponseMessage Response, bool HasDraft)> PutAsync(Action<JsonObject> edit)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var monster = (await client.GetFromJsonAsync<JsonObject>(Path, CancellationToken))!;
        edit(monster);
        var response = await client.PutAsJsonAsync(Path, monster, CancellationToken);
        return (response, Directory.Exists(directories.Draft));
    }
}
