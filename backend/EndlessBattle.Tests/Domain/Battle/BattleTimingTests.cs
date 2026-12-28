using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 battle-pacing「Actions in a fight happen one after another」裡寵物的部分：登場佔一個動作，技能與出手照常計時，
// 待機與倒下不佔時間，被暈而失去的出手算一個動作。每個動作 0.5 秒、第 1 回合從 1.0 開始
public class BattleTimingTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    // 只在發動回合生效、每回合都放的輔助技能
    private static EquippedSkill Focus(string id = "focus") =>
        new(new SkillDefinition(id, "專注", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 0)])]), 1, 1);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).TakeWhile(battleEvent => battleEvent is not RoundEvent { } next || next.Round == round)];

    // 規格「Actions of two rounds」：寵物第 1 回合登場、第 2 回合活力過了；每回合玩家先放一招、玩家先攻、寵物接著出手、怪物最後，第一回合沒有人倒下。
    // 每回合擲骰：登場或活力 0.0；技能 0.0；先攻 0.0 玩家先；玩家命中 0.99 落空；寵物命中 0.99 落空（只有物理、不擲選面）；怪物命中 0.99 落空
    [Fact]
    public void Pet_enter_and_pet_attack_times()
    {
        var player = new CombatantState(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, 100, 20);
        var monster = new CombatantState(1000, 1000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(0), Damage.Part(0), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);
        double[] round = [0.0, 0.0, 0.0, 0.99, 0.99, 0.99];
        var pet = new BattlePet("小雪", monster, [], EntryPercent: 100);

        var outcome = WogBattle.Run(player, monster, [Focus()], potions: null, new ScriptedRandom(0.99, [.. round, .. round]), pet: pet);

        Assert.Equal(
        [
            (typeof(RoundEvent), 1.0),
            (typeof(PetEnterEvent), 1.0),
            (typeof(SkillEvent), 1.5),
            (typeof(AttackEvent), 2.0),
            (typeof(AttackEvent), 2.5),
            (typeof(AttackEvent), 3.0),
            (typeof(RoundEvent), 3.5),
            (typeof(SkillEvent), 3.5),
            (typeof(AttackEvent), 4.0),
            (typeof(AttackEvent), 4.5),
        ], outcome.Events.Take(10).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
        Assert.Equal([CombatSide.Player, CombatSide.Pet, CombatSide.Monster, CombatSide.Player, CombatSide.Pet],
            outcome.Events.OfType<AttackEvent>().Take(5).Select(attack => attack.Attacker));
    }

    // 規格「A skipped pet takes no time」：第 1 回合怪物 600 把寵物打到 40%，第 2 回合活力擲 0.5 沒過；待機與接著的輔助技能都在回合開始的時間
    [Fact]
    public void A_skipped_pet_takes_no_time()
    {
        var hero = new CombatantState(10_000, 10_000, 100, 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };
        var monster = new CombatantState(100_000, 100_000, 0, 0, Damage.Fixed(600), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: 600, Intelligence: 10) { EntryRatings = Ratings };
        var pet = new BattlePet("小白", hero with { HealthPoints = 1000, MaxHealthPoints = 1000 }, [], EntryPercent: 100);

        var outcome = WogBattle.Run(hero, monster, [Focus()], null, new ScriptedRandom(0.5), pet: pet);

        var second = Round(outcome, 2);
        Assert.Equal(
            [(typeof(RoundEvent), second[0].AtSeconds), (typeof(PetIdleEvent), second[0].AtSeconds), (typeof(SkillEvent), second[0].AtSeconds)],
            second.Take(3).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
        Assert.Equal(second[0].AtSeconds + 0.5, second[3].AtSeconds);
    }

    // 寵物在當回合被暈（怪物先攻、咬中帶暈 1 回合），牠失去的出手仍是一個動作：在主角出手之後 0.5 秒，下一回合再 0.5 秒後開始
    [Fact]
    public void A_pet_attack_lost_to_a_stun_is_one_action()
    {
        var hero = new CombatantState(10_000, 10_000, 0, 0, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };
        var monster = new CombatantState(100_000, 100_000, 0, 0, Damage.Fixed(10), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };
        var bite = new EquippedSkill(new SkillDefinition("bite", "撕咬", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { OnHit = [new StunEffect(100, Rounds: 1)] }] }]) { Role = SkillRole.Attack }, 1, 1);
        var pet = new BattlePet("小白", hero, [], EntryPercent: 100);

        var outcome = WogBattle.Run(hero, monster, [], null, new ScriptedRandom(0.5), pet: pet, monsterSkills: [bite]);

        var first = Round(outcome, 1);
        var heroAttack = first.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player);
        var lost = first.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Pet);
        Assert.True(lost.Stunned);
        Assert.Equal(heroAttack.AtSeconds + 0.5, lost.AtSeconds);
        Assert.Equal(lost.AtSeconds + 0.5, Round(outcome, 2)[0].AtSeconds);
    }
}
