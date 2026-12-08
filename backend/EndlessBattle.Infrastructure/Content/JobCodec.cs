using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using EndlessBattle.Application.Admin.Content;

namespace EndlessBattle.Infrastructure.Content;

// jobs.json ↔ JobRecord
public sealed class JobCodec : IContentCodec<JobRecord>
{
    private const string JobsFile = "jobs.json";

    public IReadOnlyList<string> FileNames { get; } = [JobsFile];

    public IReadOnlyList<JobRecord> Read(IReadOnlyDictionary<string, string> files) =>
        ContentFileJson.ReadArray<JobEntry>(files[JobsFile], JobsFile, "jobs").Select(ToRecord).ToList();

    // 傷害設定沒改時沿用檔案原本的寫法（權重的順序、1.0 等），改了才照固定順序重寫，免得存一個職業就動到其他行
    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<JobRecord> records, IReadOnlyDictionary<string, string> files)
    {
        var existing = ContentFileJson.ReadArray<JobEntry>(files[JobsFile], JobsFile, "jobs").ToDictionary(entry => entry.Id);
        return new Dictionary<string, string>
        {
            [JobsFile] = ContentFileJson.WriteArray(
                "jobs", records.Select(record => ToEntry(record) with
                {
                    Damage = DamageNode(record, existing.GetValueOrDefault(record.Id)?.Damage),
                    // 補正還不能在後台編輯，沿用檔案原本的內容
                    Bonuses = existing.GetValueOrDefault(record.Id)?.Bonuses?.DeepClone(),
                })),
        };
    }

    private static JsonNode DamageNode(JobRecord record, JsonNode? existing) =>
        existing is not null && ToDamageRecord(existing) == record.Damage ? existing.DeepClone() : FromDamageRecord(record.Damage);

    // 沒有權重的能力不寫
    private static JsonObject FromDamageRecord(JobDamageRecord damage)
    {
        var weights = new JsonObject();
        foreach (var (name, weight) in new[]
                 {
                     ("strength", damage.Weights.Strength), ("intelligence", damage.Weights.Intelligence), ("agility", damage.Weights.Agility),
                     ("spirit", damage.Weights.Spirit),
                 })
        {
            if (weight != 0)
            {
                weights[name] = weight;
            }
        }

        return new JsonObject
        {
            ["weights"] = weights,
            ["physicalMultiplier"] = damage.PhysicalMultiplier,
            ["magicMultiplier"] = damage.MagicMultiplier,
            ["stability"] = damage.Stability,
        };
    }

    // 檔案沒寫傷害設定時全是 0，存檔會被 JobDamageCheck 擋下
    private static JobDamageRecord ToDamageRecord(JsonNode? damage)
    {
        double Number(JsonNode? node) => node?.GetValue<double>() ?? 0;
        var weights = damage?["weights"];
        return new JobDamageRecord
        {
            Weights = new JobDamageWeightsRecord
            {
                Strength = Number(weights?["strength"]),
                Intelligence = Number(weights?["intelligence"]),
                Agility = Number(weights?["agility"]),
                Spirit = Number(weights?["spirit"]),
            },
            PhysicalMultiplier = Number(damage?["physicalMultiplier"]),
            MagicMultiplier = Number(damage?["magicMultiplier"]),
            Stability = (int)Number(damage?["stability"]),
        };
    }

    private static JobRecord ToRecord(JobEntry entry) => new()
    {
        Id = entry.Id,
        Name = entry.Name,
        Tier = entry.Tier,
        ParentJobId = entry.ParentId,
        UnlockLevel = entry.UnlockLevel,
        ProficiencyRequired = entry.ProficiencyRequired,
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
        Damage = ToDamageRecord(entry.Damage),
    };

    private static JobEntry ToEntry(JobRecord record) => new()
    {
        Id = record.Id,
        Name = record.Name,
        Tier = record.Tier,
        ParentId = record.ParentJobId,
        UnlockLevel = record.UnlockLevel,
        ProficiencyRequired = record.ProficiencyRequired,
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

        public required int UnlockLevel { get; init; }

        public required int ProficiencyRequired { get; init; }

        public required IReadOnlyList<StatRequirementEntry> StatRequirements { get; init; }

        public required string MainStat { get; init; }

        public required GrowthEntry Growth { get; init; }

        // 初階職業才有
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public StartEntry? Start { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public JsonNode? Damage { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public JsonNode? Bonuses { get; init; }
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
