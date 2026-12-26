using EndlessBattle.Domain.Forge;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Forge;

// 規格 forge「Refine stone recipes」：往上合（同種兩顆低一級）與基本石合成（同等級的材料種類各一顆）
public class RefineStoneRecipesTests
{
    private static ItemDefinition Stone(string id, int kind, int level) => TestItems.Item(id, ItemCategory.RefineStone) with
    {
        Refine = new RefineStoneSpec(level, kind, null, null, null, null, null, null, null, null),
    };

    // 寫成「id 成品×數量 材料×數量… 成功率% 花費」
    private static string Describe(Recipe recipe) =>
        $"{recipe.Id} {recipe.ResultItemId}×{recipe.ResultQuantity} {string.Join("+", recipe.Materials.Select(material => $"{material.ItemId}×{material.Quantity}"))} {recipe.SuccessRate}% ${recipe.Cost}";

    [Fact]
    public void Merge_recipe_for_every_stone_with_a_lower_level()
    {
        var recipes = RefineStoneRecipes.Of(
            [Stone("white-1", 1, 1), Stone("white-2", 1, 2), Stone("black-1", 2, 1), Stone("black-3", 2, 3), TestItems.Item("ore", ItemCategory.Material)], []);

        Assert.Equal(["stone-merge-white-2 white-2×1 white-1×2 100% $0"], recipes.Select(Describe));
        Assert.Null(recipes[0].RequiredMissionId);
    }

    [Fact]
    public void Combination_recipe_uses_one_stone_of_each_kind_at_the_same_level()
    {
        var recipes = RefineStoneRecipes.Of(
            [Stone("yellow-2", 6, 2), Stone("white-2", 1, 2), Stone("sun-2", 8, 2)], [new RefineStoneCombination(8, [1, 6])]);

        Assert.Equal(["stone-combine-sun-2 sun-2×1 white-2×1+yellow-2×1 90% $200"], recipes.Select(Describe));
        Assert.Null(recipes[0].RequiredMissionId);
    }

    [Theory]
    [InlineData(2, 90)]
    [InlineData(3, 80)]
    [InlineData(4, 70)]
    [InlineData(5, 60)]
    public void Combination_success_rate_follows_the_number_of_material_kinds(int kinds, int successRate)
    {
        var materialKinds = Enumerable.Range(1, kinds).ToList();
        ItemDefinition[] stones = [.. materialKinds.Select(kind => Stone($"basic-{kind}", kind, 1)), Stone("special", 8, 1)];

        var recipe = Assert.Single(RefineStoneRecipes.Of(stones, [new RefineStoneCombination(8, materialKinds)]));

        Assert.Equal((kinds, successRate), (recipe.Materials.Count, recipe.SuccessRate));
    }

    [Fact]
    public void Combination_of_level_10_costs_1000()
    {
        var recipe = Assert.Single(RefineStoneRecipes.Of(
            [Stone("white-10", 1, 10), Stone("yellow-10", 6, 10), Stone("sun-10", 8, 10)], [new RefineStoneCombination(8, [1, 6])]));

        Assert.Equal(1000, recipe.Cost);
    }

    // 內容順序刻意打亂，才看得出是照等級、種類、往上合在前排
    [Fact]
    public void Recipes_are_ordered_by_level_then_kind_with_merge_first()
    {
        var recipes = RefineStoneRecipes.Of(
            [Stone("sun-2", 8, 2), Stone("sun-1", 8, 1), Stone("yellow-2", 6, 2), Stone("yellow-1", 6, 1), Stone("white-2", 1, 2), Stone("white-1", 1, 1)],
            [new RefineStoneCombination(8, [1, 6])]);

        Assert.Equal(
            [
                "stone-combine-sun-1 sun-1×1 white-1×1+yellow-1×1 90% $100",
                "stone-merge-white-2 white-2×1 white-1×2 100% $0",
                "stone-merge-yellow-2 yellow-2×1 yellow-1×2 100% $0",
                "stone-merge-sun-2 sun-2×1 sun-1×2 100% $0",
                "stone-combine-sun-2 sun-2×1 white-2×1+yellow-2×1 90% $200",
            ],
            recipes.Select(Describe));
    }
}
