using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Honour;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

// 地點 2 排在地點 1 前面，才看得出掉落是照建議等級排、不是照內容順序
public class ItemSourcesTests
{
    private static readonly PlaceDefinition Second = Place(2, new LevelRange(6, 10), "ore", "claw");
    private static readonly PlaceDefinition First = Place(1, new LevelRange(1, 5), "ore");

    private static PlaceDefinition Place(int id, LevelRange recommended, params string[] drops) =>
        new(id, $"地點 {id}", "continent", [new SubPlaceDefinition(1, "一"), new SubPlaceDefinition(2, "二"), new SubPlaceDefinition(3, "三")], recommended)
        {
            Drops = drops.Select(itemId => new DropEntry(itemId, 1)).ToList(),
        };

    private static MonsterDefinition Monster(string id, params string[] drops) =>
        new(id, id, HealthPoints: 1, ManaPoints: 0, Attack: 1, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 1, Spirit: 0, Element: 0, Meet: 100,
            Drops: drops.Select(itemId => new DropEntry(itemId, 1)).ToList()) { Experience = 0 };

    private static ItemSourceFinder Finder(int levelBonus = 0, IReadOnlyList<PlaceDefinition>? places = null) => new(
        places ?? [Second, First],
        [
            TestEncounters.Row(Monster("deep", "fang", "claw"), 2, 3),
            TestEncounters.Row(Monster("wide", "hide"), 2, 1),
            TestEncounters.Row(Monster("wide", "hide"), 2, 2),
        ],
        [
            new HonourExchange("honour-1", null, "mercenary", 1, [new ItemQuantity("medal", 1)]),
            new HonourExchange("honour-3", "crest", null, 1, [new ItemQuantity("medal", 1)]),
            new HonourExchange("honour-4", "crest", null, 1, [new ItemQuantity("medal", 1)]),
        ],
        [new Recipe("recipe-7", "ingot", 1, [("ore", 1)], 100, 1000), new Recipe("recipe-8", "ingot", 1, [("ore", 2)], 100, 1000)],
        _ => levelBonus);

    private static ItemDefinition Item(string id) => TestItems.Item(id, ItemCategory.Material) with
    {
        ShopLevel = 4,
        Price = 2000,
        ShopSellable = id == "potion",
    };

    public static TheoryData<string, string[], string?, string?, string?> Examples => new()
    {
        { "ore", ["1//1", "2//6"], null, null, null },
        { "fang", ["2/3/6"], null, null, null },
        { "hide", ["2//6"], null, null, null },
        { "claw", ["2//6"], null, null, null },
        { "potion", [], "4/2000", null, null },
        { "crest", [], null, "honour-3", null },
        { "ingot", [], null, null, "recipe-7" },
        { "relic", [], null, null, null },
    };

    // drops 寫成「地點/小地區/建議等級下限」，shop 寫成「等級/價格」
    [Theory]
    [MemberData(nameof(Examples))]
    public void Of_ListsWhereTheItemComesFrom(string itemId, string[] drops, string? shop, string? honour, string? recipe)
    {
        var sources = Finder().Of(Item(itemId));

        Assert.Equal(drops, sources.Drops.Select(drop => $"{drop.Place.Id}/{drop.SubPlace}/{drop.RecommendedMinimum}"));
        Assert.Equal(shop, sources.Shop is { } sold ? $"{sold.Level}/{sold.Price}" : null);
        Assert.Equal((honour, recipe), (sources.HonourExchangeId, sources.RecipeId));
    }

    // 加級 12：地點 2 的建議等級 6～10 變成 18～22
    [Fact]
    public void Of_FollowsTheLevelBonusOfTheSelectedStars()
    {
        var sources = Finder(levelBonus: 12, places: [Second]).Of(Item("ore"));

        Assert.Equal(18, Assert.Single(sources.Drops).RecommendedMinimum);
    }

    [Fact]
    public void Of_KeepsContentOrder_WhenTheMinimumIsTheSame()
    {
        var sources = Finder(places: [Place(9, new LevelRange(5, 9), "ore"), Place(3, new LevelRange(5, 6), "ore")]).Of(Item("ore"));

        Assert.Equal([9, 3], sources.Drops.Select(drop => drop.Place.Id));
    }
}
