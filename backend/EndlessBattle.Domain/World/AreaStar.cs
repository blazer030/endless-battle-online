namespace EndlessBattle.Domain.World;

// 大區的一顆星：選了這顆星時，遇到的怪物等級加 LevelBonus、經驗再乘 ExperienceMultiplier。
// Liberation 是解放這顆星的任務；第 1 星一開始就有、沒有任務，其餘都有
public sealed record AreaStar(int LevelBonus, double ExperienceMultiplier, LiberationMission? Liberation = null)
{
    public const int MaximumStars = 5;

    // 第 1 星不加級、不加經驗
    public static AreaStar First { get; } = new(0, 1);
}
