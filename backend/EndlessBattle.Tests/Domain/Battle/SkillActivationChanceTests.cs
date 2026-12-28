using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Changing the activation chance of skills」。擲出 n（1～100）用 (n − 0.5) ÷ 100
public class SkillActivationChanceTests
{
    private static double Roll(int value) => (value - 0.5) / 100;

    private static CombatantState Fighter() =>
        new(1000, 1000, 1000, 1000, Damage.Fixed(10), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20);

    private static StatChangeEffect Change(double percent, SkillTarget target = SkillTarget.Caster, int rounds = 0) =>
        new(target, SkillStat.SkillActivationChance, Percent: percent, Amount: null, Scaling: null, Rounds: rounds);

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    // 被擲的技能：機率 chance、冷卻 0 的輔助技能，效果是自己的物理傷害 +1%
    private static EquippedSkill Rolled(int chance, int slot = 1) =>
        new(new SkillDefinition("rolled", "rolled", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, chance)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 1, Amount: null, Scaling: null, Rounds: 1)])])
            { Role = SkillRole.Support }, 1, slot);

    private static bool Activates(IReadOnlyList<EquippedSkill> skills, int roll)
    {
        var caster = new SkillCaster(Fighter(), skills);
        caster.ExpireAtRoundStart();
        return caster.CastBeforeAttack(1000, 1000, new ScriptedRandom(Roll(roll))).Any(cast => cast.Equipped.Skill.Id == "rolled");
    }

    // 例表：機率、身上的增減（自己的常駐技能；"a|b" 是兩招、"a+b" 是同一招的兩個效果）→ 擲到幾以下發動（0 是都不發動）
    [Theory]
    [InlineData(100, "-50", 50)]
    [InlineData(25, "-50", 12)]
    [InlineData(100, "-50|-50", 25)]
    [InlineData(100, "-30+-20", 50)]
    [InlineData(60, "100", 100)]
    [InlineData(40, "-100", 0)]
    [InlineData(100, "-60+-60|-60+-60", 0)]
    public void The_chance_is_scaled(int chance, string changes, int highestPassingRoll)
    {
        var slot = 2;
        var changing = changes.Split('|')
            .Select(skill => AlwaysOn($"change-{slot}", slot++, [.. skill.Split('+').Select(percent => (SkillEffect)Change(double.Parse(percent)))]))
            .ToList();
        List<EquippedSkill> skills = [Rolled(chance), .. changing];

        if (highestPassingRoll > 0)
        {
            Assert.True(Activates(skills, highestPassingRoll));
        }

        if (highestPassingRoll < 100)
        {
            Assert.False(Activates(skills, highestPassingRoll + 1));
        }
    }

    // 規格「A raise on the caster is amplified like any buff」：放大增益 10%、持續中的輔助技能給自己 +20 → 算 +22，機率 50 的技能擲 61 以下發動
    [Theory]
    [InlineData(61, true)]
    [InlineData(62, false)]
    public void A_raise_on_the_caster_is_amplified_like_any_buff(int roll, bool activates)
    {
        var raise = new EquippedSkill(new SkillDefinition("raise", "raise", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [Change(20, rounds: 3)])]) { Role = SkillRole.Support }, 1, 1);
        var caster = new SkillCaster(Fighter(), [raise, Rolled(50, slot: 2), AlwaysOn("amplify", 3, new BuffAmplifyEffect(10))]);
        caster.ExpireAtRoundStart();

        var casts = caster.CastBeforeAttack(1000, 1000, new ScriptedRandom(Roll(1), Roll(1), Roll(roll)));

        Assert.Equal(activates, casts.Any(cast => cast.Equipped.Skill.Id == "rolled"));
    }

    // 規格「Always-on skills and effect chances are untouched」：自己 −50 時常駐技能照樣生效；機率 100 的技能擲 50 發動，暈眩的機率仍是 40（擲 40 上得去；被減半的話上不去）
    [Fact]
    public void Always_on_skills_and_effect_chances_are_untouched()
    {
        var stun = new EquippedSkill(new SkillDefinition("stun", "stun", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(40, Rounds: 1)])]) { Role = SkillRole.Support }, 1, 1);
        var caster = new SkillCaster(Fighter(), [stun, AlwaysOn("lowered", 2, Change(-50)),
            AlwaysOn("strong", 3, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 10, Amount: null, Scaling: null, Rounds: 0))]);
        caster.ExpireAtRoundStart();

        Assert.Single(Assert.Single(caster.CastBeforeAttack(1000, 1000, new ScriptedRandom(0.99, Roll(50), Roll(40)))).Stuns);
        Assert.Equal(1.1, Math.Round(caster.Current.PhysicalDamage, 6));
    }

    // 同一個情境實際打一場：自己 −50 時機率 100 的暈眩技能擲 50 以下才發動，暈眩照 40 ×（1 − 怪物的抵抗率）擲。
    // 怪物異常狀態抵抗 10 對主角精神 10 → 抵抗率 30%、暈眩率 28；擲骰一律同一個數：27.5 暈到、28.5 暈不到（若被減半成 14，27.5 也暈不到）
    [Theory]
    [InlineData(0.275, true)]
    [InlineData(0.285, false)]
    public void A_lowered_casters_stun_is_rolled_at_its_own_chance_against_resistance(double roll, bool stunned)
    {
        var stun = new EquippedSkill(new SkillDefinition("stun", "stun", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(40, Rounds: 1)])]) { Role = SkillRole.Support }, 1, 1);
        var monster = Fighter() with { EntryRatings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000, StatusResistance = 10 } };

        var outcome = WogBattle.Run(Fighter() with { EntryRatings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 } }, monster,
            [stun, AlwaysOn("lowered", 2, Change(-50))], new ScriptedRandom(roll));

        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { SkillId: "stun" });
        Assert.Equal(stunned, outcome.Events.OfType<AttackEvent>().Any(attack => attack is { Attacker: CombatSide.Monster, Stunned: true }));
    }

    // 落在對手身上的增減從生效那一刻起算，同一回合稍後擲的技能也算：主角先攻、輔助技能讓怪物 −50；
    // 怪物發動率 100 的技能在同一回合擲 50 發動、擲 51 不發動（擲骰一律同一個數）
    [Theory]
    [InlineData(50, true)]
    [InlineData(51, false)]
    public void A_change_on_the_opponent_counts_for_skills_rolled_later_that_round(int roll, bool monsterActivates)
    {
        var mark = new EquippedSkill(new SkillDefinition("mark", "mark", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [Change(-50, SkillTarget.Opponent, rounds: 3)])]) { Role = SkillRole.Support }, 1, 1);
        var monsterSkill = new EquippedSkill(Rolled(10).Skill.WithActivationRate(100), 1, 1);

        var outcome = WogBattle.Run(Fighter(), Fighter() with { Agility = 1 }, [mark, AlwaysOn("initiative", 8, new ActsFirstEffect())], potions: null,
            new ScriptedRandom(Roll(roll)), pet: null, monsterSkills: [monsterSkill]);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<SkillEvent>().ToList();
        Assert.Contains(firstRound, skillEvent => skillEvent.SkillId == "mark");
        Assert.Equal(monsterActivates, firstRound.Any(skillEvent => skillEvent.SkillId == "rolled"));
    }
}
