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

    // 熟練度 Lv 1～5 的等級獎勵，照等級由小到大，一級至少一筆
    public required IReadOnlyList<JobLevelBonusRecord> ProficiencyLevelBonuses { get; init; }

    // 奧義技能的 id；沒有是 null
    public string? MasterySkillId { get; init; }

    public required IReadOnlyList<JobStatRequirementRecord> StatRequirements { get; init; }

    public required ContentStat MainStat { get; init; }

    public required JobGrowthRecord Growth { get; init; }

    // 只有初階職業有，其他為 null
    public int? StartingHealthPoints { get; init; }

    public int? StartingManaPoints { get; init; }

    public required JobDamageRecord Damage { get; init; }

    // 戰鬥能力權重（規格 combat-stat-weights）：十個鍵各四項能力的權重，沒有權重的能力是 0
    public required JobCombatWeightsRecord CombatWeights { get; init; }

    // 暴擊傷害（整數百分比，100～300）
    public required JobCriticalDamageRecord CriticalDamage { get; init; }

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

    // 普通攻擊打哪一面；檔案沒寫或寫錯時是 null，存檔會被 JobDamageCheck 擋下
    public NormalAttack? NormalAttack { get; init; }
}

// 沒有權重的能力是 0
public sealed record JobDamageWeightsRecord
{
    public required double Strength { get; init; }

    public required double Intelligence { get; init; }

    public required double Agility { get; init; }

    public required double Spirit { get; init; }
}

// 名稱同內容檔：target、kind 是 JobBonusTarget、JobBonusKind 的名稱；百分比的 value 可以寫到一位小數
public sealed record JobBonusRecord
{
    public required JobBonusTarget Target { get; init; }

    public required JobBonusKind Kind { get; init; }

    public required decimal Value { get; init; }
}

// 等級獎勵：熟練度等級到 Level 就生效，其他欄位同補正
public sealed record JobLevelBonusRecord
{
    public required int Level { get; init; }

    public required JobBonusTarget Target { get; init; }

    public required JobBonusKind Kind { get; init; }

    public required decimal Value { get; init; }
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

// 欄位順序同內容檔的鍵（CombatWeights.Keys）
public sealed record JobCombatWeightsRecord
{
    public required JobStatWeightsRecord Hit { get; init; }

    public required JobStatWeightsRecord Evasion { get; init; }

    public required JobStatWeightsRecord PhysicalCritical { get; init; }

    public required JobStatWeightsRecord MagicCritical { get; init; }

    public required JobStatWeightsRecord PhysicalCriticalResistance { get; init; }

    public required JobStatWeightsRecord MagicCriticalResistance { get; init; }

    public required JobStatWeightsRecord MagicResistance { get; init; }

    public required JobStatWeightsRecord StatusResistance { get; init; }

    public required JobStatWeightsRecord PhysicalArmor { get; init; }

    public required JobStatWeightsRecord MagicArmor { get; init; }

    // 內容檔的鍵 → 權重，照 CombatWeights.Keys 的順序
    public IReadOnlyList<(string Key, JobStatWeightsRecord Weights)> ByKey() =>
    [
        ("hit", Hit), ("evasion", Evasion), ("physicalCritical", PhysicalCritical), ("magicCritical", MagicCritical),
        ("physicalCriticalResistance", PhysicalCriticalResistance), ("magicCriticalResistance", MagicCriticalResistance),
        ("magicResistance", MagicResistance), ("statusResistance", StatusResistance), ("physicalArmor", PhysicalArmor), ("magicArmor", MagicArmor),
    ];
}

// 沒有權重的能力是 0
public sealed record JobStatWeightsRecord
{
    public required double Strength { get; init; }

    public required double Intelligence { get; init; }

    public required double Agility { get; init; }

    public required double Spirit { get; init; }

    public StatWeights ToStatWeights() => new(Strength, Intelligence, Agility, Spirit);
}

public sealed record JobCriticalDamageRecord
{
    public required int Physical { get; init; }

    public required int Magic { get; init; }
}
