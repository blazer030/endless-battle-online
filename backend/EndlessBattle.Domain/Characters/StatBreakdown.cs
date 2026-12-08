using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Domain.Characters;

// 能力明細（規格 job-mastery-rewards「Stat breakdown reports how every value is built」）：每個值怎麼加總出來，
// 跟 DerivedStats 走同一套計算（JobBonusRules.Adjust、BattleRatings.FromStats、CombatFormulas.Damage），結果必須一致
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
                pair.Target, null, character.Base.Of(pair.Stat), effective.Of(pair.Stat) - character.Base.Of(pair.Stat), job, levelBonuses))
            .ToList();
        var adjusted = new BaseStats(stats[0].Value, stats[1].Value, stats[2].Value, stats[3].Value);

        var fromStats = BattleRatings.FromStats(adjusted, job.CombatWeights);
        var ratings = BattleRatings.Targets
            .Select(target => ToValue(target, BattleRatings.SourceOf(target), fromStats.Of(target), bonus.Ratings.Of(target), job, levelBonuses));

        StatBreakdownValue[] armor =
        [
            ToValue(JobBonusTarget.PhysicalArmor, null, DerivedStats.BaseArmorOf(adjusted, job.CombatWeights.PhysicalArmor), bonus.Defense, job, levelBonuses),
            ToValue(JobBonusTarget.MagicArmor, null, DerivedStats.BaseArmorOf(adjusted, job.CombatWeights.MagicArmor), bonus.MagicDefense, job, levelBonuses),
        ];

        var damage = CombatFormulas.Damage(adjusted, job.Damage, bonus.Attack, bonus.MagicAttack);
        return new StatBreakdown(
            [.. stats, .. ratings, .. armor],
            ToDamage(damage, damage.Physical, job.Damage.PhysicalMultiplier, bonus.Attack, job.Damage.Stability),
            ToDamage(damage, damage.Magic, job.Damage.MagicMultiplier, bonus.MagicAttack, job.Damage.Stability));
    }

    private static StatBreakdownValue ToValue(
        JobBonusTarget target, BaseStat? fromStat, int baseValue, int equipment, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses)
    {
        var adjustment = JobBonusRules.Adjust(baseValue + equipment, target, job.Bonuses, levelBonuses);
        return new StatBreakdownValue(
            target, fromStat, baseValue, equipment, adjustment.JobFlat, adjustment.ProficiencyFlat, adjustment.Subtotal,
            adjustment.JobPercent, adjustment.ProficiencyPercent, adjustment.Result, adjustment.Floored);
    }

    private static DamageBreakdown? ToDamage(DamageProfile damage, DamageRange? range, double multiplier, int equipmentAttack, int stability) =>
        range is null ? null : new DamageBreakdown(damage.Terms, damage.Base, multiplier, equipmentAttack, range.Maximum, stability, range.Minimum);
}

// Base：能力是自己的點數、戰鬥值是調整後的能力乘現職權重、護甲是基本護甲；FromStat 只有戰鬥值有；
// Subtotal 是 Base＋Equipment＋兩種固定值；Value 是最後的值；Floored 是算出來低於 0、Value 當成 0（護甲不會）
public sealed record StatBreakdownValue(
    JobBonusTarget Target,
    BaseStat? FromStat,
    int Base,
    int Equipment,
    int JobFlat,
    int ProficiencyFlat,
    int Subtotal,
    int JobPercent,
    int ProficiencyPercent,
    int Value,
    bool Floored);

// BaseDamage 是各項能力×權重的和（不捨入）；Maximum、Minimum 是戰鬥用的傷害範圍
public sealed record DamageBreakdown(
    IReadOnlyList<DamageTerm> Terms,
    double BaseDamage,
    double Multiplier,
    int EquipmentAttack,
    int Maximum,
    int Stability,
    int Minimum);
