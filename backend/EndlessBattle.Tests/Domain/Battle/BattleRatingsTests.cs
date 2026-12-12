using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 combat-stat-weights「Battle ratings come from weighted stats」：沒有係數，預設權重下戰鬥值就是對應的能力本身
public class BattleRatingsTests
{
    // 有效力量 10、智力 10、敏捷 15、精神 12
    private static readonly Character Sample = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
    {
        Base = new BaseStats(Strength: 10, Intelligence: 10, Agility: 15, Spirit: 12),
    };

    private static readonly EquipmentBonus CriticalRing = new(StatBonus.Zero with { PhysicalCritical = 40, StatusResistance = 25 });

    // 規格 Example「ratings with and without equipment」第三列：命中 力量 0.3＋敏捷 0.7，迴避、物理暴擊、物理暴擊抵抗 敏捷 1，其餘 精神 1；
    // 力量 15、敏捷 15、精神 12 → 命中 4.5＋10.5＝15
    [Fact]
    public void Ratings_WithoutEquipmentAreTheStats()
    {
        var job = TestJobs.Warrior with { CombatWeights = TestJobs.AgilityAndSpiritWeights with { Hit = new StatWeights(0.3, 0, 0.7, 0) } };

        var state = CombatBridge.ToCombatant(Sample with { Base = new BaseStats(Strength: 15, Intelligence: 10, Agility: 15, Spirit: 12) }, job, []);

        Assert.Equal((15, 15, 15, 15, 12, 12, 12, 12), RatingsOf(state));
    }

    // 預設權重：物理暴擊抵抗＝力量 10、魔法暴擊＝智力 10；裝備的物理暴擊 40、異常狀態抵抗 25 直接加上去
    [Fact]
    public void Ratings_AddEquipmentToTheStats()
    {
        var state = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, [], CriticalRing);

        Assert.Equal((15, 15, 55, 10, 10, 12, 12, 37), RatingsOf(state));
    }

    // 規格 Scenario「Default weights turn stats into ratings one for one」：攻方敏捷 15、守方力量 6 與敏捷 6；物理暴擊 15 對抵抗 6，倍數 2.5 → 66.87；命中 100
    [Fact]
    public void DefaultWeights_TurnStatsIntoRatingsOneForOne()
    {
        var attacker = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, []);
        var defender = CombatBridge.ToCombatant(Sample with { Base = new BaseStats(Strength: 6, Intelligence: 10, Agility: 6, Spirit: 10) }, TestJobs.Warrior, []);

        var critical = CombatFormulas.CriticalChance(attacker.PhysicalCritical, defender.PhysicalCriticalResistance, skillPoints: 0);
        var hit = CombatFormulas.HitChance(attacker.Hit, defender.Evasion, skillPoints: 0);

        Assert.Equal((15, 6), (attacker.PhysicalCritical, defender.PhysicalCriticalResistance));
        Assert.Equal(66.87, Math.Round(critical, 2));
        Assert.Equal(100, hit);
    }

    // 規格 Scenario「A monster uses the default weights」：命中、迴避、物理暴擊看敏捷，物理暴擊抵抗看力量，魔法暴擊看智力，其餘看精神
    [Fact]
    public void Monster_UsesDefaultWeights()
    {
        var monster = CombatantState.From(new MonsterDefinition("monster-x", "測試", Level: 1, HealthPoints: 10, ManaPoints: 0, Attack: 5, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 6, Spirit: 12, Element: 0, Meet: 0, Strength: 9, Intelligence: 4) { Experience = 10 });

        Assert.Equal((6, 6, 6, 9, 4, 12, 12, 12), RatingsOf(monster));
    }

    // 規格 character-stats Scenario「Magic critical resistance reads spirit」：沒有職業、精神 20、內容沒有戰鬥值 → 魔法暴擊抵抗 20
    [Fact]
    public void Monster_MagicCriticalResistanceReadsSpirit()
    {
        var monster = CombatantState.From(new MonsterDefinition("monster-x", "測試", Level: 1, HealthPoints: 10, ManaPoints: 0, Attack: 5, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 6, Spirit: 20, Element: 0, Meet: 0, Strength: 9, Intelligence: 4) { Experience = 10 });

        Assert.Equal(20, monster.MagicCriticalResistance);
    }

    // 規格 Scenario「An equipment rating shifts the chance」：物理暴擊 15＋裝備 4 對抵抗 12，倍數 19÷12 → 31.98；沒有裝備時 15÷12 → 24.46
    [Fact]
    public void CriticalChance_UsesTheEquipmentRating()
    {
        var equipped = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, [], new EquipmentBonus(StatBonus.Zero with { PhysicalCritical = 4 }));
        var bare = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, []);
        var defender = CombatBridge.ToCombatant(Sample with { Base = new BaseStats(Strength: 12, Intelligence: 10, Agility: 6, Spirit: 10) }, TestJobs.Warrior, []);

        var chance = CombatFormulas.CriticalChance(equipped.PhysicalCritical, defender.PhysicalCriticalResistance, skillPoints: 0);
        var withoutEquipment = CombatFormulas.CriticalChance(bare.PhysicalCritical, defender.PhysicalCriticalResistance, skillPoints: 0);

        Assert.Equal((19, 15, 12), (equipped.PhysicalCritical, bare.PhysicalCritical, defender.PhysicalCriticalResistance));
        Assert.Equal((31.98, 24.46), (Math.Round(chance, 2), Math.Round(withoutEquipment, 2)));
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
