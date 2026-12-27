using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Inventory;

// Sockets 與 Entry.Sockets 同序，附上魔石名稱、種類與加成；ContentOrder 是道具在內容清單的位置（從 0 起）；EggPlaceName 只有寵物蛋有值
public sealed record InventoryItem(
    InventoryEntry Entry, ItemDefinition Item, IReadOnlyList<SocketView> Sockets, int ContentOrder, string? EggPlaceName)
{
    public static InventoryItem From(InventoryEntry entry, IGameContent content, IReadOnlyDictionary<string, int> contentOrder)
    {
        var item = content.GetItem(entry.ItemId);
        return new(
            entry,
            item,
            entry.Sockets.Select(socket =>
            {
                var stone = content.GetItem(socket.StoneId);
                return new SocketView(socket, stone.Name, stone.Stone?.Kind, SocketBonus.Of(socket, stone));
            }).ToList(),
            contentOrder[item.Id],
            item.EggPlaceId is { } eggPlaceId ? content.GetPlace(eggPlaceId).Name : null);
    }
}

public sealed record SocketView(SocketedStone Socket, string StoneName, string? StoneKind, StatBonus Bonus);

// 背包只列出沒有裝備上的道具；每個分類都會列出，含空分類
public sealed record BagCategory(ItemCategory Category, int Capacity, IReadOnlyList<InventoryItem> Items);

// Quantity：補給欄為補給數量，其他欄為 1
// Active：需求不足的裝備留在身上但失效；補給欄一律 true
public sealed record EquippedItem(EquipmentSlot Slot, InventoryItem Item, int Quantity, bool Active);

// JobDamage、CombatWeights、JobBonuses：目前職業的傷害設定、戰鬥能力權重與補正；LevelBonuses：所有職業已達到的熟練度獎勵；
// 讓背包畫面預覽換裝後的戰鬥數值與需求；Bonus 只算有效的裝備
public sealed record InventoryView(
    IReadOnlyList<BagCategory> Bag,
    IReadOnlyList<EquippedItem> Equipped,
    EquipmentBonus Bonus,
    JobDamage JobDamage,
    CombatWeights CombatWeights,
    IReadOnlyList<JobBonus> JobBonuses,
    IReadOnlyList<JobBonus> LevelBonuses);
