using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Forge;

// 一種精鍊石由哪幾種精鍊石合成；內容檔每種最多一筆
public sealed record RefineStoneCombination(int ResultKind, IReadOnlyList<int> MaterialKinds);

// 精鍊石配方：由精鍊石與材料表推出來，不寫在內容檔
public static class RefineStoneRecipes
{
    // 配方 id＝前綴＋成品道具 id；內容檔的配方不能用這兩個前綴
    public const string MergeIdPrefix = "stone-merge-";
    public const string CombinationIdPrefix = "stone-combine-";

    public const int MinimumMaterialKinds = 2, MaximumMaterialKinds = 5;

    // 往上合必成功、不收錢
    private const int StonesPerMerge = 2;

    // 基本石合成的花費＝成品等級 × 這個數
    private const long CombinationCostPerLevel = 100;

    public static IReadOnlyList<Recipe> Of(IReadOnlyList<ItemDefinition> items, IReadOnlyList<RefineStoneCombination> combinations)
    {
        var stones = items.SelectMany(item => item.Refine is { } refine ? [(Item: item, Refine: refine)] : Array.Empty<(ItemDefinition Item, RefineStoneSpec Refine)>()).ToList();
        ItemDefinition? Find(int kind, int level) => stones.FirstOrDefault(stone => stone.Refine.Kind == kind && stone.Refine.Level == level).Item;

        return stones
            .OrderBy(stone => stone.Refine.Level)
            .ThenBy(stone => stone.Refine.Kind)
            .SelectMany(stone => new[]
            {
                Merge(stone.Item, Find(stone.Refine.Kind, stone.Refine.Level - 1)),
                Combine(stone.Item, stone.Refine.Level, combinations.FirstOrDefault(combination => combination.ResultKind == stone.Refine.Kind), Find),
            })
            .OfType<Recipe>()
            .ToList();
    }

    private static Recipe? Merge(ItemDefinition result, ItemDefinition? lower) =>
        lower is null ? null : new Recipe(MergeIdPrefix + result.Id, result.Id, 1, [(lower.Id, StonesPerMerge)], SuccessRate: 100, Cost: 0);

    private static Recipe? Combine(ItemDefinition result, int level, RefineStoneCombination? combination, Func<int, int, ItemDefinition?> find) =>
        combination is null
            ? null
            : new Recipe(
                CombinationIdPrefix + result.Id,
                result.Id,
                1,
                combination.MaterialKinds
                    .Select(kind => (find(kind, level)?.Id ?? throw new InvalidOperationException($"沒有種類 {kind} 等級 {level} 的精鍊石"), 1))
                    .ToList(),
                SuccessRateOf(combination.MaterialKinds.Count),
                CombinationCostPerLevel * level);

    // 材料種類越多越難成功
    private static int SuccessRateOf(int materialKinds) => materialKinds switch
    {
        2 => 90,
        3 => 80,
        4 => 70,
        5 => 60,
        _ => throw new ArgumentOutOfRangeException(nameof(materialKinds), materialKinds, "材料要 2～5 種"),
    };
}
