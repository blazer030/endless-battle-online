using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 auto-potions「Potions are drunk from the bag, the health potion first」；喝藥不擲骰，所以腳本與 WogBattleTests 相同
public class WogBattlePotionTests
{
    private static CombatantState Player(int hp, int sp, int hpMax = 100, int spMax = 100, int at = 100, int df = 0) =>
        new(hp, hpMax, sp, spMax, Damage.Fixed(at), MagicDamage: null, df, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 0);

    // 力量 20 等於玩家的敏捷：玩家的物理暴擊率 20%（力量 0 時物理暴擊抵抗 0，會每下都暴擊）
    private static CombatantState Monster(int hp = 100, int at = 0, int df = 0) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), MagicDamage: null, df, MagicArmor: 0, Agility: 10, Spirit: 10, Element: 0, Strength: 20, Intelligence: 0);

    private static ChosenPotion Potion(string id, int hp, int sp, int percent, int quantity = 5) => new(id, id, hp, sp, percent, quantity);

    // 玩家先攻、100 傷害第 1 回合擊倒，所以戰後的 HP、SP 就是喝完那一刻的
    private static BattleOutcome OneRound(CombatantState player, ChosenPotions? potions) =>
        WogBattle.Run(player, Monster(), skills: [], potions, new ScriptedRandom(0.99, 0.695, 0.0, 0.99, 0.5));

    private static IEnumerable<string> Drunk(BattleOutcome outcome) => outcome.Events.OfType<PotionEvent>().Select(potion => potion.ItemId);

    // 門檻 100 × 15% = 15：14 才喝，剛好 15 不喝
    [Theory]
    [InlineData(14, true)]
    [InlineData(15, false)]
    public void A_potion_is_drunk_only_below_its_threshold(int value, bool expected)
    {
        Assert.Equal(expected, PotionRules.ShouldDrink(Potion("tonic", 50, 0, percent: 15), value, maximum: 100, usedThisFight: 0));
    }

    [Fact]
    public void A_threshold_of_zero_never_drinks()
    {
        Assert.False(PotionRules.ShouldDrink(Potion("tonic", 50, 0, percent: 0), value: 0, maximum: 100, usedThisFight: 0));
        Assert.Empty(Drunk(OneRound(Player(hp: 1, sp: 100), new(Potion("tonic", 50, 0, percent: 0), null))));
    }

    [Theory]
    [InlineData(300, 0, true, false)]
    [InlineData(0, 1500, false, true)]
    [InlineData(500, 200, true, true)]
    public void A_supply_is_the_kind_it_restores(int healthPoints, int manaPoints, bool health, bool mana)
    {
        var item = TestItems.Consumable("tonic") with { SupplyHealthPoints = healthPoints, SupplyManaPoints = manaPoints };

        Assert.Equal((health, mana), (PotionRules.IsHealthPotion(item), PotionRules.IsManaPotion(item)));
        Assert.False(PotionRules.IsHealthPotion(item with { Consumable = ConsumableKind.Elixir }) || PotionRules.IsManaPotion(item with { Consumable = ConsumableKind.Elixir }));
    }

    // 規格例子表「one round」：上限 HP 1,000、SP 400，門檻 30%、20%；both 是兩邊選同一種道具
    [Theory]
    [InlineData("300HP", "1500SP", 250, 60, new[] { "300HP", "1500SP" }, 550, 400)]
    [InlineData("300HP", "1500SP", 250, 200, new[] { "300HP" }, 550, 200)]
    [InlineData("300HP", "1500SP", 600, 60, new[] { "1500SP" }, 600, 400)]
    [InlineData("300HP", null, 250, 60, new[] { "300HP" }, 550, 60)]
    [InlineData("300HP100SP", "300HP100SP", 250, 60, new[] { "300HP100SP" }, 550, 160)]
    [InlineData("300HP10SP", "300HP10SP", 250, 60, new[] { "300HP10SP", "300HP10SP" }, 850, 80)]
    public void One_round(string health, string? mana, int hp, int sp, string[] drunk, int hpAfter, int spAfter)
    {
        var outcome = OneRound(Player(hp, sp, hpMax: 1000, spMax: 400), new(Of(health, percent: 30), mana is null ? null : Of(mana, percent: 20)));

        Assert.Equal(drunk, Drunk(outcome));
        Assert.Equal((hpAfter, spAfter), (outcome.Player.HealthPoints, outcome.Player.ManaPoints));

        static ChosenPotion Of(string id, int percent) => id switch
        {
            "300HP" => Potion(id, 300, 0, percent),
            "1500SP" => Potion(id, 0, 1500, percent),
            "300HP100SP" => Potion(id, 300, 100, percent),
            _ => Potion(id, 300, 10, percent),
        };
    }

    // 每喝一瓶是一個動作、一筆事件：第一瓶 1.0、第二瓶 1.5，之後才出手
    [Fact]
    public void Each_potion_is_one_action_and_one_event()
    {
        var outcome = OneRound(Player(hp: 14, sp: 50), new(Potion("health", 50, 0, percent: 15), Potion("mana", 0, 25, percent: 60, quantity: 3)));

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                new PotionEvent(1.0, "health", "health", HealthPoints: 50, ManaPoints: 0, Remaining: 4),
                new PotionEvent(1.5, "mana", "mana", HealthPoints: 0, ManaPoints: 25, Remaining: 2),
                TestAttacks.One(2.0, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
                new DefeatEvent(2.0, CombatSide.Monster),
            },
            outcome.Events);
        Assert.Equal((4, 2), (outcome.Potions.Health!.Quantity, outcome.Potions.Mana!.Quantity));
    }

    // 兩邊選同一種：數量共用，只剩 1 瓶時第二次判斷就沒得喝
    [Fact]
    public void The_same_item_chosen_twice_shares_one_quantity()
    {
        var both = new ChosenPotions(Potion("both", 300, 10, percent: 30, quantity: 1), Potion("both", 300, 10, percent: 20, quantity: 1));

        var outcome = OneRound(Player(hp: 250, sp: 60, hpMax: 1000, spMax: 400), both);

        Assert.Equal(0, Assert.Single(outcome.Events.OfType<PotionEvent>()).Remaining);
        Assert.Equal((0, 0), (outcome.Potions.Health!.Quantity, outcome.Potions.Mana!.Quantity));
    }

    [Fact]
    public void Nothing_is_drunk_without_a_choice_or_a_potion_left()
    {
        Assert.Empty(Drunk(OneRound(Player(hp: 14, sp: 0), null)));
        Assert.Empty(Drunk(OneRound(Player(hp: 14, sp: 100), TestPotions.Health(50, quantity: 0))));
    }

    // 大補給 800／400 喝在 14／100、90／100：補到上限，事件記實際回復量 86、10
    [Fact]
    public void Potion_amounts_are_capped_at_the_maximum()
    {
        var outcome = OneRound(Player(hp: 14, sp: 90), TestPotions.Health(800, quantity: 2, manaPoints: 400));

        Assert.Equal((100, 100), (outcome.Player.HealthPoints, outcome.Player.ManaPoints));
        Assert.Equal(new PotionEvent(1.0, "tonic", "補給", HealthPoints: 86, ManaPoints: 10, Remaining: 1), outcome.Events.OfType<PotionEvent>().Single());
    }

    // 雙方 df 1000、每下 1 點（擲骰一律 0.0，玩家先攻）：HP 14 → 喝 1 → 15 → 被打 → 14，每回合開頭都符合 HP 門檻。
    // 前 9 回合各喝一瓶 HP 藥水；第 10 回合開頭 HP 仍是 14，但 HP 藥水已喝滿 9 瓶。SP 每次只回 1 點，SP 藥水同樣喝滿自己的 9 瓶
    [Fact]
    public void Each_kind_stops_after_nine_of_its_own()
    {
        var outcome = WogBattle.Run(
            Player(hp: 14, sp: 0, spMax: 10_000, at: 1, df: 1000), Monster(hp: 1000, at: 1, df: 1000), skills: [],
            new(Potion("health", 1, 0, percent: 15, quantity: 99), Potion("mana", 0, 1, percent: 100, quantity: 99)), new ScriptedRandom(0.0));

        Assert.Equal(Enumerable.Repeat(new[] { "health", "mana" }, 9).SelectMany(pair => pair), Drunk(outcome));
        Assert.Equal((90, 90), (outcome.Potions.Health!.Quantity, outcome.Potions.Mana!.Quantity));
        Assert.Equal(PotionRules.MaxUsesPerFight, RoundsWithPotions(outcome).Count());
    }

    // 情境「Each kind has its own limit」：HP 藥水已喝滿 9 瓶，SP 藥水還是喝得到
    [Fact]
    public void A_full_count_of_one_kind_does_not_stop_the_other()
    {
        Assert.False(PotionRules.ShouldDrink(Potion("health", 50, 0, percent: 50), value: 10, maximum: 100, usedThisFight: 9));
        Assert.True(PotionRules.ShouldDrink(Potion("mana", 0, 50, percent: 50), value: 10, maximum: 100, usedThisFight: 0));
    }

    private static IEnumerable<int> RoundsWithPotions(BattleOutcome outcome)
    {
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent started)
            {
                round = started.Round;
            }
            else if (battleEvent is PotionEvent { ItemId: "health" })
            {
                yield return round;
            }
        }
    }
}
