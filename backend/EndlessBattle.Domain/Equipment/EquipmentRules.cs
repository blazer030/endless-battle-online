using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Equipment;

public static class EquipmentRules
{
    // 原因代碼：NOT_EQUIPMENT、JOB_MISMATCH、STAT_TOO_LOW:<stat>。能力需求比「裸點＋其他有效裝備的加成，再套職業補正」，
    // 這件自己的加成（本體、精鍊、魔石）不算，所以 otherEquipment 不能含這件。欄位由分類決定，不會放錯欄
    public static IReadOnlyList<string> CanEquip(
        Character character, IReadOnlyList<JobBonus> jobBonuses, IReadOnlyList<JobBonus> levelBonuses, StatBonus otherEquipment, ItemDefinition item)
    {
        if (!item.IsEquipment)
        {
            return [ErrorCodes.NotEquipment];
        }

        var reasons = new List<string>();
        if (item.JobId is not null && item.JobId != character.JobId)
        {
            reasons.Add(ErrorCodes.JobMismatch);
        }

        var bare = JobBonusRules.Stats(otherEquipment.AddTo(character.Base), jobBonuses, levelBonuses);
        var required = item.Requires;
        foreach (var (stat, have, need) in new[]
                 {
                     (BaseStat.Strength, bare.Strength, required.Strength),
                     (BaseStat.Intelligence, bare.Intelligence, required.Intelligence),
                     (BaseStat.Agility, bare.Agility, required.Agility),
                     (BaseStat.Spirit, bare.Spirit, required.Spirit),
                 })
        {
            if (have < need)
            {
                reasons.Add(BaseStatCode.StatTooLow(stat));
            }
        }

        return reasons;
    }

    // 放進它的欄位、取代原本那件之後，這件會失效就不能穿；回傳它不合的原因。穿脫讓別件失效不擋
    public static IReadOnlyList<string> CanEquip(
        Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses, Loadout loadout, InventoryEntry entry, Func<string, ItemDefinition?> items)
    {
        var item = items(entry.ItemId) ?? throw new InvalidOperationException($"要穿的 {entry.ItemId} 不在內容裡");
        if (!item.IsEquipment)
        {
            return [ErrorCodes.NotEquipment];
        }

        var slot = SlotOf(item.Category);
        return EquipmentBonusCalculator.InactiveReasons(character, job, levelBonuses, loadout.With(slot, entry), items).GetValueOrDefault(slot) ?? [];
    }

    public static EquipmentSlot SlotOf(ItemCategory category) => category switch
    {
        ItemCategory.Weapon => EquipmentSlot.Weapon,
        ItemCategory.Head => EquipmentSlot.Head,
        ItemCategory.Body => EquipmentSlot.Body,
        ItemCategory.Hand => EquipmentSlot.Hand,
        ItemCategory.Foot => EquipmentSlot.Foot,
        ItemCategory.Accessory => EquipmentSlot.Accessory,
        _ => throw new ArgumentOutOfRangeException(nameof(category), category, "不是裝備分類"),
    };
}
