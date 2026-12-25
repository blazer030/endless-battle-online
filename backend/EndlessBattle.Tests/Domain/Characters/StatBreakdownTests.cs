using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Characters;

// 規格 job-mastery-rewards「Stat breakdown reports how every value is built」
public class StatBreakdownTests
{
    // 自己的力量 340、敏捷 171；裝備力量 +21、物理攻擊 30；等級獎勵力量固定 +30；現職力量 +10%（戰士的傷害設定：力 1.2、敏 0.4、穩定度 75）
    private static readonly Character Fighter = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
    {
        Base = new BaseStats(Strength: 340, Intelligence: 12, Agility: 171, Spirit: 15),
    };

    private static readonly JobDefinition Warrior = TestJobs.Warrior with { Bonuses = [new(JobBonusTarget.Strength, JobBonusKind.Percent, 10)] };

    private static readonly IReadOnlyList<JobBonus> StrengthThirty = [new(JobBonusTarget.Strength, JobBonusKind.Flat, 30)];

    private static readonly EquipmentBonus Sword = new(StatBonus.Zero with { Strength = 21, Attack = 30 });

    private static StatBreakdown FighterBreakdown() => StatBreakdown.From(Fighter, Warrior, StrengthThirty, Sword);

    // Terms 是清單，紀錄的相等比的是參考：先逐項比 Terms，再換成同一份比其他欄位
    private static void AssertValue(StatBreakdownValue expected, StatBreakdownValue actual)
    {
        Assert.Equal(expected.Terms, actual.Terms);
        Assert.Equal(expected, actual with { Terms = expected.Terms });
    }

    // Scenario「A base stat with every kind of contribution」：391 × 110% = 430.1 → 430；能力沒有 terms
    [Fact]
    public void Breakdown_BaseStatWithEveryKindOfContribution() =>
        AssertValue(
            new StatBreakdownValue(JobBonusTarget.Strength, [], Base: 340, Equipment: 21, JobFlat: 0, ProficiencyFlat: 30, Subtotal: 391, JobPercent: 10, ProficiencyPercent: 0, Value: 430, Floored: false),
            FighterBreakdown().Values[0]);

    // Scenario「A battle rating lists its terms」：力量 430 × 0.3＝129、敏捷 171 × 0.7＝119.7，base 248.7 → 249
    [Fact]
    public void Rating_ListsItsTerms()
    {
        var job = Warrior with { CombatWeights = CombatWeights.Default with { Hit = new StatWeights(0.3, 0, 0.7, 0) } };

        var hit = StatBreakdown.From(Fighter, job, StrengthThirty, Sword).Values.Single(value => value.Target == JobBonusTarget.Hit);

        AssertValue(
            new StatBreakdownValue(
                JobBonusTarget.Hit, [new DamageTerm(BaseStat.Strength, 430, 0.3), new DamageTerm(BaseStat.Agility, 171, 0.7)],
                Base: 249, Equipment: 0, JobFlat: 0, ProficiencyFlat: 0, Subtotal: 249, JobPercent: 0, ProficiencyPercent: 0, Value: 249, Floored: false),
            hit);
        Assert.Equal([129.0, 119.7], hit.Terms.Select(term => Math.Round(term.Product, 9)));
    }

    // Scenario「An armor lists its terms and its equipment」：力量 430 × 0.2＝86，＋裝備 785＝871，× 110%＝958.1 → 958
    [Fact]
    public void Armor_ListsItsTermsAndEquipment()
    {
        var job = Warrior with
        {
            CombatWeights = CombatWeights.Default with { PhysicalArmor = new StatWeights(0.2, 0, 0, 0) },
            Bonuses = [new(JobBonusTarget.Strength, JobBonusKind.Percent, 10), new(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 10)],
        };
        var equipment = new EquipmentBonus(StatBonus.Zero with { Strength = 21, Attack = 30, Defense = 785 });

        var armor = StatBreakdown.From(Fighter, job, StrengthThirty, equipment).Values.Single(value => value.Target == JobBonusTarget.PhysicalArmor);

        AssertValue(
            new StatBreakdownValue(
                JobBonusTarget.PhysicalArmor, [new DamageTerm(BaseStat.Strength, 430, 0.2)],
                Base: 86, Equipment: 785, JobFlat: 0, ProficiencyFlat: 0, Subtotal: 871, JobPercent: 10, ProficiencyPercent: 0, Value: 958, Floored: false),
            armor);
    }

