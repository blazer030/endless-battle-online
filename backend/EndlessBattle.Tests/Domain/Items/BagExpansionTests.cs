using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Items;

public class BagExpansionTests
{
    private static readonly ItemDefinition Ticket = TestItems.Consumable("ticket", ConsumableKind.BagExpansion) with { Amount = 5 };

    // 一張加道具的 amount 格，只加指定的分類、可以一直加
    [Fact]
    public void Expand_AddsItemAmountToCategory()
    {
        var once = BagExpansion.Expand(BagExpansions.None.Add(ItemCategory.Weapon, 5), Ticket, ItemCategory.Medal);
        var twice = BagExpansion.Expand(once.Expansions, Ticket, ItemCategory.Medal);

        Assert.Empty(twice.Reasons);
        Assert.Equal((10, 5, 0), (twice.Expansions.SlotsFor(ItemCategory.Medal), twice.Expansions.SlotsFor(ItemCategory.Weapon), twice.Expansions.SlotsFor(ItemCategory.Key)));
    }

    // 不是擴充券的道具：NOT_USABLE，擴充不變
    [Fact]
    public void Expand_RefusesNonExpansionItem()
    {
        var current = BagExpansions.None.Add(ItemCategory.Weapon, 5);

        var result = BagExpansion.Expand(current, TestItems.Consumable("supply"), ItemCategory.Medal);

        Assert.Equal(["NOT_USABLE"], result.Reasons);
        Assert.Equal(current, result.Expansions);
    }
}
