using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 forge「Recipe list」「Refine stone catalogue」：測試礦石在商店 6 賣、測試洞窟（2，建議 6～15）的掉落表有它，
// 測試平原（1，建議 1～10）的測試寒狼（第 1、3 區）也掉；測試精鍊石 Lv1 在測試平原的掉落表
public class ForgeSourcesEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static readonly JsonGameContent Content = StarWorld.With(
        ("items.json", file =>
        {
            var ore = file["items"]!.AsArray().Single(item => item!["id"]!.GetValue<string>() == "test-ore")!;
            (ore["shopLevel"], ore["price"], ore["shopSellable"]) = (6, 64348, true);
        }),
        ("world.json", file =>
        {
            void Drops(int placeId, string itemId) =>
                file["places"]!.AsArray().Single(place => place!["id"]!.GetValue<int>() == placeId)!["drops"] =
                    new JsonArray(new JsonObject { ["itemId"] = itemId, ["dropRarity"] = 1 });
            Drops(1, "test-refine-stone");
            Drops(2, "test-ore");
        }),
        ("recipes.json", file => file["recipes"]!.AsArray().Add(JsonNode.Parse(
            """{ "id": "test-forge-stone", "resultItemId": "test-random-stone", "resultQuantity": 1, "materials": [{ "itemId": "test-sword", "quantity": 1 }], "successRate": 100 }"""))));

    private async Task<JsonElement> GetAsync(string path, params AreaStars[] stars)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);
        var character = await StarWorld.StoredCharacterAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            foreach (var row in stars)
            {
                await scope.ServiceProvider.GetRequiredService<IAreaStarsRepository>().SaveAsync(character.Id, row, CancellationToken);
            }
        }

        var response = await client.GetAsync(path, CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    private static JsonElement Recipe(JsonElement recipes, string id) =>
        recipes.EnumerateArray().Single(recipe => recipe.GetProperty("id").GetString() == id);

    private static JsonElement SourcesOfFirstMaterial(JsonElement recipe) => recipe.GetProperty("materials")[0].GetProperty("sources");

    private static List<(int, string?, string?, int?, int)> Drops(JsonElement owner) =>
        owner.GetProperty("drops").EnumerateArray()
            .Select(drop => (
                drop.GetProperty("placeId").GetInt32(), drop.GetProperty("placeName").GetString(), drop.GetProperty("areaId").GetString(),
                drop.GetProperty("subPlace").ValueKind == JsonValueKind.Null ? (int?)null : drop.GetProperty("subPlace").GetInt32(),
                drop.GetProperty("recommendedMinimum").GetInt32()))
            .ToList();

    [Fact]
    public async Task Recipes_ReportResultDetails()
    {
        var recipes = await GetAsync("/api/forge/recipes");

        var sword = Recipe(recipes, "test-forge-sword").GetProperty("result");
        Assert.Equal((8, 10, 1, 4), (
            sword.GetProperty("bonus").GetProperty("physicalAttack").GetInt32(), sword.GetProperty("requires").GetProperty("strength").GetInt32(),
            sword.GetProperty("holes").GetInt32(), sword.GetProperty("refineMax").GetInt32()));
        Assert.Equal(JsonValueKind.Null, sword.GetProperty("stone").ValueKind);
        Assert.Equal(JsonValueKind.Null, sword.GetProperty("refine").ValueKind);

        var stone = Recipe(recipes, "test-forge-stone").GetProperty("result").GetProperty("stone");
        Assert.True(stone.GetProperty("random").GetBoolean());
        Assert.Equal((1, 5), (
            stone.GetProperty("minimum").GetProperty("physicalAttack").GetInt32(), stone.GetProperty("maximum").GetProperty("physicalAttack").GetInt32()));
    }

    [Fact]
    public async Task Recipes_ReportWhereEachMaterialComesFrom()
    {
        var recipes = await GetAsync("/api/forge/recipes");

        var ore = SourcesOfFirstMaterial(Recipe(recipes, "test-forge-sword"));
        Assert.Equal([(1, "測試平原", "central", null, 1), (2, "測試洞窟", "central", null, 6)], Drops(ore));
        Assert.Equal((6, 64348L), (ore.GetProperty("shop").GetProperty("level").GetInt32(), ore.GetProperty("shop").GetProperty("price").GetInt64()));
        Assert.Equal("test-exchange-ore", ore.GetProperty("honour").GetProperty("exchangeId").GetString());
        Assert.Empty(ore.GetProperty("recipeIds").EnumerateArray());
        Assert.Empty(ore.GetProperty("boxes").EnumerateArray());

        var sword = SourcesOfFirstMaterial(Recipe(recipes, "test-forge-stone"));
        Assert.False(sword.TryGetProperty("recipeId", out _));
        Assert.Equal(["test-forge-sword", "test-forge-locked"], sword.GetProperty("recipeIds").EnumerateArray().Select(id => id.GetString()));
    }

    // 規格「A drop limited to the levels of one sub place」：測試寒狼第 1 區 Lv 1～3、第 3 區 Lv 10～12，礦石只在 10～12 級掉
    [Fact]
    public async Task Recipes_NameTheSubPlaceWhoseLevelsReachTheDrop()
    {
        var content = EditedTestContent.Load(
            ("encounters.json", file =>
            {
                foreach (var row in file["encounters"]!.AsArray().Where(row => row!["monsterId"]!.GetValue<string>() == "test-wolf"))
                {
                    (row!["minimumLevel"], row["maximumLevel"]) = row["subPlace"]!.GetValue<int>() == 1 ? (1, 3) : (10, 12);
                }
            }),
            ("monsters.json", file => file["monsters"]!.AsArray().Single(monster => monster!["id"]!.GetValue<string>() == "test-wolf")!["drops"] =
                JsonNode.Parse("""[{ "itemId": "test-ore", "dropRarity": 3, "minimumMonsterLevel": 10, "maximumMonsterLevel": 12 }]""")));
        await using var factory = new EndlessBattleApiFactory(database) { Content = content };
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);

        var recipes = await client.GetFromJsonAsync<JsonElement>("/api/forge/recipes", CancellationToken);

        var plain = Assert.Single(Drops(SourcesOfFirstMaterial(Recipe(recipes, "test-forge-sword"))), drop => drop.Item1 == 1);
        Assert.Equal(3, plain.Item4);
    }

    [Fact]
    public async Task Recipes_RaiseTheMinimumByTheSelectedStars()
    {
        var recipes = await GetAsync("/api/forge/recipes", new AreaStars("central", Unlocked: 3, Selected: 2, []));

        Assert.Equal([13, 18], Drops(SourcesOfFirstMaterial(Recipe(recipes, "test-forge-sword"))).Select(drop => drop.Item5));
    }

    // 規格「Refine stone recipe list」：測試精鍊石 Lv2 由兩顆 Lv1 往上合，測試烈陽精鍊石 Lv2 由種類 1、2 的 Lv2 各一顆合成
    [Fact]
    public async Task StoneRecipes_list_the_derived_recipes()
    {
        var recipes = (await GetAsync("/api/forge/stone-recipes")).GetProperty("recipes");

        Assert.Equal(
            ["stone-merge-test-refine-stone-2", "stone-combine-test-sun-refine-stone-2"],
            recipes.EnumerateArray().Select(recipe => recipe.GetProperty("id").GetString()));

        var merge = recipes[0];
        Assert.Equal([("test-refine-stone", 2)], Materials(merge));
        Assert.Equal((100, 0L), (merge.GetProperty("successRate").GetInt32(), merge.GetProperty("costPerAttempt").GetInt64()));
        Assert.Equal([(1, "測試平原", "central", null, 1)], Drops(SourcesOfFirstMaterial(merge)));

        var combination = recipes[1];
        Assert.Equal(("test-sun-refine-stone-2", "RefineStone", 1), (
            combination.GetProperty("resultItemId").GetString(), combination.GetProperty("resultCategory").GetString(), combination.GetProperty("resultQuantity").GetInt32()));
        Assert.Equal([("test-refine-stone-2", 1), ("test-arcane-refine-stone-2", 1)], Materials(combination));
        Assert.Equal((90, 200L), (combination.GetProperty("successRate").GetInt32(), combination.GetProperty("costPerAttempt").GetInt64()));
        Assert.Equal(JsonValueKind.Null, combination.GetProperty("requiredMission").ValueKind);
        var refine = combination.GetProperty("result").GetProperty("refine");
        Assert.Equal((2, 9), (refine.GetProperty("level").GetInt32(), refine.GetProperty("kind").GetInt32()));
        var range = Assert.Single(refine.GetProperty("refineRanges").EnumerateArray());
        Assert.Equal(("strength", 2, 4), (range.GetProperty("stat").GetString(), range.GetProperty("minimum").GetInt32(), range.GetProperty("maximum").GetInt32()));
    }

    private static IEnumerable<(string?, int)> Materials(JsonElement recipe) =>
        recipe.GetProperty("materials").EnumerateArray().Select(material => (material.GetProperty("itemId").GetString(), material.GetProperty("quantity").GetInt32()));

    [Fact]
    public async Task Recipes_leave_out_the_refine_stone_recipes()
    {
        var recipes = await GetAsync("/api/forge/recipes");

        Assert.Equal(["test-forge-sword", "test-forge-locked", "test-forge-stone"], recipes.EnumerateArray().Select(recipe => recipe.GetProperty("id").GetString()));
    }

    [Fact]
    public async Task RefineStones_ListEveryStoneInContentOrder()
    {
        var stones = (await GetAsync("/api/forge/refine-stones", new AreaStars("central", Unlocked: 2, Selected: 2, []))).GetProperty("stones");

        Assert.Equal(
            Content.AllItems.Where(item => item.Refine is not null).Select(item => item.Id),
            stones.EnumerateArray().Select(stone => stone.GetProperty("itemId").GetString()));
        var first = stones[0];
        Assert.Equal(("test-refine-stone", "測試精鍊石 Lv1", 1, 1), (
            first.GetProperty("itemId").GetString(), first.GetProperty("name").GetString(), first.GetProperty("level").GetInt32(), first.GetProperty("kind").GetInt32()));
        Assert.Equal([("physicalAttack", 1, 2), ("physicalArmor", 1, 2)], first.GetProperty("refineRanges").EnumerateArray().Select(range => (
            range.GetProperty("stat").GetString()!, range.GetProperty("minimum").GetInt32(), range.GetProperty("maximum").GetInt32())));
        Assert.Equal([(1, "測試平原", "central", null, 13)], Drops(first.GetProperty("sources")));
        Assert.Empty(Drops(stones[1].GetProperty("sources")));
    }

    // 測試精鍊石寶箱開 Lv1 的精鍊石，沒有勳章兌換給它；測試精鍊石 Lv2 由往上合做得出來
    [Fact]
    public async Task RefineStones_report_every_source()
    {
        var stones = (await GetAsync("/api/forge/refine-stones")).GetProperty("stones").EnumerateArray().ToList();

        Assert.All(stones, stone => Assert.False(stone.TryGetProperty("drops", out _)));

        var first = stones[0].GetProperty("sources");
        Assert.Equal([(1, "測試平原", "central", null, 1)], Drops(first));
        var box = Assert.Single(first.GetProperty("boxes").EnumerateArray());
        Assert.Equal(("test-refine-box", "測試精鍊石寶箱", JsonValueKind.Null), (
            box.GetProperty("itemId").GetString(), box.GetProperty("name").GetString(), box.GetProperty("honour").ValueKind));

        var second = stones.Single(stone => stone.GetProperty("itemId").GetString() == "test-refine-stone-2").GetProperty("sources");
        Assert.Equal(["stone-merge-test-refine-stone-2"], second.GetProperty("recipeIds").EnumerateArray().Select(id => id.GetString()));
        Assert.Empty(second.GetProperty("boxes").EnumerateArray());
    }

    [Fact]
    public async Task RefineStones_report_the_exchange_that_gives_the_box()
    {
        var content = EditedTestContent.Load(("honour-shop.json", file => file["exchanges"]!.AsArray().Add(JsonNode.Parse(
            """{ "id": "test-exchange-box", "itemId": "test-refine-box", "quantity": 1, "cost": [{ "itemId": "test-medal-a", "quantity": 1 }] }"""))));
        await using var factory = new EndlessBattleApiFactory(database) { Content = content };
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);

        var stones = (await client.GetFromJsonAsync<JsonElement>("/api/forge/refine-stones", CancellationToken)).GetProperty("stones");

        var box = Assert.Single(stones[0].GetProperty("sources").GetProperty("boxes").EnumerateArray());
        Assert.Equal("test-exchange-box", box.GetProperty("honour").GetProperty("exchangeId").GetString());
    }
}
