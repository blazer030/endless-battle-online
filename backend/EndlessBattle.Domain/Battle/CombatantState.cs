using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;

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
    // 進戰鬥時的八個戰鬥值：角色是 DerivedStats 算好的值，怪物是資料填的值、沒填的用預設權重；
    // 直接建立的狀態沒給時用四項能力乘預設權重。能力在一場戰鬥裡不變，所以這就是整場的起點
    public BattleRatings? EntryRatings { get; init; }

    // 技能對戰鬥值的增減：同一個戰鬥值的百分比相加、乘在進戰鬥時的值上，再加固定值
    public RatingPercents RatingPercent { get; init; } = RatingPercents.Zero;

    public BattleRatings RatingAmount { get; init; } = BattleRatings.Zero;

    private BattleRatings Entry => EntryRatings ?? BattleRatings.FromStats(new BaseStats(Strength, Intelligence, Agility, Spirit), CombatWeights.Default);

    // 戰鬥值最低 0：進場的值與技能增減後的結果都是
    private int Rating(JobBonusTarget target) =>
        Math.Max(0, CombatFormulas.ScaleRating(Math.Max(0, Entry.Of(target)), RatingPercent.Of(target)) + RatingAmount.Of(target));

    public int Hit => Rating(JobBonusTarget.Hit);

    public int Evasion => Rating(JobBonusTarget.Evasion);

    public int PhysicalCritical => Rating(JobBonusTarget.PhysicalCritical);

    public int PhysicalCriticalResistance => Rating(JobBonusTarget.PhysicalCriticalResistance);

    public int MagicCritical => Rating(JobBonusTarget.MagicCritical);

    public int MagicCriticalResistance => Rating(JobBonusTarget.MagicCriticalResistance);

    public int MagicResistance => Rating(JobBonusTarget.MagicResistance);

    public int StatusResistance => Rating(JobBonusTarget.StatusResistance);

    public int ArmorPenetration { get; init; }

    // 暴擊傷害（百分比，不含技能）：角色是職業的值加固定值補正，怪物與直接建立的狀態是 150／130
    public int PhysicalCriticalDamage { get; init; } = CombatFormulas.PhysicalCriticalDamage;

    public int MagicCriticalDamage { get; init; } = CombatFormulas.MagicCriticalDamage;

    // 自己的技能造成的持續傷害多幾 %：角色的補正與等級獎勵（規格 job-bonuses），和技能的 DamageOverTimeBoost 相加；怪物與寵物是 0
    public double DamageOverTimePercent { get; init; }

    public int CriticalDamageOf(AttackKind kind) => kind == AttackKind.Physical ? PhysicalCriticalDamage : MagicCriticalDamage;

    // 技能的固定值加在上限後，下限＝上限×穩定度；直接建立的狀態沒有浮動
    public int Stability { get; init; } = 100;

    // 普通攻擊打哪一面：角色照職業；怪物與直接建立的狀態是 null，玩家這一方打有傷害數字的面
    public NormalAttack? NormalAttack { get; init; }

    // 不分種類的追加傷害照職業兩組權重合計的比例分給兩份
    public double PhysicalWeightTotal { get; init; } = 1;

    public double MagicWeightTotal { get; init; } = 1;

    // 怪物每場都從滿 HP／SP 開始；兩份的上限是資料的物理、魔法傷害，下限照穩定度。
    // monster 是放大到 level 後的樣子；level 給依等級成長的技能用
    public static CombatantState From(MonsterDefinition monster, int level = MonsterLevel.MinimumLevel)
    {
        var stability = monster.Stability ?? CombatFormulas.DefaultMonsterStability;
        return new CombatantState(
            HealthPoints: Whole(monster.HealthPoints),
            MaxHealthPoints: Whole(monster.HealthPoints),
            ManaPoints: Whole(monster.ManaPoints),
            MaxManaPoints: Whole(monster.ManaPoints),
            PhysicalDamage: CombatFormulas.Range(Whole(monster.Attack), stability),
            MagicDamage: CombatFormulas.Range(Whole(monster.MagicAttack), stability),
            PhysicalArmor: Whole(monster.Defense),
            MagicArmor: Whole(monster.MagicDefense),
            Agility: Whole(monster.Agility),
            Spirit: Whole(monster.Spirit),
            Element: monster.Element,
            Strength: Whole(monster.Strength),
            Intelligence: Whole(monster.Intelligence),
            Level: level)
        {
            EntryRatings = MonsterRatings(monster),
            ArmorPenetration = monster.ArmorPenetration ?? 0,
            Stability = stability,
        };
    }

    // 小數只活到放大那一步；還有小數代表漏了 MonsterLevel.AtLevel，寧可失敗也不默默捨去
    private static int Whole(decimal value) =>
        decimal.IsInteger(value) ? (int)value : throw new ArgumentException($"怪物的數值 {value} 還沒照等級放大", nameof(value));

    private static int? Whole(decimal? value) => value is { } given ? Whole(given) : null;

    // 怪物資料有填的戰鬥值直接用，沒填的用四項能力乘預設權重（CombatWeights.Default）
    private static BattleRatings MonsterRatings(MonsterDefinition monster)
    {
        var fromStats = BattleRatings.FromStats(
            new BaseStats(Whole(monster.Strength), Whole(monster.Intelligence), Whole(monster.Agility), Whole(monster.Spirit)), CombatWeights.Default);
        return new BattleRatings(
            Whole(monster.Hit) ?? fromStats.Hit,
            Whole(monster.Evasion) ?? fromStats.Evasion,
            Whole(monster.PhysicalCritical) ?? fromStats.PhysicalCritical,
            Whole(monster.MagicCritical) ?? fromStats.MagicCritical,
            Whole(monster.PhysicalCriticalResistance) ?? fromStats.PhysicalCriticalResistance,
            Whole(monster.MagicCriticalResistance) ?? fromStats.MagicCriticalResistance,
            Whole(monster.MagicResistance) ?? fromStats.MagicResistance,
            Whole(monster.StatusResistance) ?? fromStats.StatusResistance);
    }

    public int PhysicalMaximum => PhysicalDamage?.Maximum ?? 0;

    public int MagicMaximum => MagicDamage?.Maximum ?? 0;
}
