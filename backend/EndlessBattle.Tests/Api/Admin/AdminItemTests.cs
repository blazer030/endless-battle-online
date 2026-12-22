using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminItemTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static string OfficialContent => Path.Combine(BackendPaths.BackendDirectory, "content");

    [Fact]
    public async Task Items_UseCompleteFieldNames()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);

        var item = await directories.CreateClient(factory).GetFromJsonAsync<JsonElement>("/admin/content/items/item-1823", CancellationToken);

        Assert.Equal("Weapon", item.GetProperty("category").GetString());
        Assert.Equal(650, item.GetProperty("bonus").GetProperty("physicalAttack").GetInt32());
        Assert.Equal(0, item.GetProperty("bonus").GetProperty("armorPenetration").GetInt32());
        Assert.DoesNotContain(new[] { "attack", "defense", "magicDefense" }, name => item.GetProperty("bonus").TryGetProperty(name, out _));
        Assert.Equal(25, item.GetProperty("bonus").GetProperty("strength").GetInt32());
        Assert.Equal(590, item.GetProperty("requires").GetProperty("strength").GetInt32());
        Assert.Equal(12, item.GetProperty("weaponSkill").GetProperty("activationRate").GetInt32());
        Assert.True(item.GetProperty("bound").GetBoolean());
        Assert.False(item.TryGetProperty("key", out _));
    }

    [Theory]
    [InlineData("item-2255", "elixir", "kind", "Experience")]
    [InlineData("item-1863", "refine", "kind", "1")]
    public async Task Items_ExposeTheSectionOfTheirCategory(string id, string section, string field, string expected)
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);

        var item = await directories.CreateClient(factory).GetFromJsonAsync<JsonElement>($"/admin/content/items/{id}", CancellationToken);

        Assert.Equal(expected, item.GetProperty(section).GetProperty(field).ToString());
    }

    [Fact]
    public async Task Items_RejectUnknownCategory()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-sword", CancellationToken);
        item!["category"] = "Vehicle";

        var response = await client.PutAsJsonAsync("/admin/content/items/test-sword", item, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("category", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 admin-console「Items have no element field」：道具紀錄沒有 element，送了照未知欄位回 400、指出欄位、不寫草稿
    [Fact]
    public async Task Item_record_with_an_element_is_refused()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-sword", CancellationToken);
        item!["element"] = "Fire";

        var response = await client.PutAsJsonAsync("/admin/content/items/test-sword", item, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("element", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 admin-console「A saved weapon has no element」：存一把武器後，草稿裡那件道具沒有 element 鍵
    [Fact]
    public async Task Saved_weapon_has_no_element()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/item-1823", CancellationToken);
        Assert.False(item!.ContainsKey("element"));
        item["bonus"]!["physicalAttack"] = 700;

        var response = await client.PutAsJsonAsync("/admin/content/items/item-1823", item, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var draft = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken);
        Assert.DoesNotContain("\"element\"", Assert.Single(draft, line => line.Contains("\"id\": \"item-1823\"")));
    }

    [Fact]
    public async Task Items_SaveWritesOnlyThatItem()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "items.json"), CancellationToken);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/item-1823", CancellationToken);
        item!["bonus"]!["physicalAttack"] = 700;

        var response = await client.PutAsJsonAsync("/admin/content/items/item-1823", item, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var draft = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken);
        var changed = Assert.Single(draft.Where((line, index) => line != official[index]));
        Assert.Contains("\"physicalAttack\": 700", changed);
    }

    [Fact]
    public async Task Items_SectionOfAnotherCategoryIsSavedAndReported()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-sword", CancellationToken);
        item!["elixir"] = new JsonObject { ["kind"] = "Attack", ["multiplier"] = 1.05, ["seconds"] = 60 };

        var response = await client.PutAsJsonAsync("/admin/content/items/test-sword", item, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var status = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.False(status.GetProperty("valid").GetBoolean());
    }

    // 規格 content-draft「The removed fields are refused」
    [Fact]
    public async Task Items_RejectKey()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-key", CancellationToken);
        Assert.False(item!.ContainsKey("key"));
        item["key"] = new JsonObject { ["placeId"] = 17, ["seconds"] = 60 };

        var response = await client.PutAsJsonAsync("/admin/content/items/test-key", item, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(File.Exists(Path.Combine(directories.Draft, "items.json")));
    }

    private static readonly string[] RatingNames =
        ["hit", "evasion", "physicalCritical", "magicCritical", "physicalCriticalResistance", "magicCriticalResistance", "magicResistance", "statusResistance"];

    // 規格「An item rating bonus round-trips」：加成的異常狀態抵抗 25 存回讀出一樣，草稿只多這一個戰鬥值的鍵
    [Fact]
    public async Task AdminItem_RatingBonusRoundTrips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-sword", CancellationToken);
        item!["bonus"]!["statusResistance"] = 25;

        var response = await client.PutAsJsonAsync("/admin/content/items/test-sword", item, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-sword", CancellationToken);
        Assert.Equal(25, (int)saved!["bonus"]!["statusResistance"]!);
        var draft = JsonNode.Parse(await File.ReadAllTextAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken))!;
        var bonus = draft["items"]!.AsArray().Single(entry => (string?)entry!["id"] == "test-sword")!["bonus"]!.AsObject();
        Assert.Equal(["statusResistance"], RatingNames.Where(bonus.ContainsKey));
        Assert.Equal(25, (int)bonus["statusResistance"]!);
    }

    // 隨機魔石的值帶戰鬥值：存回去再讀出來一樣，草稿寫在 stone.min／max
    [Fact]
    public async Task AdminItem_RandomStoneRatingRoundTrips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-random-stone", CancellationToken);
        item!["stone"]!["minimum"]!["magicResistance"] = 1;
        item["stone"]!["maximum"]!["magicResistance"] = 3;

        var response = await client.PutAsJsonAsync("/admin/content/items/test-random-stone", item, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-random-stone", CancellationToken);
        Assert.Equal((1, 3), ((int)saved!["stone"]!["minimum"]!["magicResistance"]!, (int)saved["stone"]!["maximum"]!["magicResistance"]!));
        var draft = JsonNode.Parse(await File.ReadAllTextAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken))!;
        var stone = draft["items"]!.AsArray().Single(entry => (string?)entry!["id"] == "test-random-stone")!["stone"]!;
        Assert.Equal((1, 3), ((int)stone["min"]!["magicResistance"]!, (int)stone["max"]!["magicResistance"]!));
    }

    // 精鍊石的範圍帶戰鬥值：存回去再讀出來一樣，草稿寫成 [下限, 上限]
    [Fact]
    public async Task AdminItem_RefineRatingRangeRoundTrips()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-refine-stone", CancellationToken);
        item!["refine"]!["statusResistance"] = new JsonObject { ["minimum"] = 1, ["maximum"] = 2 };

        var response = await client.PutAsJsonAsync("/admin/content/items/test-refine-stone", item, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var saved = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-refine-stone", CancellationToken);
        var range = saved!["refine"]!["statusResistance"]!;
        Assert.Equal((1, 2), ((int)range["minimum"]!, (int)range["maximum"]!));
        var draft = JsonNode.Parse(await File.ReadAllTextAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken))!;
        var refine = draft["items"]!.AsArray().Single(entry => (string?)entry!["id"] == "test-refine-stone")!["refine"]!;
        Assert.Equal([1, 2], refine["statusResistance"]!.AsArray().Select(value => (int)value!));
    }

    // 規格「A negative rating is refused」：加成的命中 −5 不寫草稿，回報 bonus.hit
    [Fact]
    public async Task AdminItem_RefusesANegativeRating()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-sword", CancellationToken);
        item!["bonus"]!["hit"] = -5;

        var response = await client.PutAsJsonAsync("/admin/content/items/test-sword", item, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("bonus.hit", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft「A region egg round-trips」
    [Fact]
    public async Task AdminItem_RegionEggRoundTrips()
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllTextAsync(Path.Combine(directories.Official, "items.json"), CancellationToken);
        var egg = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/region-egg-3", CancellationToken);
        Assert.Equal(3, (int)egg!["eggPlaceId"]!);

        var response = await client.PutAsJsonAsync("/admin/content/items/region-egg-3", egg, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken));
    }

    // 規格 content-draft「An egg without a place is refused」，以及別的道具帶地點、兩顆蛋同一個地點
    [Theory]
    [InlineData("region-egg-3", "PetEgg", null)]
    [InlineData("region-egg-3", "PetEgg", 4)]
    [InlineData("item-2255", "Elixir", 3)]
    public async Task AdminItem_RefusesAWrongEggPlace(string id, string kind, int? eggPlaceId)
    {
        using var directories = new AdminContentDirectories(OfficialContent);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>($"/admin/content/items/{id}", CancellationToken);
        Assert.Equal(kind, (string?)item!["consumableKind"]);
        item["eggPlaceId"] = eggPlaceId;

        var response = await client.PutAsJsonAsync($"/admin/content/items/{id}", item, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("eggPlaceId", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }

    // 規格 content-draft 的 Item records：沒有捕捉道具這個種類
    [Fact]
    public async Task AdminItem_RefusesTheCaptureKind()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-supply", CancellationToken);
        item!["consumableKind"] = "Capture";

        var response = await client.PutAsJsonAsync("/admin/content/items/test-supply", item, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("consumableKind", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
    }
}
