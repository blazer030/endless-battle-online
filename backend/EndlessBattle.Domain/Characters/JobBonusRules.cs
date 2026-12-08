using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Characters;

// 職業補正：百分比乘 (1＋值÷100) 後 .5 遠離零進位，固定值直接加；套用後低於 0 當 0
public static class JobBonusRules
{
    public static int Apply(int value, JobBonusTarget target, IReadOnlyList<JobBonus> bonuses)
    {
        var bonus = bonuses.FirstOrDefault(candidate => candidate.Target == target);
        if (bonus is null)
        {
            return value;
        }

        var adjusted = bonus.Kind == JobBonusKind.Percent ? ApplyPercent(value, bonus.Value) : value + bonus.Value;
        // 護甲可以是負的（負護甲讓這一擊增傷）；能力與戰鬥值低於 0 當 0
        return IsArmor(target) ? adjusted : Math.Max(0, adjusted);
    }

    // 原值＋|原值|×百分比：正的百分比一定往上、負的一定往下，負值也一樣（−250、+10% → −225）。
    // 先乘成整數再除，13.5 這類 .5 才不會因浮點誤差少進一位
    public static int ApplyPercent(int value, int percent) =>
        DerivedStats.RoundLikePhp(((long)value * 100 + (long)Math.Abs(value) * percent) / 100.0);

    private static bool IsArmor(JobBonusTarget target) =>
        target is JobBonusTarget.PhysicalArmor or JobBonusTarget.MagicArmor;

    public static BaseStats Stats(BaseStats stats, IReadOnlyList<JobBonus> bonuses) => new(
        Apply(stats.Strength, JobBonusTarget.Strength, bonuses),
        Apply(stats.Intelligence, JobBonusTarget.Intelligence, bonuses),
        Apply(stats.Agility, JobBonusTarget.Agility, bonuses),
        Apply(stats.Spirit, JobBonusTarget.Spirit, bonuses));

    public static BattleRatings Ratings(BattleRatings ratings, IReadOnlyList<JobBonus> bonuses) => new(
        Apply(ratings.Hit, JobBonusTarget.Hit, bonuses),
        Apply(ratings.Evasion, JobBonusTarget.Evasion, bonuses),
        Apply(ratings.PhysicalCritical, JobBonusTarget.PhysicalCritical, bonuses),
        Apply(ratings.MagicCritical, JobBonusTarget.MagicCritical, bonuses),
        Apply(ratings.PhysicalCriticalResistance, JobBonusTarget.PhysicalCriticalResistance, bonuses),
        Apply(ratings.MagicCriticalResistance, JobBonusTarget.MagicCriticalResistance, bonuses),
        Apply(ratings.MagicResistance, JobBonusTarget.MagicResistance, bonuses),
        Apply(ratings.StatusResistance, JobBonusTarget.StatusResistance, bonuses));
}
