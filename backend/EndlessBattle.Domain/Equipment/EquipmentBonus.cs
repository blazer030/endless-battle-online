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

// items 找不到道具時回 null：魔石可能已經不在內容裡，裝備一定在（讀取存檔時就濾掉不在的）
public static class EquipmentBonusCalculator
{
    // 只算有效的裝備；失效的不給任何加成（本體、精鍊、魔石）
    public static EquipmentBonus Sum(
        Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses, Loadout loadout, Func<string, ItemDefinition?> items)
    {
        var inactive = InactiveSlots(character, job, levelBonuses, loadout, items);
        return new EquipmentBonus(Worn(loadout, items)
            .Where(worn => !inactive.Contains(worn.Slot))
            .Aggregate(StatBonus.Zero, (total, worn) => total + worn.Bonus));
    }

    // 戰鬥用的武器附帶技能：武器失效時沒有，恢復有效後的戰鬥照常
    public static WeaponSkillSpec? ActiveWeaponSkill(
        Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses, Loadout loadout, Func<string, ItemDefinition?> items) =>
        loadout.Equipped.TryGetValue(EquipmentSlot.Weapon, out var weapon) && !InactiveSlots(character, job, levelBonuses, loadout, items).Contains(EquipmentSlot.Weapon)
            ? items(weapon.ItemId)?.WeaponSkill
            : null;

    public static IReadOnlySet<EquipmentSlot> InactiveSlots(
        Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses, Loadout loadout, Func<string, ItemDefinition?> items) =>
        InactiveReasons(character, job, levelBonuses, loadout, items).Keys.ToHashSet();

    // 先當全部有效，把職業限制或能力需求不合的全部標成失效，再用剩下有效的重新檢查，直到沒有變化；
    // 每輪至少少一件，最多六輪。結果跟穿上的先後無關，失效狀態不存，每次用到時算。
    // 回傳每件失效裝備在被標成失效那一輪不合的原因
    public static IReadOnlyDictionary<EquipmentSlot, IReadOnlyList<string>> InactiveReasons(
        Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses, Loadout loadout, Func<string, ItemDefinition?> items)
    {
        var active = Worn(loadout, items);
        var inactive = new Dictionary<EquipmentSlot, IReadOnlyList<string>>();
        while (true)
        {
            var failing = active
                .Select(candidate => (candidate, reasons: EquipmentRules.CanEquip(
                    character,
                    job.Bonuses,
                    levelBonuses,
                    active.Where(other => other.Slot != candidate.Slot).Aggregate(StatBonus.Zero, (total, other) => total + other.Bonus),
                    candidate.Item)))
                .Where(check => check.reasons.Count > 0)
                .ToList();
            if (failing.Count == 0)
            {
                return inactive;
            }

            foreach (var (candidate, reasons) in failing)
            {
                inactive[candidate.Slot] = reasons;
            }

            active = active.Where(item => !inactive.ContainsKey(item.Slot)).ToList();
        }
    }

    // 補給欄以外的每件裝備與它的加成：本體＋精鍊＋各孔魔石
    private static List<WornItem> Worn(Loadout loadout, Func<string, ItemDefinition?> items) =>
        loadout.Equipped
            .Where(pair => pair.Key != EquipmentSlot.Supply)
            .Select(pair =>
            {
                var item = items(pair.Value.ItemId) ?? throw new InvalidOperationException($"身上的裝備 {pair.Value.ItemId} 不在內容裡");
                var bonus = pair.Value.Sockets.Aggregate(item.Bonus + pair.Value.RefineBonus, (total, socket) => total + SocketBonus.Of(socket, items(socket.StoneId)));
                return new WornItem(pair.Key, item, bonus);
            })
            .ToList();

    private sealed record WornItem(EquipmentSlot Slot, ItemDefinition Item, StatBonus Bonus);
}
