namespace EndlessBattle.Domain.Battle;

// 八個戰鬥值；裝備加成與角色的總值都用這個形狀
public sealed record BattleRatings(
    int Hit,
    int Evasion,
    int PhysicalCritical,
    int MagicCritical,
    int PhysicalCriticalResistance,
    int MagicCriticalResistance,
    int MagicResistance,
    int StatusResistance)
{
    public static BattleRatings Zero { get; } = new(0, 0, 0, 0, 0, 0, 0, 0);

    // 命中、迴避、物理暴擊、物理暴擊抵抗看敏捷，其餘四個看精神
    public static BattleRatings FromStats(int agility, int spirit)
    {
        var agilityRating = CombatFormulas.RatingOf(agility);
        var spiritRating = CombatFormulas.RatingOf(spirit);
        return new BattleRatings(agilityRating, agilityRating, agilityRating, spiritRating, agilityRating, spiritRating, spiritRating, spiritRating);
    }

    public static BattleRatings operator -(BattleRatings left, BattleRatings right) => new(
        left.Hit - right.Hit,
        left.Evasion - right.Evasion,
        left.PhysicalCritical - right.PhysicalCritical,
        left.MagicCritical - right.MagicCritical,
        left.PhysicalCriticalResistance - right.PhysicalCriticalResistance,
        left.MagicCriticalResistance - right.MagicCriticalResistance,
        left.MagicResistance - right.MagicResistance,
        left.StatusResistance - right.StatusResistance);

    public static BattleRatings operator +(BattleRatings left, BattleRatings right) => new(
        left.Hit + right.Hit,
        left.Evasion + right.Evasion,
        left.PhysicalCritical + right.PhysicalCritical,
        left.MagicCritical + right.MagicCritical,
        left.PhysicalCriticalResistance + right.PhysicalCriticalResistance,
        left.MagicCriticalResistance + right.MagicCriticalResistance,
        left.MagicResistance + right.MagicResistance,
        left.StatusResistance + right.StatusResistance);
}
