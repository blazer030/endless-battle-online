namespace EndlessBattle.Domain.Progression;

public sealed record RebirthTier(int Level, int Percent);

// 轉生的門檻與保留比例（規格 rebirth）：Lv 100 起可轉；比例取已達到的最高一級，不內插
public static class RebirthRules
{
    public const int RequiredLevel = 100;

    public static readonly IReadOnlyList<RebirthTier> Tiers = [new(100, 5), new(300, 10), new(500, 20)];

    public static bool Available(int level) => level >= RequiredLevel;

    public static int RetainPercent(int level) =>
        Tiers.LastOrDefault(tier => level >= tier.Level)?.Percent ?? 0;
}
