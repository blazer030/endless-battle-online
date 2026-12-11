using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Domain.Characters;

public static class CombatBridge
{
    public static CombatantState ToCombatant(Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses) =>
        ToCombatant(character, job, levelBonuses, EquipmentBonus.Zero);

    // 能力一律用補正後的值（裸點＋裝備，再套職業補正）；攻擊屬性就是角色屬性。
    // 卸下加 HP 上限的裝備後存檔的 HealthPoints 可能超過新上限，這裡夾回，戰鬥與顯示都從這裡取
    public static CombatantState ToCombatant(Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses, EquipmentBonus equipment)
    {
        var derived = DerivedStats.From(character, job, levelBonuses, equipment);
        var total = derived.Stats;
        return new CombatantState(
            HealthPoints: Math.Min(character.HealthPoints, derived.MaxHealthPoints),
            MaxHealthPoints: derived.MaxHealthPoints,
            ManaPoints: Math.Min(character.ManaPoints, derived.MaxManaPoints),
            MaxManaPoints: derived.MaxManaPoints,
            PhysicalDamage: derived.PhysicalDamage,
            MagicDamage: derived.MagicDamage,
            PhysicalArmor: derived.PhysicalArmor,
            MagicArmor: derived.MagicArmor,
            Agility: total.Agility,
            Spirit: total.Spirit,
            Element: character.Element,
            Strength: total.Strength,
            Intelligence: total.Intelligence,
            Level: character.Level)
        {
            ArmorPenetration = derived.ArmorPenetration,
            // 進戰鬥時的戰鬥值已含現職權重、裝備加成與補正
            EntryRatings = derived.Ratings,
            PhysicalCriticalDamage = derived.PhysicalCriticalDamage,
            MagicCriticalDamage = derived.MagicCriticalDamage,
            Stability = job.Damage.Stability,
            PhysicalMultiplier = job.Damage.PhysicalMultiplier,
            MagicMultiplier = job.Damage.MagicMultiplier,
            NormalAttack = job.Damage.NormalAttack,
        };
    }
}
