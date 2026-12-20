using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Battle;

// Level 已依技能書與內容上限整理好；主動技能的發動率取 Skill.LevelAt(Level).Chance
public sealed record EquippedSkill(SkillDefinition Skill, int Level, int Slot);

// 生效中技能對這一回合的修正；全部預設值等於沒有技能
public sealed record BattleModifiers(
    double PhysicalDamage = 1,
    double MagicDamage = 1,
    double PhysicalArmor = 1,
    double MagicArmor = 1,
    int FlatPhysicalDamage = 0,
    int HitRate = 0,
    double CritChanceBonus = 0,
    int BonusDamage = 0,
    double PhysicalTaken = 1,
    int PhysicalHits = 1,
    int MagicHits = 1,
    int StunChance = 0,
    int FlatMagicDamage = 0,
    int FlatPhysicalArmor = 0,
    int FlatMagicArmor = 0,
    double EnemyPhysicalDamage = 1,
    double EnemyMagicDamage = 1,
    int PhysicalBonusDamage = 0,
    int MagicBonusDamage = 0,
    double EnemyPhysicalArmor = 1,
    double EnemyMagicArmor = 1,
    int EnemyFlatPhysicalDamage = 0,
    int EnemyFlatMagicDamage = 0,
    int EnemyFlatPhysicalArmor = 0,
    int EnemyFlatMagicArmor = 0,
    int EnemyHitRate = 0,
    double MagicCritChanceBonus = 0,
    double PhysicalCriticalDamageBonus = 0,
    double MagicCriticalDamageBonus = 0,
    int EscapeBonus = 0,
    double MagicTaken = 1,
    int? AttackElement = null,
    int? DefenseElement = null,
    double ElementAdvantagePercent = 0,
    double DamageOverTimePercent = 0,
    bool DamageOverTimeCritical = false,
    double SkillActivationChance = 1,
    double EnemySkillActivationChance = 1)
{
    // 常駐的無視護甲：自己每一下攻擊無視對手護甲的百分比（和出手調整的 IgnoreArmor 相加、最多 100）
    public double ArmorIgnorePercent { get; init; }

    // 單次傷害上限（最大 HP 的百分比），有好幾個時取最低；null 是沒有上限（規格 skill-effects「Capping the damage of a single blow」）
    public double? DamageCapPercent { get; init; }

    // 改用另一種護甲：受到物理類型的一份改用魔法護甲、受到魔法類型的一份改用物理護甲（規格 skill-effects「Taking damage on the other armor」）
    public bool PhysicalOnMagicArmor { get; init; }

    public bool MagicOnPhysicalArmor { get; init; }

    // 傷害改扣 SP 的百分比，好幾個時相加（用的時候最多 99）（規格 skill-effects「Taking a share of damage from SP」）
    public double DamageToSkillPointsPercent { get; init; }

    // 對手的暴擊傷害加減（百分點），加在對手那一面的暴擊傷害上（規格 skill-effects「Lowering the opponent's critical damage」）
    public double EnemyPhysicalCriticalDamageBonus { get; init; }

    public double EnemyMagicCriticalDamageBonus { get; init; }

    // 迴避觸發的必定命中、必定暴擊生效中：自己這一次行動的每一下照出手調整 AlwaysHit、AlwaysCritical（寵物不算）
    public bool GuaranteedHit { get; init; }

    public bool GuaranteedCritical { get; init; }

    // 技能對自己與對手八個戰鬥值的百分比與固定值
    public RatingPercents RatingPercent { get; init; } = RatingPercents.Zero;

    public BattleRatings RatingAmount { get; init; } = BattleRatings.Zero;

    public RatingPercents EnemyRatingPercent { get; init; } = RatingPercents.Zero;

    public BattleRatings EnemyRatingAmount { get; init; } = BattleRatings.Zero;

    // 倍率為 1 時數值完全不變；護甲可以被減到負的。技能不改能力值，戰鬥值的增減累加到狀態上，由狀態算出（最低 0）
    public CombatantState ApplyToCaster(CombatantState caster) => caster with
    {
        PhysicalDamage = caster.PhysicalDamage?.Scale(this.PhysicalDamage).AddToMaximum(FlatPhysicalDamage, caster.Stability),
        MagicDamage = caster.MagicDamage?.Scale(this.MagicDamage).AddToMaximum(FlatMagicDamage, caster.Stability),
        PhysicalArmor = CombatFormulas.ScaleArmor(caster.PhysicalArmor, this.PhysicalArmor) + FlatPhysicalArmor,
        MagicArmor = CombatFormulas.ScaleArmor(caster.MagicArmor, this.MagicArmor) + FlatMagicArmor,
        RatingPercent = caster.RatingPercent + RatingPercent,
        RatingAmount = caster.RatingAmount + RatingAmount,
    };

    public CombatantState ApplyToOpponent(CombatantState opponent) => opponent with
    {
        PhysicalDamage = opponent.PhysicalDamage?.Scale(EnemyPhysicalDamage).AddToMaximum(EnemyFlatPhysicalDamage, opponent.Stability),
        MagicDamage = opponent.MagicDamage?.Scale(EnemyMagicDamage).AddToMaximum(EnemyFlatMagicDamage, opponent.Stability),
        PhysicalArmor = CombatFormulas.ScaleArmor(opponent.PhysicalArmor, EnemyPhysicalArmor) + EnemyFlatPhysicalArmor,
        MagicArmor = CombatFormulas.ScaleArmor(opponent.MagicArmor, EnemyMagicArmor) + EnemyFlatMagicArmor,
        RatingPercent = opponent.RatingPercent + EnemyRatingPercent,
        RatingAmount = opponent.RatingAmount + EnemyRatingAmount,
    };

    // 施放者受到的物理傷害；原本有傷害時減免後至少 1
    public int PhysicalDamageTaken(int damage) => DamageTaken(AttackKind.Physical, damage);

    // 施放者受到的傷害，依攻擊方式套用減傷；原本有傷害時減免後至少 1
    public int DamageTaken(AttackKind kind, int damage) =>
        damage > 0 ? Math.Max(1, Round(damage * (kind == AttackKind.Physical ? PhysicalTaken : MagicTaken))) : damage;

    // 施放者這一次受到的傷害套上單次傷害上限：最大 HP × 百分比（四捨五入、至少 1）
    public int Capped(int damage, int maxHealthPoints) => DamageCapOf(maxHealthPoints) is { } cap ? Math.Min(damage, cap) : damage;

    // 施放者受到這一類型的一份時用哪一種護甲值；holder 是已套用修正的施放者。真實傷害不過護甲，不會問到這裡
    public int ArmorAgainst(DamageType damageType, CombatantState holder) => damageType switch
    {
        DamageType.Physical => PhysicalOnMagicArmor ? holder.MagicArmor : holder.PhysicalArmor,
        DamageType.Magic => MagicOnPhysicalArmor ? holder.PhysicalArmor : holder.MagicArmor,
        _ => throw new ArgumentOutOfRangeException(nameof(damageType), damageType, "真實傷害不過護甲"),
    };

    // 一次傷害改扣的 SP：傷害 × 百分比（最多 99）無條件捨去，最多到 skillPoints；傷害 1 以上時扣 HP 的那一份至少 1
    public int SkillPointsShareOf(int damage, int skillPoints) =>
        damage > 0 && DamageToSkillPointsPercent > 0
            ? Math.Clamp((int)Math.Floor(damage * Math.Min(99, DamageToSkillPointsPercent) / 100 + 1e-9), 0, skillPoints)
            : 0;

    public int? DamageCapOf(int maxHealthPoints) =>
        DamageCapPercent is { } percent ? Math.Max(1, Round(maxHealthPoints * percent / 100)) : null;

    // 施放者出手時的攻擊屬性、被攻擊時的防禦屬性（魔劍、魔盾）；沒有轉換時用本身的屬性
    public CombatantState AttackingAs(CombatantState caster) => AttackElement is { } element ? caster with { Element = element } : caster;

    public CombatantState DefendingAs(CombatantState caster) => DefenseElement is { } element ? caster with { Element = element } : caster;

    // 施放者這一下的暴擊率加成與暴擊傷害加成（都是百分點），依攻擊方式
    public double CriticalChanceFor(AttackKind kind) => kind == AttackKind.Physical ? CritChanceBonus : MagicCritChanceBonus;

    public double CriticalDamageFor(AttackKind kind) => kind == AttackKind.Physical ? PhysicalCriticalDamageBonus : MagicCriticalDamageBonus;

    // 施放者讓對手這一面的暴擊傷害加減的百分點
    public double EnemyCriticalDamageFor(AttackKind kind) => kind == AttackKind.Physical ? EnemyPhysicalCriticalDamageBonus : EnemyMagicCriticalDamageBonus;

    // 這一份的連打下數
    public int HitsOf(AttackKind kind) => kind == AttackKind.Physical ? PhysicalHits : MagicHits;

    // 施放者這一份專屬的追加傷害（不含不分種類的 BonusDamage）
    public int PartBonusDamage(AttackKind kind) => kind == AttackKind.Physical ? PhysicalBonusDamage : MagicBonusDamage;

    internal static int Round(double value) => (int)Math.Round(value, MidpointRounding.AwayFromZero);

    private static int Scale(int value, double multiplier) => Round(value * multiplier);
}
