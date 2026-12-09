using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

public class MonsterFormulaTests
{
    // L=1：hp 45+14+0.4=59.4、at 13+3.2=16.2、mat 4+2=6、df 5+1=6、mdf 2.9、agi 7.3、au 5.1
    // L=10：hp 45+140+40=225、at 45、mat 24、df 15、mdf 11、agi 19、au 15
    [Theory]
    [InlineData(1, 59, 12, 16, 6, 6, 3, 7, 5)]
    [InlineData(10, 225, 30, 45, 24, 15, 11, 19, 15)]
    public void Formula_MatchesTable(
        int level, int hp, int sp, int at, int mat, int df, int mdf, int agi, int au)
    {
        var baseline = MonsterFormula.Baseline(level);

        Assert.Equal(
            (level, hp, sp, at, mat, df, mdf, agi, au),
            (baseline.Level, baseline.HealthPoints, baseline.ManaPoints, baseline.Attack, baseline.MagicAttack, baseline.Defense, baseline.MagicDefense, baseline.Agility, baseline.Spirit));
        Assert.Equal($"baseline-{level}", baseline.Id);
        Assert.Equal((0, 0, 0), (baseline.Element, baseline.Meet, baseline.PlaceId));
        Assert.Empty(baseline.SubPlaces);
    }

    // 0.5 的進位方向：L=5 時 mdf = 2+4.5 = 6.5 → AwayFromZero 為 7（銀行家捨入會得 6）
    [Fact]
    public void Formula_RoundsHalfAwayFromZero() =>
        Assert.Equal(7, MonsterFormula.Baseline(5).MagicDefense);
}
