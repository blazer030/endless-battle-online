using EndlessBattle.Domain.Jobs;

namespace EndlessBattle.Tests.Domain.Jobs;

// 規格 job-proficiency-levels「Proficiency points give a level from 0 to 5」：門檻是升到每一級各要的點數
public class ProficiencyLevelTests
{
    private static readonly int[] Costs = [4000, 6000, 9000, 13000, 18000];

    // Example「points to level」；Lv 5 沒有下一級
    [Theory]
    [InlineData(0, 0, 0, 4000)]
    [InlineData(3999, 0, 3999, 4000)]
    [InlineData(4000, 1, 0, 6000)]
    [InlineData(9999, 1, 5999, 6000)]
    [InlineData(19000, 3, 0, 13000)]
    [InlineData(49999, 4, 17999, 18000)]
    [InlineData(50000, 5, 0, null)]
    public void ProficiencyLevel_FollowsTheTable(int points, int level, int inLevel, int? forNextLevel)
    {
        var result = ProficiencyLevel.Of(points, Costs);

        Assert.Equal((level, (long)inLevel, (long?)forNextLevel), (result.Level, result.InLevel, result.ForNextLevel));
    }

    // 規格「Proficiency points stop at the total of the five costs」：獎勵只加到合計值；已經超過合計的舊存檔不會加成負的
    [Theory]
    [InlineData(49990, 30, 10)]
    [InlineData(50000, 30, 0)]
    [InlineData(62000, 30, 0)]
    [InlineData(0, 30, 30)]
    public void ProficiencyGain_StopsAtTheTotal(int current, int reward, int added) =>
        Assert.Equal(added, ProficiencyLevel.Gain(current, reward, Costs));

    // 負的獎勵不扣點數，當作 0
    [Fact]
    public void ProficiencyGain_NegativeRewardAddsNothing() =>
        Assert.Equal(0, ProficiencyLevel.Gain(1000, -5, Costs));

    // Scenario「Older saves above the total」：62,000 讀成 50,000、Lv 5
    [Fact]
    public void ProficiencyLevel_ReadsPointsAboveTheTotalAsTheTotal()
    {
        var result = ProficiencyLevel.Of(62000, Costs);

        Assert.Equal((50000L, 5, 0L, (long?)null), (result.Points, result.Level, result.InLevel, result.ForNextLevel));
    }
}
