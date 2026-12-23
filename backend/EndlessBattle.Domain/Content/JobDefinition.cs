using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Content;

public sealed record StatRange(int Minimum, int Maximum);

public sealed record JobGrowth(
    StatRange Strength,
    StatRange Intelligence,
    StatRange Agility,
    StatRange Spirit,
    StatRange MaxHealthPoints,
    StatRange MaxManaPoints);

// 初階職業建角時的 HP、SP 上限
public sealed record JobStartingValues(int MaxHealthPoints, int MaxManaPoints);

public sealed record StatRequirement(BaseStat Stat, int Minimum);

// 轉職條件：該職業的熟練度等級至少 Level（1～5）
public sealed record ProficiencyRequirement(string JobId, int Level)
{
    public const int LevelCount = 5;

    // 內容載入與後台存檔共用（規格 job-proficiency-levels）：門檻剛好五個正整數；條件的職業要存在、不能是自己、不能重複，等級 1～5。
    // Field 是 proficiencyLevelCosts 或 proficiencyRequirements[第幾筆，從 0 數]
    public static ProficiencyProblem? FindProblem(
        string jobId, IReadOnlyList<int> costs, IReadOnlyList<ProficiencyRequirement> requirements, Func<string, bool> jobExists)
    {
        if (costs.Count != LevelCount || costs.Any(cost => cost <= 0))
        {
            return new("proficiencyLevelCosts", "必須是五個正整數");
        }

        for (var index = 0; index < requirements.Count; index++)
        {
            var requirement = requirements[index];
            var field = $"proficiencyRequirements[{index}]";
            if (requirement.JobId == jobId)
            {
                return new(field, "不能是這個職業自己", index);
            }

            if (!jobExists(requirement.JobId))
            {
                return new(field, $"的職業不存在：{requirement.JobId}", index);
            }

            if (requirements.Take(index).Any(earlier => earlier.JobId == requirement.JobId))
            {
                return new(field, $"的職業重複：{requirement.JobId}", index);
            }

            if (requirement.Level is < 1 or > LevelCount)
            {
                return new(field, $"的等級必須在 1～{LevelCount}", index);
            }
        }

        return null;
    }
}

// Index 是第幾筆條件（從 0 數），門檻的問題沒有
public sealed record ProficiencyProblem(string Field, string Message, int? Index = null);

// 職業的傷害設定：四項能力各乘權重後加總是基礎傷害；物理加乘與魔法加乘互相獨立（一般相加是 1，可以附帶一點另一種，或偏防守而小於 1）；
// 穩定度是傷害下限佔上限的百分比（1～100）
public sealed record DamageWeights(double Strength, double Intelligence, double Agility, double Spirit);

public sealed record JobDamage(DamageWeights Weights, double PhysicalMultiplier, double MagicMultiplier, int Stability)
{
    public const int MinimumStability = 1;
    public const int MaximumStability = 100;

    // 內容檔必填；程式裡直接建的職業打加乘大於 0 的面
    public NormalAttack NormalAttack { get; init; } = PhysicalMultiplier > 0 && MagicMultiplier > 0
        ? NormalAttack.Both
        : PhysicalMultiplier > 0 ? NormalAttack.Physical : NormalAttack.Magic;

    // 職業偏哪一邊（規格 game-api-contract「The character reports its dominant attack kind」）
    public AttackKind DominantAttackKind =>
        NormalAttack == NormalAttack.Magic || (NormalAttack == NormalAttack.Both && MagicMultiplier > PhysicalMultiplier)
            ? AttackKind.Magic
            : AttackKind.Physical;

    // 內容載入與後台存檔共用：普通攻擊指到的面加乘要大於 0。Field 是 damage 底下的欄位名
    public static JobDamageProblem? FindNormalAttackProblem(NormalAttack normalAttack, double physicalMultiplier, double magicMultiplier)
    {
        var physicalMissing = normalAttack is NormalAttack.Physical or NormalAttack.Both && physicalMultiplier <= 0;
        var magicMissing = normalAttack is NormalAttack.Magic or NormalAttack.Both && magicMultiplier <= 0;
        return physicalMissing || magicMissing ? new("normalAttack", "指到的面加乘必須大於 0") : null;
    }

