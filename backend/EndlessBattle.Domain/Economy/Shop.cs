using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Economy;

public static class Shop
{
    public const int MaxBuyQuantity = 99;

    public static long BuyCost(ItemDefinition item, int quantity) => item.Price * quantity;

    // 鑲嵌與精鍊不計入，也不補償
    public static long SellPrice(ItemDefinition item, int quantity) => (long)Math.Floor(item.Price * 0.5 * quantity);

    // 原因代碼依序為 NOT_FOR_SALE、INVALID_QUANTITY、NOT_ENOUGH_MONEY、BAG_FULL；
    // sameCategoryBag 是背包中與 item 同分類、沒有裝備上的道具
    public static IReadOnlyList<string> CanBuy(
        Character character, ItemDefinition item, int quantity, IReadOnlyList<InventoryEntry> sameCategoryBag)
    {
        if (!item.ShopSellable)
        {
            return [ErrorCodes.NotForSale];
        }

        var validQuantity = item.IsEquipment ? quantity == 1 : quantity is >= 1 and <= MaxBuyQuantity;
        if (!validQuantity)
        {
            return [ErrorCodes.InvalidQuantity];
        }

        if (BuyCost(item, quantity) > character.Money)
        {
            return [ErrorCodes.NotEnoughMoney];
        }

        return InventoryRules.TryAdd(sameCategoryBag, item, quantity, character.BagExpansions).Discarded > 0 ? [ErrorCodes.BagFull] : [];
    }

    // 商店不收勳章
    public static bool Buys(ItemDefinition item) => item.Category != ItemCategory.Medal;

    // 原因代碼依序為 NOT_FOR_SALE（勳章）、EQUIPMENT_LOCKED、INVALID_QUANTITY；
    // 綁定的道具也可以賣給商店（WOG 的綁定只擋贈送、轉倉、交易）
    public static IReadOnlyList<string> CanSell(InventoryEntry entry, ItemDefinition item, int quantity)
    {
        if (!Buys(item))
        {
            return [ErrorCodes.NotForSale];
        }

        if (item.IsEquipment && entry.Locked)
        {
            return [ErrorCodes.EquipmentLocked];
        }

        var valid = item.IsEquipment ? quantity == 1 : quantity >= 1 && quantity <= entry.Quantity;
        return valid ? [] : [ErrorCodes.InvalidQuantity];
    }

    // 整批先看請求本身：空的、同一格出現兩次是 REQUEST_INVALID；
    // 再照順序逐筆看，回第一筆不合的原因：裝備中 EQUIPPED、不在背包 ITEM_NOT_FOUND，其餘同 CanSell
    public static IReadOnlyList<string> CanSellBatch(
        IReadOnlyList<Sale> sales, IReadOnlyList<InventoryEntry> bag, IReadOnlyCollection<InventoryEntry> equipped,
        Func<string, ItemDefinition> itemOf)
    {
        if (sales.Count == 0 || sales.DistinctBy(sale => sale.InventoryId).Count() < sales.Count)
        {
            return [ErrorCodes.RequestInvalid];
        }

        return sales.Select(sale => Reasons(sale)).FirstOrDefault(reasons => reasons.Count > 0) ?? [];

        IReadOnlyList<string> Reasons(Sale sale) =>
            bag.FirstOrDefault(candidate => candidate.Id == sale.InventoryId) is { } entry
                ? CanSell(entry, itemOf(entry.ItemId), sale.Quantity)
                : [equipped.Any(candidate => candidate.Id == sale.InventoryId) ? ErrorCodes.Equipped : ErrorCodes.ItemNotFound];
    }

    // 逐筆捨去後相加，和一件一件賣的結果相同
    public static long SellPriceOfBatch(
        IReadOnlyList<Sale> sales, IReadOnlyList<InventoryEntry> bag, Func<string, ItemDefinition> itemOf) =>
        sales.Sum(sale => SellPrice(itemOf(bag.First(entry => entry.Id == sale.InventoryId).ItemId), sale.Quantity));
}

// 要賣的一筆：背包裡的哪一格、幾個
public readonly record struct Sale(long InventoryId, int Quantity);
