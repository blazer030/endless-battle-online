using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Infrastructure.Content;

// jobs.json ↔ JobRecord
public sealed class JobCodec : IContentCodec<JobRecord>
{
    private const string JobsFile = "jobs.json";

    public IReadOnlyList<string> FileNames { get; } = [JobsFile];

    public IReadOnlyList<JobRecord> Read(IReadOnlyDictionary<string, string> files) =>
        ContentFileJson.ReadArray<JobEntry>(files[JobsFile], JobsFile, "jobs").Select(ToRecord).ToList();

    // 傷害設定、戰鬥能力權重、暴擊傷害沒改時沿用檔案原本的寫法（權重的順序、1.0 等），改了才照固定順序重寫，免得存一個職業就動到其他行
    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<JobRecord> records, IReadOnlyDictionary<string, string> files)
    {
        var existing = ContentFileJson.ReadArray<JobEntry>(files[JobsFile], JobsFile, "jobs").ToDictionary(entry => entry.Id);
        return new Dictionary<string, string>
        {
            [JobsFile] = ContentFileJson.WriteArray(
                "jobs", records.Select(record => ToEntry(record) with
                {
                    Damage = DamageNode(record, existing.GetValueOrDefault(record.Id)?.Damage),
                    CombatWeights = CombatWeightsNode(record, existing.GetValueOrDefault(record.Id)?.CombatWeights),
                    CriticalDamage = CriticalDamageNode(record, existing.GetValueOrDefault(record.Id)?.CriticalDamage),
                })),
        };
    }

    // 缺一組權重時讀起來和空的一組相同，但內容載入會拒絕，所以不沿用原本的寫法，兩組都寫出來
    private static JsonNode DamageNode(JobRecord record, JsonNode? existing) =>
        existing?["physicalWeights"] is not null && existing["magicWeights"] is not null && ToDamageRecord(existing, record.Id) == record.Damage
            ? CurrentDamageKeysOf(existing)
            : FromDamageRecord(record.Damage);

    // 手改的草稿可能還留著已移除的鍵（weights 等），沿用原本的寫法時不帶過去
    private static JsonObject CurrentDamageKeysOf(JsonNode damage) =>
        new(damage.AsObject()
            .Where(pair => pair.Key is "physicalWeights" or "magicWeights" or "stability" or "normalAttack")
            .Select(pair => KeyValuePair.Create(pair.Key, pair.Value?.DeepClone())));

    private static JsonObject FromDamageRecord(JobDamageRecord damage)
    {
        var node = new JsonObject
        {
            ["physicalWeights"] = FromStatWeightsRecord(damage.PhysicalWeights),
            ["magicWeights"] = FromStatWeightsRecord(damage.MagicWeights),
            ["stability"] = damage.Stability,
        };
        if (damage.NormalAttack is { } normalAttack)
        {
            node["normalAttack"] = normalAttack.ToString();
        }

        return node;
    }

    private static JsonNode CombatWeightsNode(JobRecord record, JsonNode? existing) =>
        existing is not null && ToCombatWeightsRecord(existing, record.Id) == record.CombatWeights ? existing.DeepClone() : FromCombatWeightsRecord(record.CombatWeights);

    private static JsonNode CriticalDamageNode(JobRecord record, JsonNode? existing) =>
        existing is not null && ToCriticalDamageRecord(existing, record.Id) == record.CriticalDamage
            ? existing.DeepClone()
            : new JsonObject { ["physical"] = record.CriticalDamage.Physical, ["magic"] = record.CriticalDamage.Magic };

    // 照內容檔的鍵順序；每個鍵只寫權重大於 0 的能力
    private static JsonObject FromCombatWeightsRecord(JobCombatWeightsRecord weights)
    {
        var node = new JsonObject();
        foreach (var (key, stat) in weights.ByKey())
        {
            node[key] = FromStatWeightsRecord(stat);
        }

        return node;
    }

    // 沒有權重的能力不寫
    private static JsonObject FromStatWeightsRecord(JobStatWeightsRecord weights)
    {
        var node = new JsonObject();
        foreach (var (name, weight) in new[]
                 {
                     ("strength", weights.Strength), ("intelligence", weights.Intelligence), ("agility", weights.Agility), ("spirit", weights.Spirit),
                 })
        {
            if (weight != 0)
            {
                node[name] = weight;
            }
        }

        return node;
    }

    // 沒寫的能力是 0
    private static JobStatWeightsRecord ToStatWeightsRecord(JsonNode? weights, string owner)
    {
        double Number(string stat) => ContentFileJson.ToNumber(ContentFileJson.Property(weights, stat, owner), $"{owner}.{stat}") ?? 0;
        return new JobStatWeightsRecord
        {
            Strength = Number("strength"), Intelligence = Number("intelligence"), Agility = Number("agility"), Spirit = Number("spirit"),
        };
    }

    // 沒寫的鍵與能力都是 0，存檔會被 JobCombatWeightsCheck 擋下
    private static JobCombatWeightsRecord ToCombatWeightsRecord(JsonNode? weights, string jobId)
    {
        var owner = $"職業 {jobId} 的 combatWeights";
        JobStatWeightsRecord Of(string key) => ToStatWeightsRecord(ContentFileJson.Property(weights, key, owner), $"{owner}.{key}");

        return new JobCombatWeightsRecord
        {
            Hit = Of("hit"),
            Evasion = Of("evasion"),
            PhysicalCritical = Of("physicalCritical"),
            MagicCritical = Of("magicCritical"),
            PhysicalCriticalResistance = Of("physicalCriticalResistance"),
            MagicCriticalResistance = Of("magicCriticalResistance"),
            MagicResistance = Of("magicResistance"),
            StatusResistance = Of("statusResistance"),
            PhysicalArmor = Of("physicalArmor"),
            MagicArmor = Of("magicArmor"),
        };
    }

    // 沒寫是 0，存檔會被 JobCombatWeightsCheck 擋下
    private static JobCriticalDamageRecord ToCriticalDamageRecord(JsonNode? criticalDamage, string jobId)
    {
        var owner = $"職業 {jobId} 的 criticalDamage";
        int Read(string field) => ContentFileJson.ToInteger(ContentFileJson.Property(criticalDamage, field, owner), $"{owner}.{field}") ?? 0;

        return new() { Physical = Read("physical"), Magic = Read("magic") };
    }

    // 檔案沒寫傷害設定時全是 0，存檔會被 JobDamageCheck 擋下
    private static JobDamageRecord ToDamageRecord(JsonNode? damage, string jobId)
    {
        var owner = $"職業 {jobId} 的 damage";
        JsonNode? Field(string name) => ContentFileJson.Property(damage, name, owner);

        return new()
        {
            PhysicalWeights = ToStatWeightsRecord(Field("physicalWeights"), $"{owner}.physicalWeights"),
            MagicWeights = ToStatWeightsRecord(Field("magicWeights"), $"{owner}.magicWeights"),
            Stability = ContentFileJson.ToInteger(Field("stability"), $"{owner}.stability") ?? 0,
            // 不是字串（例如手改草稿寫成數字）也當成沒寫，交給存檔與草稿檢查回報，不在讀的時候丟例外
            NormalAttack = Field("normalAttack") is JsonValue value && value.TryGetValue<string>(out var name)
                && ContentFileJson.TryToEnum<NormalAttack>(name, out var normalAttack) ? normalAttack : null,
        };
    }

    private static JobRecord ToRecord(JobEntry entry) => new()
    {
        Id = entry.Id,
        Name = entry.Name,
        Tier = entry.Tier,
        ParentJobId = entry.ParentId,
        ProficiencyLevelCosts = entry.ProficiencyLevelCosts,
        ProficiencyRequirements = entry.ProficiencyRequirements
            .Select(requirement => new JobProficiencyRequirementRecord { JobId = requirement.JobId, Level = requirement.Level })
            .ToList(),
        ProficiencyLevelBonuses = entry.ProficiencyLevelBonuses
            .Select((bonus, index) => ToLevelBonusRecord(bonus, $"職業 {entry.Id} 的等級獎勵第 {index + 1} 筆"))
            .ToList(),
        MasterySkillId = entry.MasterySkillId,
        StatRequirements = entry.StatRequirements
            .Select(requirement => new JobStatRequirementRecord { Stat = ContentFileJson.ToStat(requirement.Stat, $"職業 {entry.Id}"), Minimum = requirement.Minimum })
            .ToList(),
        MainStat = ContentFileJson.ToStat(entry.MainStat, $"職業 {entry.Id} 的主能力"),
        Growth = new JobGrowthRecord
        {
            Strength = ToRange(entry.Growth.Strength, entry.Id),
            Intelligence = ToRange(entry.Growth.Intelligence, entry.Id),
            Agility = ToRange(entry.Growth.Agility, entry.Id),
            Spirit = ToRange(entry.Growth.Spirit, entry.Id),
            MaxHealthPoints = ToRange(entry.Growth.HealthPoints, entry.Id),
            MaxManaPoints = ToRange(entry.Growth.ManaPoints, entry.Id),
        },
        StartingHealthPoints = entry.Start?.HealthPoints,
        StartingManaPoints = entry.Start?.ManaPoints,
        Damage = ToDamageRecord(entry.Damage, entry.Id),
        CombatWeights = ToCombatWeightsRecord(entry.CombatWeights, entry.Id),
        CriticalDamage = ToCriticalDamageRecord(entry.CriticalDamage, entry.Id),
        Bonuses = (entry.Bonuses ?? [])
            .Select((bonus, index) => ToBonusRecord(bonus, $"職業 {entry.Id} 的補正第 {index + 1} 筆"))
            .ToList(),
    };

    private static JobBonusRecord ToBonusRecord(BonusEntry bonus, string label) => new()
    {
        Target = ContentFileJson.ToEnum<JobBonusTarget>(bonus.Target, $"{label}的 target"),
        Kind = ContentFileJson.ToEnum<JobBonusKind>(bonus.Kind, $"{label}的 kind"),
        Value = bonus.Value,
    };

    private static BonusEntry ToBonusEntry(JobBonusRecord bonus) =>
        new() { Target = bonus.Target.ToString(), Kind = bonus.Kind.ToString(), Value = ContentFileJson.Plain(bonus.Value) };

    private static JobLevelBonusRecord ToLevelBonusRecord(LevelBonusEntry bonus, string label) => new()
    {
        Level = ContentFileJson.ToInteger(bonus.Level, $"{label}的 level"),
        Target = ContentFileJson.ToEnum<JobBonusTarget>(bonus.Target, $"{label}的 target"),
        Kind = ContentFileJson.ToEnum<JobBonusKind>(bonus.Kind, $"{label}的 kind"),
        Value = bonus.Value,
    };

    private static LevelBonusEntry ToLevelBonusEntry(JobLevelBonusRecord bonus) =>
        new() { Level = JsonSerializer.SerializeToElement(bonus.Level), Target = bonus.Target.ToString(), Kind = bonus.Kind.ToString(), Value = ContentFileJson.Plain(bonus.Value) };

    private static JobEntry ToEntry(JobRecord record) => new()
    {
        Id = record.Id,
        Name = record.Name,
        Tier = record.Tier,
        ParentId = record.ParentJobId,
        ProficiencyLevelCosts = record.ProficiencyLevelCosts,
        ProficiencyRequirements = record.ProficiencyRequirements
            .Select(requirement => new ProficiencyRequirementEntry { JobId = requirement.JobId, Level = requirement.Level })
            .ToList(),
        ProficiencyLevelBonuses = record.ProficiencyLevelBonuses.Select(ToLevelBonusEntry).ToList(),
        MasterySkillId = record.MasterySkillId,
        StatRequirements = record.StatRequirements
            .Select(requirement => new StatRequirementEntry { Stat = ContentFileJson.FromStat(requirement.Stat), Minimum = requirement.Minimum })
            .ToList(),
        MainStat = ContentFileJson.FromStat(record.MainStat),
        Growth = new GrowthEntry
        {
            Strength = FromRange(record.Growth.Strength),
            Intelligence = FromRange(record.Growth.Intelligence),
            Agility = FromRange(record.Growth.Agility),
            Spirit = FromRange(record.Growth.Spirit),
            HealthPoints = FromRange(record.Growth.MaxHealthPoints),
            ManaPoints = FromRange(record.Growth.MaxManaPoints),
        },
        Start = record.StartingHealthPoints is { } health && record.StartingManaPoints is { } mana
            ? new StartEntry { HealthPoints = health, ManaPoints = mana }
            : null,
        // 沒有補正就不寫，其他職業的行不變
        Bonuses = record.Bonuses.Count == 0
            ? null
            : record.Bonuses.Select(ToBonusEntry).ToList(),
    };

    private static ContentRange ToRange(int[] range, string jobId) =>
        ContentFileJson.ToRange(range, $"職業 {jobId} 的成長");

    private static int[] FromRange(ContentRange range) => ContentFileJson.FromRange(range);

    private sealed record JobEntry
    {
        public required string Id { get; init; }

        public required string Name { get; init; }

        public required int Tier { get; init; }

        public required string? ParentId { get; init; }

        public required IReadOnlyList<int> ProficiencyLevelCosts { get; init; }

        public required IReadOnlyList<ProficiencyRequirementEntry> ProficiencyRequirements { get; init; }

        public required IReadOnlyList<LevelBonusEntry> ProficiencyLevelBonuses { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? MasterySkillId { get; init; }

        public required IReadOnlyList<StatRequirementEntry> StatRequirements { get; init; }

        public required string MainStat { get; init; }

        public required GrowthEntry Growth { get; init; }

        // 初階職業才有
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public StartEntry? Start { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public JsonNode? Damage { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public JsonNode? CombatWeights { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public JsonNode? CriticalDamage { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public IReadOnlyList<BonusEntry>? Bonuses { get; init; }
    }

    private sealed record ProficiencyRequirementEntry
    {
        public required string JobId { get; init; }

        public required int Level { get; init; }
    }

    private sealed record BonusEntry
    {
        public required string Target { get; init; }

        public required string Kind { get; init; }

        public required decimal Value { get; init; }
    }

    private sealed record LevelBonusEntry
    {
        // 由 ContentFileJson.ToInteger 檢查，跟內容載入接受同樣的寫法
        public JsonElement? Level { get; init; }

        public required string Target { get; init; }

        public required string Kind { get; init; }

        public required decimal Value { get; init; }
    }

    private sealed record StartEntry
    {
        public required int HealthPoints { get; init; }

        public required int ManaPoints { get; init; }
    }

    private sealed record StatRequirementEntry
    {
        public required string Stat { get; init; }

        public required int Minimum { get; init; }
    }

    private sealed record GrowthEntry
    {
        public required int[] Strength { get; init; }

        public required int[] Intelligence { get; init; }

        public required int[] Agility { get; init; }

        public required int[] Spirit { get; init; }

        public required int[] HealthPoints { get; init; }

        public required int[] ManaPoints { get; init; }
    }
}
