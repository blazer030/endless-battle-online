using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

// 戰鬥所在地點給每一場戰鬥的條件：大區的經驗倍率，與打贏時接在怪物掉落之後擲的地點掉落
public sealed record PlaceConditions(double ExperienceMultiplier, IReadOnlyList<DropEntry> Drops)
{
    // 沒有大區倍率、也沒有地點掉落
    public static PlaceConditions Plain { get; } = new(1, []);

    public static PlaceConditions Of(AreaDefinition area, PlaceDefinition place) => new(area.ExperienceMultiplier, place.Drops);
}
