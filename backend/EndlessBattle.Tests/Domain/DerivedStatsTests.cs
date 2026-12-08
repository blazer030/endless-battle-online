using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain;

public class DerivedStatsTests
{
    // 四項能力與基礎上限都用跟預設角色不同的值，取錯來源時結果會跟著不同
    private static readonly Character Sample = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
    {
        Base = new BaseStats(Strength: 40, Intelligence: 12, Agility: 20, Spirit: 15),
        BaseMaxHealthPoints = 900,
        BaseMaxManaPoints = 80,
    };

    // 規格 Example「derived values」：劍（物理攻擊 30、力量 2）＋鎧甲（物理護甲 25、魔法護甲 6、HP 上限 100）
    private static readonly EquipmentBonus SwordAndArmor = new(StatBonus.Zero with
    {
        Strength = 2, Attack = 30, Defense = 25, MagicDefense = 6, MaxHealthPoints = 100,
    });

    // 戰士：基礎傷害 42×1.2＋20×0.4＝58.4，上限 58.4×1.3＝76，下限 76×75%＝57；敏捷 20、精神 15 → 戰鬥值 200 與 150
    [Fact]
    public void Derived_OfAnEquippedWarrior()
    {
        var derived = DerivedStats.From(Sample, TestJobs.WarriorDamage, SwordAndArmor);

        Assert.Equal(
            new DerivedStats(
                PhysicalDamage: new DamageRange(57, 76), MagicDamage: null, PhysicalArmor: 25, MagicArmor: 6,
                Ratings: new BattleRatings(Hit: 200, Evasion: 200, PhysicalCritical: 200, MagicCritical: 150, PhysicalCriticalResistance: 200,
                    MagicCriticalResistance: 150, MagicResistance: 150, StatusResistance: 150),
                ArmorPenetration: 0, MaxHealthPoints: 1000, MaxManaPoints: 80),
            derived);
    }

    // 規格 Scenario「Armor without equipment」
    [Fact]
    public void Derived_ArmorIsZeroWithoutEquipment()
    {
        var derived = DerivedStats.From(Sample, TestJobs.WarriorDamage, EquipmentBonus.Zero);

        Assert.Equal((0, 0), (derived.PhysicalArmor, derived.MagicArmor));
        Assert.Equal((900, 80), (derived.MaxHealthPoints, derived.MaxManaPoints));
    }

    [Fact]
    public void Derived_ArmorPenetrationIsTheEquipmentSum()
    {
        var derived = DerivedStats.From(Sample, TestJobs.WarriorDamage, new EquipmentBonus(StatBonus.Zero with { ArmorPenetration = 12 }));

        Assert.Equal(12, derived.ArmorPenetration);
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
    public void Effective_AddsFourStatsOfTheBonus()
    {
        var bonus = new EquipmentBonus(new StatBonus(
            Strength: 2, Intelligence: 1, Agility: 5, Spirit: 6, Attack: 28, MagicAttack: 7, Defense: 9, MagicDefense: 11, MaxHealthPoints: 50));
        var bare = new BaseStats(Strength: 12, Intelligence: 12, Agility: 12, Spirit: 10);

        Assert.Equal(new BaseStats(Strength: 14, Intelligence: 13, Agility: 17, Spirit: 16), bonus.Effective(bare));
    }
}
