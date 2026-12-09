using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 combat-stat-weights「Battle ratings come from weighted stats」：沒有係數，預設權重下戰鬥值就是敏捷或精神本身
public class BattleRatingsTests
{
    // 有效敏捷 15、精神 12
    private static readonly Character Sample = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
    {
        Base = new BaseStats(Strength: 10, Intelligence: 10, Agility: 15, Spirit: 12),
    };

    private static readonly EquipmentBonus CriticalRing = new(StatBonus.Zero with { PhysicalCritical = 40, StatusResistance = 25 });

    // 規格 Example「ratings with and without equipment」第三列（預設權重下命中＝敏捷）
    [Fact]
    public void Ratings_WithoutEquipmentAreTheStats()
    {
        var state = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, []);

        Assert.Equal((15, 15, 15, 15, 12, 12, 12, 12), RatingsOf(state));
    }

    [Fact]
    public void Ratings_AddEquipmentToTheStats()
    {
        var state = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, [], CriticalRing);

        Assert.Equal((15, 15, 55, 15, 12, 12, 12, 37), RatingsOf(state));
    }

    // 規格 Scenario「Default weights give the same chances as before」：5＋15÷(15＋6)×30＝26.4；命中 100
    [Fact]
    public void DefaultWeights_GiveTheSameChancesAsBefore()
    {
        var attacker = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, []);
        var defender = CombatBridge.ToCombatant(Sample with { Base = new BaseStats(10, 10, Agility: 6, Spirit: 10) }, TestJobs.Warrior, []);

        var critical = CombatFormulas.CriticalChance(attacker.PhysicalCritical, defender.PhysicalCriticalResistance, skillPoints: 0);
        var hit = CombatFormulas.HitChance(attacker.Hit, defender.Evasion, skillPoints: 0);

        Assert.Equal((15, 6), (attacker.PhysicalCritical, defender.PhysicalCriticalResistance));
        Assert.Equal(26.4, Math.Round(critical, 1));
        Assert.Equal(100, hit);
    }

    // 規格 Scenario「A monster uses the default weights」
    [Fact]
    public void Monster_UsesDefaultWeights()
    {
        var monster = CombatantState.From(new MonsterDefinition("monster-x", "測試", Level: 1, HealthPoints: 10, ManaPoints: 0, Attack: 5, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 6, Spirit: 12, Element: 0, Meet: 0) { Experience = 10 });

        Assert.Equal((6, 6, 6, 6, 12, 12, 12, 12), RatingsOf(monster));
    }

    // 規格 Scenario「An equipment rating shifts the chance」：5＋19÷(19＋6)×30＝27.8
    [Fact]
    public void CriticalChance_UsesTheEquipmentRating()
    {
        var attacker = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, [], new EquipmentBonus(StatBonus.Zero with { PhysicalCritical = 4 }));
        var defender = CombatBridge.ToCombatant(Sample with { Base = new BaseStats(10, 10, Agility: 6, Spirit: 10) }, TestJobs.Warrior, []);

        var chance = CombatFormulas.CriticalChance(attacker.PhysicalCritical, defender.PhysicalCriticalResistance, skillPoints: 0);

        Assert.Equal(27.8, Math.Round(chance, 1));
    }

    // 缺陷：加權和在 double 會差一點點，要先修掉浮點誤差再四捨五入：戰士命中 12.3＋32.2＝44.49999999999999 → 45；
    // 獸師異常狀態抵抗 精神 50 × 1.15＝57.49999999999999 → 58
    [Theory]
    [InlineData(41, 0, 46, 0, 0.3, 0, 0.7, 0, 45)]
    [InlineData(0, 0, 0, 50, 0, 0, 0, 1.15, 58)]
    public void FromStats_RoundsTheExactWeightedSum(
        int strength, int intelligence, int agility, int spirit, double strengthWeight, double intelligenceWeight, double agilityWeight, double spiritWeight,
        int expected)
    {
        var weight = new StatWeights(strengthWeight, intelligenceWeight, agilityWeight, spiritWeight);
        var weights = CombatWeights.Default with { Hit = weight, StatusResistance = weight };

        var ratings = BattleRatings.FromStats(new BaseStats(strength, intelligence, agility, spirit), weights);

        Assert.Equal((expected, expected), (ratings.Hit, ratings.StatusResistance));
    }

    // 術士物理護甲：力量 10 × 0.03＋敏捷 240 × 0.03＝7.699999999999999 → 8
    [Fact]
    public void BaseArmor_RoundsTheExactWeightedSum()
    {
        var armor = DerivedStats.BaseArmorOf(new BaseStats(10, 0, 240, 0), new StatWeights(0.03, 0, 0.03, 0));

        Assert.Equal(8, armor);
    }

    // 規格 Example「ratings with and without equipment」第三列：整個和進位一次是 15，不是每項各自進位的 16（5＋11）
    [Fact]
    public void FromStats_RoundsTheSumOnceNotEachTerm()
    {
        var weights = CombatWeights.Default with { Hit = new StatWeights(0.3, 0, 0.7, 0) };

        var ratings = BattleRatings.FromStats(new BaseStats(15, 0, 15, 0), weights);

        Assert.Equal(15, ratings.Hit);
    }

    private static (int, int, int, int, int, int, int, int) RatingsOf(CombatantState state) =>
        (state.Hit, state.Evasion, state.PhysicalCritical, state.PhysicalCriticalResistance, state.MagicCritical, state.MagicCriticalResistance,
            state.MagicResistance, state.StatusResistance);
}
