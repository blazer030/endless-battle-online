using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「A fight with a carried pet starts with the pet off the field」「The pet's entry is rolled once a round until it enters」、
// battle-turn-flow「A round runs in a fixed order」第 6 步
public class PetEntryBattleTests
{
    private static CombatantState Player(int hp = 1000) =>
        new(hp, 1000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(30), null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 30, Intelligence: 10);

    private static CombatantState Monster(int hp = 300, int at = 20) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10);

    // 傳進來的 HP 是上一場剩下的 10：每場都從滿 HP 開始
    private static BattlePet Pet(double entryPercent) =>
        new("小白", new CombatantState(10, 228, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(15), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 15, Intelligence: 10),
            [], entryPercent);

    // 第 1 回合沒有持續傷害、補給與逃跑，寵物步驟是這一回合第一個擲骰：先給它 0.0（登場率 100 必中），這一回合之後的亂數與沒帶寵物時相同
    [Fact]
    public void Pet_enters_on_a_successful_roll_and_acts_that_round()
    {
        var baseline = WogBattle.Run(Player(), Monster(), [], null, new SeededRandom(7), pet: null);
        var random = new PrefixedRandom([0.0], new SeededRandom(7));

        var outcome = WogBattle.Run(Player(), Monster(), [], null, random, pet: null, battlePet: Pet(100));

        Assert.Equal([new RoundEvent(1.0, 1), new PetEnterEvent(1.0, "小白", 228, 228)], outcome.Events.Take(2));
        Assert.Single(outcome.Events.OfType<PetEnterEvent>());
        // 第 2 回合起多擲活力，亂數從那裡錯開；第 1 回合其餘的事件與沒帶寵物時相同
        Assert.Equal(FirstRound(baseline.Events), FirstRound(outcome.Events.Where(battleEvent => battleEvent is not PetEnterEvent).ToList()));
    }

    private static IEnumerable<BattleEvent> FirstRound(IReadOnlyList<BattleEvent> events) =>
        events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).Select(Untimed);

    // 第 2 回合逃跑成功：寵物步驟在逃跑判定之後，這一回合不擲登場。登場率 0 的寵物只在第 1 回合多擲一次
    [Fact]
    public void Entry_is_rolled_after_the_escape_check()
    {
        var without = new ScriptedRandom(0.0);
        var with = new ScriptedRandom(0.0);

        var escaped = WogBattle.Run(Player(hp: 500), Monster(hp: 5000, at: 0), [], null, without, pet: null, escapeHealthPointsPercent: 100);
        var escapedWithPet = WogBattle.Run(Player(hp: 500), Monster(hp: 5000, at: 0), [], null, with, pet: null, escapeHealthPointsPercent: 100, battlePet: Pet(0));

        Assert.True(escaped.Escaped && escapedWithPet.Escaped);
        Assert.Equal((2, 2), (escaped.Rounds, escapedWithPet.Rounds));
        Assert.Empty(escapedWithPet.Events.OfType<PetEnterEvent>());
        Assert.Equal(without.Consumed + 1, with.Consumed);
    }

    // 沒帶寵物：事件與耗用的亂數同改版前（WogBattleTests 的玩家先攻一擊擊倒：4 個亂數）；
    // 登場率 0 的寵物每回合只多擲一次，什麼都不記
    [Fact]
    public void No_pet_consumes_the_same_random_numbers()
    {
        var player = new CombatantState(100, 100, 0, 0, Damage.Part(100), Damage.Part(0), 0, 0, 20, 10, 0, Strength: 100, Intelligence: 10);
        var monster = new CombatantState(100, 100, 0, 0, Damage.Part(0), Damage.Part(0), 0, 0, 10, 10, 0, Strength: 20, Intelligence: 10);
        var scripted = new ScriptedRandom(0.99, 0.695, 0.0, 0.99, 0.5);

        var outcome = WogBattle.Run(player, monster, [], null, scripted, pet: null, battlePet: null);

        Assert.Equal(4, scripted.Consumed);
        Assert.Equal(3, outcome.Events.Count);

        var without = new ScriptedRandom(0.3);
        var with = new ScriptedRandom(0.3);
        var plain = WogBattle.Run(Player(), Monster(), [], null, without, pet: null);
        var withPet = WogBattle.Run(Player(), Monster(), [], null, with, pet: null, battlePet: Pet(0));
        Assert.Equal(plain.Events, withPet.Events);
        Assert.Equal(without.Consumed + plain.Rounds, with.Consumed);
    }

    private static BattleEvent Untimed(BattleEvent battleEvent) => battleEvent with { AtSeconds = 0 };

    // 先依序回傳 prefix，之後交給 then
    private sealed class PrefixedRandom(IReadOnlyList<double> prefix, IRandomSource then) : IRandomSource
    {
        private int index;

        public double NextDouble() => index < prefix.Count ? prefix[index++] : then.NextDouble();

        public int NextInt(int maxExclusive) => (int)(NextDouble() * maxExclusive);
    }
}
