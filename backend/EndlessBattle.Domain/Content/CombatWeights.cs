using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Content;

// 四項能力各自的權重；沒寫的能力是 0
public sealed record StatWeights(double Strength, double Intelligence, double Agility, double Spirit)
{
    public static readonly StatWeights None = new(0, 0, 0, 0);

    // 四個權重的合計
    public double Total => Strength + Intelligence + Agility + Spirit;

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

    private static readonly StatWeights StrengthOnly = new(1, 0, 0, 0);
    private static readonly StatWeights IntelligenceOnly = new(0, 1, 0, 0);
    private static readonly StatWeights AgilityOnly = new(0, 0, 1, 0);
    private static readonly StatWeights SpiritOnly = new(0, 0, 0, 1);

    // 沒有職業的戰鬥者用的預設權重：命中、迴避、物理暴擊＝敏捷 1，物理暴擊抵抗＝力量 1，魔法暴擊＝智力 1，
    // 魔法暴擊抵抗、魔法抵抗、異常狀態抵抗＝精神 1；沒有基本護甲
    public static readonly CombatWeights Default = new(
        AgilityOnly, AgilityOnly, AgilityOnly, IntelligenceOnly, StrengthOnly, SpiritOnly, SpiritOnly, SpiritOnly, StatWeights.None, StatWeights.None);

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

            (string Stat, double Weight)[] all = [("strength", stat.Strength), ("intelligence", stat.Intelligence), ("agility", stat.Agility), ("spirit", stat.Spirit)];
            if (all.FirstOrDefault(pair => pair.Weight is < 0 or > MaximumWeight).Stat is { } outOfRange)
            {
                return new(key, $"的權重必須在 0～{MaximumWeight}", outOfRange);
            }

            if (all.FirstOrDefault(pair => Math.Abs(pair.Weight * 100 - Math.Round(pair.Weight * 100)) > 1e-9).Stat is { } tooPrecise)
            {
                return new(key, "的權重最多兩位小數", tooPrecise);
            }

            if (key == "physicalArmor" && all.FirstOrDefault(pair => pair.Stat is "intelligence" or "spirit" && pair.Weight != 0).Stat is { } notPhysical)
            {
                return new(key, "只能用 strength、agility", notPhysical);
            }

            if (key == "magicArmor" && all.FirstOrDefault(pair => pair.Stat is "strength" or "agility" && pair.Weight != 0).Stat is { } notMagic)
            {
                return new(key, "只能用 intelligence、spirit", notMagic);
            }

            if (!all.Any(pair => pair.Weight > 0))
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

// Key 是內容檔裡的鍵名；Stat 是不合規則的那個能力的代碼（strength 等），整個鍵的問題為 null
public sealed record CombatWeightsProblem(string Key, string Message, string? Stat = null);
