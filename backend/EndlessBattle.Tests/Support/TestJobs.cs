using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Support;

public static class TestJobs
{
    // 正式內容戰士的傷害設定
    public static JobDamage WarriorDamage { get; } = new(new StatWeights(1.2, 0, 0.4, 0), StatWeights.None, 75);

    // 只有傷害設定與補正有意義的職業，給數值計算的測試用
    public static JobDefinition Warrior { get; } = WithDamage(WarriorDamage);

    // 命中、迴避、物理暴擊、物理暴擊抵抗＝敏捷 1，其餘四項＝精神 1、沒有基本護甲：規格範例在 GIVEN 明寫這組權重時用
    public static CombatWeights AgilityAndSpiritWeights { get; } = CombatWeights.Default with
    {
        MagicCritical = new StatWeights(0, 0, 0, 1),
        PhysicalCriticalResistance = new StatWeights(0, 0, 1, 0),
    };

    public static JobDefinition WithDamage(JobDamage damage) =>
        new("test-job", "測試職業", 1, null, [], BaseStat.Strength,
            new JobGrowth(new(0, 0), new(0, 0), new(0, 0), new(0, 0), new(0, 0), new(0, 0)), new JobStartingValues(1, 1), damage);
}
