using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 public-game-data「Public item data for the information page」
public class InfoItemEndpointsTests(MySqlDatabaseFixture database)
{
    // 測試內容裡 test-sprite 在測試平原（central）遇得到，test-wraith 只在測試禁區遇得到（用 HiddenArea 換成不公開的 hidden）
    private const string PublicMonster = "test-sprite", HiddenMonster = "test-wraith";

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<List<JsonElement>> InfoItemsAsync(IGameContent? content = null)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = content };
        var data = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/info/items", CancellationToken);
        return List(data, "items");
    }

    private static List<JsonElement> List(JsonElement parent, string name) => [.. parent.GetProperty(name).EnumerateArray()];

    private static IEnumerable<string?> Texts(JsonElement parent, string name) => List(parent, name).Select(item => item.GetString());

    private static JsonElement Item(IEnumerable<JsonElement> items, string id) => items.Single(item => item.GetProperty("id").GetString() == id);

    private static IReadOnlyList<string?> Ids(IEnumerable<JsonElement> items) => [.. items.Select(item => item.GetProperty("id").GetString())];

    private static void AssertJson(string expected, JsonElement actual) =>
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(expected), JsonNode.Parse(actual.GetRawText())), actual.GetRawText());

    private static (string File, Action<JsonNode> Edit) Added(string file, string list, params string[] entries) => ($"{file}.json", node =>
    {
        foreach (var entry in entries)
        {
            node[list]!.AsArray().Add(JsonNode.Parse(entry));
        }
    });

    private static (string File, Action<JsonNode> Edit) Items(params string[] items) => Added("items", "items", items);

    private static (string File, Action<JsonNode> Edit) Recipes(params string[] recipes) => Added("recipes", "recipes", recipes);

    private static (string File, Action<JsonNode> Edit) Exchanges(params string[] exchanges) => Added("honour-shop", "exchanges", exchanges);

    private static string Material(string id) => $$"""{ "id": "{{id}}", "name": "{{id}}", "category": "Material", "price": 10, "shopLevel": 1 }""";

    private static string Weapon(string id) => $$"""{ "id": "{{id}}", "name": "{{id}}", "category": "Weapon", "price": 10, "shopLevel": 1 }""";

    private static string RefineStone(string id, int kind, int level) =>
        $$"""{ "id": "{{id}}", "name": "{{id}}", "category": "RefineStone", "price": 10, "shopLevel": 1, "refine": { "level": {{level}}, "kind": {{kind}}, "strength": [1, 2] } }""";

    private static (string File, Action<JsonNode> Edit) MonsterDrops(params (string MonsterId, string ItemId, int Rarity)[] drops) => ("monsters.json", file =>
    {
        foreach (var (monsterId, itemId, rarity) in drops)
        {
            var monster = file["monsters"]!.AsArray().Single(monster => monster!["id"]!.GetValue<string>() == monsterId)!;
            monster["drops"] ??= new JsonArray();
            monster["drops"]!.AsArray().Add(new JsonObject { ["itemId"] = itemId, ["dropRarity"] = rarity });
        }
    });

    private static (string File, Action<JsonNode> Edit) PlaceDrop(int placeId, string itemId, int rarity) => ("world.json", file =>
    {
        var place = file["places"]!.AsArray().Single(place => place!["id"]!.GetValue<int>() == placeId)!;
        place["drops"] ??= new JsonArray();
        place["drops"]!.AsArray().Add(new JsonObject { ["itemId"] = itemId, ["dropRarity"] = rarity });
    });

    [Fact]
    public async Task Info_items_are_readable_without_a_token()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().GetAsync("/api/public/info/items", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["items"], data.EnumerateObject().Select(field => field.Name));
        var sword = Item(List(data, "items"), "test-sword");
        Assert.Equal(("測試鐵劍", "Weapon", 1, 4), (
            sword.GetProperty("name").GetString(), sword.GetProperty("category").GetString(), sword.GetProperty("holes").GetInt32(), sword.GetProperty("refineMax").GetInt32()));
        Assert.Equal(8, sword.GetProperty("bonus").GetProperty("physicalAttack").GetInt32());
        Assert.Equal(10, sword.GetProperty("requires").GetProperty("strength").GetInt32());
    }

    // 規格的例子表
    [Fact]
    public async Task Which_items_are_public()
    {
        var items = Ids(await InfoItemsAsync(EditedTestContent.Load(
            EditedTestContent.HiddenArea,
            Items(
                """{ "id": "木刀", "name": "木刀", "category": "Weapon", "price": 10, "shopLevel": 1, "shopSellable": true }""",
                Material("獸皮"), Material("祕境之牙"), Weapon("鐵劍"), Material("鐵礦"), Weapon("勳章劍"),
                """{ "id": "銅勳章", "name": "銅勳章", "category": "Medal", "shopLevel": 1 }""", Weapon("古老之盾")),
            MonsterDrops((PublicMonster, "獸皮", 4), (HiddenMonster, "祕境之牙", 4)),
            Recipes("""{ "id": "forge-iron", "resultItemId": "鐵劍", "resultQuantity": 1, "materials": [{ "itemId": "鐵礦", "quantity": 1 }], "successRate": 100 }"""),
            Exchanges("""{ "id": "exchange-sword", "itemId": "勳章劍", "quantity": 1, "cost": [{ "itemId": "銅勳章", "quantity": 1 }] }"""))));

        Assert.Equal(
            ["木刀", "獸皮", "鐵劍", "鐵礦", "勳章劍", "銅勳章"],
            new[] { "木刀", "獸皮", "祕境之牙", "鐵劍", "鐵礦", "勳章劍", "銅勳章", "古老之盾" }.Where(items.Contains));
    }

    [Fact]
    public async Task Items_are_ordered_by_category_and_then_content_order()
    {
        var items = await InfoItemsAsync(EditedTestContent.Load(
            Items(Material("late-material"), Weapon("late-weapon")),
            MonsterDrops((PublicMonster, "late-material", 4), (PublicMonster, "late-weapon", 4))));

        Assert.Equal(
            ["Weapon", "Head", "Consumable", "Material", "Medal"], items.Select(item => item.GetProperty("category").GetString()).Distinct());
        Assert.Equal(["test-sword", "late-weapon"], Ids(items.Where(item => item.GetProperty("category").GetString() == "Weapon")));
        Assert.Equal(["test-ore", "late-material"], Ids(items.Where(item => item.GetProperty("category").GetString() == "Material")));
    }

    [Fact]
    public async Task Boxes_and_derived_recipes()
    {
        var items = await InfoItemsAsync(EditedTestContent.Load(Items(
            """{ "id": "box", "name": "精鍊寶盒", "category": "Consumable", "consumable": "RefineBox", "amount": 1, "price": 10, "shopLevel": 1, "shopSellable": true }""",
            RefineStone("white-1", 5, 1), RefineStone("white-2", 5, 2), RefineStone("black-2", 6, 2))));

        AssertJson("""["box"]""", Item(items, "white-1").GetProperty("sources").GetProperty("boxes"));
        AssertJson(
            """[{ "id": "stone-merge-white-2", "resultQuantity": 1, "successRate": 100, "cost": 0, "materials": [{ "itemId": "white-1", "quantity": 2 }], "requiredMissionTitle": null }]""",
            Item(items, "white-2").GetProperty("sources").GetProperty("recipes"));
        Assert.DoesNotContain("black-2", Ids(items));
    }

    // 測試內容的 test-stone 是 BoxClass 1，test-random-stone 是 0；沒有一種魔石寶箱拿得到時兩顆都不列
    [Fact]
    public async Task Stones_come_from_an_obtainable_stone_box()
    {
        Assert.DoesNotContain("test-stone", Ids(await InfoItemsAsync()));

        var items = await InfoItemsAsync(EditedTestContent.Load(MonsterDrops((PublicMonster, "test-stone-box", 4))));

        AssertJson("""["test-stone-box"]""", Item(items, "test-stone").GetProperty("sources").GetProperty("boxes"));
        Assert.DoesNotContain("test-random-stone", Ids(items));
    }

    [Fact]
    public async Task Sources_of_an_item()
    {
        var items = await InfoItemsAsync(EditedTestContent.Load(
            Items("""{ "id": "herb", "name": "藥草", "category": "Material", "price": 200, "shopLevel": 3, "shopSellable": true }"""),
            PlaceDrop(1, "herb", 112),
            MonsterDrops((PublicMonster, "herb", 4))));

        var herb = Item(items, "herb");
        Assert.Equal((200, 100), (herb.GetProperty("price").GetInt32(), herb.GetProperty("sellPrice").GetInt32()));
        AssertJson(
            """
            {
              "shop": { "level": 3, "price": 200 },
              "monsterDrops": [{ "monsterId": "test-sprite", "monsterName": "測試雪精", "placeName": "測試平原", "denominator": 3 }],
              "placeDrops": [{ "placeId": 1, "placeName": "測試平原", "areaId": "central", "areaName": "測試大陸", "denominator": 100 }],
              "recipes": [],
              "honour": [],
              "boxes": [],
              "unreleasedDrop": false
            }
            """,
            herb.GetProperty("sources"));
    }

    [Fact]
    public async Task Drops_are_ordered_from_the_highest_chance()
    {
        var items = await InfoItemsAsync(EditedTestContent.Load(
            Items(Material("herb")),
            PlaceDrop(1, "herb", 100),
            PlaceDrop(2, "herb", 10),
            MonsterDrops((PublicMonster, "herb", 40), ("test-wolf", "herb", 4))));

        var sources = Item(items, "herb").GetProperty("sources");
        Assert.Equal(["test-wolf", "test-sprite"], List(sources, "monsterDrops").Select(drop => drop.GetProperty("monsterId").GetString()));
        Assert.Equal([2, 1], List(sources, "placeDrops").Select(drop => drop.GetProperty("placeId").GetInt32()));
    }

    // 測試內容：test-sword 兩張配方（第二張要先完成任務，規格「A recipe that requires a mission」），test-ore 由勳章甲 ×2 換
    [Fact]
    public async Task Recipes_and_honour_exchanges_are_listed()
    {
        var items = await InfoItemsAsync();

        AssertJson(
            """
            [
              { "id": "test-forge-sword", "resultQuantity": 1, "successRate": 70, "cost": 1000, "materials": [{ "itemId": "test-ore", "quantity": 3 }], "requiredMissionTitle": null },
              { "id": "test-forge-locked", "resultQuantity": 1, "successRate": 100, "cost": 1000, "materials": [{ "itemId": "test-ore", "quantity": 1 }], "requiredMissionTitle": "測試討伐" }
            ]
            """,
            Item(items, "test-sword").GetProperty("sources").GetProperty("recipes"));
        AssertJson(
            """[{ "quantity": 1, "cost": [{ "itemId": "test-medal-a", "quantity": 2 }] }]""",
            Item(items, "test-ore").GetProperty("sources").GetProperty("honour"));
    }

    [Fact]
    public async Task An_item_that_only_unreleased_places_drop()
    {
        var items = await InfoItemsAsync(EditedTestContent.Load(
            EditedTestContent.HiddenArea,
            Items(Material("fang"), Weapon("fang-sword")),
            MonsterDrops((HiddenMonster, "fang", 4)),
            Recipes("""{ "id": "forge-fang", "resultItemId": "fang-sword", "resultQuantity": 1, "materials": [{ "itemId": "fang", "quantity": 1 }], "successRate": 100 }""")));

        var sources = Item(items, "fang").GetProperty("sources");
        Assert.Empty(List(sources, "monsterDrops"));
        Assert.Empty(List(sources, "placeDrops"));
        Assert.True(sources.GetProperty("unreleasedDrop").GetBoolean());
    }

    [Fact]
    public async Task A_medal_has_no_sell_price()
    {
        var medal = Item(await InfoItemsAsync(), "test-medal-a");

        Assert.Equal(JsonValueKind.Null, medal.GetProperty("sellPrice").ValueKind);
        Assert.False(medal.GetProperty("sources").GetProperty("unreleasedDrop").GetBoolean());
    }

    [Fact]
    public async Task What_an_item_is_used_for()
    {
        static string Recipe(string id, string result) =>
            $$"""{ "id": "{{id}}", "resultItemId": "{{result}}", "resultQuantity": 1, "materials": [{ "itemId": "iron", "quantity": 1 }], "successRate": 100 }""";
        var items = await InfoItemsAsync(EditedTestContent.Load(
            Items(Material("iron"), Weapon("iron-sword"), Weapon("iron-shield")),
            Recipes(Recipe("forge-shield", "iron-shield"), Recipe("forge-sword", "iron-sword"), Recipe("forge-sword-again", "iron-sword"))));

        Assert.Equal(["iron-sword", "iron-shield"], Texts(Item(items, "iron"), "usedIn"));
        Assert.Empty(Texts(Item(items, "iron-sword"), "usedIn"));
    }

    // 數值列跟技能頁同一份；發動率是武器自己的
    [Fact]
    public async Task A_weapon_skill_carries_its_rows()
    {
        var content = EditedTestContent.Load(
            Items("""{ "id": "flame", "name": "火焰刃", "category": "Weapon", "price": 10, "shopLevel": 1, "shopSellable": true, "weaponSkill": { "skillId": "burst", "level": 2, "rate": 10 } }"""));

        var skill = Item(await InfoItemsAsync(content), "flame").GetProperty("weaponSkill");

        var burst = content.GetSkill("burst");
        Assert.Equal(("burst", burst.Name, 2, 10), (
            skill.GetProperty("skillId").GetString(), skill.GetProperty("name").GetString(), skill.GetProperty("level").GetInt32(), skill.GetProperty("rate").GetInt32()));
        Assert.Equal(
            SkillSummary.RowsOf(burst.LevelAt(2), burst.Role, burst.Timing).Select(row => (row.Kind.ToString(), row.Text)),
            List(skill, "rows").Select(row => (row.GetProperty("kind").GetString()!, row.GetProperty("text").GetString()!)));
    }

    // 能力欄位與登入後的道具回應同一種形狀
    [Fact]
    public async Task Abilities_of_stones_eggs_and_elixirs()
    {
        var items = await InfoItemsAsync(EditedTestContent.Load(
            PlaceDrop(1, "test-pet-egg", 100),
            MonsterDrops((PublicMonster, "test-random-stone", 4), (PublicMonster, "test-refine-stone-2", 4), (PublicMonster, "test-exp-elixir", 4))));

        var stone = Item(items, "test-random-stone").GetProperty("stone");
        Assert.True(stone.GetProperty("random").GetBoolean());
        Assert.Equal((1, 5), (
            stone.GetProperty("minimum").GetProperty("physicalAttack").GetInt32(), stone.GetProperty("maximum").GetProperty("physicalAttack").GetInt32()));
        var refine = Item(items, "test-refine-stone-2");
        Assert.Equal(2, refine.GetProperty("refineLevel").GetInt32());
        AssertJson(
            """[{ "stat": "physicalAttack", "minimum": 2, "maximum": 4 }, { "stat": "physicalArmor", "minimum": 2, "maximum": 4 }]""", refine.GetProperty("refineRanges"));
        Assert.Equal("測試平原", Item(items, "test-pet-egg").GetProperty("eggPlaceName").GetString());
        AssertJson("""{ "kind": "Experience", "multiplier": 1.5, "seconds": 3600 }""", Item(items, "test-exp-elixir").GetProperty("elixir"));
        var supply = Item(items, "test-supply");
        Assert.Equal((50, 25, "Supply"), (
            supply.GetProperty("supplyHealthPoints").GetInt32(), supply.GetProperty("supplyManaPoints").GetInt32(), supply.GetProperty("consumable").GetString()));
        Assert.Equal(JsonValueKind.Null, supply.GetProperty("stone").ValueKind);
        Assert.Equal(JsonValueKind.Null, supply.GetProperty("refineLevel").ValueKind);
    }
}
