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
        Assert.Equal(JsonValueKind.Null, ore.GetProperty("recipeId").ValueKind);

        Assert.Equal("test-forge-sword", SourcesOfFirstMaterial(Recipe(recipes, "test-forge-stone")).GetProperty("recipeId").GetString());
    }

    [Fact]
    public async Task Recipes_RaiseTheMinimumByTheSelectedStars()
    {
        var recipes = await GetAsync("/api/forge/recipes", new AreaStars("central", Unlocked: 3, Selected: 2, []));

        Assert.Equal([13, 18], Drops(SourcesOfFirstMaterial(Recipe(recipes, "test-forge-sword"))).Select(drop => drop.Item5));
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
        Assert.Equal([(1, "測試平原", "central", null, 13)], Drops(first));
        Assert.Empty(Drops(stones[1]));
    }
}
