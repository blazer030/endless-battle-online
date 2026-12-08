using System.Text.Json.Serialization;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Application.Admin.Content;

public sealed record JobRecord : IContentRecord
{
    public required string Id { get; init; }

    public required string Name { get; init; }

    public required int Tier { get; init; }

    public required string? ParentJobId { get; init; }

    // 升到 Lv 1～5 各要的熟練度點數（五個正整數）
    public required IReadOnlyList<int> ProficiencyLevelCosts { get; init; }

    // 轉職條件：每筆一個職業與熟練度等級；沒有條件是空清單
    public required IReadOnlyList<JobProficiencyRequirementRecord> ProficiencyRequirements { get; init; }

    // 熟練度 Lv 1～5 各一筆等級獎勵，第 n 筆在 Lv n 生效
    public required IReadOnlyList<JobBonusRecord> ProficiencyLevelBonuses { get; init; }

    // 奧義技能的 id；沒有是 null
    public string? MasterySkillId { get; init; }

    public required IReadOnlyList<JobStatRequirementRecord> StatRequirements { get; init; }

    public required ContentStat MainStat { get; init; }

    public required JobGrowthRecord Growth { get; init; }

    // 只有初階職業有，其他為 null
    public int? StartingHealthPoints { get; init; }

    public int? StartingManaPoints { get; init; }

    public required JobDamageRecord Damage { get; init; }

    // 職業補正；沒有補正是空清單
    public required IReadOnlyList<JobBonusRecord> Bonuses { get; init; }

    [JsonIgnore]
    public string RecordId => Id;
}

// 傷害設定：四項能力的權重、物理與魔法加乘（互相獨立）、穩定度（下限佔上限的百分比，1～100）
public sealed record JobDamageRecord
{
    public required JobDamageWeightsRecord Weights { get; init; }

    public required double PhysicalMultiplier { get; init; }

    public required double MagicMultiplier { get; init; }

    public required int Stability { get; init; }
}

// 沒有權重的能力是 0
public sealed record JobDamageWeightsRecord
{
    public required double Strength { get; init; }

    public required double Intelligence { get; init; }

    public required double Agility { get; init; }

    public required double Spirit { get; init; }
}

// 名稱同內容檔：target、kind 是 JobBonusTarget、JobBonusKind 的名稱，value 是整數
public sealed record JobBonusRecord
{
    public required JobBonusTarget Target { get; init; }

    public required JobBonusKind Kind { get; init; }

    public required int Value { get; init; }
}

public sealed record JobProficiencyRequirementRecord
{
    public required string JobId { get; init; }

    public required int Level { get; init; }
}

public sealed record JobStatRequirementRecord
{
    public required ContentStat Stat { get; init; }

    public required int Minimum { get; init; }
}

public sealed record JobGrowthRecord
{
    public required ContentRange Strength { get; init; }

    public required ContentRange Intelligence { get; init; }

    public required ContentRange Agility { get; init; }

    public required ContentRange Spirit { get; init; }

    public required ContentRange MaxHealthPoints { get; init; }

    public required ContentRange MaxManaPoints { get; init; }
}
