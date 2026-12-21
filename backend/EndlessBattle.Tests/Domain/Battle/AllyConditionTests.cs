using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Activation conditions are a list」的 AllyHitPointsBelow 與「Restores and cleanses can go to an ally」的
// 「The condition looks at both allies」：主角最大 HP 2000，技能只有條件 AllyHitPointsBelow 60，另有 SP 消耗
public class AllyConditionTests
{
    private static CombatantState Hero() =>
        new(HealthPoints: 2000, MaxHealthPoints: 2000, ManaPoints: 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: Damage.Fixed(0),
            PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 25, Element: 0, Strength: 100, Intelligence: 0);

    private static EquippedSkill Guard(SkillConditionKind kind = SkillConditionKind.AllyHitPointsBelow, int percent = 60) =>
        new(new SkillDefinition("guard", "守護", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(kind, percent)], [new SkillCost(SkillCostKind.SkillPoints, 10)],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalArmor, 10, null, null, 1)])])
            { Role = SkillRole.Support }, 1, 1);

    private static PetStatus? StatusOf(string pet) => pet switch
    {
        "none carried" => null,
        "on the field at 600 of 1000 HP" => new PetStatus(OnField: true, Fallen: false, HealthPoints: 600, MaxHealthPoints: 1000, EntryChance: 26),
        "on the field at 599 of 1000 HP" => new PetStatus(OnField: true, Fallen: false, HealthPoints: 599, MaxHealthPoints: 1000, EntryChance: 26),
        "on the field at 1000 of 1000 HP" => new PetStatus(OnField: true, Fallen: false, HealthPoints: 1000, MaxHealthPoints: 1000, EntryChance: 26),
        "off the field at 100 of 1000 HP" => new PetStatus(OnField: false, Fallen: false, HealthPoints: 100, MaxHealthPoints: 1000, EntryChance: 26),
        "fallen" => new PetStatus(OnField: false, Fallen: true, HealthPoints: 0, MaxHealthPoints: 1000, EntryChance: 26),
        _ => throw new ArgumentOutOfRangeException(nameof(pet)),
    };

    // 例表「at the support phase」：成立時發動、扣 SP；都不擲骰
    [Theory]
    [InlineData(1200, "on the field at 600 of 1000 HP", false)]
    [InlineData(1200, "on the field at 599 of 1000 HP", true)]
    [InlineData(1199, "on the field at 1000 of 1000 HP", true)]
    [InlineData(1200, "off the field at 100 of 1000 HP", false)]
    [InlineData(1200, "fallen", false)]
    [InlineData(1199, "none carried", true)]
    public void The_condition_looks_at_both_allies(int heroHealthPoints, string pet, bool activates)
    {
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Hero(), [Guard()]) { PetStatus = () => StatusOf(pet) };
        caster.ExpireAtRoundStart();

        var casts = caster.CastBeforeAttack(healthPoints: heroHealthPoints, manaPoints: 100, random);

        Assert.Equal(activates ? [90] : [], casts.Select(cast => cast.ManaPointsAfter));
        Assert.Equal(0, random.Consumed);
    }

    // 只有自己一個我方時和 HitPointsBelow 一樣：剛好等於門檻（1200 = 60%）不成立，1199 成立
    [Theory]
    [InlineData(1200)]
    [InlineData(1199)]
    public void Alone_it_holds_as_hit_points_below_would(int heroHealthPoints)
    {
        bool Activates(SkillConditionKind kind)
        {
            var caster = new SkillCaster(Hero(), [Guard(kind)]);
            caster.ExpireAtRoundStart();
            return caster.CastBeforeAttack(healthPoints: heroHealthPoints, manaPoints: 100, new ScriptedRandom(0.0)).Count > 0;
        }

        Assert.Equal(Activates(SkillConditionKind.HitPointsBelow), Activates(SkillConditionKind.AllyHitPointsBelow));
    }

    // 門檻 100：滿血以外都成立
    [Fact]
    public void A_threshold_of_100_holds_below_full()
    {
        var caster = new SkillCaster(Hero(), [Guard(percent: 100)]) { PetStatus = () => StatusOf("on the field at 1000 of 1000 HP") };
        caster.ExpireAtRoundStart();

        Assert.Single(caster.CastBeforeAttack(healthPoints: 1999, manaPoints: 100, new ScriptedRandom(0.0)));
    }

    // 沒帶寵物的整場戰鬥：同一顆種子下，AllyHitPointsBelow 60 和 HitPointsBelow 60 的事件完全相同
    [Fact]
    public void Without_a_pet_a_battle_is_the_same_as_with_hit_points_below()
    {
        var monster = new CombatantState(5000, 5000, 0, 0, Damage.Fixed(150), null, 0, 0, Agility: 30, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10);

        var ally = WogBattle.Run(Hero(), monster, [Guard()], null, new SeededRandom(7));
        var self = WogBattle.Run(Hero(), monster, [Guard(SkillConditionKind.HitPointsBelow)], null, new SeededRandom(7));

        Assert.Contains(self.Events, battleEvent => battleEvent is SkillEvent { SkillId: "guard" });
        Assert.Equal(self.Events, ally.Events);
    }

    // 整場戰鬥裡看在場寵物的 HP：主角滿血、怪物第 1 回合把寵物打到 400／1000，第 2 回合開頭發動
    [Fact]
    public void In_a_battle_it_reads_the_pet_on_the_field()
    {
        var monster = new CombatantState(1_000_000, 1_000_000, 0, 0, Damage.Fixed(600), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10);
        var pet = new BattlePet("小白", new CombatantState(1000, 1000, 100, 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10),
            [], EntryPercent: 100);

        var outcome = WogBattle.Run(Hero() with { Agility = 1000 }, monster, [Guard()], null, new ScriptedRandom(0.5), pet);

        var rounds = outcome.Events.Where(battleEvent => battleEvent is RoundEvent or SkillEvent { SkillId: "guard" }).ToList();
        Assert.IsType<SkillEvent>(rounds[rounds.FindIndex(battleEvent => battleEvent is RoundEvent { Round: 2 }) + 1]);
        Assert.Equal(1, outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).Count(battleEvent => battleEvent is RoundEvent));
        Assert.DoesNotContain(outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }), battleEvent => battleEvent is SkillEvent { SkillId: "guard" });
    }
}
