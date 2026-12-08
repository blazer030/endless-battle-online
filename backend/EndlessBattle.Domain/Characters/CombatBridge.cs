using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Domain.Characters;

public static class CombatBridge
{
    public static CombatantState ToCombatant(Character character, JobDefinition job) => ToCombatant(character, job, EquipmentBonus.Zero);

    // 能力一律用有效值（裸點 + 裝備）；攻擊屬性就是角色屬性。
    // 卸下加 HP 上限的裝備後存檔的 HealthPoints 可能超過新上限，這裡夾回，戰鬥與顯示都從這裡取
    public static CombatantState ToCombatant(Character character, JobDefinition job, EquipmentBonus equipment)
    {
        var total = equipment.Effective(character.Base);
        var derived = DerivedStats.From(character, job, equipment);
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
            RatingBonus = equipment.Total.Ratings,
            Stability = job.Damage.Stability,
            PhysicalMultiplier = job.Damage.PhysicalMultiplier,
            MagicMultiplier = job.Damage.MagicMultiplier,
        };
    }
}
