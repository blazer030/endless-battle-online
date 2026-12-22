namespace EndlessBattle.Domain.World;

public enum Recommendation
{
    Recommended,
    TooHard,
    TooEasy,
    None,
}

public static class PlaceRecommendation
{
    // 等級等於上下限也算推薦
    public static Recommendation For(PlaceDefinition place, int level) =>
        level < place.Recommended.Minimum ? Recommendation.TooHard
        : level > place.Recommended.Maximum ? Recommendation.TooEasy
        : Recommendation.Recommended;
}
