namespace EndlessBattle.Domain.Items;

// 每個背包分類各自擴充的格數；沒記的分類是 0，只能增加
public sealed class BagExpansions : IEquatable<BagExpansions>
{
    public static readonly BagExpansions None = new(new Dictionary<ItemCategory, int>());

    private readonly IReadOnlyDictionary<ItemCategory, int> slots;

    private BagExpansions(IReadOnlyDictionary<ItemCategory, int> slots) => this.slots = slots;

    // 只保留大於 0 的分類
    public IReadOnlyDictionary<ItemCategory, int> Slots => slots;

    public static BagExpansions From(IReadOnlyDictionary<ItemCategory, int> slots) =>
        new(slots.Where(pair => pair.Value > 0).ToDictionary(pair => pair.Key, pair => pair.Value));

    // 舊規則：一個擴充值只給道具與魔石
    public static BagExpansions Legacy(int bagBonus) =>
        From(new Dictionary<ItemCategory, int> { [ItemCategory.Consumable] = bagBonus, [ItemCategory.Stone] = bagBonus });

    public int SlotsFor(ItemCategory category) => slots.GetValueOrDefault(category);

    public BagExpansions Add(ItemCategory category, int added)
    {
        var next = slots.ToDictionary(pair => pair.Key, pair => pair.Value);
        next[category] = SlotsFor(category) + added;
        return From(next);
    }

    public bool Equals(BagExpansions? other) =>
        other is not null && slots.Count == other.slots.Count && slots.All(pair => other.SlotsFor(pair.Key) == pair.Value);

    public override bool Equals(object? obj) => Equals(obj as BagExpansions);

    public override int GetHashCode() =>
        slots.OrderBy(pair => pair.Key).Aggregate(0, (hash, pair) => HashCode.Combine(hash, pair.Key, pair.Value));
}
