using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

// 戰鬥所在地點給每一場戰鬥的條件：經驗倍率（大區的乘上所選星數的），打贏時接在怪物掉落之後擲的地點掉落，
// 以及大區選的星數：不到遭遇列 MinimumStars 的列不算數，遇到的等級加 LevelBonus
public sealed record PlaceConditions(double ExperienceMultiplier, IReadOnlyList<DropEntry> Drops)
{
    public int Stars { get; init; } = 1;

    public int LevelBonus { get; init; }

    // 沒有大區倍率、也沒有地點掉落，1 星
    public static PlaceConditions Plain { get; } = new(1, []);

    public static PlaceConditions Of(AreaDefinition area, PlaceDefinition place, int stars) =>
        new(area.ExperienceMultiplier * area.Stars[stars - 1].ExperienceMultiplier, place.Drops) { Stars = stars, LevelBonus = area.Stars[stars - 1].LevelBonus };
}
