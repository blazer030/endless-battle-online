using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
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

    // 戰士：基礎傷害 42×1.2＋20×0.4＝58.4，上限 58.4×1.3＝76，下限 76×75%＝57；敏捷 20、精神 15 → 戰鬥值 20 與 15；
    // 物理護甲 42×0.2＝8.4＋25＝33，魔法護甲 15×0.1＝1.5 → 2＋6＝8
    [Fact]
    public void Derived_OfAnEquippedWarrior()
    {
        var derived = DerivedStats.From(Sample, ArmoredWarrior, [], SwordAndArmor);

        Assert.Equal(
            new DerivedStats(
                Stats: new BaseStats(42, 12, 20, 15),
                PhysicalDamage: new DamageRange(57, 76), MagicDamage: null, PhysicalArmor: 33, MagicArmor: 8,
                Ratings: new BattleRatings(Hit: 20, Evasion: 20, PhysicalCritical: 20, MagicCritical: 15, PhysicalCriticalResistance: 20,
                    MagicCriticalResistance: 15, MagicResistance: 15, StatusResistance: 15),
                ArmorPenetration: 0, MaxHealthPoints: 1000, MaxManaPoints: 80),
            derived);
    }

    // 規格 Example「percent on a stat flows into damage and ratings」：力量 +10%、迴避 +10%；
    // 力量 42×1.1＝46.2 → 46，物理傷害上限 (46×1.2＋20×0.4)×1.3＝82.16 → 82，命中 20，迴避 20×1.1＝22；HP、SP 上限不受補正影響
    [Fact]
    public void DerivedStats_StatPercentFlowsIntoDamageAndRatings()
    {
        var job = TestJobs.Warrior with
        {
            Bonuses = [new(JobBonusTarget.Strength, JobBonusKind.Percent, 10), new(JobBonusTarget.Evasion, JobBonusKind.Percent, 10)],
        };
        var sword = new EquipmentBonus(StatBonus.Zero with { Strength = 2, Attack = 30 });

        var derived = DerivedStats.From(Sample, job, [], sword);

        Assert.Equal(46, derived.Stats.Strength);
        Assert.Equal(82, derived.PhysicalDamage!.Maximum);
        Assert.Equal((20, 22), (derived.Ratings.Hit, derived.Ratings.Evasion));
        Assert.Equal((900, 80), (derived.MaxHealthPoints, derived.MaxManaPoints));
        Assert.Equal(new BaseStats(40, 12, 20, 15), Sample.Base);
    }

    // 規格 Example「rounding, flat values, the floor and negative armor」：Sample 敏捷 20（迴避 20）、精神 15；護甲來自裝備
    [Theory]
    [InlineData(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 10, 25, 0, 28)]
    [InlineData(JobBonusTarget.Spirit, JobBonusKind.Percent, -10, 0, 0, 14)]
    [InlineData(JobBonusTarget.Evasion, JobBonusKind.Flat, 3, 0, 0, 23)]
    [InlineData(JobBonusTarget.MagicArmor, JobBonusKind.Flat, -20, 0, 12, -8)]
    [InlineData(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 20, 0, 0, 0)]
    [InlineData(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 10, -250, 0, -225)]
    [InlineData(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, -10, -250, 0, -275)]
    public void DerivedStats_JobBonusRoundsAddsAndFloors(
        JobBonusTarget target, JobBonusKind kind, int value, int physicalArmor, int magicArmor, int expected)
    {
        var job = TestJobs.Warrior with { Bonuses = [new(target, kind, value)] };
        var armor = new EquipmentBonus(StatBonus.Zero with { Defense = physicalArmor, MagicDefense = magicArmor });

        var derived = DerivedStats.From(Sample, job, [], armor);

        var actual = target switch
        {
            JobBonusTarget.PhysicalArmor => derived.PhysicalArmor,
            JobBonusTarget.MagicArmor => derived.MagicArmor,
            JobBonusTarget.Spirit => derived.Stats.Spirit,
            _ => derived.Ratings.Evasion,
        };
        Assert.Equal(expected, actual);
    }

    // 同一張表：沒有補正時負護甲照舊；精神 12（裝備精神 −3）、Flat −20 → 0
    [Fact]
    public void DerivedStats_NegativeArmorWithoutBonusStays()
    {
        var curse = new EquipmentBonus(StatBonus.Zero with { Defense = -250 });

        Assert.Equal(-250, DerivedStats.From(Sample, TestJobs.Warrior, [], curse).PhysicalArmor);
    }

    [Fact]
    public void DerivedStats_StatBelowZeroIsZero()
    {
        var job = TestJobs.Warrior with { Bonuses = [new(JobBonusTarget.Spirit, JobBonusKind.Flat, -20)] };
        var heavy = new EquipmentBonus(StatBonus.Zero with { Spirit = -3 });

        Assert.Equal(0, DerivedStats.From(Sample, job, [], heavy).Stats.Spirit);
    }

    // 規格「An adjusted base stat or battle rating below 0 SHALL be 0」：沒有那一項補正也一樣壓到 0，護甲照舊不壓
    [Fact]
    public void DerivedStats_StatBelowZeroWithoutBonusIsZero()
    {
        var heavy = new EquipmentBonus(StatBonus.Zero with { Agility = -10000, Spirit = -10000 });

        var derived = DerivedStats.From(Sample, TestJobs.Warrior, [], heavy);

        Assert.Empty(TestJobs.Warrior.Bonuses);
        Assert.Equal((0, 0), (derived.Stats.Agility, derived.Stats.Spirit));
    }

    [Theory]
    [InlineData(JobBonusTarget.Strength, -5, 0)]
    [InlineData(JobBonusTarget.Hit, -5, 0)]
    [InlineData(JobBonusTarget.StatusResistance, -1, 0)]
    [InlineData(JobBonusTarget.PhysicalArmor, -5, -5)]
    [InlineData(JobBonusTarget.MagicArmor, -5, -5)]
    public void JobBonus_WithoutThatBonusStillFloorsAllButArmor(JobBonusTarget target, int value, int expected) =>
        Assert.Equal(expected, JobBonusRules.Apply(value, target, [new(JobBonusTarget.Intelligence, JobBonusKind.Flat, 3)], []));

    private static JobBonus Bonus(JobBonusTarget target, JobBonusKind kind, decimal value) => new(target, kind, value);

    // 規格 job-bonuses 例子表「flat values are added before the summed percent」七列：同一目標的固定值相加後先加，百分比相加後套一次
    public static TheoryData<int, JobBonusTarget, JobBonus[], JobBonus[], int> FlatBeforeSummedPercent => new()
    {
        { 42, JobBonusTarget.Strength, [Bonus(JobBonusTarget.Strength, JobBonusKind.Percent, 10)], [Bonus(JobBonusTarget.Strength, JobBonusKind.Flat, 30)], 79 },
        {
            42, JobBonusTarget.Strength, [Bonus(JobBonusTarget.Strength, JobBonusKind.Percent, 10)],
            [Bonus(JobBonusTarget.Strength, JobBonusKind.Flat, 30), Bonus(JobBonusTarget.Strength, JobBonusKind.Percent, 5)], 83
        },
        { 42, JobBonusTarget.Strength, [], [Bonus(JobBonusTarget.Strength, JobBonusKind.Flat, 30)], 72 },
        { 42, JobBonusTarget.Strength, [Bonus(JobBonusTarget.Strength, JobBonusKind.Percent, 10)], [], 46 },
        {
            25, JobBonusTarget.PhysicalArmor, [Bonus(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 10)],
            [.. Enumerable.Repeat(Bonus(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 2), 5)], 30
        },
        { 200, JobBonusTarget.Evasion, [Bonus(JobBonusTarget.Evasion, JobBonusKind.Flat, 30)], [Bonus(JobBonusTarget.Evasion, JobBonusKind.Flat, 100)], 330 },
        { 12, JobBonusTarget.Spirit, [Bonus(JobBonusTarget.Spirit, JobBonusKind.Percent, -10)], [Bonus(JobBonusTarget.Spirit, JobBonusKind.Flat, -20)], 0 },
    };

    [Theory]
    [MemberData(nameof(FlatBeforeSummedPercent))]
    public void JobBonus_AddsFlatValuesBeforeTheSummedPercent(int value, JobBonusTarget target, JobBonus[] jobBonuses, JobBonus[] levelBonuses, int expected) =>
        Assert.Equal(expected, JobBonusRules.Apply(value, target, jobBonuses, levelBonuses));

    // 規格 job-bonuses「A percent with one decimal is applied as written」的例子表：百分比連小數相加後套一次，剛好 .5 遠離零進位
    [Theory]
    [InlineData(200, 2.5, 0, 205)]
    [InlineData(200, 1, 1.5, 205)]
    [InlineData(100, 2.5, 0, 103)]
    [InlineData(130, 2.5, 0, 133)]
    [InlineData(50, 1.5, 0, 51)]
    [InlineData(200, 10, 0, 220)]
    [InlineData(-100, 2.5, 0, -98)]
    public void PercentBonus_KeepsOneDecimal(int value, double first, double second, int expected)
    {
        JobBonus[] bonuses =
            [.. new[] { first, second }.Where(percent => percent != 0).Select(percent => Bonus(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, (decimal)percent))];

        Assert.Equal(expected, JobBonusRules.Apply(value, JobBonusTarget.PhysicalArmor, [], bonuses));
    }

    // 規格 Scenario「Another job's bonuses do not apply」：原本是力量 +10% 的職業，轉到沒有補正的職業後力量＝裸點＋裝備
    [Fact]
    public void DerivedStats_UseOnlyTheCurrentJobsBonuses()
    {
        var sword = new EquipmentBonus(StatBonus.Zero with { Strength = 2, Attack = 30 });
        var before = DerivedStats.From(Sample, TestJobs.Warrior with { Bonuses = [new(JobBonusTarget.Strength, JobBonusKind.Percent, 10)] }, [], sword);

        var after = DerivedStats.From(Sample, TestJobs.Warrior, [], sword);

        Assert.Equal((46, 42), (before.Stats.Strength, after.Stats.Strength));
    }

    // 戰鬥用的能力與戰鬥值和 DerivedStats 一致：補正後的力量、敏捷，戰鬥值含對戰鬥值的補正
    [Fact]
    public void CombatBridge_CarriesTheAdjustedValuesIntoBattle()
    {
        var job = TestJobs.Warrior with
        {
            Bonuses = [new(JobBonusTarget.Agility, JobBonusKind.Percent, 10), new(JobBonusTarget.Evasion, JobBonusKind.Flat, 3)],
        };
        var derived = DerivedStats.From(Sample, job, [], EquipmentBonus.Zero);

        var combatant = CombatBridge.ToCombatant(Sample, job, [], EquipmentBonus.Zero);

        Assert.Equal(22, combatant.Agility);
        Assert.Equal(derived.Ratings, new BattleRatings(
            combatant.Hit, combatant.Evasion, combatant.PhysicalCritical, combatant.MagicCritical,
            combatant.PhysicalCriticalResistance, combatant.MagicCriticalResistance, combatant.MagicResistance, combatant.StatusResistance));
        Assert.Equal(25, combatant.Evasion);
    }

    // 規格 combat-formulas「Players and equipment have no element」：角色沒有屬性，進戰鬥是無屬性
    [Fact]
    public void Player_enters_battle_without_an_element()
    {
        var combatant = CombatBridge.ToCombatant(Sample, TestJobs.Warrior, [], EquipmentBonus.Zero);

        Assert.Equal(0, combatant.Element);
    }

    // 規格 combat-stat-weights Example「ratings with and without equipment」前兩列：命中權重 力量 0.3＋敏捷 0.7，
    // 力量 79、敏捷 13、精神 13 → 命中 23.7＋9.1＝32.8 → 33；裝備物理暴擊 40、異常狀態抵抗 25 → 53 與 38
    [Theory]
    [InlineData(0, 0, 33, 13, 13, 13, 13, 13, 13, 13)]
    [InlineData(40, 25, 33, 13, 53, 13, 13, 13, 13, 38)]
    public void Ratings_UseTheJobsCombatWeights(
        int equipmentCritical, int equipmentStatusResistance, int hit, int evasion, int physicalCritical, int physicalCriticalResistance,
        int magicCritical, int magicCriticalResistance, int magicResistance, int statusResistance)
    {
        var job = TestJobs.Warrior with { CombatWeights = TestJobs.AgilityAndSpiritWeights with { Hit = new StatWeights(0.3, 0, 0.7, 0) } };
        var character = Sample with { Base = new BaseStats(Strength: 79, Intelligence: 10, Agility: 13, Spirit: 13) };
        var equipment = new EquipmentBonus(StatBonus.Zero with { PhysicalCritical = equipmentCritical, StatusResistance = equipmentStatusResistance });

        var derived = DerivedStats.From(character, job, [], equipment);

        Assert.Equal(
            new BattleRatings(hit, evasion, physicalCritical, magicCritical, physicalCriticalResistance, magicCriticalResistance, magicResistance, statusResistance),
            derived.Ratings);
    }

    // 物理護甲權重 力量 0.2、魔法護甲權重 精神 0.1 的職業（規格 combat-stat-weights「Base armor comes from weighted stats」）
    private static readonly JobDefinition ArmoredWarrior = TestJobs.Warrior with
    {
        CombatWeights = TestJobs.AgilityAndSpiritWeights with { PhysicalArmor = new StatWeights(0.2, 0, 0, 0), MagicArmor = new StatWeights(0, 0, 0, 0.1) },
    };

    // 規格 Scenario「A character without equipment has armor」：力量 79、精神 13 → 15.8 與 1.3 → 16 與 1
    [Fact]
    public void Armor_WithoutEquipment()
    {
        var character = Sample with { Base = new BaseStats(Strength: 79, Intelligence: 10, Agility: 13, Spirit: 13) };

        var derived = DerivedStats.From(character, ArmoredWarrior, [], EquipmentBonus.Zero);

        Assert.Equal((16, 1), (derived.PhysicalArmor, derived.MagicArmor));
        Assert.Equal((900, 80), (derived.MaxHealthPoints, derived.MaxManaPoints));
    }

    // 規格 Example「base armor, equipment and bonuses」：基本護甲 16（力量 79）或 1（精神 13）＋裝備護甲，再套補正
    [Theory]
    [InlineData(JobBonusTarget.PhysicalArmor, 27, null, 43)]
    [InlineData(JobBonusTarget.PhysicalArmor, 27, 10, 47)]
    [InlineData(JobBonusTarget.PhysicalArmor, 0, 10, 18)]
    [InlineData(JobBonusTarget.MagicArmor, -21, -10, -22)]
    public void Armor_AddsBaseArmorFromStats(JobBonusTarget armor, int equipmentArmor, int? percent, int expected)
    {
        var character = Sample with { Base = new BaseStats(Strength: 79, Intelligence: 10, Agility: 13, Spirit: 13) };
        var job = ArmoredWarrior with { Bonuses = percent is { } value ? [new(armor, JobBonusKind.Percent, value)] : [] };
        var equipment = new EquipmentBonus(armor == JobBonusTarget.PhysicalArmor
            ? StatBonus.Zero with { Defense = equipmentArmor }
            : StatBonus.Zero with { MagicDefense = equipmentArmor });

        var derived = DerivedStats.From(character, job, [], equipment);

        Assert.Equal(expected, armor == JobBonusTarget.PhysicalArmor ? derived.PhysicalArmor : derived.MagicArmor);
    }

    // 沒有護甲權重（預設權重）時沒有基本護甲
    [Fact]
    public void Armor_IsZeroWithoutArmorWeights()
    {
        var derived = DerivedStats.From(Sample, TestJobs.Warrior, [], EquipmentBonus.Zero);

        Assert.Equal((0, 0), (derived.PhysicalArmor, derived.MagicArmor));
    }

    [Fact]
    public void Derived_ArmorPenetrationIsTheEquipmentSum()
    {
        var derived = DerivedStats.From(Sample, TestJobs.Warrior, [], new EquipmentBonus(StatBonus.Zero with { ArmorPenetration = 12 }));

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
