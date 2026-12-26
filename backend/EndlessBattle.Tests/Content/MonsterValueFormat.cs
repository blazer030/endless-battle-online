using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Content;

// 怪物 Lv 1 數值的格式（規格 magic-kingdom-monsters、central-continent-monsters）：只看格式，不釘數值
internal static class MonsterValueFormat
{
    internal static void AssertWellFormed(MonsterDefinition monster)
    {
        Assert.All([monster.HealthPoints, monster.ManaPoints, monster.Experience, monster.Money], value =>
        {
            Assert.True(value > 0);
            Assert.Equal(decimal.Truncate(value), value);
        });
        Assert.All(
            [monster.Attack, monster.MagicAttack, monster.Defense, monster.MagicDefense, monster.Strength, monster.Intelligence, monster.Agility, monster.Spirit],
            value => Assert.Equal(Math.Round(value, 1), value));
        // 精準、狂暴定位才寫的戰鬥值：有寫就是整數
        Assert.All(new[] { monster.Hit, monster.PhysicalCritical, monster.MagicCritical, monster.Stability }.OfType<decimal>(),
            value => Assert.Equal(decimal.Truncate(value), value));
        Assert.All([
            monster.Evasion, monster.PhysicalCriticalResistance, monster.MagicCriticalResistance,
            monster.MagicResistance, monster.StatusResistance, monster.ArmorPenetration], Assert.Null);
    }
}
