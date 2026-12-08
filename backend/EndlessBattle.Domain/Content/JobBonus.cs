namespace EndlessBattle.Domain.Content;

// 職業補正可加在四項能力、八個戰鬥值與兩種護甲
public enum JobBonusTarget
{
    Strength,
    Intelligence,
    Agility,
    Spirit,
    Hit,
    Evasion,
    PhysicalCritical,
    MagicCritical,
    PhysicalCriticalResistance,
    MagicCriticalResistance,
    MagicResistance,
    StatusResistance,
    PhysicalArmor,
    MagicArmor,
}

public enum JobBonusKind
{
    Percent,
    Flat,
}

public sealed record JobBonus(JobBonusTarget Target, JobBonusKind Kind, int Value)
{
    public const int MinimumPercent = -100;

    // 內容載入與後台存檔共用：值不能是 0、百分比最低 −100、同一個 target 只能一筆。Index 從 0 數
    public static JobBonusProblem? FindProblem(IReadOnlyList<JobBonus> bonuses)
    {
        for (var index = 0; index < bonuses.Count; index++)
        {
            var bonus = bonuses[index];
            if (bonus.Value == 0)
            {
                return new(index, "的值不能是 0");
            }

            if (bonus.Kind == JobBonusKind.Percent && bonus.Value < MinimumPercent)
            {
                return new(index, $"的百分比不能低於 {MinimumPercent}");
            }

            if (bonuses.Take(index).Any(earlier => earlier.Target == bonus.Target))
            {
                return new(index, $"的 target {bonus.Target} 重複");
            }
        }

        return null;
    }
}

public sealed record JobBonusProblem(int Index, string Message);
