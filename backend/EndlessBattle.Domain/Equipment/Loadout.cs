using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Equipment;

public sealed record Loadout(IReadOnlyDictionary<EquipmentSlot, InventoryEntry> Equipped)
{
    // 放進某一欄（取代原本那件）後的裝備
    public Loadout With(EquipmentSlot slot, InventoryEntry entry) =>
        this with { Equipped = new Dictionary<EquipmentSlot, InventoryEntry>(Equipped) { [slot] = entry } };

    public Loadout Without(EquipmentSlot slot) =>
        this with { Equipped = Equipped.Where(pair => pair.Key != slot).ToDictionary(pair => pair.Key, pair => pair.Value) };
}
