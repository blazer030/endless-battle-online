namespace EndlessBattle.Domain.Content;

// 職業補正可加在四項能力、八個戰鬥值、兩種護甲、兩種暴擊傷害與持續傷害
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

    // 自己的技能造成的持續傷害，只收百分比；不是能力值，不進能力明細
    DamageOverTime,
}

public enum JobBonusKind
{
    Percent,
    Flat,
}

// Percent 可以寫到一位小數，Flat 是整數
public sealed record JobBonus(JobBonusTarget Target, JobBonusKind Kind, decimal Value)
{
    public const int MinimumPercent = -100;

    // 內容載入與後台存檔共用：值不能是 0、固定值是整數、百分比最多一位小數且最低 −100、暴擊傷害只能用固定值、持續傷害只能用百分比、同一個 target 只能一筆。Index 從 0 數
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

    internal static string? ValueProblem(JobBonus bonus)
    {
        if (bonus.Value == 0)
        {
            return "的值不能是 0";
        }

        if (bonus.Kind == JobBonusKind.Percent && bonus.Target is JobBonusTarget.PhysicalCriticalDamage or JobBonusTarget.MagicCriticalDamage)
        {
            return $"的 target {bonus.Target} 只能用 Flat";
        }

        if (bonus is { Target: JobBonusTarget.DamageOverTime, Kind: JobBonusKind.Flat })
        {
            return $"的 target {bonus.Target} 只能用 Percent";
        }

        if (Math.Abs(bonus.Value) > int.MaxValue)
        {
            return "的值太大";
        }

        if (bonus.Kind == JobBonusKind.Flat)
        {
            return decimal.IsInteger(bonus.Value) ? null : "的固定值必須是整數";
        }

        if (decimal.Round(bonus.Value, 1) != bonus.Value)
        {
            return "的百分比最多一位小數";
        }

        return bonus.Value < MinimumPercent ? $"的百分比不能低於 {MinimumPercent}" : null;
    }
}

// 熟練度等級獎勵：熟練度等級到 Level（1～5）就生效，同一級可以有多筆（規格 job-mastery-rewards）
public sealed record JobLevelBonus(int Level, JobBonus Bonus)
{
    public const int MaximumLevel = ProficiencyRequirement.LevelCount;

    // 內容載入與後台存檔共用：照 level 由小到大排、每一級至少一筆、同一級裡同一個 target 只能一筆，值的規則同補正。
    // 缺等級時 Index 是 null
    public static JobBonusProblem? FindProblem(IReadOnlyList<JobLevelBonus> bonuses)
    {
        for (var index = 0; index < bonuses.Count; index++)
        {
            var (level, bonus) = bonuses[index];
            if (level is < 1 or > MaximumLevel)
            {
                return new(index, $"的 level 必須在 1～{MaximumLevel}");
            }

            if (index > 0 && level < bonuses[index - 1].Level)
            {
                return new(index, "的 level 必須由小到大排");
            }

            if (JobBonus.ValueProblem(bonus) is { } message)
            {
                return new(index, message);
            }

            if (bonuses.Take(index).Any(earlier => earlier.Level == level && earlier.Bonus.Target == bonus.Target))
            {
                return new(index, $"的 target {bonus.Target} 在 Lv {level} 重複");
            }
        }

        return Enumerable.Range(1, MaximumLevel).Where(level => bonuses.All(bonus => bonus.Level != level)).ToList() is [var missing, ..]
            ? new(null, $"必須每個等級都有，缺 Lv {missing}")
            : null;
    }
}

public sealed record JobBonusProblem(int? Index, string Message);
