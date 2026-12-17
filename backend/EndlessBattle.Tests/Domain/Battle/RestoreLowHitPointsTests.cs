using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「A restore can be multiplied while the caster's HP is low」
public class RestoreLowHitPointsTests
{
    private static CombatantState Caster(int hp = 1000, int hpMax = 1000, int sp = 100, int spMax = 100, int intelligence = 0) =>
        new(hp, hpMax, sp, spMax, PhysicalDamage: Damage.Fixed(100), MagicDamage: Damage.Fixed(100), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0,
            Strength: 0, Intelligence: intelligence);

    // 機率 100 的攻擊技能：一筆魔法出手，命中後回復
    private static EquippedSkill Bolt(RestoreEffect onHit) =>
        new(new SkillDefinition("bolt", "聖光", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 100, 1, DamageType.Magic, null) { OnHit = [onHit] }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    // 機率 100 的輔助技能，效果只有一個回復
    private static EquippedSkill Support(RestoreEffect effect) =>
        new(new SkillDefinition("heal", "治癒術", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [effect])]) { Role = SkillRole.Support }, 1, 1);

    // 規格「A heal from damage doubles below the threshold」：最大 HP 1000、回復傷害 20%、低於 50% ×2、那一下 300
    [Theory]
    [InlineData(500, 60)]
    [InlineData(499, 120)]
    public void Restore_LowHitPoints_DoublesHealFromDamageBelowThreshold(int healthPoints, int heal)
    {
        var restore = new RestoreEffect(SkillResource.HitPoints, null, 20, Rounds: 0) { LowHitPoints = new LowHitPoints(50, 2) };
        var caster = new SkillCaster(Caster(hp: healthPoints), [Bolt(restore)]);
        caster.CastAttack(healthPoints, 100, new ScriptedRandom(0.0));

        var cast = caster.StrikeLanded(0, damage: 300, healthPoints, 100, new ScriptedRandom(0.0));

        Assert.Equal(heal, cast!.Heal);
    }

    // 規格「A scaled heal grows below the threshold」：智力 100、最大 HP 2000、智力 × 6、低於 30% ×1.5
    [Theory]
    [InlineData(600, 600)]
    [InlineData(599, 900)]
    public void Restore_LowHitPoints_GrowsScaledHealBelowThreshold(int healthPoints, int heal)
    {
        var restore = new RestoreEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 6)], null, Rounds: 0) { LowHitPoints = new LowHitPoints(30, 1.5) };
        var caster = new SkillCaster(Caster(hp: healthPoints, hpMax: 2000, intelligence: 100), [Support(restore)]);

        var cast = Assert.Single(caster.CastBeforeAttack(healthPoints, 100, new ScriptedRandom(0.0)));

        Assert.Equal(heal, cast.Heal);
    }

    // 規格「A restore of SP reads the caster's HP」：最大 HP 1000、HP 400、最大 SP 500、SP 100，回 SP 最大值 10% 低於 50% ×2 → 100
    [Fact]
    public void Restore_LowHitPoints_OnSkillPointsReadsTheCastersHitPoints()
    {
        var restore = new RestoreEffect(SkillResource.SkillPoints, null, null, Rounds: 0) { PercentOfMaximum = 10, LowHitPoints = new LowHitPoints(50, 2) };
        var caster = new SkillCaster(Caster(hp: 400, sp: 100, spMax: 500), [Support(restore)]);

        var cast = Assert.Single(caster.CastBeforeAttack(400, 100, new ScriptedRandom(0.0)));

        Assert.Equal(100, cast.ManaPointsGain);
    }

    // 規格：讀的是付完這次發動的消耗之後的 HP。HP 520、消耗 HP 30 → 490 低於 50%，回 SP 最大值 10% × 2
    [Fact]
    public void Restore_LowHitPoints_ReadsHitPointsAfterTheCostIsPaid()
    {
        var restore = new RestoreEffect(SkillResource.SkillPoints, null, null, Rounds: 0) { PercentOfMaximum = 10, LowHitPoints = new LowHitPoints(50, 2) };
        var skill = Support(restore);
        var level = skill.Skill.Levels[0] with { Costs = [new SkillCost(SkillCostKind.HitPoints, 30)] };
        var caster = new SkillCaster(Caster(hp: 520, sp: 100, spMax: 500), [skill with { Skill = skill.Skill with { Levels = [level] } }]);

        var cast = Assert.Single(caster.CastBeforeAttack(520, 100, new ScriptedRandom(0.0)));

        Assert.Equal((490, 100), (cast.HealthPointsAfter, cast.ManaPointsGain));
    }

    // 規格：暴擊倍數與低 HP 的倍率同時成立時兩個都乘。傷害 300 × 2% × 暴擊 2 × 低 HP 2 = 24 SP
    [Fact]
    public void Restore_LowHitPoints_MultipliesWithTheCriticalMultiplier()
    {
        var restore = new RestoreEffect(SkillResource.SkillPoints, null, 2, Rounds: 0) { CriticalMultiplier = 2, LowHitPoints = new LowHitPoints(50, 2) };
        var absorb = new EquippedSkill(new SkillDefinition("absorb", "魔力吸收", SkillType.Passive, SkillTiming.AfterMagicHit, "",
            [new SkillLevel(1, 0, 0, [], [], [restore])]), 1, 2);
        var caster = new SkillCaster(Caster(hp: 400, sp: 0, spMax: 500), [absorb]);

        var cast = Assert.Single(caster.CastAfterHit(SkillTiming.AfterMagicHit, damage: 300, healthPoints: 400, manaPoints: 0, new ScriptedRandom(0.0), critical: true));

        Assert.Equal(24, cast.ManaPointsGain);
    }
}
