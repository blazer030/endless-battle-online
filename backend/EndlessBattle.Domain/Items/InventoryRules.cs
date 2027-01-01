namespace EndlessBattle.Domain.Items;

// NewEntries 的 Id 為 0（尚未寫入）；UpdatedEntries 是數量改變後的既有道具
public sealed record AddResult(int Accepted, int Discarded, IReadOnlyList<InventoryEntry> NewEntries, IReadOnlyList<InventoryEntry> UpdatedEntries);

public static class InventoryRules
{
    // 每隻怪各有一種素材，材料的格數比較多；SlotsPerCategory 是其他分類的
    public const int SlotsPerCategory = 15, MaterialSlots = 40, StackLimit = 99;

    // 分類的基本格數，加上該分類自己的擴充格數
    public static int Capacity(ItemCategory category, BagExpansions bagExpansions) =>
        (category == ItemCategory.Material ? MaterialSlots : SlotsPerCategory) + bagExpansions.SlotsFor(category);

    // 扣掉數量後的背包（扣光的格子移除），用來計算放不放得下
    public static IReadOnlyList<InventoryEntry> AfterConsuming(IReadOnlyList<InventoryEntry> bag, InventoryEntry consumed, int quantity) =>
        bag.Select(entry => entry.Id == consumed.Id ? entry with { Quantity = entry.Quantity - quantity } : entry)
            .Where(entry => entry.Quantity > 0)
            .ToList();

    public static int QuantityOf(IReadOnlyList<InventoryEntry> bag, string itemId) =>
        bag.Where(entry => entry.ItemId == itemId).Sum(entry => entry.Quantity);

    // 從編號最小的那一格開始拿 quantity 個；只回有變的格子，拿光的數量是 0
    public static IReadOnlyList<InventoryEntry> Take(IReadOnlyList<InventoryEntry> bag, string itemId, int quantity)
    {
        var changed = new List<InventoryEntry>();
        foreach (var entry in bag.Where(entry => entry.ItemId == itemId).OrderBy(entry => entry.Id).TakeWhile(_ => quantity > 0))
        {
            var taken = Math.Min(quantity, entry.Quantity);
            changed.Add(entry with { Quantity = entry.Quantity - taken });
            quantity -= taken;
        }

        return changed;
    }

    // 背包中屬於 category 的道具：TryAdd 的格數只算同分類
    public static IReadOnlyList<InventoryEntry> InCategory(
        IReadOnlyList<InventoryEntry> bag, ItemCategory category, Func<string, ItemDefinition> items) =>
        bag.Where(entry => items(entry.ItemId).Category == category).ToList();

    // bag 是背包中與 item 同分類的道具（不含已裝備的）；先堆疊到同種道具上，再開新格，放不下的丟棄
    public static AddResult TryAdd(IReadOnlyList<InventoryEntry> bag, ItemDefinition item, int quantity, BagExpansions bagExpansions)
    {
        var remaining = quantity;
        var updated = new List<InventoryEntry>();
        if (item.Stackable)
        {
            foreach (var entry in bag.Where(entry => entry.ItemId == item.Id && !entry.IsEnhanced()))
            {
                var added = Math.Min(remaining, StackLimit - entry.Quantity);
                if (added <= 0)
                {
                    continue;
                }

                updated.Add(entry with { Quantity = entry.Quantity + added });
                remaining -= added;
            }
        }

        var created = new List<InventoryEntry>();
        var freeSlots = Capacity(item.Category, bagExpansions) - bag.Count;
        var perSlot = item.Stackable ? StackLimit : 1;
        while (remaining > 0 && created.Count < freeSlots)
        {
            var added = Math.Min(remaining, perSlot);
            created.Add(new InventoryEntry(0, item.Id, added, 0, StatBonus.Zero, [], item.Holes));
            remaining -= added;
        }

        return new AddResult(quantity - remaining, remaining, created, updated);
    }

    // 依序各加 1 個（同 id 合併成一次 TryAdd），後面的道具以前面加完的背包計算；bag 是與這些道具同分類的道具
    public static AddResult TryAddEach(IReadOnlyList<InventoryEntry> bag, IReadOnlyList<ItemDefinition> items, BagExpansions bagExpansions)
    {
        var current = bag.ToList();
        var created = new List<InventoryEntry>();
        var updated = new List<InventoryEntry>();
        var (accepted, discarded) = (0, 0);
        foreach (var group in items.GroupBy(item => item.Id))
        {
            var result = TryAdd(current, group.First(), group.Count(), bagExpansions);
            accepted += result.Accepted;
            discarded += result.Discarded;
            // 只有既有的格子（Id 不為 0）會被更新；不同 id 的道具不會疊到彼此的新格子上
            foreach (var entry in result.UpdatedEntries)
            {
                current[current.FindIndex(existing => existing.Id == entry.Id)] = entry;
                updated.Add(entry);
            }

            current.AddRange(result.NewEntries);
            created.AddRange(result.NewEntries);
        }

        return new AddResult(accepted, discarded, created, updated);
    }
}
