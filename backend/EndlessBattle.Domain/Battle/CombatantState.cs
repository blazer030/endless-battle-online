using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Battle;

// 戰鬥中一方的狀態；Strength／Intelligence 是有效值（裸點 + 裝備），供戰神之怒與治癒計算。
// PhysicalDamage／MagicDamage 是那一份的上下限，null 代表不打那一種
public sealed record CombatantState(
    int HealthPoints,
    int MaxHealthPoints,
    int ManaPoints,
    int MaxManaPoints,
    DamageRange? PhysicalDamage,
    DamageRange? MagicDamage,
    int PhysicalArmor,
    int MagicArmor,
    int Agility,
    int Spirit,
    int Element,
    int Strength,
    int Intelligence,
    int Level = 0)
{
    // 怪物資料可以直接填命中、迴避；沒填時（以及玩家）就是敏捷，技能改了敏捷也跟著變
    public int? FixedHit { get; init; }

    public int? FixedEvasion { get; init; }

    public int Hit => FixedHit ?? Agility;

    public int Evasion => FixedEvasion ?? Agility;

    public int ArmorPenetration { get; init; }

    // 怪物每場都從滿 HP／SP 開始；兩份的上限是資料的物理、魔法傷害，下限照穩定度
    public static CombatantState From(MonsterDefinition monster)
    {
        var stability = monster.Stability ?? CombatFormulas.DefaultMonsterStability;
        return new CombatantState(
            HealthPoints: monster.HealthPoints,
            MaxHealthPoints: monster.HealthPoints,
            ManaPoints: monster.ManaPoints,
            MaxManaPoints: monster.ManaPoints,
            PhysicalDamage: CombatFormulas.Range(monster.Attack, stability),
            MagicDamage: CombatFormulas.Range(monster.MagicAttack, stability),
            PhysicalArmor: monster.Defense,
            MagicArmor: monster.MagicDefense,
            Agility: monster.Agility,
            Spirit: monster.Spirit,
            Element: monster.Element,
            Strength: monster.Strength,
            Intelligence: monster.Intelligence,
            Level: monster.Level)
        {
            FixedHit = monster.Hit,
            FixedEvasion = monster.Evasion,
            ArmorPenetration = monster.ArmorPenetration ?? 0,
        };
    }

    public int PhysicalMaximum => PhysicalDamage?.Maximum ?? 0;

    public int MagicMaximum => MagicDamage?.Maximum ?? 0;
}
