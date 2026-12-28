using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Tests.Support;

// 應用層測試用：與 EquipmentRepository 一致，讀取時帶出背包道具的最新內容；不檢查同一件道具是否佔了兩欄
public sealed class InMemoryEquipmentRepository : IEquipmentRepository, IRestorableRepository
{
    private readonly InMemoryInventoryRepository inventory;
    private readonly Dictionary<(long CharacterId, EquipmentSlot Slot), long> slots = [];

    public InMemoryEquipmentRepository(InMemoryInventoryRepository inventory)
    {
        this.inventory = inventory;
        inventory.IsEquipped = id => slots.ContainsValue(id);
    }

    public Task<Loadout> GetAsync(long characterId, CancellationToken cancellationToken)
    {
        var own = slots.Where(slot => slot.Key.CharacterId == characterId).ToList();
        var equipped = own.ToDictionary(slot => slot.Key.Slot, slot => inventory.Find(characterId, slot.Value));
        return Task.FromResult(new Loadout(equipped));
    }

    public Task SetSlotAsync(long characterId, EquipmentSlot slot, long? inventoryId, CancellationToken cancellationToken)
    {
        if (inventoryId is null)
        {
            slots.Remove((characterId, slot));
            return Task.CompletedTask;
        }

        inventory.Find(characterId, inventoryId.Value);
        slots[(characterId, slot)] = inventoryId.Value;
        return Task.CompletedTask;
    }

    public Action Snapshot()
    {
        var saved = new Dictionary<(long CharacterId, EquipmentSlot Slot), long>(slots);
        return () =>
        {
            slots.Clear();
            foreach (var (key, value) in saved)
            {
                slots[key] = value;
            }
        };
    }
}
