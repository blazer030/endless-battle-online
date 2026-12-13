using System.Text.Json.Serialization;
using EndlessBattle.Application.Admin.Content;

namespace EndlessBattle.Infrastructure.Content;

// world.json 有兩種紀錄；寫回時只換自己的陣列，另一個陣列與 startingPlaceId、startingSubPlace 原樣保留
internal static class WorldFile
{
    public const string FileName = "world.json";

    public static IReadOnlyList<TEntry> ReadEntries<TEntry>(IReadOnlyDictionary<string, string> files, string arrayProperty)
    {
        var entries = ContentFileJson.ParseRoot(files[FileName], FileName)[arrayProperty] as System.Text.Json.Nodes.JsonArray
            ?? throw new GameContentException($"{FileName} 沒有 {arrayProperty} 陣列");
        return ContentFileJson.ReadEntries<TEntry>(entries, FileName);
    }

    public static IReadOnlyDictionary<string, string> WriteEntries<TEntry>(
        IReadOnlyDictionary<string, string> files, string arrayProperty, IEnumerable<TEntry> entries)
    {
        var root = ContentFileJson.ParseRoot(files[FileName], FileName);
        root[arrayProperty] = ContentFileJson.ToNode(entries);
        return new Dictionary<string, string> { [FileName] = ContentFileFormatter.Format(root) };
    }
}

public sealed class AreaCodec : IContentCodec<AreaRecord>
{
    public IReadOnlyList<string> FileNames { get; } = [WorldFile.FileName];

    public IReadOnlyList<AreaRecord> Read(IReadOnlyDictionary<string, string> files) =>
        WorldFile.ReadEntries<AreaEntry>(files, "areas")
            .Select(entry => new AreaRecord
            {
                Id = entry.Id,
                Name = entry.Name,
                PlaceIds = entry.PlaceIds,
                ExperienceMultiplier = entry.ExperienceMultiplier ?? DefaultExperienceMultiplier,
            })
            .ToList();

    // 倍率是預設的 1 時不寫進內容檔
    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<AreaRecord> records, IReadOnlyDictionary<string, string> files) =>
        WorldFile.WriteEntries(files, "areas", records.Select(record => new AreaEntry
        {
            Id = record.Id,
            Name = record.Name,
            PlaceIds = record.PlaceIds,
            ExperienceMultiplier = record.ExperienceMultiplier == DefaultExperienceMultiplier ? null : record.ExperienceMultiplier,
        }));

    private const double DefaultExperienceMultiplier = 1;

    private sealed record AreaEntry
    {
        public required string Id { get; init; }

        public required string Name { get; init; }

        public required IReadOnlyList<int> PlaceIds { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public double? ExperienceMultiplier { get; init; }
    }
}

public sealed class PlaceCodec : IContentCodec<PlaceRecord>
{
    public IReadOnlyList<string> FileNames { get; } = [WorldFile.FileName];

    public IReadOnlyList<PlaceRecord> Read(IReadOnlyDictionary<string, string> files) =>
        WorldFile.ReadEntries<PlaceEntry>(files, "places")
            .Select(entry => new PlaceRecord
            {
                Id = entry.Id,
                Name = entry.Name,
                SubPlaceNames = entry.SubPlaces,
                RecommendedLevel = ContentFileJson.ToRange(entry.Recommended, $"地區 {entry.Id} 的推薦等級"),
                Restricted = entry.Restricted,
                Drops = entry.Drops?.Select(drop => new MonsterDropRecord { ItemId = drop.ItemId, DropRarity = drop.DropRarity }).ToList() ?? [],
            })
            .ToList();

    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<PlaceRecord> records, IReadOnlyDictionary<string, string> files) =>
        WorldFile.WriteEntries(files, "places", records.Select(record => new PlaceEntry
        {
            Id = record.Id,
            Name = record.Name,
            SubPlaces = record.SubPlaceNames,
            Recommended = ContentFileJson.FromRange(record.RecommendedLevel),
            Restricted = record.Restricted,
            // 沒有掉落時不寫進內容檔
            Drops = record.Drops.Count == 0 ? null : record.Drops.Select(drop => new PlaceDropEntry { ItemId = drop.ItemId, DropRarity = drop.DropRarity }).ToList(),
        }));

    private sealed record PlaceEntry
    {
        public required int Id { get; init; }

        public required string Name { get; init; }

        public required IReadOnlyList<string> SubPlaces { get; init; }

        public required int[] Recommended { get; init; }

        public required bool Restricted { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public IReadOnlyList<PlaceDropEntry>? Drops { get; init; }
    }

    private sealed record PlaceDropEntry
    {
        public required string ItemId { get; init; }

        public required int DropRarity { get; init; }
    }
}

public sealed class EncounterCodec : IContentCodec<EncounterRecord>
{
    private const string FileName = "encounters.json";

    public IReadOnlyList<string> FileNames { get; } = [FileName];

    public IReadOnlyList<EncounterRecord> Read(IReadOnlyDictionary<string, string> files) =>
        ContentFileJson.ReadArray<EncounterEntry>(files[FileName], FileName, "encounters")
            .Select(entry => new EncounterRecord
            {
                PlaceId = entry.PlaceId,
                SubPlace = entry.SubPlace,
                MonsterId = entry.MonsterId,
                MinimumLevel = entry.MinimumLevel,
                MaximumLevel = entry.MaximumLevel,
            })
            .ToList();

    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<EncounterRecord> records, IReadOnlyDictionary<string, string> files) =>
        new Dictionary<string, string>
        {
            [FileName] = ContentFileJson.WriteArray("encounters", records.Select(record => new EncounterEntry
            {
                PlaceId = record.PlaceId,
                SubPlace = record.SubPlace,
                MonsterId = record.MonsterId,
                MinimumLevel = record.MinimumLevel,
                MaximumLevel = record.MaximumLevel,
            })),
        };

    private sealed record EncounterEntry
    {
        public required int PlaceId { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? SubPlace { get; init; }

        public required string MonsterId { get; init; }

        public required int MinimumLevel { get; init; }

        public required int MaximumLevel { get; init; }
    }
}
