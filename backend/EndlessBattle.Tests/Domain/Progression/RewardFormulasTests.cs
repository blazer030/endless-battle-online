using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Tests.Domain.Progression;

public class RewardFormulasTests
{
    private static readonly MonsterDefinition SnowSprite = new(
        "snow-sprite", "雪精", HealthPoints: 60, ManaPoints: 0, Attack: 14, MagicAttack: 8, Defense: 5, MagicDefense: 5, Agility: 8, Spirit: 5, Element: 2, Meet: 50) { Experience = 14 };

    // 規格 monster-experience「A defeated monster gives its fixed experience」：Lv 1、大區沒有倍率時就是內容寫的數字，不收角色等級、不擲骰
    [Fact]
    public void 打倒的經驗就是內容的數字() =>
        Assert.Equal(13, RewardFormulas.Experience(SnowSprite with { Experience = 13 }, level: 1));

    // 規格 monster-levels「An area multiplies the experience of its places」兩個例子：經驗 × 等級倍率 × 大區倍率，最後才四捨五入一次
    // 13 × 1.05⁹ × 1.5 = 13 × 1.5513 × 1.5 = 30.25 → 30
    [Theory]
    [InlineData(100, 1, 1.5, 150)]
    [InlineData(13, 10, 1.5, 30)]
    [InlineData(13, 10, 1.0, 20)]
    public void 經驗乘等級倍率與大區倍率(int experience, int level, double areaMultiplier, long expected) =>
        Assert.Equal(expected, RewardFormulas.Experience(SnowSprite with { Experience = experience }, level, areaMultiplier));

    // 規格 monster-levels「Values by level」的經驗欄：經驗 13 的怪物在 Lv 2、10、20、100 是 14、20、33、1628
    [Theory]
    [InlineData(2, 14)]
    [InlineData(10, 20)]
    [InlineData(20, 33)]
    [InlineData(100, 1628)]
    public void 經驗照等級放大(int level, long expected) =>
        Assert.Equal(expected, RewardFormulas.Experience(SnowSprite with { Experience = 13 }, level));

    // 規格 monster-levels「Values with one decimal place」的經驗欄
    [Theory]
    [InlineData(1, 8)]
    [InlineData(2, 8)]
    [InlineData(61, 142)]
    [InlineData(83, 415)]
    public void One_decimal_experience_is_rounded_after_scaling(int level, long expected) =>
        Assert.Equal(expected, RewardFormulas.Experience(SnowSprite with { Experience = 7.6m }, level));

    // 22.5 × 1.4 剛好是 31.5，要進位；用 double 相乘會是 31.4999… 而捨去
    [Fact]
    public void One_decimal_experience_rounds_an_exact_half_up() =>
        Assert.Equal(32, RewardFormulas.Experience(SnowSprite with { Experience = 22.5m }, level: 1, areaMultiplier: 1.4));

    // 規格 monster-levels「Money is the monster's base money times its level multiplier」：一位小數的金錢也是乘完才四捨五入
    [Theory]
    [InlineData(1, 8)]
    [InlineData(83, 415)]
    public void One_decimal_money_is_rounded_after_scaling(int level, long expected) =>
        Assert.Equal(expected, RewardFormulas.Money(SnowSprite with { Money = 7.6m }, level));

    // 只在最後四捨五入一次：11 × 1.05 × 1.3 = 15.015 → 15；先把 11.55 進成 12 再乘會是 15.6 → 16
    [Fact]
    public void 經驗只四捨五入一次() =>
        Assert.Equal(15, RewardFormulas.Experience(SnowSprite with { Experience = 11 }, level: 2, areaMultiplier: 1.3));

    // 規格 monster-experience「Surviving the round limit gives partial experience」的例子表：
    // round(基本經驗 × 0.36 × (傷害值 ÷ 怪物 HP)²)，傷害值＝round(min(造成的傷害, 怪物 HP) ÷ 1.5)；不看角色等級、不擲骰。
    // 最後一列：怪物 HP 0 回 0，不除以零
    [Theory]
    [InlineData(1000, 300, 300, 160)]
    [InlineData(1000, 300, 900, 160)]
    [InlineData(1000, 300, 150, 40)]
    [InlineData(1000, 300, 0, 0)]
    [InlineData(13, 32, 32, 2)]
    [InlineData(1000, 0, 50, 0)]
    public void 超限的部分經驗(long experience, int healthPoints, int damageDealt, long expected) =>
        Assert.Equal(expected, RewardFormulas.TimeoutExperience(experience, healthPoints, damageDealt));

    // 規格 monster-levels「Money by level」：money 40 → Lv 1、10、20 是 40、62、101，不擲骰
    [Theory]
    [InlineData(1, 40)]
    [InlineData(10, 62)]
    [InlineData(20, 101)]
    public void 金錢是基本值乘等級倍率(int level, long expected) =>
        Assert.Equal(expected, RewardFormulas.Money(SnowSprite with { Money = 40 }, level));
}
