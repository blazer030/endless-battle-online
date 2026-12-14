using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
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

    // 第 1 回合登場之後，每回合擲一次活力；滿 HP 的活力是 100%，一定過：每一回合都出手、不記待機
    [Fact]
    public void Full_health_pet_acts_every_round_after_entering()
    {
        var player = new CombatantState(1000, 1000, 0, 0, Damage.Fixed(30), null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 30, Intelligence: 10);
        var monster = new CombatantState(5000, 5000, 0, 0, Damage.Fixed(20), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);
        var pet = new BattlePet("小白", monster with { HealthPoints = 228, MaxHealthPoints = 228 }, [], EntryPercent: 100);

        var outcome = WogBattle.Run(player, monster, [], null, new ScriptedRandom(0.3), pet: null, battlePet: pet);

        var rounds = outcome.Events.OfType<RoundEvent>().Take(3).Select(round => round.Round).ToList();
        Assert.All(rounds, round => Assert.Contains(EventsOfRound(outcome, round), battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet }));
        Assert.Empty(outcome.Events.OfType<PetIdleEvent>());
    }

    private static IEnumerable<BattleEvent> EventsOfRound(BattleOutcome outcome, int round) =>
        outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1)
            .TakeWhile(battleEvent => battleEvent is not RoundEvent);
}
