using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain;

public class DerivedStatsTests
{
    // 生命、體質、信仰都給不為 0 的值，證明它們不再影響衍生數值
    private static readonly Character Sample = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
    {
        Base = new BaseStats(Strength: 40, Intelligence: 12, Life: 30, Vitality: 20, Agility: 15, Charisma: 10, Faith: 25),
        BaseMaxHealthPoints = 900,
        BaseMaxManaPoints = 80,
    };

    // 規格 Example「derived values」：劍（物攻 30、力量 2）＋鎧甲（物防 25、魔防 6、HP 上限 100）
    private static readonly EquipmentBonus SwordAndArmor = new(StatBonus.Zero with
    {
        Strength = 2, Attack = 30, Defense = 25, MagicDefense = 6, MaxHealthPoints = 100,
    });

    [Fact]
    public void Derived_MaximumsComeFromTheStoredBaseAndEquipment()
    {
        var derived = DerivedStats.From(Sample, SwordAndArmor);

        Assert.Equal(
            new DerivedStats(Attack: 72, MagicAttack: 12, Defense: 25, MagicDefense: 6, MaxHealthPoints: 1000, MaxManaPoints: 80),
            derived);
    }

    // 規格 Scenario「Defense without equipment」
    [Fact]
    public void Derived_DefenseComesOnlyFromEquipment()
    {
        var derived = DerivedStats.From(Sample, EquipmentBonus.Zero);

        Assert.Equal((0, 0), (derived.Defense, derived.MagicDefense));
        Assert.Equal((900, 80), (derived.MaxHealthPoints, derived.MaxManaPoints));
    }

    [Theory]
    [InlineData(2.5, 3)]
    [InlineData(-2.5, -3)]
    [InlineData(2.4, 2)]
    public void Derived_RoundsHalfAwayFromZero(double value, int expected)
    {
        Assert.Equal(expected, DerivedStats.RoundLikePhp(value));
    }

    [Fact]
    public void Effective_AddsSevenStatsOfTheBonus()
    {
        var bonus = new EquipmentBonus(new StatBonus(
            Strength: 2, Intelligence: 1, Life: 4, Vitality: 3, Agility: 5, Charisma: 6, Faith: 2, Attack: 28, MagicAttack: 7, Defense: 9, MagicDefense: 11, MaxHealthPoints: 50));
        var bare = new BaseStats(Strength: 12, Intelligence: 12, Life: 12, Vitality: 10, Agility: 12, Charisma: 10, Faith: 10);

        Assert.Equal(new BaseStats(Strength: 14, Intelligence: 13, Life: 16, Vitality: 13, Agility: 17, Charisma: 16, Faith: 12), bonus.Effective(bare));
    }
}
