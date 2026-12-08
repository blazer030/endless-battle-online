using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Battle;

// 技能對八個戰鬥值的百分比增減，同一個戰鬥值的百分比相加
public sealed record RatingPercents(
    double Hit,
    double Evasion,
    double PhysicalCritical,
    double MagicCritical,
    double PhysicalCriticalResistance,
    double MagicCriticalResistance,
    double MagicResistance,
    double StatusResistance)
{
    public static RatingPercents Zero { get; } = new(0, 0, 0, 0, 0, 0, 0, 0);

    public double Of(JobBonusTarget target) => target switch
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

    public RatingPercents Add(JobBonusTarget target, double value) => target switch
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

    public static RatingPercents operator +(RatingPercents left, RatingPercents right) => new(
        left.Hit + right.Hit,
        left.Evasion + right.Evasion,
        left.PhysicalCritical + right.PhysicalCritical,
        left.MagicCritical + right.MagicCritical,
        left.PhysicalCriticalResistance + right.PhysicalCriticalResistance,
        left.MagicCriticalResistance + right.MagicCriticalResistance,
        left.MagicResistance + right.MagicResistance,
        left.StatusResistance + right.StatusResistance);
}
