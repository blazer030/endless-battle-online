using EndlessBattle.Domain.Economy;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Economy;

public class ShopTests
{
    private static readonly ItemDefinition Sword = TestItems.Equipment("sword") with { Price = 201, ShopSellable = true };
    private static readonly ItemDefinition Supply = TestItems.Consumable("supply") with { Price = 20, ShopSellable = true };

    [Fact]
    public void BuyCost_IsPriceTimesQuantity() => Assert.Equal(60, Shop.BuyCost(Supply, 3));

    // 201 的一半是 100.5：無條件捨去
    [Theory]
    [InlineData(1, 100)]
    [InlineData(3, 301)]
    public void SellPrice_FloorsHalfPrice(int quantity, long expected) =>
        Assert.Equal(expected, Shop.SellPrice(Supply with { Price = 201 }, quantity));

    [Fact]
    public void CanBuy_RejectsInOrder()
    {
        var poor = TestCharacters.Default(1, "x", 1, 1, DateTimeOffset.UnixEpoch) with { Money = 10 };

        Assert.Equal(["NOT_FOR_SALE"], Shop.CanBuy(poor, Supply with { ShopSellable = false }, 1, []));
        Assert.Equal(["INVALID_QUANTITY"], Shop.CanBuy(poor, Sword, 2, []));
        Assert.Equal(["INVALID_QUANTITY"], Shop.CanBuy(poor, Supply, 100, []));
        Assert.Equal(["INVALID_QUANTITY"], Shop.CanBuy(poor, Supply, 0, []));
        Assert.Equal(["NOT_ENOUGH_MONEY"], Shop.CanBuy(poor, Supply, 1, []));
    }

    [Fact]
    public void CanBuy_RejectsWhenBagWouldDiscard()
    {
        var rich = TestCharacters.Default(1, "x", 1, 1, DateTimeOffset.UnixEpoch) with { Money = 100000 };
        var full = Enumerable.Range(1, 15).Select(index => TestItems.Entry(index, $"other-{index}")).ToList();

        Assert.Equal(["BAG_FULL"], Shop.CanBuy(rich, Sword, 1, full));
        Assert.Empty(Shop.CanBuy(rich, Sword, 1, full.Take(14).ToList()));
    }

    [Fact]
    public void CanSell_ChecksQuantityAndAllowsBound()
    {
        var bound = Sword with { Bound = true };

        Assert.Empty(Shop.CanSell(TestItems.Entry(1, "sword"), bound, 1));
        Assert.Equal(["INVALID_QUANTITY"], Shop.CanSell(TestItems.Entry(1, "sword"), Sword, 2));
        Assert.Empty(Shop.CanSell(TestItems.Entry(1, "supply", 10), Supply, 10));
        Assert.Equal(["INVALID_QUANTITY"], Shop.CanSell(TestItems.Entry(1, "supply", 10), Supply, 11));
        Assert.Equal(["INVALID_QUANTITY"], Shop.CanSell(TestItems.Entry(1, "supply", 30), Supply, 31));
        Assert.Equal(["INVALID_QUANTITY"], Shop.CanSell(TestItems.Entry(1, "supply", 10), Supply, 0));
    }

    // 勳章不能賣；數量不對也只回 NOT_FOR_SALE
    [Fact]
    public void CanSell_MedalIsNotForSale()
    {
        var medal = TestItems.Item("medal", ItemCategory.Medal) with { Price = 8 };

        Assert.Equal(["NOT_FOR_SALE"], Shop.CanSell(TestItems.Entry(1, "medal"), medal, 1));
        Assert.Equal(["NOT_FOR_SALE"], Shop.CanSell(TestItems.Entry(1, "medal"), medal, 0));
    }

    private static readonly Dictionary<string, ItemDefinition> BatchItems = new[]
    {
        TestItems.Consumable("potion") with { Price = 20 },
        TestItems.Equipment("wooden-sword") with { Price = 15 },
        TestItems.Item("ore", ItemCategory.Material) with { Price = 5 },
        TestItems.Item("medal", ItemCategory.Medal) with { Price = 8 },
    }.ToDictionary(item => item.Id);

    // 1：30 個藥、2：木劍、3：7 個礦、4：勳章；5 是身上的鎖定木劍、6 是背包裡的鎖定木劍
    private static readonly InventoryEntry[] BatchBag =
        [TestItems.Entry(1, "potion", 30), TestItems.Entry(2, "wooden-sword"), TestItems.Entry(3, "ore", 7), TestItems.Entry(4, "medal"),
            TestItems.Entry(6, "wooden-sword") with { Locked = true }];

    private static IReadOnlyList<string> BatchReasons(params Sale[] sales) =>
        Shop.CanSellBatch(sales, BatchBag, [TestItems.Entry(5, "wooden-sword") with { Locked = true }], id => BatchItems[id]);

    [Fact]
    public void SellBatch_LockedEquipmentRespectsRefusalOrder()
    {
        Assert.Equal(["EQUIPMENT_LOCKED"], BatchReasons(new(1, 3), new(6, 1)));
        Assert.Equal(["EQUIPMENT_LOCKED"], Shop.CanSell(TestItems.Entry(1, "sword") with { Locked = true }, Sword, 2));
        Assert.Equal(["EQUIPPED"], BatchReasons(new(5, 1), new(6, 1)));
        Assert.Equal(["EQUIPMENT_LOCKED"], BatchReasons(new(6, 1), new(5, 1)));
        Assert.Equal(["REQUEST_INVALID"], BatchReasons(new(6, 1), new(6, 1)));
        Assert.Empty(BatchReasons(new Sale(2, 1)));
    }

    // 規格 bag-actions「money is floored per entry」：100＋7＋17，不是加總後的 125
    [Fact]
    public void SellBatch_TotalIsFlooredPerEntry()
    {
        Sale[] sales = [new(1, 10), new(2, 1), new(3, 7)];

        Assert.Empty(BatchReasons(sales));
        Assert.Equal(124, Shop.SellPriceOfBatch(sales, BatchBag, id => BatchItems[id]));
    }

    // 照請求裡的順序，只回第一筆不合的代碼
    [Fact]
    public void SellBatch_FirstRefusedEntryDecidesTheReasons()
    {
        Assert.Equal(["NOT_FOR_SALE"], BatchReasons(new(1, 10), new(4, 1)));
        Assert.Equal(["NOT_FOR_SALE"], BatchReasons(new(4, 1), new(1, 31)));
        Assert.Equal(["INVALID_QUANTITY"], BatchReasons(new(1, 31), new(4, 1)));
        Assert.Equal(["INVALID_QUANTITY"], BatchReasons(new Sale(2, 2)));
        Assert.Equal(["EQUIPPED"], BatchReasons(new(5, 1), new(999, 1)));
        Assert.Equal(["ITEM_NOT_FOUND"], BatchReasons(new(999, 1), new(5, 1)));
    }

    [Fact]
    public void SellBatch_EmptyOrDuplicate_IsRequestInvalid()
    {
        Assert.Equal(["REQUEST_INVALID"], BatchReasons());
        Assert.Equal(["REQUEST_INVALID"], BatchReasons(new(1, 10), new(1, 5)));
    }

    // 背包擴充沒有上限，筆數也不設上限
    [Fact]
    public void SellBatch_ManyEntries_IsAllowed()
    {
        var bag = Enumerable.Range(1, 600).Select(id => TestItems.Entry(id, "ore", 7)).ToList();

        Assert.Empty(Shop.CanSellBatch([.. bag.Select(entry => new Sale(entry.Id, 7))], bag, [], id => BatchItems[id]));
    }
}
