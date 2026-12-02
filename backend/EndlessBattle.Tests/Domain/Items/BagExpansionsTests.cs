using EndlessBattle.Domain.Items;

namespace EndlessBattle.Tests.Domain.Items;

public class BagExpansionsTests
{
    [Fact]
    public void SlotsFor_MissingCategoryIsZero()
    {
        Assert.Equal(0, BagExpansions.None.SlotsFor(ItemCategory.Medal));
    }

    [Fact]
    public void Add_Accumulates()
    {
        var expansions = BagExpansions.None.Add(ItemCategory.Medal, 5).Add(ItemCategory.Medal, 5).Add(ItemCategory.Weapon, 5);

        Assert.Equal((10, 5, 0), (expansions.SlotsFor(ItemCategory.Medal), expansions.SlotsFor(ItemCategory.Weapon), expansions.SlotsFor(ItemCategory.Key)));
    }
}
