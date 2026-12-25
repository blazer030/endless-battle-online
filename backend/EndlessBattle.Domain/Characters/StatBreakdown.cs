using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Domain.Characters;

// 能力明細（規格 job-mastery-rewards「Stat breakdown reports how every value is built」）：每個值怎麼加總出來，
// 跟 DerivedStats 走同一套計算（JobBonusRules.Adjust、BattleRatings.FromStats、DerivedStats.BaseArmorOf、CombatFormulas.Damage），結果必須一致
public sealed record StatBreakdown(IReadOnlyList<StatBreakdownValue> Values, DamageBreakdown? PhysicalDamage, DamageBreakdown? MagicDamage)
{
    private static readonly (BaseStat Stat, JobBonusTarget Target)[] Stats =
    [
        (BaseStat.Strength, JobBonusTarget.Strength),
        (BaseStat.Intelligence, JobBonusTarget.Intelligence),
        (BaseStat.Agility, JobBonusTarget.Agility),
        (BaseStat.Spirit, JobBonusTarget.Spirit),
    ];

    // 14 筆：四項能力 → 八個戰鬥值（BattleRatings 的欄位順序）→ 物理護甲、魔法護甲
    public static StatBreakdown From(Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses, EquipmentBonus equipment)
    {
        var effective = equipment.Effective(character.Base);
        var bonus = equipment.Total;

        var stats = Stats
            .Select(pair => ToValue(
                pair.Target, [], character.Base.Of(pair.Stat), effective.Of(pair.Stat) - character.Base.Of(pair.Stat), job, levelBonuses))
            .ToList();
        var adjusted = new BaseStats(stats[0].Value, stats[1].Value, stats[2].Value, stats[3].Value);

        var fromStats = BattleRatings.FromStats(adjusted, job.CombatWeights);
        var ratings = BattleRatings.Targets
            .Select(target => ToValue(target, TermsOf(adjusted, job.CombatWeights.Of(target)), fromStats.Of(target), bonus.Ratings.Of(target), job, levelBonuses));

        StatBreakdownValue[] armor =
        [
            ToValue(JobBonusTarget.PhysicalArmor, TermsOf(adjusted, job.CombatWeights.PhysicalArmor), DerivedStats.BaseArmorOf(adjusted, job.CombatWeights.PhysicalArmor), bonus.Defense, job, levelBonuses),
            ToValue(JobBonusTarget.MagicArmor, TermsOf(adjusted, job.CombatWeights.MagicArmor), DerivedStats.BaseArmorOf(adjusted, job.CombatWeights.MagicArmor), bonus.MagicDefense, job, levelBonuses),
        ];

        var damage = CombatFormulas.Damage(adjusted, job.Damage, bonus.Attack, bonus.MagicAttack);
        return new StatBreakdown(
            [.. stats, .. ratings, .. armor],
            ToDamage(damage.Physical, adjusted, job.Damage.PhysicalWeights, bonus.Attack, job.Damage.Stability),
            ToDamage(damage.Magic, adjusted, job.Damage.MagicWeights, bonus.MagicAttack, job.Damage.Stability));
    }

    // 權重大於 0 的能力，照力量、智力、敏捷、精神
    private static IReadOnlyList<DamageTerm> TermsOf(BaseStats adjusted, StatWeights weights) =>
        Stats.Select(pair => new DamageTerm(pair.Stat, adjusted.Of(pair.Stat), weights.Of(pair.Stat))).Where(term => term.Weight > 0).ToList();

    private static StatBreakdownValue ToValue(
        JobBonusTarget target, IReadOnlyList<DamageTerm> terms, int baseValue, int equipment, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses)
    {
        var adjustment = JobBonusRules.Adjust(baseValue + equipment, target, job.Bonuses, levelBonuses);
        return new StatBreakdownValue(
            target, terms, baseValue, equipment, adjustment.JobFlat, adjustment.ProficiencyFlat, adjustment.Subtotal,
            adjustment.JobPercent, adjustment.ProficiencyPercent, adjustment.Result, adjustment.Floored);
    }

    private static DamageBreakdown? ToDamage(DamageRange? range, BaseStats adjusted, StatWeights weights, int equipmentAttack, int stability) =>
        range is null ? null : new DamageBreakdown(TermsOf(adjusted, weights), weights.Of(adjusted), equipmentAttack, range.Maximum, stability, range.Minimum);
}

// Base：能力是自己的點數、戰鬥值與護甲是 Terms 乘積的和四捨五入；Terms 是權重大於 0 的能力×權重（能力是空的）；
// Subtotal 是 Base＋Equipment＋兩種固定值；Value 是最後的值；Floored 是算出來低於 0、Value 當成 0（護甲不會）
public sealed record StatBreakdownValue(
    JobBonusTarget Target,
    IReadOnlyList<DamageTerm> Terms,
    int Base,
    int Equipment,
    int JobFlat,
    int ProficiencyFlat,
    int Subtotal,
    decimal JobPercent,
    decimal ProficiencyPercent,
    int Value,
    bool Floored);

// Terms 是那一邊權重大於 0 的能力；BaseDamage 是各項能力×權重的和（不捨入）；Maximum、Minimum 是戰鬥用的傷害範圍
public sealed record DamageBreakdown(
    IReadOnlyList<DamageTerm> Terms,
    double BaseDamage,
    int EquipmentAttack,
    int Maximum,
    int Stability,
    int Minimum);
