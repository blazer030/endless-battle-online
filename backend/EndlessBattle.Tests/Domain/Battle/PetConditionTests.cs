using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Activation conditions are a list」的「The pet condition」：條件只有 PetAbsentOrHitPointsBelow 50，另有 SP 消耗與冷卻
public class PetConditionTests
{
    private static CombatantState Hero() =>
        new(HealthPoints: 100, MaxHealthPoints: 100, ManaPoints: 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: Damage.Fixed(0),
            PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 25, Element: 0, Strength: 100, Intelligence: 0);

    private static EquippedSkill Call() =>
        new(new SkillDefinition("call", "呼喚", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 50)], [new SkillCost(SkillCostKind.SkillPoints, 10)], [new PetEntryEffect(false)])])
            { Role = SkillRole.Support }, 1, 1);

    private static PetStatus? StatusOf(string pet) => pet switch
    {
        "none carried" => null,
        "off the field, entry chance 26%" => new PetStatus(OnField: false, Fallen: false, HealthPoints: 1000, MaxHealthPoints: 1000, EntryChance: 26),
        "off the field, entry chance 0%" => new PetStatus(OnField: false, Fallen: false, HealthPoints: 1000, MaxHealthPoints: 1000, EntryChance: 0),
        "on the field at 400 of 1000 HP" => new PetStatus(OnField: true, Fallen: false, HealthPoints: 400, MaxHealthPoints: 1000, EntryChance: 26),
        "on the field at 500 of 1000 HP" => new PetStatus(OnField: true, Fallen: false, HealthPoints: 500, MaxHealthPoints: 1000, EntryChance: 26),
        "fallen" => new PetStatus(OnField: false, Fallen: true, HealthPoints: 0, MaxHealthPoints: 1000, EntryChance: 26),
        _ => throw new ArgumentOutOfRangeException(nameof(pet)),
    };

    // 例表「when it holds」：成立時發動、扣 SP；不成立時不發動、不扣 SP、不擲骰；都不擲骰
    [Theory]
    [InlineData("none carried", false)]
    [InlineData("off the field, entry chance 26%", true)]
    [InlineData("off the field, entry chance 0%", false)]
    [InlineData("on the field at 400 of 1000 HP", true)]
    [InlineData("on the field at 500 of 1000 HP", false)]
    [InlineData("fallen", false)]
    public void The_pet_condition(string pet, bool holds)
    {
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Hero(), [Call()]) { PetStatus = () => StatusOf(pet) };
        caster.ExpireAtRoundStart();

        var casts = caster.CastBeforeAttack(healthPoints: 100, manaPoints: 100, random);

        Assert.Equal(holds ? [90] : [], casts.Select(cast => cast.ManaPointsAfter));
        Assert.Equal(0, random.Consumed);
    }

    // 不成立時不進冷卻：下一回合成立時就發動
    [Fact]
    public void A_condition_that_does_not_hold_starts_no_cooldown()
    {
        var status = StatusOf("on the field at 500 of 1000 HP");
        var caster = new SkillCaster(Hero(), [Call()]) { PetStatus = () => status };
        caster.CastBeforeAttack(healthPoints: 100, manaPoints: 100, new ScriptedRandom(0.0));
        caster.ExpireAtRoundStart();
        status = StatusOf("on the field at 400 of 1000 HP");

        Assert.Single(caster.CastBeforeAttack(healthPoints: 100, manaPoints: 100, new ScriptedRandom(0.0)));
    }
}
