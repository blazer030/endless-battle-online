using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Domain.World;

public class PlaceRecommendationTests
{
    // 規格 region-liberation「The world list treats the four places like the others」：廢棄洞窟（17）建議 35～45，跟其他地點一樣照等級比
    [Theory]
    [InlineData(34, Recommendation.TooHard)]
    [InlineData(40, Recommendation.Recommended)]
    [InlineData(46, Recommendation.TooEasy)]
    public void Place17_IsComparedLikeAnyOtherPlace(int level, Recommendation expected)
    {
        var place = new PlaceDefinition(17, "廢棄洞窟", "restricted", [], new LevelRange(35, 45), Restricted: true);

        Assert.Equal(expected, PlaceRecommendation.For(place, level));
    }
}