    // 能力或戰鬥值算出來低於 0 時結果是 0、Floored 為 true，小計照實際的和；護甲可以是負的，不算 Floored：
    // 敏捷 171＋裝備 −400＝−229 → 0；迴避 0（敏捷 0）＋等級獎勵 −30 → 0；物理護甲 −20 照舊
    [Fact]
    public void Breakdown_FlagsValuesFlooredAtZero()
    {
        var equipment = new EquipmentBonus(StatBonus.Zero with { Agility = -400, Defense = -20 });

        var values = StatBreakdown.From(Fighter, Warrior, [new(JobBonusTarget.Evasion, JobBonusKind.Flat, -30)], equipment).Values
            .ToDictionary(value => value.Target);

        Assert.Equal((-229, 0, true), (values[JobBonusTarget.Agility].Subtotal, values[JobBonusTarget.Agility].Value, values[JobBonusTarget.Agility].Floored));
        Assert.Equal((-30, 0, true), (values[JobBonusTarget.Evasion].Subtotal, values[JobBonusTarget.Evasion].Value, values[JobBonusTarget.Evasion].Floored));
        Assert.Equal((-20, -20, false), (values[JobBonusTarget.PhysicalArmor].Subtotal, values[JobBonusTarget.PhysicalArmor].Value, values[JobBonusTarget.PhysicalArmor].Floored));
        Assert.False(values[JobBonusTarget.Hit].Floored);
    }

    // 14 筆照能力、戰鬥值、護甲的順序；預設權重下戰鬥值各列一項（命中、迴避、物理暴擊看敏捷，魔法暴擊看智力，物理暴擊抵抗看力量，其餘看精神），
    // 能力與沒有護甲權重的護甲沒有 terms
    [Fact]
    public void Breakdown_ListsFourteenValuesInOrder()
    {
        var values = FighterBreakdown().Values;

        Assert.Equal(
            [
                JobBonusTarget.Strength, JobBonusTarget.Intelligence, JobBonusTarget.Agility, JobBonusTarget.Spirit,
                JobBonusTarget.Hit, JobBonusTarget.Evasion, JobBonusTarget.PhysicalCritical, JobBonusTarget.MagicCritical,
                JobBonusTarget.PhysicalCriticalResistance, JobBonusTarget.MagicCriticalResistance, JobBonusTarget.MagicResistance, JobBonusTarget.StatusResistance,
                JobBonusTarget.PhysicalArmor, JobBonusTarget.MagicArmor,
            ],
            values.Select(value => value.Target));
        BaseStat[] none = [];
        Assert.Equal(
            [
                none, none, none, none, [BaseStat.Agility], [BaseStat.Agility], [BaseStat.Agility], [BaseStat.Intelligence], [BaseStat.Strength], [BaseStat.Spirit],
                [BaseStat.Spirit], [BaseStat.Spirit], none, none,
            ],
            values.Select(value => value.Terms.Select(term => term.Stat).ToArray()));
    }

    // Example「damage of a physical job」：430 × 1.2 ＋ 171 × 0.4 ＝ 584.4；584.4 × 1.3 ＝ 759.72 → 760；760 × 75% ＝ 570
    [Fact]
    public void Breakdown_DamageOfAPhysicalJob()
    {
        var breakdown = FighterBreakdown();

        var physical = breakdown.PhysicalDamage!;
        Assert.Equal([new DamageTerm(BaseStat.Strength, 430, 1.2), new DamageTerm(BaseStat.Agility, 171, 0.4)], physical.Terms);
        Assert.Equal(584.4, physical.BaseDamage, 9);
        Assert.Equal([516.0, 68.4], physical.Terms.Select(term => Math.Round(term.Product, 9)));
        Assert.Equal((30, 760, 75, 570), (physical.EquipmentAttack, physical.Maximum, physical.Stability, physical.Minimum));
        Assert.Null(breakdown.MagicDamage);
    }

    // Example「damage of a job that strikes both ways」：物理 385 × 0.5 ＋ 270 × 0.3 ＝ 273.5，× 1.2 ＝ 328.2 → 328、下限 230；
    // 魔法 385 × 1 ＋ 200 × 0.6 ＝ 505，× 1.35 ＝ 681.75 → 682、下限 477
    [Fact]
    public void Breakdown_DamageOfAJobThatStrikesBothWays()
    {
        var bothWays = TestJobs.WithDamage(new JobDamage(new StatWeights(0, 0, 0.3, 0.5), new StatWeights(0, 0.6, 0, 1), 70));
        var character = Fighter with { Base = new BaseStats(Strength: 10, Intelligence: 200, Agility: 270, Spirit: 385) };
        var equipment = new EquipmentBonus(StatBonus.Zero with { Attack = 20, MagicAttack = 35 });

        var breakdown = StatBreakdown.From(character, bothWays, [], equipment);

        Assert.Equal([new DamageTerm(BaseStat.Agility, 270, 0.3), new DamageTerm(BaseStat.Spirit, 385, 0.5)], breakdown.PhysicalDamage!.Terms);
        Assert.Equal([new DamageTerm(BaseStat.Intelligence, 200, 0.6), new DamageTerm(BaseStat.Spirit, 385, 1)], breakdown.MagicDamage!.Terms);
        Assert.Equal(273.5, breakdown.PhysicalDamage.BaseDamage, 9);
        Assert.Equal(505, breakdown.MagicDamage.BaseDamage, 9);
        Assert.Equal((20, 328, 230), (breakdown.PhysicalDamage.EquipmentAttack, breakdown.PhysicalDamage.Maximum, breakdown.PhysicalDamage.Minimum));
        Assert.Equal((35, 682, 477), (breakdown.MagicDamage.EquipmentAttack, breakdown.MagicDamage.Maximum, breakdown.MagicDamage.Minimum));
    }

