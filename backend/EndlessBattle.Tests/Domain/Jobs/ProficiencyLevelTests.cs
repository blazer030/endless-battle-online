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
}
