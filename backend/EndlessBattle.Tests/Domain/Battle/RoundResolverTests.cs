using EndlessBattle.Domain.Battle;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

public class RoundResolverTests
{
    // 雙方敏捷、精神都是 10 → 物理與魔法的基礎暴擊率都是 10；物暴擊率 +10 只加在物理 → 20。
    // 擲骰：物理先擲命中 0.0；暴擊 0.145 → 15（物理 15 < 20 暴擊、魔法 15 < 10 不暴擊）；傷害 0.0
    [Theory]
    [InlineData(AttackKind.Physical, true)]
    [InlineData(AttackKind.Magic, false)]
    public void Strike_CritChanceBonusAppliesToPhysicalOnly(AttackKind kind, bool expectedCritical)
    {
        var fighter = new CombatantState(100, 100, 0, 0, PhysicalDamage: Damage.Fixed(100), MagicDamage: Damage.Fixed(100), PhysicalArmor: 50, MagicArmor: 50, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 100);
        var rolls = kind == AttackKind.Physical ? new[] { 0.0, 0.145, 0.0 } : [0.145, 0.0];

        // 物理暴擊率技能只算進物理攻擊：依攻擊方式取這一下的暴擊率加成
        var bonus = new BattleModifiers(CritChanceBonus: 10).CriticalChanceFor(kind);
        var result = RoundResolver.Strike(fighter, fighter, kind, new ScriptedRandom(0.99, rolls), criticalChanceBonus: bonus);

        Assert.Equal(expectedCritical, result.Critical);
    }

    // 規格 Scenario「Magic critical chance reads spirit」：精神 60 對 20 → 比值 3，機率 min(20, 30) = 20，與原本魅力 60 對 20 相同；
    // 反過來 20 對 60 只有基礎 10。擲 0.145 → 15：前者暴擊、後者不暴擊
    [Theory]
    [InlineData(60, 20, true)]
    [InlineData(20, 60, false)]
    public void MagicCritical_ReadsSpirit(int attackerSpirit, int defenderSpirit, bool expectedCritical)
    {
        CombatantState Fighter(int spirit) =>
            new(100, 100, 0, 0, PhysicalDamage: Damage.Fixed(100), MagicDamage: Damage.Fixed(100), PhysicalArmor: 50, MagicArmor: 50, Agility: 10, Spirit: spirit, Element: 0, Strength: 100, Intelligence: 100);

        var result = RoundResolver.Strike(Fighter(attackerSpirit), Fighter(defenderSpirit), AttackKind.Magic, new ScriptedRandom(0.99, 0.145, 0.0));

        Assert.Equal(expectedCritical, result.Critical);
        Assert.Equal((20, 2.0), RoundResolver.CriticalOdds(60, 20));
    }
}
