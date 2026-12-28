using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Adventure;

public static class SupplySlot
{
    // 補給欄只有補給品會喝（舊存檔留在補給欄的其他道具不喝）。補給門檻取自角色設定
    public static SupplyState? StateOf(Loadout equipped, AdventureSettings settings, IGameContent content)
    {
        if (!equipped.Equipped.TryGetValue(EquipmentSlot.Supply, out var entry))
        {
            return null;
        }

        var item = content.GetItem(entry.ItemId);
        return item.Consumable != ConsumableKind.Supply
            ? null
            : new SupplyState(item.Id, item.Name, item.SupplyHealthPoints, item.SupplyManaPoints, equipped.SupplyQuantity)
            {
                HealthPointsPercent = settings.PotionHealthPointsPercent,
                ManaPointsPercent = settings.PotionManaPointsPercent,
            };
    }
}
