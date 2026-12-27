using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

public class AdminItemTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 欄位都有值的武器（規格範例的數字）
    private const string ExampleAxe = """
        {"id": "example-axe", "name": "範例火斧", "category": "Weapon", "bonus": {"strength": 25, "agility": 13, "physicalAttack": 650, "physicalArmor": 11, "maxHealthPoints": 300}, "requires": {"strength": 590}, "holes": 2, "refineMax": 5, "price": 6, "shopLevel": 1, "shopSellable": false, "bound": true, "weaponSkill": {"skillId": "burst", "level": 2, "rate": 12}}
        """;

    // 地點 2 的蛋；測試內容的 test-pet-egg 是地點 1
    private const string SecondEgg = """
        {"id": "example-egg", "name": "範例的蛋", "category": "Consumable", "consumable": "PetEgg", "amount": 1, "price": 100, "shopLevel": 1, "shopSellable": false, "eggPlaceId": 2}
        """;

    private static AdminContentDirectories DirectoriesWith(string item)
    {
        var directories = new AdminContentDirectories();
        directories.EditOfficial("items.json", file => file["items"]!.AsArray().Add(JsonNode.Parse(item)));
        return directories;
    }

    [Fact]
    public async Task Items_UseCompleteFieldNames()
    {
        using var directories = DirectoriesWith(ExampleAxe);
        await using var factory = new EndlessBattleApiFactory(database);

        var item = await directories.CreateClient(factory).GetFromJsonAsync<JsonElement>("/admin/content/items/example-axe", CancellationToken);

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
    [InlineData("test-exp-elixir", "elixir", "kind", "Experience")]
    [InlineData("test-refine-stone", "refine", "kind", "1")]
    public async Task Items_ExposeTheSectionOfTheirCategory(string id, string section, string field, string expected)
    {
        using var directories = new AdminContentDirectories();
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
        using var directories = DirectoriesWith(ExampleAxe);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/example-axe", CancellationToken);
        Assert.False(item!.ContainsKey("element"));
        item["bonus"]!["physicalAttack"] = 700;

        var response = await client.PutAsJsonAsync("/admin/content/items/example-axe", item, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        var draft = await File.ReadAllLinesAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken);
        Assert.DoesNotContain("\"element\"", Assert.Single(draft, line => line.Contains("\"id\": \"example-axe\"")));
    }

    [Fact]
    public async Task Items_SaveWritesOnlyThatItem()
    {
        using var directories = DirectoriesWith(ExampleAxe);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllLinesAsync(Path.Combine(directories.Official, "items.json"), CancellationToken);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/example-axe", CancellationToken);
        item!["bonus"]!["physicalAttack"] = 700;

        var response = await client.PutAsJsonAsync("/admin/content/items/example-axe", item, CancellationToken);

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

    // 規格 content-draft「The kind survives a round trip」：有種類的照原樣、沒有種類的不寫這個鍵
    [Theory]
    [InlineData("test-magic-armor-stone", "magicArmor")]
    [InlineData("test-stone", null)]
    public async Task AdminItem_StoneKindRoundTrips(string id, string? kind)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllTextAsync(Path.Combine(directories.Official, "items.json"), CancellationToken);
        var item = await client.GetFromJsonAsync<JsonObject>($"/admin/content/items/{id}", CancellationToken);
        Assert.Equal(kind, (string?)item!["stone"]!["kind"]);
        Assert.Equal(kind is not null, item["stone"]!.AsObject().ContainsKey("kind"));

        var response = await client.PutAsJsonAsync($"/admin/content/items/{id}", item, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken));
    }

    // 規格 content-draft「A draft that breaks the kind is refused」
    [Fact]
    public async Task AdminItem_RefusesAStoneThatBreaksItsKind()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var item = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/test-magic-armor-stone", CancellationToken);
        item!["stone"]!["kind"] = "strength";

        var response = await client.PutAsJsonAsync("/admin/content/items/test-magic-armor-stone", item, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("stone.kind", error.GetProperty("field").GetString());
        Assert.False(Directory.Exists(directories.Draft));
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
        using var directories = DirectoriesWith(SecondEgg);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var official = await File.ReadAllTextAsync(Path.Combine(directories.Official, "items.json"), CancellationToken);
        var egg = await client.GetFromJsonAsync<JsonObject>("/admin/content/items/example-egg", CancellationToken);
        Assert.Equal(2, (int)egg!["eggPlaceId"]!);

        var response = await client.PutAsJsonAsync("/admin/content/items/example-egg", egg, CancellationToken);

        Assert.True(response.IsSuccessStatusCode, $"{response.StatusCode}");
        Assert.Equal(official, await File.ReadAllTextAsync(Path.Combine(directories.Draft, "items.json"), CancellationToken));
    }

    // 規格 content-draft「An egg without a place is refused」，以及別的道具帶地點、兩顆蛋同一個地點
    [Theory]
    [InlineData("example-egg", "PetEgg", null)]
    [InlineData("example-egg", "PetEgg", 1)]
    [InlineData("test-exp-elixir", "Elixir", 3)]
    public async Task AdminItem_RefusesAWrongEggPlace(string id, string kind, int? eggPlaceId)
    {
        using var directories = DirectoriesWith(SecondEgg);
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
