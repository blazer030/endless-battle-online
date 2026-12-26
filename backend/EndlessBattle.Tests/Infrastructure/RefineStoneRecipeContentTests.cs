using System.Text.Json.Nodes;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 規格 forge「Refine stone recipes」：recipes.json 的 refineStoneCombinations。測試內容的精鍊石整批換成規格例子的六顆
public class RefineStoneRecipeContentTests
{
    private static readonly (string Id, int Kind, int Level)[] ExampleStones =
        [("white-1", 1, 1), ("white-2", 1, 2), ("yellow-1", 6, 1), ("yellow-2", 6, 2), ("sun-1", 8, 1), ("sun-2", 8, 2)];

    private static JsonGameContent Load(string? combinations) => EditedTestContent.Load(Edits(combinations, ExampleStones));

    private static (string File, Action<JsonNode> Edit)[] Edits(
        string? combinations, IEnumerable<(string Id, int Kind, int Level)> stones, string recipeId = "test-forge-sword") =>
    [
        ("items.json", file =>
        {
            var items = file["items"]!.AsArray();
            items.RemoveAll(item => item!["refine"] is not null);
            foreach (var (id, kind, level) in stones)
            {
                items.Add(JsonNode.Parse(
                    $$"""{ "id": "{{id}}", "name": "{{id}}", "category": "RefineStone", "price": 1, "shopLevel": 1, "shopSellable": false, "refine": { "level": {{level}}, "kind": {{kind}}, "physicalAttack": [1, 2] } }"""));
            }
        }),
        ("recipes.json", file =>
        {
            file.AsObject().Remove("refineStoneCombinations");
            if (combinations is not null)
            {
                file["refineStoneCombinations"] = JsonNode.Parse(combinations);
            }

            file["recipes"]![0]!["id"] = recipeId;
        }),
    ];

    [Fact]
    public void Recipes_are_derived_from_the_combinations_of_the_content()
    {
        var content = Load("""[{ "resultKind": 8, "materialKinds": [1, 6] }]""");

        Assert.Equal(
            ["stone-combine-sun-1", "stone-merge-white-2", "stone-merge-yellow-2", "stone-merge-sun-2", "stone-combine-sun-2"],
            content.RefineStoneRecipes.Select(recipe => recipe.Id));
        Assert.Equal("sun-2", content.FindRecipe("stone-combine-sun-2")?.ResultItemId);
        Assert.Equal("test-forge-sword", content.FindRecipe("test-forge-sword")?.Id);
        Assert.Null(content.FindRecipe("nope"));
        Assert.DoesNotContain(content.AllRecipes, recipe => recipe.Id.StartsWith("stone-", StringComparison.Ordinal));
    }

    [Fact]
    public void Without_combinations_only_merge_recipes_are_derived() =>
        Assert.Equal(
            ["stone-merge-white-2", "stone-merge-yellow-2", "stone-merge-sun-2"],
            Load(combinations: null).RefineStoneRecipes.Select(recipe => recipe.Id));

    // 每列的精鍊石都是例子的六顆，除了最後一列少了 yellow-2
    [Theory]
    [InlineData("""[{ "resultKind": 99, "materialKinds": [1, 6] }]""", "99")]
    [InlineData("""[{ "resultKind": 8, "materialKinds": [1, 6] }, { "resultKind": 8, "materialKinds": [6, 1] }]""", "重複")]
    [InlineData("""[{ "resultKind": 8, "materialKinds": [1] }]""", "2～5")]
    [InlineData("""[{ "resultKind": 8 }]""", "2～5")]
    [InlineData("""[{ "resultKind": 8, "materialKinds": [1, 2, 3, 4, 5, 6] }]""", "2～5")]
    [InlineData("""[{ "resultKind": 8, "materialKinds": [1, 1] }]""", "重複")]
    [InlineData("""[{ "resultKind": 8, "materialKinds": [1, 8] }]""", "自己")]
    [InlineData("""[{ "resultKind": 8, "materialKinds": [1, 6] }]""", "等級 2", "yellow-2")]
    public void Broken_combinations_stop_the_content_from_loading(string combinations, string expected, string? missingStone = null)
    {
        var exception = EditedTestContent.Rejected(Edits(combinations, ExampleStones.Where(stone => stone.Id != missingStone)));

        Assert.Contains("refineStoneCombinations", exception.Message);
        Assert.Contains(expected, exception.Message);
    }

    [Theory]
    [InlineData("stone-merge-mine")]
    [InlineData("stone-combine-mine")]
    public void A_recipe_of_the_content_cannot_use_a_reserved_id(string recipeId) =>
        Assert.Contains(recipeId, EditedTestContent.Rejected(Edits(null, ExampleStones, recipeId)).Message);
}
