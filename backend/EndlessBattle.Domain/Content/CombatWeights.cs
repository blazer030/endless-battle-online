using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Content;

// 四項能力各自的權重；沒寫的能力是 0
public sealed record StatWeights(double Strength, double Intelligence, double Agility, double Spirit)
{
    public static readonly StatWeights None = new(0, 0, 0, 0);

    // 四項能力各乘權重的和（還沒四捨五入）
    public double Of(BaseStats stats) => stats.Strength * Strength + stats.Intelligence * Intelligence + stats.Agility * Agility + stats.Spirit * Spirit;

    public double Of(BaseStat stat) => stat switch
    {
        BaseStat.Strength => Strength,
        BaseStat.Intelligence => Intelligence,
        BaseStat.Agility => Agility,
        BaseStat.Spirit => Spirit,
        _ => throw new ArgumentOutOfRangeException(nameof(stat), stat, "不是能力值"),
    };
}

// 職業的戰鬥能力權重（規格 combat-stat-weights）：八個戰鬥值與兩種護甲各一組
public sealed record CombatWeights(
    StatWeights Hit,
    StatWeights Evasion,
    StatWeights PhysicalCritical,
    StatWeights MagicCritical,
    StatWeights PhysicalCriticalResistance,
    StatWeights MagicCriticalResistance,
    StatWeights MagicResistance,
    StatWeights StatusResistance,
    StatWeights PhysicalArmor,
    StatWeights MagicArmor)
{
    public const double MaximumWeight = 5;

    private static readonly StatWeights AgilityOnly = new(0, 0, 1, 0);
    private static readonly StatWeights SpiritOnly = new(0, 0, 0, 1);

    // 沒有職業的戰鬥者用的預設權重：命中、迴避、物理暴擊、物理暴擊抵抗＝敏捷 1，其餘四項＝精神 1；沒有基本護甲
    public static readonly CombatWeights Default = new(
        AgilityOnly, AgilityOnly, AgilityOnly, SpiritOnly, AgilityOnly, SpiritOnly, SpiritOnly, SpiritOnly, StatWeights.None, StatWeights.None);

    // 內容檔的十個鍵，照這個順序
    public static readonly IReadOnlyList<string> Keys =
    [
        "hit", "evasion", "physicalCritical", "magicCritical", "physicalCriticalResistance", "magicCriticalResistance", "magicResistance",
        "statusResistance", "physicalArmor", "magicArmor",
    ];

    // 內容載入與後台存檔共用：十個鍵都要有、不能有別的鍵；權重 0～5、最多兩位小數；每一項至少一個權重大於 0；
    // 物理護甲只能用力量、敏捷，魔法護甲只能用智力、精神
    public static CombatWeightsProblem? FindProblem(IReadOnlyDictionary<string, StatWeights> weights)
    {
        if (weights.Keys.FirstOrDefault(key => !Keys.Contains(key)) is { } extra)
        {
            return new(extra, "不是戰鬥能力的鍵");
        }

        foreach (var key in Keys)
        {
            if (!weights.TryGetValue(key, out var stat))
            {
                return new(key, "缺少");
            }

            double[] all = [stat.Strength, stat.Intelligence, stat.Agility, stat.Spirit];
            if (all.Any(weight => weight is < 0 or > MaximumWeight))
            {
                return new(key, $"的權重必須在 0～{MaximumWeight}");
            }

            if (all.Any(weight => Math.Abs(weight * 100 - Math.Round(weight * 100)) > 1e-9))
            {
                return new(key, "的權重最多兩位小數");
            }

            if (key == "physicalArmor" && (stat.Intelligence != 0 || stat.Spirit != 0))
            {
                return new(key, "只能用 strength、agility");
            }

            if (key == "magicArmor" && (stat.Strength != 0 || stat.Agility != 0))
            {
                return new(key, "只能用 intelligence、spirit");
            }

            if (!all.Any(weight => weight > 0))
            {
                return new(key, "至少要有一個權重大於 0");
            }
        }

        return null;
    }

    // 八個戰鬥值與兩種護甲各自的權重
    public StatWeights Of(JobBonusTarget target) => target switch
    {
        JobBonusTarget.Hit => Hit,
        JobBonusTarget.Evasion => Evasion,
        JobBonusTarget.PhysicalCritical => PhysicalCritical,
        JobBonusTarget.MagicCritical => MagicCritical,
        JobBonusTarget.PhysicalCriticalResistance => PhysicalCriticalResistance,
        JobBonusTarget.MagicCriticalResistance => MagicCriticalResistance,
        JobBonusTarget.MagicResistance => MagicResistance,
        JobBonusTarget.StatusResistance => StatusResistance,
        JobBonusTarget.PhysicalArmor => PhysicalArmor,
        JobBonusTarget.MagicArmor => MagicArmor,
        _ => throw new ArgumentOutOfRangeException(nameof(target), target, "沒有戰鬥能力權重"),
    };

    // 先用 FindProblem 檢查過
    public static CombatWeights From(IReadOnlyDictionary<string, StatWeights> weights) => new(
        weights["hit"],
        weights["evasion"],
        weights["physicalCritical"],
        weights["magicCritical"],
        weights["physicalCriticalResistance"],
        weights["magicCriticalResistance"],
        weights["magicResistance"],
        weights["statusResistance"],
        weights["physicalArmor"],
        weights["magicArmor"]);
}

// Key 是內容檔裡的鍵名
public sealed record CombatWeightsProblem(string Key, string Message);
