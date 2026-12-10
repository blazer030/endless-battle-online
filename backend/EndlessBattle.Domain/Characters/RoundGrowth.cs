namespace EndlessBattle.Domain.Characters;

// 本輪成長：這一輪靠升級得到的四項能力與基礎 HP、SP 上限；轉生時照比例保留一部分後歸零
public sealed record RoundGrowth(BaseStats Stats, int MaxHealthPoints, int MaxManaPoints)
{
    public static readonly RoundGrowth Zero = new(new BaseStats(0, 0, 0, 0), 0, 0);
}
