using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Equipment;

// 六格裡有效裝備的本體、魔石與精鍊加成總和；補給欄不計
public sealed record EquipmentBonus(StatBonus Total)
{
    public static EquipmentBonus Zero { get; } = new(StatBonus.Zero);

    // 四項有效值 = 裸點 + 加成
    public BaseStats Effective(BaseStats baseStats) => Total.AddTo(baseStats);
}

public static class EquipmentBonusCalculator
{
    // 只算有效的裝備；失效的不給任何加成（本體、精鍊、魔石）
    public static EquipmentBonus Sum(Character character, JobDefinition job, Loadout loadout, Func<string, ItemDefinition> items)
    {
        var inactive = InactiveSlots(character, job, loadout, items);
        return new EquipmentBonus(Worn(loadout, items)
            .Where(worn => !inactive.Contains(worn.Slot))
            .Aggregate(StatBonus.Zero, (total, worn) => total + worn.Bonus));
    }

    // 先當全部有效，把職業限制或能力需求不合的全部標成失效，再用剩下有效的重新檢查，直到沒有變化；
    // 每輪至少少一件，最多六輪。結果跟穿上的先後無關，失效狀態不存，每次用到時算
    public static IReadOnlySet<EquipmentSlot> InactiveSlots(Character character, JobDefinition job, Loadout loadout, Func<string, ItemDefinition> items)
    {
        var worn = Worn(loadout, items);
        var active = worn.ToList();
        while (true)
        {
            var failing = active
                .Where(candidate => EquipmentRules.CanEquip(
                    character,
                    job.Bonuses,
                    active.Where(other => other.Slot != candidate.Slot).Aggregate(StatBonus.Zero, (total, other) => total + other.Bonus),
                    candidate.Item).Count > 0)
                .ToList();
            if (failing.Count == 0)
            {
                return worn.Select(item => item.Slot).Except(active.Select(item => item.Slot)).ToHashSet();
            }

            active = active.Except(failing).ToList();
        }
    }

    // 補給欄以外的每件裝備與它的加成：本體＋精鍊＋各孔魔石
    private static List<WornItem> Worn(Loadout loadout, Func<string, ItemDefinition> items) =>
        loadout.Equipped
            .Where(pair => pair.Key != EquipmentSlot.Supply)
            .Select(pair =>
            {
                var item = items(pair.Value.ItemId);
                var bonus = pair.Value.Sockets.Aggregate(item.Bonus + pair.Value.RefineBonus, (total, socket) => total + socket.Rolled);
                return new WornItem(pair.Key, item, bonus);
            })
            .ToList();

    private sealed record WornItem(EquipmentSlot Slot, ItemDefinition Item, StatBonus Bonus);
}
