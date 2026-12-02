namespace EndlessBattle.Domain.Items;

// 拒絕時 Expansions 是原本的擴充
public sealed record BagExpansionResult(IReadOnlyList<string> Reasons, BagExpansions Expansions);

public static class BagExpansion
{
    // 擴充券讓指定分類加上道具的 amount 格，沒有上限；不是擴充券回 NOT_USABLE
    public static BagExpansionResult Expand(BagExpansions current, ItemDefinition item, ItemCategory category) =>
        item.Consumable == ConsumableKind.BagExpansion
            ? new BagExpansionResult([], current.Add(category, item.Amount))
            : new BagExpansionResult([ErrorCodes.NotUsable], current);
}
