using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Battle;

// 選好的一種藥水。Percent 是喝它的門檻（0 不用），Quantity 是背包裡剩下的數量
public sealed record ChosenPotion(string ItemId, string Name, int HealthPoints, int ManaPoints, int Percent, int Quantity);

// 角色選的 HP 藥水與 SP 藥水，沒選是 null；兩邊可以是同一種道具，數量共用
public sealed record ChosenPotions(ChosenPotion? Health, ChosenPotion? Mana)
{
    public static ChosenPotions None { get; } = new(null, null);

    // 喝掉一瓶之後：選了同一種道具的兩邊一起少一瓶
    public ChosenPotions Drink(string itemId) => new(After(Health, itemId), After(Mana, itemId));

    private static ChosenPotion? After(ChosenPotion? potion, string itemId) =>
        potion?.ItemId == itemId ? potion with { Quantity = potion.Quantity - 1 } : potion;
}

// 規格 auto-potions；門檻用整數比較：healthPoints × 100 < 門檻 × maxHealthPoints
public static class PotionRules
{
    // HP 藥水、SP 藥水各自的上限
    public const int MaxUsesPerFight = 9;

    public static bool IsHealthPotion(ItemDefinition item) => item is { Consumable: ConsumableKind.Supply, SupplyHealthPoints: > 0 };

    public static bool IsManaPotion(ItemDefinition item) => item is { Consumable: ConsumableKind.Supply, SupplyManaPoints: > 0 };

    public static bool ShouldDrink(ChosenPotion? potion, int value, int maximum, int usedThisFight) =>
        potion is { Percent: > 0, Quantity: > 0 } && usedThisFight < MaxUsesPerFight && (long)value * 100 < (long)potion.Percent * maximum;
}
