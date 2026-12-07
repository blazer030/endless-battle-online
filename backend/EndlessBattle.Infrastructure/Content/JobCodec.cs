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

    // 傷害設定還不在後台紀錄裡，存檔時沿用檔案裡同一個職業的設定
    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<JobRecord> records, IReadOnlyDictionary<string, string> files)
    {
        var damages = ContentFileJson.ReadArray<JobEntry>(files[JobsFile], JobsFile, "jobs")
            .ToDictionary(entry => entry.Id, entry => entry.Damage);
        return new Dictionary<string, string>
        {
            [JobsFile] = ContentFileJson.WriteArray(
                "jobs", records.Select(record => ToEntry(record) with { Damage = damages.GetValueOrDefault(record.Id)?.DeepClone() })),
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