    // 內容載入與後台存檔共用：權重與加乘都不能是負數；權重不能全 0、兩個加乘不能都是 0，否則這個職業打不出傷害。Field 是 damage 底下的欄位名
    public static JobDamageProblem? FindProblem(DamageWeights weights, double physicalMultiplier, double magicMultiplier, int stability)
    {
        double[] all = [weights.Strength, weights.Intelligence, weights.Agility, weights.Spirit];
        if (all.Any(weight => weight < 0))
        {
            return new("weights", "不能是負數");
        }

        if (!all.Any(weight => weight > 0))
        {
            return new("weights", "不能全是 0");
        }

        if (physicalMultiplier < 0 || magicMultiplier < 0)
        {
            return new(physicalMultiplier < 0 ? "physicalMultiplier" : "magicMultiplier", "必須是 0 以上");
        }

        if (physicalMultiplier == 0 && magicMultiplier == 0)
        {
            return new("physicalMultiplier", "與 magicMultiplier 不能都是 0");
        }

        return stability is < MinimumStability or > MaximumStability ? new("stability", $"必須在 {MinimumStability}～{MaximumStability}") : null;
    }
}

public sealed record JobDamageProblem(string Field, string Message);

// 職業的暴擊傷害（整數百分比，規格 combat-stat-weights「Jobs define their critical damage」）；沒有職業的戰鬥者與寵物用 Default
public sealed record JobCriticalDamage(int Physical, int Magic)
{
    public const int Minimum = 100;
    public const int Maximum = 300;

    public static readonly JobCriticalDamage Default = new(Battle.CombatFormulas.PhysicalCriticalDamage, Battle.CombatFormulas.MagicCriticalDamage);

    // 內容載入與後台存檔共用：兩項都在 100～300。Field 是 physical 或 magic
    public static JobDamageProblem? FindProblem(JobCriticalDamage value)
    {
        foreach (var (field, amount) in new[] { ("physical", value.Physical), ("magic", value.Magic) })
        {
            if (amount is < Minimum or > Maximum)
            {
                return new(field, $"必須在 {Minimum}～{Maximum}");
            }
        }

        return null;
    }
}

public sealed record JobDefinition(
    string Id,
    string Name,
    int Tier,
    string? ParentId,
    IReadOnlyList<StatRequirement> StatRequirements,
    BaseStat MainStat,
    JobGrowth Growth,
    JobStartingValues? Starting,
    JobDamage Damage)
{
    // 每個 target 最多一筆；沒有補正是空清單
    public IReadOnlyList<JobBonus> Bonuses { get; init; } = [];

    // 升到 Lv 1～5 各要的熟練度點數（規格 job-proficiency-levels）
    public IReadOnlyList<int> ProficiencyLevelCosts { get; init; } = [];

    // 轉職到這個職業的條件；沒有條件是空清單
    public IReadOnlyList<ProficiencyRequirement> ProficiencyRequirements { get; init; } = [];

    // 熟練度 Lv 1～5 各一筆等級獎勵，第 n 筆在 Lv n 生效（規格 job-mastery-rewards）
    public IReadOnlyList<JobBonus> ProficiencyLevelBonuses { get; init; } = [];

    // 奧義技能：熟練度 Lv 5 自動會、只有一級；沒有是 null（規格 job-mastery-rewards）
    public string? MasterySkillId { get; init; }

    // 戰鬥能力權重（規格 combat-stat-weights）；內容檔必填，程式裡直接建的職業用預設權重
    public CombatWeights CombatWeights { get; init; } = CombatWeights.Default;

    // 內容檔必填，程式裡直接建的職業用 150／130
    public JobCriticalDamage CriticalDamage { get; init; } = JobCriticalDamage.Default;
}
