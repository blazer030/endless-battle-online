using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Domain.Characters;

// Stats 是套用職業補正後的四項能力；兩份傷害是上下限，null 代表職業不打那一種
public sealed record DerivedStats(
    BaseStats Stats,
    DamageRange? PhysicalDamage,
    DamageRange? MagicDamage,
    int PhysicalArmor,
    int MagicArmor,
    BattleRatings Ratings,
    int ArmorPenetration,
    int MaxHealthPoints,
    int MaxManaPoints)
{
    // 暴擊傷害（百分比，不含技能）：現職的值加補正與等級獎勵的固定值，最低 100
    public int PhysicalCriticalDamage { get; init; } = CombatFormulas.PhysicalCriticalDamage;

    public int MagicCriticalDamage { get; init; } = CombatFormulas.MagicCriticalDamage;

    public static DerivedStats From(Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses) =>
        From(character, job, levelBonuses, EquipmentBonus.Zero);

    // 順序：能力（裸點＋裝備，再套職業補正）→ 傷害與戰鬥值用補正後的能力算（戰鬥值乘現職的權重）→ 戰鬥值加上裝備加成後再套補正 → 護甲＝基本護甲（能力乘現職護甲權重）＋裝備護甲，再套補正；
    // 穿甲只看裝備；HP 上限＝基礎上限＋裝備，SP 上限＝基礎上限，都不受職業補正影響
    // levelBonuses：角色在所有職業已達到的等級獎勵，跟現職補正一起套
    public static DerivedStats From(Character character, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses, EquipmentBonus equipment)
    {
        var total = JobBonusRules.Stats(equipment.Effective(character.Base), job.Bonuses, levelBonuses);
        var bonus = equipment.Total;
        var damage = CombatFormulas.Damage(total, job.Damage, bonus.Attack, bonus.MagicAttack);
        return new DerivedStats(
            Stats: total,
            PhysicalDamage: damage.Physical,
            MagicDamage: damage.Magic,
            PhysicalArmor: JobBonusRules.Apply(BaseArmorOf(total, job.CombatWeights.PhysicalArmor) + bonus.Defense, JobBonusTarget.PhysicalArmor, job.Bonuses, levelBonuses),
            MagicArmor: JobBonusRules.Apply(BaseArmorOf(total, job.CombatWeights.MagicArmor) + bonus.MagicDefense, JobBonusTarget.MagicArmor, job.Bonuses, levelBonuses),
            Ratings: JobBonusRules.Ratings(BattleRatings.FromStats(total, job.CombatWeights) + bonus.Ratings, job.Bonuses, levelBonuses),
            ArmorPenetration: bonus.ArmorPenetration,
            MaxHealthPoints: MaxHealthPointsOf(character, equipment),
            MaxManaPoints: character.BaseMaxManaPoints)
        {
            PhysicalCriticalDamage = CriticalDamageOf(job.CriticalDamage.Physical, JobBonusTarget.PhysicalCriticalDamage, job.Bonuses, levelBonuses),
            MagicCriticalDamage = CriticalDamageOf(job.CriticalDamage.Magic, JobBonusTarget.MagicCriticalDamage, job.Bonuses, levelBonuses),
        };
    }

    // 暴擊傷害的補正只有固定值（內容檢查擋下百分比），下限 100
    private static int CriticalDamageOf(int jobValue, JobBonusTarget target, IReadOnlyList<JobBonus> jobBonuses, IReadOnlyList<JobBonus> levelBonuses) =>
        Math.Max(CombatFormulas.MinimumCriticalDamage, JobBonusRules.Apply(jobValue, target, jobBonuses, levelBonuses));

    // 基本護甲＝補正後的能力乘現職的護甲權重，整個和四捨五入一次
    public static int BaseArmorOf(BaseStats stats, StatWeights armorWeights) => WeightedSumOf(stats, armorWeights);

    // 戰鬥值與基本護甲共用：能力乘權重的和先修掉浮點誤差（12.3＋32.2 在 double 是 44.49999999999999），再四捨五入一次
    public static int WeightedSumOf(BaseStats stats, StatWeights weights) => RoundLikePhp(Math.Round(weights.Of(stats), 6));

    public static int MaxHealthPointsOf(Character character, EquipmentBonus equipment) =>
        character.BaseMaxHealthPoints + equipment.Total.MaxHealthPoints;

    // 與 PHP round 相同：.5 遠離零進位
    public static int RoundLikePhp(double value) => (int)Math.Round(value, MidpointRounding.AwayFromZero);
}
