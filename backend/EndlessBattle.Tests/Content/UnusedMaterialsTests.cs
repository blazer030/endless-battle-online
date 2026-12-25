using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 unused-materials：沒有配方或規則使用的 113 項材料不在正式內容。指到不存在的道具載入就會失敗（JsonGameContentTests），所以掉落、配方與兌換也不會指到它們
public class UnusedMaterialsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    // 規格條文列的代號，連號寫成（第一個, 最後一個）
    private static readonly (int First, int Last)[] RemovedIds =
    [
        (369, 369), (401, 401), (405, 405), (407, 407), (413, 413), (415, 415), (418, 420), (422, 424), (426, 431), (434, 436), (440, 440),
        (442, 445), (447, 447), (450, 450), (452, 452), (463, 475), (477, 477), (479, 480), (485, 485), (492, 492), (495, 496), (498, 498),
        (503, 505), (509, 510), (514, 514), (518, 522), (529, 531), (535, 535), (545, 545), (563, 563), (566, 566), (1281, 1281), (1283, 1283),
        (1290, 1290), (1294, 1294), (1302, 1302), (1334, 1334), (1836, 1836), (1842, 1849), (1855, 1855), (1859, 1860), (2223, 2223),
        (2225, 2226), (2228, 2228), (2231, 2231), (2264, 2264), (3258, 3265), (3267, 3267), (3293, 3301), (3303, 3304), (3306, 3306),
    ];

    // 規格「The removed ids are not items」
    [Fact]
    public void The_removed_ids_are_not_items()
    {
        var removed = RemovedIds.SelectMany(range => Enumerable.Range(range.First, range.Last - range.First + 1)).Select(number => $"item-{number}").ToHashSet();

        Assert.Equal(113, removed.Count);
        Assert.Empty(Content.AllItems.Select(item => item.Id).Intersect(removed));
    }

    // 規格「The recipes of the removed results are gone」
    [Fact]
    public void The_recipes_of_the_removed_results_are_gone()
    {
        var recipes = Content.AllRecipes.Select(recipe => recipe.Id).ToHashSet();

        Assert.Empty(recipes.Intersect(["recipe-163", "recipe-171", "recipe-173"]));
        Assert.Contains("recipe-172", recipes);
    }
}
