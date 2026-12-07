using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;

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
}
