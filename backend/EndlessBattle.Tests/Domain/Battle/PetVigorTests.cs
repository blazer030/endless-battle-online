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

    // 第 1 回合登場（0.0）之後，每回合在寵物步驟擲一次活力；滿 HP 的活力是 100%，一定過、不記待機
    [Fact]
    public void Vigor_is_rolled_once_a_round_after_the_pet_entered()
    {
        var without = new ScriptedRandom(0.3);
        var with = new ScriptedRandom(0.3, 0.0);
        var player = new CombatantState(1000, 1000, 0, 0, Damage.Fixed(30), null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 30, Intelligence: 10);
        var monster = new CombatantState(300, 300, 0, 0, Damage.Fixed(20), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);
        var pet = new BattlePet("小白", monster with { HealthPoints = 228, MaxHealthPoints = 228 }, [], EntryPercent: 100);

        var plain = WogBattle.Run(player, monster, [], null, without, pet: null);
        var withPet = WogBattle.Run(player, monster, [], null, with, pet: null, battlePet: pet);

        Assert.Equal(plain.Rounds, withPet.Rounds);
        Assert.Equal(without.Consumed + plain.Rounds, with.Consumed);
        Assert.Empty(withPet.Events.OfType<PetIdleEvent>());
    }
}
