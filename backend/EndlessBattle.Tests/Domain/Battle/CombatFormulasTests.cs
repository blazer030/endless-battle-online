using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 combat-formulas 的例子，數字照規格
public class CombatFormulasTests
{
    private static JobDamage Job(double strength, double intelligence, double agility, double spirit, double physical, double magic, int stability) =>
        new(new DamageWeights(strength, intelligence, agility, spirit), physical, magic, stability);

    [Fact]
    public void Damage_OfAWarriorWithASword()
    {
        var damage = CombatFormulas.Damage(new BaseStats(100, 0, 50, 0), Job(1.2, 0, 0.4, 0, 1, 0, 75), physicalAttack: 50, magicAttack: 0);

        Assert.Equal(140, damage.Base, 6);
        Assert.Equal(new DamageRange(158, 210), damage.Physical);
        Assert.Null(damage.Magic);
    }

    [Fact]
    public void Damage_OfADancerWithoutEquipment()
    {
        var damage = CombatFormulas.Damage(new BaseStats(0, 0, 50, 100), Job(0, 0, 0.6, 1.1, 0.3, 0.7, 70), physicalAttack: 0, magicAttack: 0);

        Assert.Equal(140, damage.Base, 6);
        Assert.Equal(new DamageRange(29, 42), damage.Physical);
        Assert.Equal(new DamageRange(69, 98), damage.Magic);
    }

    [Fact]
    public void Damage_OfAMartialArtistAddsASmallMagicPart()
    {
        var damage = CombatFormulas.Damage(new BaseStats(100, 0, 100, 0), Job(0.8, 0, 0.9, 0, 1, 0.1, 75), physicalAttack: 0, magicAttack: 0);

        Assert.Equal(170, damage.Base, 6);
        Assert.Equal(new DamageRange(128, 170), damage.Physical);
        Assert.Equal(new DamageRange(13, 17), damage.Magic);
    }

    [Fact]
    public void Damage_OfAKnightIsBelowItsBaseDamage()
    {
        var damage = CombatFormulas.Damage(new BaseStats(100, 0, 0, 50), Job(1.2, 0, 0, 0.3, 0.9, 0, 85), physicalAttack: 0, magicAttack: 0);

        Assert.Equal(135, damage.Base, 6);
        Assert.Equal(new DamageRange(104, 122), damage.Physical);
        Assert.Null(damage.Magic);
    }

    // 魔法那一份乘魔法攻擊的倍率，物理那一份不受影響
    [Fact]
    public void Damage_MagicPartUsesTheMagicAttack()
    {
        var damage = CombatFormulas.Damage(new BaseStats(0, 100, 0, 50), Job(0, 1.3, 0, 0.3, 0, 1, 70), physicalAttack: 500, magicAttack: 100);

        Assert.Null(damage.Physical);
        Assert.Equal(new DamageRange(203, 290), damage.Magic);
    }

    [Theory]
    [InlineData(0.0, 158)]
    [InlineData(0.5, 184)]
    [InlineData(0.9999, 210)]
    public void Part_RollsBetweenMinimumAndMaximum(double roll, int expected)
    {
        var random = new ScriptedRandom(0, roll);

        var damage = CombatFormulas.RollPart(new DamageRange(158, 210), AttackKind.Physical, critical: false, criticalDamageBonus: 0, random);

        Assert.Equal(expected, damage);
        Assert.Equal(1, random.Consumed);
    }

    [Theory]
    [InlineData(AttackKind.Physical, 0, 315)]
    [InlineData(AttackKind.Physical, 50, 420)]
    [InlineData(AttackKind.Magic, 0, 273)]
    [InlineData(AttackKind.Magic, 50, 378)]
    public void CriticalPart_TakesTheMaximumTimesCriticalDamage(AttackKind kind, int bonus, int expected)
    {
        var random = new ScriptedRandom(0);

        var damage = CombatFormulas.RollPart(new DamageRange(158, 210), kind, critical: true, criticalDamageBonus: bonus, random);

        Assert.Equal(expected, damage);
        Assert.Equal(0, random.Consumed);
    }

    [Theory]
    [InlineData(0, 200, 0, 200)]
    [InlineData(1000, 200, 0, 33)]
    [InlineData(1000, 1000, 0, 500)]
    [InlineData(1000, 5000, 0, 4167)]
    [InlineData(4000, 1000, 0, 200)]
    [InlineData(20000, 1000, 0, 100)]
    [InlineData(1000, 1000, 50, 667)]
    [InlineData(100000, 3, 0, 1)]
    public void Mitigation_FollowsTheTable(int armor, int damage, int penetration, int expected)
    {
        Assert.Equal(expected, CombatFormulas.Mitigate(damage, armor, penetration));
    }

    [Theory]
    [InlineData(100, 2000, 0, 20)]
    [InlineData(100, 400, 0, 56.8)]
    [InlineData(100, 200, 0, 78.1)]
    [InlineData(100, 100, 0, 96.2)]
    [InlineData(100, 80, 0, 100)]
    [InlineData(100, 100, -70, 26.2)]
    [InlineData(100, 100, -90, 20)]
    public void HitChance_FollowsTheTable(int hit, int evasion, int skillPoints, double expected)
    {
        Assert.Equal(expected, Math.Round(CombatFormulas.HitChance(hit, evasion, skillPoints), 1));
    }

    [Fact]
    public void HitValue_BelowOneCountsAsOne()
    {
        Assert.Equal(CombatFormulas.HitChance(1, 1, 0), CombatFormulas.HitChance(0, 0, 0));
        Assert.Equal(CombatFormulas.HitChance(1, 100, 0), CombatFormulas.HitChance(-5, 100, 0));
    }

    [Theory]
    [InlineData(50, 0.4999, true)]
    [InlineData(50, 0.5, false)]
    [InlineData(56.8, 0.567, true)]
    [InlineData(56.8, 0.568, false)]
    [InlineData(100, 0.9999, true)]
    public void Roll_SucceedsWhenTheRollIsBelowTheChance(double chance, double roll, bool expected)
    {
        var random = new ScriptedRandom(0, roll);

        Assert.Equal(expected, CombatFormulas.Roll(chance, random));
        Assert.Equal(1, random.Consumed);
    }
}
