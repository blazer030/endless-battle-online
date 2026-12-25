using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 combat-formulas 的例子，數字照規格
public class CombatFormulasTests
{
    private static readonly JobDamage Warrior = new(new StatWeights(1.2, 0, 0.4, 0), new StatWeights(0, 0.6, 0, 0.2), 75);

    // 規格「A physical job」：物理 140 × 1.5 ＝ 210、下限 158；魔法 12 ＋ 6 ＝ 18、下限 14
    [Fact]
    public void Damage_uses_each_sides_own_weights()
    {
        var damage = CombatFormulas.Damage(new BaseStats(100, 20, 50, 30), Warrior, physicalAttack: 50, magicAttack: 0);

        Assert.Equal(new DamageProfile(new DamageRange(158, 210), new DamageRange(14, 18)), damage);
    }

    // 規格「Strength does not raise magic damage」
    [Fact]
    public void Strength_does_not_raise_magic_damage()
    {
        var damage = CombatFormulas.Damage(new BaseStats(200, 20, 50, 30), Warrior, physicalAttack: 50, magicAttack: 0);

        Assert.Equal(390, damage.Physical!.Maximum);
        Assert.Equal(18, damage.Magic!.Maximum);
    }

    // 規格「元素劍士 without equipment」
    [Fact]
    public void Damage_of_a_job_that_strikes_with_both_sides()
    {
        var job = new JobDamage(new StatWeights(1, 0, 0.2, 0), new StatWeights(0, 1, 0, 0.2), 70);

        var damage = CombatFormulas.Damage(new BaseStats(100, 80, 50, 50), job, physicalAttack: 0, magicAttack: 0);

        Assert.Equal(new DamageProfile(new DamageRange(77, 110), new DamageRange(63, 90)), damage);
    }

    // 規格「A stat can count toward both sides」：精神兩邊都算
    [Fact]
    public void A_stat_can_count_toward_both_sides()
    {
        var job = new JobDamage(new StatWeights(1.1, 0, 0, 0.3), new StatWeights(0, 0.3, 0, 0.6), 85);

        var damage = CombatFormulas.Damage(new BaseStats(100, 20, 0, 50), job, physicalAttack: 0, magicAttack: 0);

        Assert.Equal(new DamageProfile(new DamageRange(106, 125), new DamageRange(31, 36)), damage);
    }

    // 規格「A side without weights」：沒有那一種傷害
    [Fact]
    public void A_side_without_weights_gives_no_damage_of_that_kind()
    {
        var damage = CombatFormulas.Damage(new BaseStats(100, 0, 0, 0), new JobDamage(new StatWeights(1, 0, 0, 0), StatWeights.None, 75), physicalAttack: 0, magicAttack: 50);

        Assert.NotNull(damage.Physical);
        Assert.Null(damage.Magic);
    }

    // 魔法那一份乘魔法攻擊的倍率，不看物理攻擊
    [Fact]
    public void Damage_MagicPartUsesTheMagicAttack()
    {
        var damage = CombatFormulas.Damage(
            new BaseStats(0, 100, 0, 50), new JobDamage(StatWeights.None, new StatWeights(0, 1.3, 0, 0.3), 70), physicalAttack: 500, magicAttack: 100);

        Assert.Equal(new DamageProfile(null, new DamageRange(203, 290)), damage);
    }

