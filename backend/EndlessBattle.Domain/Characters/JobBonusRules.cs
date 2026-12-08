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

        // 先乘成整數再除，13.5 這類 .5 才不會因浮點誤差少進一位
        var adjusted = bonus.Kind == JobBonusKind.Percent
            ? DerivedStats.RoundLikePhp((long)value * (100 + bonus.Value) / 100.0)
            : value + bonus.Value;
        return Math.Max(0, adjusted);
    }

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
