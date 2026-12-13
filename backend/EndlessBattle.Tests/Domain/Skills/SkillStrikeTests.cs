using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Tests.Domain.Skills;

public class SkillStrikeTests
{
    // 缺陷：記錄型別的 ToString 會讀每個公開屬性；來源是普通攻擊、兩面的一筆沒有 Percent 或 JudgedAs，也要能印出來
    [Fact]
    public void Every_source_can_be_printed()
    {
        SkillStrike[] strikes =
        [
            new(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null),
            new(StrikeSource.BothDamage, Percent: null, 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 90, MagicPercent = 120 },
            new(StrikeSource.Spirit, 100, 1, DamageType.Magic, AttackKind.Magic),
        ];

        Assert.All(strikes, strike => Assert.Contains(strike.Source.ToString(), strike.ToString()));
    }
}
