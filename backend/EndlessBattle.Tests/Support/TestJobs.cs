using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Support;

public static class TestJobs
{
    // 正式內容戰士的傷害設定
    public static JobDamage WarriorDamage { get; } = new(new DamageWeights(1.2, 0, 0.4, 0), 1, 0, 75);
}
