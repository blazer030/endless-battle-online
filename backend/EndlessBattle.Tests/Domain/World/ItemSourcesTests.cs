using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Forge;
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

    // 規格「Refine stone recipes」的例子
    private static readonly ItemDefinition[] Stones =
        [Stone("white-1", 1, 1), Stone("white-2", 1, 2), Stone("yellow-1", 6, 1), Stone("yellow-2", 6, 2), Stone("sun-1", 8, 1), Stone("sun-2", 8, 2)];

    private static ItemDefinition Stone(string id, int kind, int level) => TestItems.Item(id, ItemCategory.RefineStone) with
    {
        Refine = new RefineStoneSpec(level, kind, null, null, null, null, null, null, null, null),
    };

    private static ItemDefinition Box(string id, ConsumableKind kind, int amount) => TestItems.Consumable(id, kind) with { Name = $"{id} 的名稱", Amount = amount };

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
            new HonourExchange("honour-refine-box", "refine-box", null, 1, [new ItemQuantity("medal", 1)]),
            new HonourExchange("honour-refine-box-again", "refine-box", null, 2, [new ItemQuantity("medal", 1)]),
        ],
        [new Recipe("recipe-7", "ingot", 1, [("ore", 1)], 100, 1000), new Recipe("recipe-9", "ingot", 1, [("ore", 2)], 100, 1000)],
        RefineStoneRecipes.Of(Stones, [new RefineStoneCombination(8, [1, 6])]),
        [Box("refine-box", ConsumableKind.RefineBox, 3), Box("plain-box", ConsumableKind.RefineBox, 1), Box("gem-box", ConsumableKind.StoneBox, 2)],
        _ => levelBonus,
        _ => [AreaStar.First]);

    private static ItemDefinition Item(string id) => TestItems.Item(id, ItemCategory.Material) with
    {
        ShopLevel = 4,
        Price = 2000,
        ShopSellable = id == "potion",
    };

    public static TheoryData<string, string[], string?, string?, string[]> Examples => new()
    {
        { "ore", ["1//1", "2//6"], null, null, [] },
        { "fang", ["2/3/6"], null, null, [] },
        { "hide", ["2//6"], null, null, [] },
        { "claw", ["2//6"], null, null, [] },
        { "potion", [], "4/2000", null, [] },
        { "crest", [], null, "honour-3", [] },
        { "ingot", [], null, null, ["recipe-7", "recipe-9"] },
        { "relic", [], null, null, [] },
    };

    // drops 寫成「地點/小地區/建議等級下限」，shop 寫成「等級/價格」
    [Theory]
    [MemberData(nameof(Examples))]
    public void Of_ListsWhereTheItemComesFrom(string itemId, string[] drops, string? shop, string? honour, string[] recipes)
    {
        var sources = Finder().Of(Item(itemId));

        Assert.Equal(drops, sources.Drops.Select(drop => $"{drop.Place.Id}/{drop.SubPlace}/{drop.RecommendedMinimum}"));
        Assert.Equal(shop, sources.Shop is { } sold ? $"{sold.Level}/{sold.Price}" : null);
        Assert.Equal(honour, sources.HonourExchangeId);
        Assert.Equal(recipes, sources.RecipeIds);
    }

    // 加級 12：地點 2 的建議等級 6～10 變成 18～22
    [Fact]
    public void Of_FollowsTheLevelBonusOfTheSelectedStars()
    {
        var sources = Finder(levelBonus: 12, places: [Second]).Of(Item("ore"));

        Assert.Equal(18, Assert.Single(sources.Drops).RecommendedMinimum);
    }

    // 規格 monster-star-settings：大區有的任一顆星會掉就算。大區 3 顆星，怪物原本掉 own、2 星掉 two、4 星（大區沒有）掉 four；
    // late 的列 3 星才遇得到，所以 2 星的設定不算；every 的每顆星都有設定，原本的掉落輪不到
    [Theory]
    [InlineData("own", true)]
    [InlineData("two", true)]
    [InlineData("four", false)]
    [InlineData("late-two", false)]
    [InlineData("late-own", true)]
    [InlineData("every-own", false)]
    public void Of_CountsADropOfAnyStarOfTheArea(string itemId, bool isListed)
    {
        var some = Monster("some", "own") with { Stars = [new(2, [new("two", 1)]), new(4, [new("four", 1)])] };
        var late = Monster("late", "late-own") with { Stars = [new(2, [new("late-two", 1)])] };
        var every = Monster("every", "every-own") with { Stars = [new(1, []), new(2, []), new(3, [])] };
        var lateRow = TestEncounters.Row(late, 1, 1);
        var finder = new ItemSourceFinder(
            [First], [TestEncounters.Row(some, 1, 1), lateRow with { Row = lateRow.Row with { MinimumStars = 3 } }, TestEncounters.Row(every, 1, 1)],
            [], [], [], [], _ => 0, _ => [AreaStar.First, AreaStar.First, AreaStar.First]);

        Assert.Equal(isListed, finder.Of(Item(itemId)).Drops.Count == 1);
    }

    // 規格 monster-star-settings「A drop out of the monster's levels is not a source」：Lv 1～3，2 星加 12 級，藥草只在 10 級以上掉
    [Theory]
    [InlineData(1, false)]
    [InlineData(2, true)]
    public void Of_LeavesOutADropTheLevelsDoNotReach(int starCount, bool isListed)
    {
        var monster = Monster("a") with { Drops = [new DropEntry("herb", 1, MinimumMonsterLevel: 10)] };
        var finder = new ItemSourceFinder(
            [First], [TestEncounters.Row(monster, 1, 1, 1, 3)], [], [], [], [], _ => 0, _ => [.. new[] { AreaStar.First, new AreaStar(12, 1) }.Take(starCount)]);

        Assert.Equal(isListed, finder.Of(Item("herb")).Drops.Count == 1);
    }

    // 規格「A drop limited to the levels of one sub place」：小地區 1 是 Lv 1～3、小地區 2 是 Lv 10～12，掉落限 10～12 只在小地區 2。
    // 5～8 落在兩列中間，沒有單獨一列碰得到，兩列都算；有加 5 級的 2 星時，那一星小地區 1 是 6～8，就只算它
    [Theory]
    [InlineData(10, 12, 1, 2)]
    [InlineData(1, 3, 1, 1)]
    [InlineData(3, 10, 1, null)]
    [InlineData(5, 8, 1, null)]
    [InlineData(5, 8, 2, 1)]
    public void Of_NamesTheSubPlaceWhoseLevelsReachTheDrop(int minimum, int maximum, int starCount, int? subPlace)
    {
        var monster = Monster("a") with { Drops = [new DropEntry("herb", 1, minimum, maximum)] };
        var finder = new ItemSourceFinder(
            [Second], [TestEncounters.Row(monster, 2, 1, 1, 3), TestEncounters.Row(monster, 2, 2, 10, 12)],
            [], [], [], [], _ => 0, _ => [.. new[] { AreaStar.First, new AreaStar(5, 1) }.Take(starCount)]);

        Assert.Equal(subPlace, Assert.Single(finder.Of(Item("herb")).Drops).SubPlace);
    }

    [Fact]
    public void Of_KeepsContentOrder_WhenTheMinimumIsTheSame()
    {
        var sources = Finder(places: [Place(9, new LevelRange(5, 9), "ore"), Place(3, new LevelRange(5, 6), "ore")]).Of(Item("ore"));

        Assert.Equal([9, 3], sources.Drops.Select(drop => drop.Place.Id));
    }

    // 內容配方在前，再來往上合、基本石合成
    [Fact]
    public void Of_ListsTheMergeRecipeBeforeTheCombinationRecipe()
    {
        var sources = Finder().Of(Stones.Single(stone => stone.Id == "sun-2"));

        Assert.Equal(["stone-merge-sun-2", "stone-combine-sun-2"], sources.RecipeIds);
    }

    // 寶盒寫成「道具 id/名稱/勳章兌換」。等級 3 的寶盒由勳章兌換給、等級 1 的沒有人給；魔石寶箱不列
    [Theory]
    [InlineData(3, "refine-box/refine-box 的名稱/honour-refine-box")]
    [InlineData(1, "plain-box/plain-box 的名稱/")]
    [InlineData(2)]
    public void Of_ListsTheRefineBoxesOfTheStoneLevel(int level, params string[] boxes)
    {
        var sources = Finder().Of(Stone("white", 1, level));

        Assert.Equal(boxes, sources.Boxes.Select(source => $"{source.Box.Id}/{source.Box.Name}/{source.HonourExchangeId}"));
    }

    [Fact]
    public void Of_ListsNoBoxForOtherItems() => Assert.Empty(Finder().Of(Item("ore") with { Amount = 3 }).Boxes);
}
