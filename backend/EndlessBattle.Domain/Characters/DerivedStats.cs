using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Domain.Characters;

// 兩份傷害是上下限，null 代表職業不打那一種
public sealed record DerivedStats(
    DamageRange? PhysicalDamage,
    DamageRange? MagicDamage,
    int PhysicalArmor,
    int MagicArmor,
    int Hit,
    int Evasion,
    int ArmorPenetration,
    int MaxHealthPoints,
    int MaxManaPoints)
{
    public static DerivedStats From(Character character, JobDamage job) => From(character, job, EquipmentBonus.Zero);

    // 傷害照職業的傷害設定算；護甲、穿甲只看裝備；命中、迴避＝有效敏捷；HP 上限＝基礎上限＋裝備，SP 上限＝基礎上限
    public static DerivedStats From(Character character, JobDamage job, EquipmentBonus equipment)
    {
        var total = equipment.Effective(character.Base);
        var bonus = equipment.Total;
        var damage = CombatFormulas.Damage(total, job, bonus.Attack, bonus.MagicAttack);
        return new DerivedStats(
            PhysicalDamage: damage.Physical,
            MagicDamage: damage.Magic,
            PhysicalArmor: bonus.Defense,
            MagicArmor: bonus.MagicDefense,
            Hit: total.Agility,
            Evasion: total.Agility,
            ArmorPenetration: bonus.ArmorPenetration,
            MaxHealthPoints: MaxHealthPointsOf(character, equipment),
            MaxManaPoints: character.BaseMaxManaPoints);
    }

    public static int MaxHealthPointsOf(Character character, EquipmentBonus equipment) =>
        character.BaseMaxHealthPoints + equipment.Total.MaxHealthPoints;

    // 與 PHP round 相同：.5 遠離零進位
    public static int RoundLikePhp(double value) => (int)Math.Round(value, MidpointRounding.AwayFromZero);
}
