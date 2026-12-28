using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Guaranteeing the hits of the next action」與「An effect can start when the caster evades」。
// 擲 0.99：先攻是怪物、物理都落空、不暴擊；擲 0.0：先攻是玩家。必定命中、必定暴擊的一下不擲命中與暴擊、只擲傷害
public class WogBattleGuaranteedStrikeTests
{
    private static CombatantState Player() =>
        new(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static CombatantState Monster() =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(10), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    private static GuaranteedStrikeEffect Guaranteed(bool alwaysHit = true, bool alwaysCritical = true) =>
        new(alwaysHit, alwaysCritical) { Trigger = SkillEffectTrigger.Evaded };

    private static EquippedSkill AlwaysOn(SkillEffect effect, string id = "guaranteed", int slot = 1) =>
        new(new SkillDefinition(id, "伺機", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, slot);

    private static List<AttackEvent> AttacksBy(BattleOutcome outcome, CombatSide attacker) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker)];

    // 規格「The next action cannot miss and is critical」：第 1 回合怪物先攻、落空 → 玩家的普通攻擊必中且暴擊；
    // 第 2 回合擲 0.0 玩家先攻，之後一律 0.99 → 照常判定、落空
    [Fact]
    public void The_next_action_cannot_miss_and_is_critical()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [AlwaysOn(Guaranteed())], new ScriptedRandom(0.99, 0.99, 0.99, 0.99, 0.0));

        var attacks = AttacksBy(outcome, CombatSide.Player).Take(2).Select(attack => attack.Parts.Single()).ToList();
        Assert.Equal([(true, true), (false, false)], attacks.Select(part => (part.Hit, part.Critical)));
    }

    // 規格「Only the critical is guaranteed」：只有必定暴擊時，命中照常判定（擲 0.99 落空）
    [Fact]
    public void Only_the_critical_is_guaranteed()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [AlwaysOn(Guaranteed(alwaysHit: false))], new ScriptedRandom(0.99));

        Assert.False(AttacksBy(outcome, CombatSide.Player)[0].Parts.Single().Hit);
    }

    // 規格「Every strike of the action is covered」：怪物落空後，玩家發動 2 下的攻擊技能（發動骰 0.99 → 100 ≤ 100），兩下都必中暴擊；
    // 第 2 回合擲 0.0 玩家先攻、技能冷卻中，普通攻擊照常判定、落空
    [Fact]
    public void Every_strike_of_the_action_is_covered()
    {
        var twice = new EquippedSkill(new SkillDefinition("twice", "連刺", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, JudgedAs: null)],
            }]) { Role = SkillRole.Attack }, 1, 2);

        var outcome = WogBattle.Run(Player(), Monster(), [AlwaysOn(Guaranteed()), twice], new ScriptedRandom(0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.0));

        var parts = AttacksBy(outcome, CombatSide.Player).Take(3).Select(attack => attack.Parts.Single()).ToList();
        Assert.Equal([(true, true), (true, true), (false, false)], parts.Select(part => (part.Hit, part.Critical)));
    }

    // 規格「A stunned action uses it up」：第 1 回合先攻 0.0 玩家先、落空（0.99），怪物落空（0.99）→ 有了必中必暴；怪物回合結束時發動暈眩
    //（發動骰 0.0、暈眩骰 0.0 擲中），暈的是第 2 回合，那次出手把它用掉。第 3 回合先攻 0.0 玩家先，之後一律 0.99 → 照常判定、落空
    [Fact]
    public void A_stunned_action_uses_it_up()
    {
        var stun = new EquippedSkill(new SkillDefinition("monster-stun", "定身", SkillType.Active, SkillTiming.RoundEnd, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(100, Rounds: 1)])]), 1, 1);

        var outcome = WogBattle.Run(Player(), Monster(), [AlwaysOn(Guaranteed())], null, new ScriptedRandom(0.99, 0.0, 0.99, 0.99, 0.0, 0.0, 0.99, 0.99, 0.0), null,
            monsterSkills: [stun]);

        var attacks = AttacksBy(outcome, CombatSide.Player).Take(3).ToList();
        Assert.Equal([false, true, false], attacks.Select(attack => attack.Stunned));
        Assert.False(attacks[2].Parts.Single().Hit);
    }

    // 規格「A pet's hit SHALL NOT be changed」：必定命中與暴擊只給持有者。登場率 99.5 的寵物：第 1 回合擲 0.999 沒登場，先攻 0.0 玩家先、
    // 之後一律 0.99——玩家落空、怪物打主角落空（主角迴避）→ 主角的必定命中與暴擊等下一次出手；第 2 回合寵物登場（99 < 99.5）、怪物先攻打寵物落空，
    // 主角打中又暴擊，寵物接著出手照常擲 0.99 落空
    [Fact]
    public void A_pets_hit_is_not_guaranteed()
    {
        var pet = new BattlePet("小狗", Player(), [], EntryPercent: 99.5);

        var outcome = WogBattle.Run(Player(), Monster(), [AlwaysOn(Guaranteed())], null, new ScriptedRandom(0.99, 0.999, 0.0), pet: pet);

        var roundTwo = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent).ToList();
        Assert.Contains(roundTwo, battleEvent => battleEvent is PetEnterEvent);
        Assert.True(Assert.Single(roundTwo.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Player).Parts.Single().Critical);
        Assert.False(Assert.Single(roundTwo.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Pet).Parts.Single().Hit);
    }

    // 規格「Inside a lasting support skill only evasions during the skill count」：自己迴避 +20%、3 回合，加上迴避觸發的必定命中與暴擊，
    // 第 2 回合發動（第 2～4 回合持續）。evadedRound 是迴避發生的回合，afterActing 表示發生在自己那一回合出手之後
    // （第 1 列：第 1 回合出手後才迴避、第 2 回合發動技能後出手 → 發動前的迴避不算，照常判定）；
    // guardedRound 是自己下一次出手的回合，那一次是否必定命中與暴擊
    [Theory]
    [InlineData(1, true, 2, false)]
    [InlineData(3, false, 3, true)]
    [InlineData(4, true, 5, true)]
    [InlineData(5, false, 5, false)]
    public void Inside_a_lasting_support_skill_only_evasions_during_the_skill_count(int evadedRound, bool afterActing, int guardedRound, bool guaranteed)
    {
        var smoke = new EquippedSkill(new SkillDefinition("smoke", "煙霧彈", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.EvasionRating, 20, null, null, Rounds: 3), Guaranteed()])]), 1, 1);
        var caster = new SkillCaster(Player(), [smoke]);

        for (var round = 1; round <= guardedRound; round++)
        {
            caster.ExpireAtRoundStart();
            if (round == 2)
            {
                Assert.Single(caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0)));
            }

            if (round == evadedRound && !afterActing)
            {
                caster.Evaded();
            }

            if (round == guardedRound)
            {
                Assert.Equal((guaranteed, guaranteed), (caster.Current.GuaranteedHit, caster.Current.GuaranteedCritical));
            }

            caster.EndAttack();
            if (round == evadedRound && afterActing)
            {
                caster.Evaded();
            }
        }

        Assert.False(caster.Current.GuaranteedHit);
    }
}
