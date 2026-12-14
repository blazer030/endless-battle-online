using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「A pet on the field acts only when its vigor roll passes」
public class PetVigorTests
{
    [Theory]
    [InlineData(228, 100.0)]
    [InlineData(114, 50.0)]
    [InlineData(1, 100.0 / 228)]
    public void Vigor_follows_the_remaining_health(int healthPoints, double percent) =>
        Assert.Equal(percent, PetVigor.Percent(healthPoints, 228), precision: 10);

    [Fact]
    public void Half_health_pet_acts_on_a_passing_roll()
    {
        Assert.True(PetVigor.Passes(114, 228, new ScriptedRandom(0.49)));
        Assert.False(PetVigor.Passes(114, 228, new ScriptedRandom(0.5)));
    }

    // 第 1 回合登場之後，每回合擲一次活力；被打掉一點 HP 的活力仍高（擲 0.3）：前三回合每回合都出手、不記待機
    [Fact]
    public void Full_health_pet_acts_every_round_after_entering()
    {
        var player = new CombatantState(1000, 1000, 0, 0, Damage.Fixed(30), null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 30, Intelligence: 10);
        var monster = new CombatantState(5000, 5000, 0, 0, Damage.Fixed(20), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);
        var pet = new BattlePet("小白", monster with { HealthPoints = 228, MaxHealthPoints = 228 }, [], EntryPercent: 100);

        var outcome = WogBattle.Run(player, monster, [], null, new ScriptedRandom(0.3), pet: pet);

        var rounds = outcome.Events.OfType<RoundEvent>().Take(3).Select(round => round.Round).ToList();
        Assert.All(rounds, round => Assert.Contains(EventsOfRound(outcome, round), battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet }));
        Assert.All(rounds, round => Assert.DoesNotContain(EventsOfRound(outcome, round), battleEvent => battleEvent is PetIdleEvent));
    }

    // 規格「A skipped round」：第 1 回合怪物先攻一下 600 把寵物打到 40%；第 2 回合活力擲 0.5（50 ≥ 40）沒過 → 待機，
    // 每回合必放的輔助技能不放、不出手，怪物打主角。三方戰鬥值相同（命中 70、暴擊 20），怪物敏捷高、擲 0.5 怪物先攻
    [Fact]
    public void A_skipped_pet_casts_and_strikes_nothing()
    {
        var ratings = new BattleRatings(10, 10, 10, 10, 10, 10, 10, 10);
        var hero = new CombatantState(10_000, 10_000, 0, 0, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = ratings };
        var monster = new CombatantState(100_000, 100_000, 0, 0, Damage.Fixed(600), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: 600, Intelligence: 10) { EntryRatings = ratings };
        var howl = new EquippedSkill(new SkillDefinition("howl", "長嚎", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 0)])]), 1, 1);
        var pet = new BattlePet("小白", hero with { HealthPoints = 1000, MaxHealthPoints = 1000 }, [howl], EntryPercent: 100);

        var outcome = WogBattle.Run(hero, monster, [], null, new ScriptedRandom(0.5), pet: pet);

        Assert.Contains(EventsOfRound(outcome, 1), battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet });
        var second = EventsOfRound(outcome, 2).ToList();
        Assert.Equal(new PetIdleEvent(second[0].AtSeconds, "小白", Stunned: false), second[0]);
        Assert.DoesNotContain(second, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet } or AttackEvent { Attacker: CombatSide.Pet });
        Assert.All(second.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster), attack => Assert.Equal(CombatSide.Player, attack.Target));
    }

    private static IEnumerable<BattleEvent> EventsOfRound(BattleOutcome outcome, int round) =>
        outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1)
            .TakeWhile(battleEvent => battleEvent is not RoundEvent);
}
