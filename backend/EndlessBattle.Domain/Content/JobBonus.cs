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

    // 暴擊傷害只收固定值（百分點）
    PhysicalCriticalDamage,
    MagicCriticalDamage,
}

public enum JobBonusKind
{
    Percent,
    Flat,
}

public sealed record JobBonus(JobBonusTarget Target, JobBonusKind Kind, int Value)
{
    public const int MinimumPercent = -100;

    // 熟練度 Lv 1～5 各一筆等級獎勵
    public const int LevelBonusCount = 5;

    // 內容載入與後台存檔共用：值不能是 0、百分比最低 −100、暴擊傷害只能用固定值、同一個 target 只能一筆。Index 從 0 數
    public static JobBonusProblem? FindProblem(IReadOnlyList<JobBonus> bonuses)
    {
        for (var index = 0; index < bonuses.Count; index++)
        {
            if (ValueProblem(bonuses[index]) is { } message)
            {
                return new(index, message);
            }

            if (bonuses.Take(index).Any(earlier => earlier.Target == bonuses[index].Target))
            {
                return new(index, $"的 target {bonuses[index].Target} 重複");
            }
        }

        return null;
    }

    // 等級獎勵（規格 job-mastery-rewards），內容載入與後台存檔共用：剛好五筆，值的規則同補正，同一個 target 可以重複。
    // 筆數不對時 Index 是 null
    public static JobBonusProblem? FindLevelBonusProblem(IReadOnlyList<JobBonus> bonuses)
    {
        if (bonuses.Count != LevelBonusCount)
        {
            return new(null, $"必須剛好 {LevelBonusCount} 筆");
        }

        for (var index = 0; index < bonuses.Count; index++)
        {
            if (ValueProblem(bonuses[index]) is { } message)
            {
                return new(index, message);
            }
        }

        return null;
    }

    private static string? ValueProblem(JobBonus bonus)
    {
        if (bonus.Value == 0)
        {
            return "的值不能是 0";
        }

        if (bonus.Kind == JobBonusKind.Percent && bonus.Target is JobBonusTarget.PhysicalCriticalDamage or JobBonusTarget.MagicCriticalDamage)
        {
            return $"的 target {bonus.Target} 只能用 Flat";
        }

        return bonus.Kind == JobBonusKind.Percent && bonus.Value < MinimumPercent ? $"的百分比不能低於 {MinimumPercent}" : null;
    }
}

public sealed record JobBonusProblem(int? Index, string Message);
