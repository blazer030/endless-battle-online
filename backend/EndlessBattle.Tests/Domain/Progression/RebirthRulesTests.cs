using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Progression;

public class RebirthRulesTests
{
    // 規格 rebirth「Retain percent follows level tiers」的 retain percent by level 表
    [Theory]
    [InlineData(99, 0)]
    [InlineData(100, 5)]
    [InlineData(299, 5)]
    [InlineData(300, 10)]
    [InlineData(499, 10)]
    [InlineData(500, 20)]
    [InlineData(1200, 20)]
    public void RetainPercent_ByLevel(int level, int expected) =>
        Assert.Equal(expected, RebirthRules.RetainPercent(level));

    // 規格 rebirth「Rebirth requires level 100」：Lv 100 起可轉，Lv 99 不行
    [Theory]
    [InlineData(99, false)]
    [InlineData(100, true)]
    [InlineData(1200, true)]
    public void Available_FromLevel100(int level, bool expected) =>
        Assert.Equal(expected, RebirthRules.Available(level));

    // 規格 rebirth「Rebirth keeps a share of the round growth」的 rounding up 表：整數算、無條件進位
    [Theory]
    [InlineData(0, 5, 0)]
    [InlineData(1, 5, 1)]
    [InlineData(20, 5, 1)]
    [InlineData(21, 5, 2)]
    [InlineData(100, 10, 10)]
    [InlineData(101, 10, 11)]
    [InlineData(999, 20, 200)]
    public void Retained_RoundsUp(int growth, int percent, int expected) =>
        Assert.Equal(expected, RebirthRules.Retained(growth, percent));

    // 規格 rebirth 的 level 180 warrior at 5 percent 表
    internal static readonly Character Level180Warrior = TestCharacters.Default(1, "轉生者", 1, 1, DateTimeOffset.UnixEpoch) with
    {
        Level = 180,
        Base = new BaseStats(498, 112, 205, 214),
        BaseMaxHealthPoints = 9640,
        BaseMaxManaPoints = 1205,
        RoundGrowth = new RoundGrowth(new BaseStats(448, 90, 179, 179), 8950, 537),
    };

    [Fact]
    public void Preview_Level180Warrior()
    {
        var preview = RebirthRules.Preview(Level180Warrior);

        Assert.Equal((180, true, 5), (preview.Level, preview.Available, preview.RetainPercent));
        Assert.Equal(
            [
                new RebirthAbilityValue(RebirthAbility.Strength, 498, 448, 23, 73),
                new RebirthAbilityValue(RebirthAbility.Intelligence, 112, 90, 5, 27),
                new RebirthAbilityValue(RebirthAbility.Agility, 205, 179, 9, 35),
                new RebirthAbilityValue(RebirthAbility.Spirit, 214, 179, 9, 44),
                new RebirthAbilityValue(RebirthAbility.MaxHealthPoints, 9640, 8950, 448, 1138),
                new RebirthAbilityValue(RebirthAbility.MaxManaPoints, 1205, 537, 27, 695),
            ],
            preview.Abilities);
    }

    // 規格 rebirth「Preview below level 100」：Lv 62、力量 150 其中 130 是本輪成長 → 比例 0、保留 0、轉生後 20
    [Fact]
    public void Preview_BelowLevel100_RetainsNothing()
    {
        var character = Level180Warrior with
        {
            Level = 62,
            Base = Level180Warrior.Base with { Strength = 150 },
            RoundGrowth = Level180Warrior.RoundGrowth with { Stats = Level180Warrior.RoundGrowth.Stats with { Strength = 130 } },
        };

        var preview = RebirthRules.Preview(character);

        Assert.Equal((false, 0), (preview.Available, preview.RetainPercent));
        Assert.Equal(new RebirthAbilityValue(RebirthAbility.Strength, 150, 130, 0, 20), preview.Abilities[0]);
        Assert.All(preview.Abilities, ability => Assert.Equal(0, ability.Retained));
    }
}