    // 明細的每個結果都等於角色資料用的同一份計算：
    // mixed＝裝備、職業補正、等級獎勵都有（含負護甲固定值）；magic＝只打魔法的職業；
    // floored＝能力被裝備壓到 0（戰鬥值跟著 0）；negativeArmor＝負護甲再套職業與等級獎勵的百分比
    private static readonly Dictionary<string, (Character Character, JobDefinition Job, IReadOnlyList<JobBonus> LevelBonuses, EquipmentBonus Equipment)> DerivedCases = new()
    {
        ["mixed"] = (
            Fighter,
            Warrior with
            {
                Bonuses = [new(JobBonusTarget.Strength, JobBonusKind.Percent, 10), new(JobBonusTarget.PhysicalArmor, JobBonusKind.Flat, -40), new(JobBonusTarget.Evasion, JobBonusKind.Percent, -5)],
            },
            [new(JobBonusTarget.Agility, JobBonusKind.Percent, 3), new(JobBonusTarget.MagicArmor, JobBonusKind.Flat, 7), new(JobBonusTarget.Hit, JobBonusKind.Flat, 50)],
            new EquipmentBonus(StatBonus.Zero with { Strength = 21, Attack = 30, Defense = 25, MagicDefense = 6, Hit = 40, StatusResistance = 15 })),
        ["magic"] = (
            Fighter with { Base = new BaseStats(Strength: 10, Intelligence: 280, Agility: 40, Spirit: 120) },
            TestJobs.WithDamage(new JobDamage(StatWeights.None, new StatWeights(0, 1.3, 0, 0.3), 70)) with
            {
                Bonuses = [new(JobBonusTarget.Intelligence, JobBonusKind.Percent, 10), new(JobBonusTarget.MagicArmor, JobBonusKind.Percent, 5)],
            },
            [new(JobBonusTarget.Intelligence, JobBonusKind.Flat, 20), new(JobBonusTarget.MagicResistance, JobBonusKind.Flat, 100)],
            new EquipmentBonus(StatBonus.Zero with { Intelligence = 9, MagicAttack = 25, MagicDefense = 14 })),
        ["weighted"] = (
            Fighter,
            Warrior with
            {
                CombatWeights = CombatWeights.Default with
                {
                    Hit = new StatWeights(0.3, 0, 0.7, 0), MagicCritical = new StatWeights(0, 0.4, 0, 0.7), StatusResistance = new StatWeights(0, 0, 0, 1.15),
                },
                Bonuses = [new(JobBonusTarget.Hit, JobBonusKind.Percent, 10)],
            },
            [new(JobBonusTarget.Hit, JobBonusKind.Flat, 10)],
            new EquipmentBonus(StatBonus.Zero with { Strength = 21, Hit = 40 })),
        ["floored"] = (
            Fighter,
            Warrior with { Bonuses = [new(JobBonusTarget.Agility, JobBonusKind.Percent, -10)] },
            [new(JobBonusTarget.Agility, JobBonusKind.Flat, 10), new(JobBonusTarget.Evasion, JobBonusKind.Flat, -30)],
            new EquipmentBonus(StatBonus.Zero with { Agility = -400, Spirit = -100 })),
        ["negativeArmor"] = (
            Fighter,
            Warrior with { Bonuses = [new(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 10), new(JobBonusTarget.MagicArmor, JobBonusKind.Percent, -10)] },
            [new(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 2), new(JobBonusTarget.MagicArmor, JobBonusKind.Flat, -5)],
            new EquipmentBonus(StatBonus.Zero with { Defense = -250, MagicDefense = -20 })),
    };

    public static TheoryData<string> DerivedCaseNames => [.. DerivedCases.Keys];

    [Theory]
    [MemberData(nameof(DerivedCaseNames))]
    public void Breakdown_ValuesMatchDerivedStats(string name)
    {
        var (character, job, levelBonuses, equipment) = DerivedCases[name];

        var breakdown = StatBreakdown.From(character, job, levelBonuses, equipment);
        var derived = DerivedStats.From(character, job, levelBonuses, equipment);

        Assert.Equal(
            [
                derived.Stats.Strength, derived.Stats.Intelligence, derived.Stats.Agility, derived.Stats.Spirit,
                derived.Ratings.Hit, derived.Ratings.Evasion, derived.Ratings.PhysicalCritical, derived.Ratings.MagicCritical,
                derived.Ratings.PhysicalCriticalResistance, derived.Ratings.MagicCriticalResistance, derived.Ratings.MagicResistance, derived.Ratings.StatusResistance,
                derived.PhysicalArmor, derived.MagicArmor,
            ],
            breakdown.Values.Select(value => value.Value));
        Assert.Equal(
            (derived.PhysicalDamage?.Minimum, derived.PhysicalDamage?.Maximum, derived.MagicDamage?.Minimum, derived.MagicDamage?.Maximum),
            (breakdown.PhysicalDamage?.Minimum, breakdown.PhysicalDamage?.Maximum, breakdown.MagicDamage?.Minimum, breakdown.MagicDamage?.Maximum));
    }
}
