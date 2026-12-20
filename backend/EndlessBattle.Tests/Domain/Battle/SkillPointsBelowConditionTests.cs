using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「A skill can wait for low skill points」
public class SkillPointsBelowConditionTests
{
    private static CombatantState Caster(int maxSkillPoints) =>
        new(HealthPoints: 100, MaxHealthPoints: 100, ManaPoints: maxSkillPoints, MaxManaPoints: maxSkillPoints, PhysicalDamage: Damage.Fixed(100), MagicDamage: Damage.Fixed(0),
            PhysicalArmor: 50, MagicArmor: 50, Agility: 20, Spirit: 25, Element: 0, Strength: 100, Intelligence: 0);

    // 不耗 SP、持續 1 回合提高自己物理傷害的輔助技能
    private static EquippedSkill Waiting(params SkillCondition[] conditions) =>
        new(new SkillDefinition("drain", "汲取", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, conditions, [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 1)])]) { Role = SkillRole.Support }, 1, 1);

    private static readonly SkillCondition HalfSkillPoints = new(SkillConditionKind.SkillPointsBelow, 50);

    [Theory]
    [InlineData(200, false)]
    [InlineData(100, false)]
    [InlineData(99, true)]
    [InlineData(0, true)]
    public void The_skill_waits_until_skill_points_are_low(int skillPoints, bool holds)
    {
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Caster(maxSkillPoints: 200), [Waiting(HalfSkillPoints)]);

        var casts = caster.CastBeforeAttack(healthPoints: 100, manaPoints: skillPoints, random);

        Assert.Equal(holds ? 1 : 0, casts.Count);
        Assert.Equal(0, random.Consumed);
    }

    // 不成立時不擲後面的機率：耗用的亂數和沒裝這招一樣（都是 0）
    [Fact]
    public void A_failed_condition_rolls_nothing()
    {
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Caster(maxSkillPoints: 200), [Waiting(HalfSkillPoints, new SkillCondition(SkillConditionKind.Chance, 50))]);

        var casts = caster.CastBeforeAttack(healthPoints: 100, manaPoints: 200, random);

        Assert.Empty(casts);
        Assert.Equal(0, random.Consumed);
    }

    // 最大 SP 0 的怪物：SP 0 也不算低於一半
    [Fact]
    public void A_combatant_without_skill_points_never_meets_it()
    {
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Caster(maxSkillPoints: 0), [Waiting(HalfSkillPoints)]);

        var casts = caster.CastBeforeAttack(healthPoints: 100, manaPoints: 0, random);

        Assert.Empty(casts);
    }
}
