using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Balance;

// 職業能力對照（規格 balance-report「Job abilities comparison」）：同一份自己的能力在每個職業下的數值，
// 不穿裝備、不套等級獎勵、套現職的職業補正；數值與帳目都走角色用的 DerivedStats、StatBreakdown
public sealed class JobAbilitiesService
{
    // 四項能力可以輸入的範圍
    public const int MinimumStat = 0;
    public const int MaximumStat = 99_999;

    private static readonly IReadOnlyList<JobBonus> NoLevelBonuses = [];

    // 照力量、智力、敏捷、精神找第一個沒給或超出範圍的能力，回它的代碼；都沒問題是 null
    public static string? FindInvalidStat(int? strength, int? intelligence, int? agility, int? spirit) =>
        new[] { (BaseStat.Strength, strength), (BaseStat.Intelligence, intelligence), (BaseStat.Agility, agility), (BaseStat.Spirit, spirit) }
            .Where(pair => pair.Item2 is not (>= MinimumStat and <= MaximumStat))
            .Select(pair => BaseStatCode.Of(pair.Item1))
            .FirstOrDefault();

    public IReadOnlyList<JobAbilities> Compare(IReadOnlyList<JobDefinition> jobs, BaseStats stats) =>
        jobs.Select(job => Of(job, Character(job, stats))).ToList();

    private static JobAbilities Of(JobDefinition job, Character character)
    {
        var derived = DerivedStats.From(character, job, NoLevelBonuses);
        return new JobAbilities(
            job.Id,
            job.Name,
            job.Tier,
            derived.PhysicalDamage?.Maximum ?? 0,
            derived.MagicDamage?.Maximum ?? 0,
            job.Damage.Stability,
            derived.Ratings,
            derived.PhysicalArmor,
            derived.MagicArmor,
            derived.PhysicalCriticalDamage,
            derived.MagicCriticalDamage,
            StatBreakdown.From(character, job, NoLevelBonuses, EquipmentBonus.Zero));
    }

    // 只有能力與職業會影響上面的數值，其他欄位隨便填
    private static Character Character(JobDefinition job, BaseStats stats) => new(
        Id: 0,
        AccountId: 0,
        Name: "",
        Level: 1,
        Experience: 0,
        NextLevelExperience: 0,
        Money: 0,
        Sex: 1,
        Element: 1,
        Birth: 1,
        JobId: job.Id,
        Base: stats,
        HealthPoints: 0,
        ManaPoints: 0,
        BaseMaxHealthPoints: 0,
        BaseMaxManaPoints: 0,
        PlaceId: 0,
        SubPlace: null,
        LastSettledAt: DateTimeOffset.UnixEpoch,
        BagExpansions: BagExpansions.None,
        Version: 0);
}

public sealed record JobAbilities(
    string JobId,
    string Name,
    int Tier,
    int PhysicalDamage,
    int MagicDamage,
    int Stability,
    BattleRatings Ratings,
    int PhysicalArmor,
    int MagicArmor,
    int PhysicalCriticalDamage,
    int MagicCriticalDamage,
    StatBreakdown Breakdown);
