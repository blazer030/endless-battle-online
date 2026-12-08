using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Equipment;

// SupplyQuantity 是補給欄裝備的數量；沒裝備補給時為 0
public sealed record Loadout(IReadOnlyDictionary<EquipmentSlot, InventoryEntry> Equipped, int SupplyQuantity)
{
    // 放進某一欄（取代原本那件）後的裝備
    public Loadout With(EquipmentSlot slot, InventoryEntry entry) =>
        this with { Equipped = new Dictionary<EquipmentSlot, InventoryEntry>(Equipped) { [slot] = entry } };

    public Loadout Without(EquipmentSlot slot) =>
        this with { Equipped = Equipped.Where(pair => pair.Key != slot).ToDictionary(pair => pair.Key, pair => pair.Value) };
}
