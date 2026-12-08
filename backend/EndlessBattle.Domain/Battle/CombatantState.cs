using EndlessBattle.Domain.Characters;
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
    // 八個戰鬥值＝能力×係數＋裝備加成（RatingBonus）；技能改了敏捷、精神也跟著變。怪物資料直接填的值（Fixed…）蓋過算出來的值、不受技能影響
    public int? FixedHit { get; init; }

    public int? FixedEvasion { get; init; }

    public int? FixedPhysicalCritical { get; init; }

    public int? FixedMagicCritical { get; init; }

    public int? FixedPhysicalCriticalResistance { get; init; }

    public int? FixedMagicCriticalResistance { get; init; }

    public int? FixedMagicResistance { get; init; }

    public int? FixedStatusResistance { get; init; }

    public BattleRatings RatingBonus { get; init; } = BattleRatings.Zero;

    private BattleRatings Ratings => BattleRatings.FromStats(new BaseStats(Strength, Intelligence, Agility, Spirit), CombatWeights.Default) + RatingBonus;

    // 參戰時戰鬥值最低 0
    private static int Floor(int rating) => Math.Max(0, rating);

    public int Hit => Floor(FixedHit ?? Ratings.Hit);

    public int Evasion => Floor(FixedEvasion ?? Ratings.Evasion);

    public int PhysicalCritical => Floor(FixedPhysicalCritical ?? Ratings.PhysicalCritical);

    public int PhysicalCriticalResistance => Floor(FixedPhysicalCriticalResistance ?? Ratings.PhysicalCriticalResistance);

    public int MagicCritical => Floor(FixedMagicCritical ?? Ratings.MagicCritical);

    public int MagicCriticalResistance => Floor(FixedMagicCriticalResistance ?? Ratings.MagicCriticalResistance);

    public int MagicResistance => Floor(FixedMagicResistance ?? Ratings.MagicResistance);

    public int StatusResistance => Floor(FixedStatusResistance ?? Ratings.StatusResistance);

    // 攻方那一邊的精神值：只用在魔法抵抗與異常狀態抵抗的分母，裝備與怪物資料都不能加
    public int SpiritRating => CombatFormulas.RatingOf(Spirit);

    public int ArmorPenetration { get; init; }

    // 技能的固定值加在上限後，下限＝上限×穩定度；直接建立的狀態沒有浮動
    public int Stability { get; init; } = 100;

    // 不分種類的追加傷害照兩個加乘的比例分給兩份
    public double PhysicalMultiplier { get; init; } = 1;

    public double MagicMultiplier { get; init; } = 1;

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
            FixedPhysicalCritical = monster.PhysicalCritical,
            FixedMagicCritical = monster.MagicCritical,
            FixedPhysicalCriticalResistance = monster.PhysicalCriticalResistance,
            FixedMagicCriticalResistance = monster.MagicCriticalResistance,
            FixedMagicResistance = monster.MagicResistance,
            FixedStatusResistance = monster.StatusResistance,
            ArmorPenetration = monster.ArmorPenetration ?? 0,
            Stability = stability,
        };
    }

    public int PhysicalMaximum => PhysicalDamage?.Maximum ?? 0;

    public int MagicMaximum => MagicDamage?.Maximum ?? 0;
}
