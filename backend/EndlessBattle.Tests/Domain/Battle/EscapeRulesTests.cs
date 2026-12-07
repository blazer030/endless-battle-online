using EndlessBattle.Domain.Battle;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 嘗試條件：門檻 > 0 且 hp × 100 < 門檻 × hpMax；剛好等於不逃
public class EscapeRulesTests
{
    [Theory]
    [InlineData(29, 100, 30, true)]
    [InlineData(30, 100, 30, false)]
    [InlineData(100, 100, 30, false)]
    [InlineData(105, 350, 30, false)]
    [InlineData(104, 350, 30, true)]
    [InlineData(99, 100, 100, true)]
    [InlineData(1, 100, 0, false)]
    [InlineData(0, 100, 0, false)]
    public void ShouldTry_OnlyBelowThreshold(int hp, int hpMax, int escapeHpPercent, bool expected)
    {
        Assert.Equal(expected, EscapeRules.ShouldTry(hp, hpMax, escapeHpPercent));
    }

    // 規格 Example「escape table」：敏捷相同＋技能 50 → 10＋40＋50 = 100，上限 90：擲 0.895 成功、0.905 失敗；
    // 敏捷 100 對 400、沒有技能 → 26%
    [Theory]
    [InlineData(100, 100, 50, 0.895, true)]
    [InlineData(100, 100, 50, 0.905, false)]
    [InlineData(100, 400, 0, 0.255, true)]
    [InlineData(100, 400, 0, 0.265, false)]
    public void Escape_UsesAgilityAndSkillBonusCappedAtNinety(int playerAgility, int monsterAgility, int bonus, double roll, bool escaped)
    {
        Assert.Equal(escaped, EscapeRules.Succeeds(new ScriptedRandom(0, roll), playerAgility, monsterAgility, bonus));
    }
}
