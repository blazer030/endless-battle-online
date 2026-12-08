namespace EndlessBattle.Domain.Jobs;

// 熟練度等級（規格 job-proficiency-levels）：costs 是升到 Lv 1～5 各要的點數（不是累計）；
// 等級＝累積點數依序跨過幾個門檻，InLevel 是這一級已累積的點數，ForNextLevel 是下一級要的點數（Lv 5 時沒有、InLevel 為 0）。
// 等級每次由點數算出來，不存檔
public sealed record ProficiencyLevel(int Level, long InLevel, long? ForNextLevel)
{
    public static ProficiencyLevel Of(long points, IReadOnlyList<int> costs)
    {
        var remaining = points;
        for (var level = 0; level < costs.Count; level++)
        {
            if (remaining < costs[level])
            {
                return new ProficiencyLevel(level, remaining, costs[level]);
            }

            remaining -= costs[level];
        }

        return new ProficiencyLevel(costs.Count, 0, null);
    }
}
