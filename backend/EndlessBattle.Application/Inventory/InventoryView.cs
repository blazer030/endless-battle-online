using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Inventory;

// Sockets 與 Entry.Sockets 同序，附上魔石名稱；ContentOrder 是道具在內容清單的位置（從 0 起）；KeyPlaceName 只有禁區鑰匙有值
public sealed record InventoryItem(InventoryEntry Entry, ItemDefinition Item, IReadOnlyList<SocketView> Sockets, int ContentOrder, string? KeyPlaceName)
{
    public static InventoryItem From(InventoryEntry entry, IGameContent content, IReadOnlyDictionary<string, int> contentOrder)
    {
        var item = content.GetItem(entry.ItemId);
        return new(
            entry,
            item,
            entry.Sockets.Select(socket => new SocketView(socket, content.GetItem(socket.StoneId).Name)).ToList(),
            contentOrder[item.Id],
            item.Key is { } key ? content.GetPlace(key.PlaceId).Name : null);
    }
}

public sealed record SocketView(SocketedStone Socket, string StoneName);

// 背包只列出沒有裝備上的道具；每個分類都會列出，含空分類
public sealed record BagCategory(ItemCategory Category, int Capacity, IReadOnlyList<InventoryItem> Items);

// Quantity：補給欄為補給數量，其他欄為 1
public sealed record EquippedItem(EquipmentSlot Slot, InventoryItem Item, int Quantity);

// JobDamage：目前職業的傷害設定，讓背包畫面預覽換裝後的戰鬥數值
public sealed record InventoryView(IReadOnlyList<BagCategory> Bag, IReadOnlyList<EquippedItem> Equipped, EquipmentBonus Bonus, JobDamage JobDamage);