    [Theory]
    [InlineData(0.0, 158)]
    [InlineData(0.5, 184)]
    [InlineData(0.9999, 210)]
    public void Part_RollsBetweenMinimumAndMaximum(double roll, int expected)
    {
        var random = new ScriptedRandom(0, roll);

        var damage = CombatFormulas.RollPart(new DamageRange(158, 210), critical: false, CombatFormulas.PhysicalCriticalDamage, random);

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

        var damage = CombatFormulas.RollPart(new DamageRange(158, 210), critical: true, (kind == AttackKind.Physical ? CombatFormulas.PhysicalCriticalDamage : CombatFormulas.MagicCriticalDamage) + bonus, random);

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
    [InlineData(1000, 1000, 500, 667)]
    [InlineData(200, 100, 300, 150)]
    [InlineData(200, 100, 200, 100)]
    [InlineData(100000, 3, 0, 1)]
    [InlineData(-250, 500, 0, 667)]
    [InlineData(-250, 100, 0, 171)]
    [InlineData(-1000, 500, 0, 833)]
    [InlineData(-5000, 500, 0, 950)]
    public void Mitigation_FollowsTheTable(int armor, int damage, int penetration, int expected)
    {
        Assert.Equal(expected, CombatFormulas.Mitigate(damage, armor, penetration));
    }

    // 規格 combat-formulas「Hit chance by ratio」的例子表：兩段直線，相同 70%、命中值 2 倍 100%、迴避值 4 倍 10%；
    // 命中值 0 是 10%、迴避值 0 是 100%、雙方都是 0 是 70%；基本機率先限制在 10～100，加技能百分點後再限制一次
    [Theory]
    [InlineData(100, 2000, 0, 10)]
    [InlineData(100, 400, 0, 10)]
    [InlineData(100, 300, 0, 30)]
    [InlineData(100, 200, 0, 50)]
    [InlineData(100, 150, 0, 60)]
    [InlineData(100, 100, 0, 70)]
    [InlineData(125, 100, 0, 77.5)]
    [InlineData(150, 100, 0, 85)]
    [InlineData(200, 100, 0, 100)]
    [InlineData(300, 100, 0, 100)]
    [InlineData(100, 100, -40, 30)]
    [InlineData(100, 100, -90, 10)]
    [InlineData(100, 2000, 30, 40)]
    [InlineData(300, 100, -20, 80)]
    [InlineData(0, 100, 0, 10)]
    [InlineData(100, 0, 0, 100)]
    [InlineData(0, 0, 0, 70)]
    public void HitChance_FollowsTheTable(int hit, int evasion, int skillPoints, double expected)
    {
        Assert.Equal(expected, Math.Round(CombatFormulas.HitChance(hit, evasion, skillPoints), 1));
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

    // 規格 combat-formulas「Critical chance by ratio」的例子表：兩段直線，相同 20%、暴擊值每高出 1% 加 0.4%（3 倍 100%）、
    // 抵抗每高出 1% 減 0.1%（3 倍 0%）；暴擊值 0 是 0、抵抗 0 是 100；基本機率先限制在 0～100，加技能百分點後再限制一次
    [Theory]
    [InlineData(1000, 1000, 0, 20)]
    [InlineData(1500, 1000, 0, 40)]
    [InlineData(2000, 1000, 0, 60)]
    [InlineData(2500, 1000, 0, 80)]
    [InlineData(3000, 1000, 0, 100)]
    [InlineData(5000, 1000, 0, 100)]
    [InlineData(750, 1000, 0, 16.67)]
    [InlineData(500, 1000, 0, 10)]
    [InlineData(1000, 3000, 0, 0)]
    [InlineData(1000, 5000, 0, 0)]
    [InlineData(0, 1000, 0, 0)]
    [InlineData(1000, 1000, 30, 50)]
    [InlineData(1000, 1000, 90, 100)]
    [InlineData(500, 1000, -20, 0)]
    [InlineData(0, 1000, 30, 30)]
    [InlineData(20, 100, 50, 50)]
    [InlineData(5000, 1000, -20, 80)]
    [InlineData(1000, 0, -20, 80)]
    public void CriticalChance_FollowsTheTable(int attacker, int defender, int skillPoints, double expected)
    {
        Assert.Equal(expected, Math.Round(CombatFormulas.CriticalChance(attacker, defender, skillPoints), 2));
    }

    // 規格「A defender without resistance is always critically hit」：抵抗 0、暴擊值大於 0 → 基本機率 100%，技能的百分點照加
    [Theory]
    [InlineData(1, 0, 100)]
    [InlineData(1, -50, 50)]
    public void CriticalChance_AgainstNoResistance_IsCertain(int attacker, int skillPoints, double expected) =>
        Assert.Equal(expected, CombatFormulas.CriticalChance(attacker, 0, skillPoints));

    // 規格「A rating of zero never crits on its own」：0 對 0 也是 0%
    [Fact]
    public void CriticalChance_OfAZeroRating_IsNone() =>
        Assert.Equal(0, CombatFormulas.CriticalChance(0, 0, 0));

    [Theory]
    [InlineData(100, 400, 5.9)]
    [InlineData(100, 200, 20)]
    [InlineData(100, 100, 50)]
    [InlineData(200, 100, 80)]
    [InlineData(500, 100, 95)]
    [InlineData(100, 500, 5)]
    public void Initiative_FollowsTheTable(int player, int monster, double expected)
    {
        Assert.Equal(expected, Math.Round(CombatFormulas.InitiativeChance(player, monster), 1));
    }

    [Theory]
    [InlineData(100, 400, 0, 26)]
    [InlineData(100, 100, 0, 50)]
    [InlineData(200, 100, 0, 63.3)]
    [InlineData(100, 100, 50, 90)]
    public void EscapeChance_FollowsTheTable(int player, int monster, int skillPoints, double expected)
    {
        Assert.Equal(expected, Math.Round(CombatFormulas.EscapeChance(player, monster, skillPoints), 1));
    }

    [Theory]
    [InlineData(1000, 4000, 12, 44, 88)]
    [InlineData(1000, 1000, 30, 35, 70)]
    [InlineData(2000, 1000, 40, 30, 60)]
    [InlineData(4000, 1000, 48, 26, 52)]
    public void Resistance_FollowsTheTable(int target, int caster, double resistance, double stun, int damageOverTime)
    {
        var actual = CombatFormulas.StatusResistance(target, caster);

        Assert.Equal(resistance, Math.Round(actual, 1));
        Assert.Equal(stun, Math.Round(CombatFormulas.Resist(50, actual), 1));
        Assert.Equal(damageOverTime, CombatFormulas.ResistDamage(100, actual));
    }

    [Theory]
    [InlineData(1000, 4000, 8)]
    [InlineData(1000, 1000, 20)]
    [InlineData(3000, 1000, 30)]
    [InlineData(1500, 1000, 24)]
    public void MagicResistanceChance_FollowsTheTable(int defender, int attacker, double expected)
    {
        Assert.Equal(expected, Math.Round(CombatFormulas.MagicResistanceChance(defender, attacker), 1));
        Assert.Equal(100, CombatFormulas.ResistMagic(200));
    }

    // 規格 combat-stat-weights Scenario「Critical damage does not go below 100」：暴擊傷害被扣到 100 以下時取 100，上限 200 的暴擊就是 200
    [Fact]
    public void RollPart_CriticalDamageDoesNotGoBelowOneHundred() =>
        Assert.Equal(200, CombatFormulas.RollPart(new DamageRange(150, 200), critical: true, CombatFormulas.PhysicalCriticalDamage - 60, new ScriptedRandom(0.5)));

    // 規格 combat-formulas「Resistance by ratio」最後一欄：疊層持續傷害的施加以 100 ×（1 − 抵抗率）擲
    [Theory]
    [InlineData(1000, 4000, 88)]
    [InlineData(1000, 1000, 70)]
    [InlineData(2000, 1000, 60)]
    [InlineData(4000, 1000, 52)]
    public void LayeredApplication_PassesAtOneMinusResistance(int target, int caster, double passes) =>
        Assert.Equal(passes, Math.Round(CombatFormulas.LayeredApplicationChance(CombatFormulas.StatusResistance(target, caster)), 1));

    // 規格 Scenario「Two zeros do not divide by zero」：雙方都是 0 時當成雙方都是 1；暴擊率例外，暴擊值 0 是 0%
    [Fact]
    public void Ratios_OfTwoZeros_CountBothAsOne()
    {
        Assert.Equal(0, CombatFormulas.CriticalChance(0, 0, 0));
        Assert.Equal(30, CombatFormulas.StatusResistance(0, 0));
        Assert.Equal(50, CombatFormulas.InitiativeChance(0, 0));
        Assert.Equal(50, CombatFormulas.EscapeChance(0, 0, 0));
        Assert.Equal(20, CombatFormulas.MagicResistanceChance(0, 0));
        Assert.Equal(70, CombatFormulas.HitChance(0, 0, 0));
    }

    // 只有一方是 0 時照算，不再把 0 當 1
    [Fact]
    public void Ratios_WithOneZero_KeepTheZero()
    {
        Assert.Equal(100, CombatFormulas.CriticalChance(100, 0, 0));
        Assert.Equal(0, CombatFormulas.CriticalChance(0, 100, 0));
        Assert.Equal(CombatFormulas.MinimumHitChance, CombatFormulas.HitChance(0, 100, 0));
    }

    [Fact]
    public void ResistedDamage_IsAtLeastOne()
    {
        Assert.Equal(1, CombatFormulas.ResistMagic(1));
        Assert.Equal(1, CombatFormulas.ResistDamage(1, 48));
    }
}
