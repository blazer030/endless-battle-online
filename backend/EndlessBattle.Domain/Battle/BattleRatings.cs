using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Battle;

// 八個戰鬥值；裝備加成與角色的總值都用這個形狀
public sealed record BattleRatings(
    int Hit,
    int Evasion,
    int PhysicalCritical,
    int MagicCritical,
    int PhysicalCriticalResistance,
    int MagicCriticalResistance,
    int MagicResistance,
    int StatusResistance)
{
    public static BattleRatings Zero { get; } = new(0, 0, 0, 0, 0, 0, 0, 0);

    // 八個戰鬥值的目標，照這個型別的欄位順序
    public static IReadOnlyList<JobBonusTarget> Targets { get; } =
    [
        JobBonusTarget.Hit, JobBonusTarget.Evasion, JobBonusTarget.PhysicalCritical, JobBonusTarget.MagicCritical,
        JobBonusTarget.PhysicalCriticalResistance, JobBonusTarget.MagicCriticalResistance, JobBonusTarget.MagicResistance, JobBonusTarget.StatusResistance,
    ];

    // 命中、迴避、物理暴擊、物理暴擊抵抗看敏捷，其餘四個看精神
    public static BaseStat SourceOf(JobBonusTarget target) => target switch
    {
        JobBonusTarget.Hit or JobBonusTarget.Evasion or JobBonusTarget.PhysicalCritical or JobBonusTarget.PhysicalCriticalResistance => BaseStat.Agility,
        JobBonusTarget.MagicCritical or JobBonusTarget.MagicCriticalResistance or JobBonusTarget.MagicResistance or JobBonusTarget.StatusResistance => BaseStat.Spirit,
        _ => throw new ArgumentOutOfRangeException(nameof(target), target, "不是戰鬥值"),
    };

    // 每個戰鬥值＝四項能力各乘權重的和，整個和四捨五入一次；不乘係數
    public static BattleRatings FromStats(BaseStats stats, CombatWeights weights)
    {
        int Rating(StatWeights weight) => DerivedStats.RoundLikePhp(
            stats.Strength * weight.Strength + stats.Intelligence * weight.Intelligence + stats.Agility * weight.Agility + stats.Spirit * weight.Spirit);
        return new BattleRatings(
            Rating(weights.Hit),
            Rating(weights.Evasion),
            Rating(weights.PhysicalCritical),
            Rating(weights.MagicCritical),
            Rating(weights.PhysicalCriticalResistance),
            Rating(weights.MagicCriticalResistance),
            Rating(weights.MagicResistance),
            Rating(weights.StatusResistance));
    }

    public int Of(JobBonusTarget target) => target switch
    {
        JobBonusTarget.Hit => Hit,
        JobBonusTarget.Evasion => Evasion,
        JobBonusTarget.PhysicalCritical => PhysicalCritical,
        JobBonusTarget.MagicCritical => MagicCritical,
        JobBonusTarget.PhysicalCriticalResistance => PhysicalCriticalResistance,
        JobBonusTarget.MagicCriticalResistance => MagicCriticalResistance,
        JobBonusTarget.MagicResistance => MagicResistance,
        JobBonusTarget.StatusResistance => StatusResistance,
        _ => throw new ArgumentOutOfRangeException(nameof(target), target, "不是戰鬥值"),
    };

    // 只改一個戰鬥值
    public BattleRatings Add(JobBonusTarget target, int value) => target switch
    {
        JobBonusTarget.Hit => this with { Hit = Hit + value },
        JobBonusTarget.Evasion => this with { Evasion = Evasion + value },
        JobBonusTarget.PhysicalCritical => this with { PhysicalCritical = PhysicalCritical + value },
        JobBonusTarget.MagicCritical => this with { MagicCritical = MagicCritical + value },
        JobBonusTarget.PhysicalCriticalResistance => this with { PhysicalCriticalResistance = PhysicalCriticalResistance + value },
        JobBonusTarget.MagicCriticalResistance => this with { MagicCriticalResistance = MagicCriticalResistance + value },
        JobBonusTarget.MagicResistance => this with { MagicResistance = MagicResistance + value },
        JobBonusTarget.StatusResistance => this with { StatusResistance = StatusResistance + value },
        _ => throw new ArgumentOutOfRangeException(nameof(target), target, "不是戰鬥值"),
    };

    public static BattleRatings operator -(BattleRatings left, BattleRatings right) => new(
        left.Hit - right.Hit,
        left.Evasion - right.Evasion,
        left.PhysicalCritical - right.PhysicalCritical,
        left.MagicCritical - right.MagicCritical,
        left.PhysicalCriticalResistance - right.PhysicalCriticalResistance,
        left.MagicCriticalResistance - right.MagicCriticalResistance,
        left.MagicResistance - right.MagicResistance,
        left.StatusResistance - right.StatusResistance);

    public static BattleRatings operator +(BattleRatings left, BattleRatings right) => new(
        left.Hit + right.Hit,
        left.Evasion + right.Evasion,
        left.PhysicalCritical + right.PhysicalCritical,
        left.MagicCritical + right.MagicCritical,
        left.PhysicalCriticalResistance + right.PhysicalCriticalResistance,
        left.MagicCriticalResistance + right.MagicCriticalResistance,
        left.MagicResistance + right.MagicResistance,
        left.StatusResistance + right.StatusResistance);
}
