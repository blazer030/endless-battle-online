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

    [Fact]
    public void Legacy_GivesConsumableAndStoneOnly()
    {
        var expansions = BagExpansions.Legacy(4);

        var slots = Enum.GetValues<ItemCategory>().ToDictionary(category => category, expansions.SlotsFor);
        Assert.Equal(4, slots[ItemCategory.Consumable]);
        Assert.Equal(4, slots[ItemCategory.Stone]);
        Assert.All(slots.Where(pair => pair.Key is not (ItemCategory.Consumable or ItemCategory.Stone)), pair => Assert.Equal(0, pair.Value));
    }
}
