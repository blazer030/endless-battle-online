namespace EndlessBattle.Domain.Jobs;

// 熟練度等級（規格 job-proficiency-levels）：costs 是升到 Lv 1～5 各要的點數（不是累計）。
// Points 是封頂後的累積點數（超過合計的存檔讀成合計）；等級＝Points 依序跨過幾個門檻，
// InLevel 是這一級已累積的點數，ForNextLevel 是下一級要的點數（Lv 5 時沒有、InLevel 為 0）。等級每次由點數算出來，不存檔
public sealed record ProficiencyLevel(long Points, int Level, long InLevel, long? ForNextLevel)
{
    public static ProficiencyLevel Of(long points, IReadOnlyList<int> costs)
    {
        var capped = Math.Min(points, Total(costs));
        var remaining = capped;
        for (var level = 0; level < costs.Count; level++)
        {
            if (remaining < costs[level])
            {
                return new ProficiencyLevel(capped, level, remaining, costs[level]);
            }

            remaining -= costs[level];
        }

        return new ProficiencyLevel(capped, costs.Count, 0, null);
    }

    // 這次獎勵實際能加多少：加到合計為止，已經到頂（或舊存檔超過）時是 0；負的獎勵也當 0
    public static long Gain(long current, long reward, IReadOnlyList<int> costs) =>
        Math.Clamp(Total(costs) - current, 0, Math.Max(reward, 0));

    public static long Total(IReadOnlyList<int> costs) => costs.Sum(cost => (long)cost);
}
