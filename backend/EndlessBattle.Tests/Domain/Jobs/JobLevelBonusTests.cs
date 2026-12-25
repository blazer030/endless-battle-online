using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Domain.Jobs;

// 規格 job-mastery-rewards「Jobs define five level bonuses and an optional mastery skill」；用假資料，不讀正式內容
public class JobLevelBonusTests
{
    private static JobLevelBonus Entry(int level, JobBonusTarget target = JobBonusTarget.Strength, JobBonusKind kind = JobBonusKind.Flat, decimal value = 10) =>
        new(level, new JobBonus(target, kind, value));

    // Index 是第幾筆有問題（從 0 數），缺等級時是 null；Problem 是 null 代表接受
    public static TheoryData<string, JobLevelBonus[], int?, string?> Table => new()
    {
        { "五級各一筆", [Entry(1), Entry(2), Entry(3), Entry(4), Entry(5)], null, null },
        { "一級兩筆", [Entry(1), Entry(2), Entry(3), Entry(4), Entry(5), Entry(5, JobBonusTarget.Intelligence)], null, null },
        { "沒有任何一筆", [], null, "必須每個等級都有，缺 Lv 1" },
        { "缺 Lv 5", [Entry(1), Entry(2), Entry(3), Entry(4)], null, "必須每個等級都有，缺 Lv 5" },
        { "缺 Lv 3", [Entry(1), Entry(2), Entry(4), Entry(5)], null, "必須每個等級都有，缺 Lv 3" },
        { "level 0", [Entry(0), Entry(1), Entry(2), Entry(3), Entry(4), Entry(5)], 0, "的 level 必須在 1～5" },
        { "level 6", [Entry(1), Entry(2), Entry(3), Entry(4), Entry(5), Entry(6)], 5, "的 level 必須在 1～5" },
        { "亂序", [Entry(2), Entry(1), Entry(3), Entry(4), Entry(5)], 1, "的 level 必須由小到大排" },
        { "同級重複目標", [Entry(1), Entry(2), Entry(3), Entry(4), Entry(5), Entry(5)], 5, "的 target Strength 在 Lv 5 重複" },
        { "百分比一位小數", [Entry(1), Entry(2, kind: JobBonusKind.Percent, value: 1.5m), Entry(3), Entry(4), Entry(5)], null, null },
        { "百分比兩位小數", [Entry(1), Entry(2, kind: JobBonusKind.Percent, value: 1.25m), Entry(3), Entry(4), Entry(5)], 1, "的百分比最多一位小數" },
        { "固定值有小數", [Entry(1), Entry(2, value: 1.5m), Entry(3), Entry(4), Entry(5)], 1, "的固定值必須是整數" },
        { "值是 0", [Entry(1), Entry(2, value: 0), Entry(3), Entry(4), Entry(5)], 1, "的值不能是 0" },
    };

    [Theory]
    [MemberData(nameof(Table))]
    public void LevelBonuses_NeedEveryLevelInOrder(string name, JobLevelBonus[] bonuses, int? index, string? message)
    {
        Assert.NotEmpty(name);
        Assert.Equal(message is null ? null : new JobBonusProblem(index, message), JobLevelBonus.FindProblem(bonuses));
    }
}
