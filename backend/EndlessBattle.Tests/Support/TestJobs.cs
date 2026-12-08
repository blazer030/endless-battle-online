using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Support;

public static class TestJobs
{
    // 正式內容戰士的傷害設定
    public static JobDamage WarriorDamage { get; } = new(new DamageWeights(1.2, 0, 0.4, 0), 1, 0, 75);

    // 只有傷害設定與補正有意義的職業，給數值計算的測試用
    public static JobDefinition Warrior { get; } = WithDamage(WarriorDamage);

    public static JobDefinition WithDamage(JobDamage damage) =>
        new("test-job", "測試職業", 1, null, 1, 0, [], BaseStat.Strength,
            new JobGrowth(new(0, 0), new(0, 0), new(0, 0), new(0, 0), new(0, 0), new(0, 0)), new JobStartingValues(1, 1), damage);
}
