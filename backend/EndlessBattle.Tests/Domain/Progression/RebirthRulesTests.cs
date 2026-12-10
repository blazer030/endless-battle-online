using EndlessBattle.Domain.Progression;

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
}
