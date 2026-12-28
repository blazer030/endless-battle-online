using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 雙方只有物理那一份、護甲預設 0
public class WogBattlePetTests
{
    private static CombatantState Player(int hp = 100, int at = 10, int df = 0, int agi = 10, int au = 10) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), MagicDamage: null, df, MagicArmor: 0, agi, au, Element: 0, Strength: at, Intelligence: 0);

    private static CombatantState Monster(int hp = 1000, int at = 0, int df = 0, int mdf = 0, int agi = 10, int au = 10) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), MagicDamage: null, df, mdf, agi, au, Element: 0, Strength: at, Intelligence: 0);

    // 沒有寵物時新多載不擲任何多的骰：同一串亂數（取自 SeededRandom）跑舊多載與新多載，事件與用掉的亂數數相同
    [Fact]
    public void Battle_WithoutPetKeepsRandomSequence()
    {
        var seeded = new SeededRandom(42);
        var script = Enumerable.Range(0, 5000).Select(_ => seeded.NextDouble()).ToArray();
        var player = Player(hp: 300, at: 40, df: 20, agi: 12);
        var monster = Monster(hp: 300, at: 40, df: 20, agi: 11);
        var before = new ScriptedRandom(0.5, script);
        var after = new ScriptedRandom(0.5, script);

        var expected = WogBattle.Run(player, monster, skills: [], potions: null, before);
        var actual = WogBattle.Run(player, monster, skills: [], potions: null, after, pet: null);

        Assert.Equivalent(expected.Events, actual.Events, strict: true);
        Assert.Equal(
            (expected.Winner, expected.Rounds, expected.DamageDealtToMonster, expected.Player, expected.Monster),
            (actual.Winner, actual.Rounds, actual.DamageDealtToMonster, actual.Player, actual.Monster));
        Assert.Equal(before.Consumed, after.Consumed);
        Assert.True(before.Consumed > 10);
    }
}
