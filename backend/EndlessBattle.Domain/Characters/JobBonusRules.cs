using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Characters;

// 職業補正：固定值直接加，百分比是原值＋|原值|×值÷100、.5 遠離零進位。
// 入口收現職補正與所有職業已達到的等級獎勵（規格 job-mastery-rewards）
public static class JobBonusRules
{
    // 同一目標的固定值相加後先加，百分比相加後再套一次（規格 job-bonuses「flat values are added before the summed percent」）
    public static int Apply(int value, JobBonusTarget target, IReadOnlyList<JobBonus> jobBonuses, IReadOnlyList<JobBonus> levelBonuses) =>
        Adjust(value, target, jobBonuses, levelBonuses).Result;

    // 同 Apply，另外交出現職補正與等級獎勵各自的固定值、百分比合計（能力明細用）
    public static JobBonusAdjustment Adjust(int value, JobBonusTarget target, IReadOnlyList<JobBonus> jobBonuses, IReadOnlyList<JobBonus> levelBonuses)
    {
        var (jobFlat, jobPercent) = Sum(jobBonuses, target);
        var (proficiencyFlat, proficiencyPercent) = Sum(levelBonuses, target);
        var adjusted = ApplyPercent(value + jobFlat + proficiencyFlat, jobPercent + proficiencyPercent);
        // 護甲可以是負的（負護甲讓這一擊增傷）；能力與戰鬥值低於 0 當 0，有沒有那一項補正都一樣
        var floored = !IsArmor(target) && adjusted < 0;
        return new(value, jobFlat, proficiencyFlat, jobPercent, proficiencyPercent, floored ? 0 : adjusted, floored);
    }

    private static (int Flat, decimal Percent) Sum(IReadOnlyList<JobBonus> bonuses, JobBonusTarget target)
    {
        var matching = bonuses.Where(bonus => bonus.Target == target).ToList();
        return ((int)matching.Where(bonus => bonus.Kind == JobBonusKind.Flat).Sum(bonus => bonus.Value),
            matching.Where(bonus => bonus.Kind == JobBonusKind.Percent).Sum(bonus => bonus.Value));
    }

    // 自己的技能造成的持續傷害多幾 %（規格 job-bonuses「Damage over time bonuses strengthen…」）；戰鬥裡再加上技能的 DamageOverTimeBoost
    public static double DamageOverTimePercent(IReadOnlyList<JobBonus> jobBonuses, IReadOnlyList<JobBonus> levelBonuses) =>
        (double)(Sum(jobBonuses, JobBonusTarget.DamageOverTime).Percent + Sum(levelBonuses, JobBonusTarget.DamageOverTime).Percent);

    // 原值＋|原值|×百分比：正的百分比一定往上、負的一定往下，負值也一樣（−250、+10% → −225）。
    // 用十進位算，102.5 這類剛好 .5 的值才不會因浮點誤差少進一位
    public static int ApplyPercent(int value, decimal percent) =>
        (int)Math.Round(value + Math.Abs((decimal)value) * percent / 100, MidpointRounding.AwayFromZero);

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

// Value 是套補正前的值；Subtotal 是固定值都加上後、套百分比前的值；Result 是套完的值（同 JobBonusRules.Apply）；
// Floored 是能力或戰鬥值算出來低於 0、Result 被當成 0
public sealed record JobBonusAdjustment(int Value, int JobFlat, int ProficiencyFlat, decimal JobPercent, decimal ProficiencyPercent, int Result, bool Floored)
{
    public int Subtotal => Value + JobFlat + ProficiencyFlat;
}
