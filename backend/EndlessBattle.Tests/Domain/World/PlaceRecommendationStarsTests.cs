using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Domain.World;

// 規格 region-liberation「Recommended range and label by stars」：建議 1～5 的地點，大區各星加級 0、12、26
public class PlaceRecommendationStarsTests
{
    [Theory]
    [InlineData(0, 3, 1, 5, Recommendation.Recommended)]
    [InlineData(0, 20, 1, 5, Recommendation.TooEasy)]
    [InlineData(12, 3, 13, 17, Recommendation.TooHard)]
    [InlineData(12, 15, 13, 17, Recommendation.Recommended)]
    [InlineData(26, 20, 27, 31, Recommendation.TooHard)]
    [InlineData(26, 40, 27, 31, Recommendation.TooEasy)]
    public void The_range_and_the_label_follow_the_level_bonus(int levelBonus, int level, int minimum, int maximum, Recommendation expected)
    {
        var place = new PlaceDefinition(1, "地點", "area", [], new LevelRange(1, 5));

        Assert.Equal(new LevelRange(minimum, maximum), PlaceRecommendation.RangeOf(place, levelBonus));
        Assert.Equal(expected, PlaceRecommendation.For(place, level, levelBonus));
    }
}
