using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Characters;

// 職業補正：固定值直接加，百分比是原值＋|原值|×值÷100、.5 遠離零進位。
// 入口收現職補正與所有職業已達到的等級獎勵（規格 job-mastery-rewards）
public static class JobBonusRules
{
    // 同一目標的固定值相加後先加，百分比相加後再套一次（規格 job-bonuses「flat values are added before the summed percent」）
    public static int Apply(int value, JobBonusTarget target, IReadOnlyList<JobBonus> jobBonuses, IReadOnlyList<JobBonus> levelBonuses)
    {
        var matching = jobBonuses.Concat(levelBonuses).Where(bonus => bonus.Target == target).ToList();
        var flat = matching.Where(bonus => bonus.Kind == JobBonusKind.Flat).Sum(bonus => bonus.Value);
        var percent = matching.Where(bonus => bonus.Kind == JobBonusKind.Percent).Sum(bonus => bonus.Value);
        var adjusted = ApplyPercent(value + flat, percent);
        // 護甲可以是負的（負護甲讓這一擊增傷）；能力與戰鬥值低於 0 當 0，有沒有那一項補正都一樣
        return IsArmor(target) ? adjusted : Math.Max(0, adjusted);
    }

    // 原值＋|原值|×百分比：正的百分比一定往上、負的一定往下，負值也一樣（−250、+10% → −225）。
    // 先乘成整數再除，13.5 這類 .5 才不會因浮點誤差少進一位
    public static int ApplyPercent(int value, int percent) =>
        DerivedStats.RoundLikePhp(((long)value * 100 + Math.Abs((long)value) * percent) / 100.0);

    private static bool IsArmor(JobBonusTarget target) =>
        target is JobBonusTarget.PhysicalArmor or JobBonusTarget.MagicArmor;

    public static BaseStats Stats(BaseStats stats, IReadOnlyList<JobBonus> jobBonuses, IReadOnlyList<JobBonus> levelBonuses) => new(
        Apply(stats.Strength, JobBonusTarget.Strength, jobBonuses, levelBonuses),
        Apply(stats.Intelligence, JobBonusTarget.Intelligence, jobBonuses, levelBonuses),
        Apply(stats.Agility, JobBonusTarget.Agility, jobBonuses, levelBonuses),
        Apply(stats.Spirit, JobBonusTarget.Spirit, jobBonuses, levelBonuses));

    public static BattleRatings Ratings(BattleRatings ratings, IReadOnlyList<JobBonus> jobBonuses, IReadOnlyList<JobBonus> levelBonuses) => new(
        Apply(ratings.Hit, JobBonusTarget.Hit, jobBonuses, levelBonuses),
        Apply(ratings.Evasion, JobBonusTarget.Evasion, jobBonuses, levelBonuses),
        Apply(ratings.PhysicalCritical, JobBonusTarget.PhysicalCritical, jobBonuses, levelBonuses),
        Apply(ratings.MagicCritical, JobBonusTarget.MagicCritical, jobBonuses, levelBonuses),
        Apply(ratings.PhysicalCriticalResistance, JobBonusTarget.PhysicalCriticalResistance, jobBonuses, levelBonuses),
        Apply(ratings.MagicCriticalResistance, JobBonusTarget.MagicCriticalResistance, jobBonuses, levelBonuses),
        Apply(ratings.MagicResistance, JobBonusTarget.MagicResistance, jobBonuses, levelBonuses),
        Apply(ratings.StatusResistance, JobBonusTarget.StatusResistance, jobBonuses, levelBonuses));
}
