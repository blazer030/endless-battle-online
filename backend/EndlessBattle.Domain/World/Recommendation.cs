namespace EndlessBattle.Domain.World;

public enum Recommendation
{
    Recommended,
    TooHard,
    TooEasy,
}

public static class PlaceRecommendation
{
    // levelBonus 是所選星數的加級，建議等級兩端一起平移
    public static LevelRange RangeOf(PlaceDefinition place, int levelBonus) =>
        new(place.Recommended.Minimum + levelBonus, place.Recommended.Maximum + levelBonus);

    // 等級等於上下限也算推薦
    public static Recommendation For(PlaceDefinition place, int level, int levelBonus = 0)
    {
        var range = RangeOf(place, levelBonus);
        return level < range.Minimum ? Recommendation.TooHard
            : level > range.Maximum ? Recommendation.TooEasy
            : Recommendation.Recommended;
    }
}
