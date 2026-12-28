using System.Text.Json;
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
                Published = ContentFileJson.ToPublished(entry.Published, entry.Id),
                Stars = entry.Stars?.Select(ToRecord).ToList() ?? [DefaultStar],
            })
            .ToList();

    // 倍率是預設的 1、公開、只有預設的那顆星時不寫進內容檔
    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<AreaRecord> records, IReadOnlyDictionary<string, string> files)
    {
        var before = WorldFile.ReadEntries<AreaEntry>(files, "areas").ToDictionary(entry => entry.Id);
        return WorldFile.WriteEntries(files, "areas", records.Select(record => new AreaEntry
        {
            Id = record.Id,
            Name = record.Name,
            PlaceIds = record.PlaceIds,
            ExperienceMultiplier = record.ExperienceMultiplier == DefaultExperienceMultiplier ? null : record.ExperienceMultiplier,
            Published = record.Published ? default : JsonSerializer.SerializeToElement(false),
            Stars = record.Stars.SequenceEqual([DefaultStar])
                ? null
                : record.Stars.Select((star, index) => ToEntry(star, before.GetValueOrDefault(record.Id)?.Stars?.ElementAtOrDefault(index)?.Liberation)).ToList(),
        }));
    }

    private const double DefaultExperienceMultiplier = 1;

    private static readonly AreaStarRecord DefaultStar = new() { LevelBonus = 0, ExperienceMultiplier = DefaultExperienceMultiplier, Liberation = null };

    private static AreaStarRecord ToRecord(StarEntry entry) => new()
    {
        LevelBonus = entry.LevelBonus,
        ExperienceMultiplier = entry.ExperienceMultiplier,
        Liberation = entry.Liberation is not { } liberation ? null : new LiberationRecord
        {
            Title = liberation.Title,
            Kills = liberation.Kills?.Select(kill => new LiberationKillRecord
            {
                MonsterId = kill.MonsterId,
                Count = kill.Count,
                MinimumMonsterLevel = kill.MinimumMonsterLevel,
            }).ToList() ?? [],
            Deliver = liberation.Deliver?.Select(delivery => new LiberationDeliveryRecord { ItemId = delivery.ItemId, Quantity = delivery.Quantity }).ToList() ?? [],
        },
    };

    // 空的清單不寫進內容檔；檔案原本就寫了（before 有值）才留著，沒改的紀錄才會逐字相同
    private static StarEntry ToEntry(AreaStarRecord star, LiberationEntry? before) => new()
    {
        LevelBonus = star.LevelBonus,
        ExperienceMultiplier = star.ExperienceMultiplier,
        Liberation = star.Liberation is not { } liberation ? null : new LiberationEntry
        {
            Title = liberation.Title,
            Kills = liberation.Kills.Count == 0 && before?.Kills is null ? null : liberation.Kills.Select(kill => new KillEntry
            {
                MonsterId = kill.MonsterId,
                Count = kill.Count,
                MinimumMonsterLevel = kill.MinimumMonsterLevel,
            }).ToList(),
            Deliver = liberation.Deliver.Count == 0 && before?.Deliver is null
                ? null
                : liberation.Deliver.Select(delivery => new DeliveryEntry { ItemId = delivery.ItemId, Quantity = delivery.Quantity }).ToList(),
        },
    };

    private sealed record AreaEntry
    {
        public required string Id { get; init; }

        public required string Name { get; init; }

        public required IReadOnlyList<int> PlaceIds { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public double? ExperienceMultiplier { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public JsonElement Published { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public IReadOnlyList<StarEntry>? Stars { get; init; }
    }

    private sealed record StarEntry
    {
        public required int LevelBonus { get; init; }

        public required double ExperienceMultiplier { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public LiberationEntry? Liberation { get; init; }
    }

    private sealed record LiberationEntry
    {
        public required string Title { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public IReadOnlyList<KillEntry>? Kills { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public IReadOnlyList<DeliveryEntry>? Deliver { get; init; }
    }

    private sealed record KillEntry
    {
        public required string MonsterId { get; init; }

        public required int Count { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? MinimumMonsterLevel { get; init; }
    }

    private sealed record DeliveryEntry
    {
        public required string ItemId { get; init; }

        public required int Quantity { get; init; }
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
                Drops = entry.Drops?.Select(DropFileEntry.ToRecord).ToList() ?? [],
            })
            .ToList();

    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<PlaceRecord> records, IReadOnlyDictionary<string, string> files) =>
        WorldFile.WriteEntries(files, "places", records.Select(record => new PlaceEntry
        {
            Id = record.Id,
            Name = record.Name,
            SubPlaces = record.SubPlaceNames,
            Recommended = ContentFileJson.FromRange(record.RecommendedLevel),
            // 沒有掉落時不寫進內容檔
            Drops = record.Drops.Count == 0 ? null : record.Drops.Select(DropFileEntry.From).ToList(),
        }));

    private sealed record PlaceEntry
    {
        public required int Id { get; init; }

        public required string Name { get; init; }

        public required IReadOnlyList<string> SubPlaces { get; init; }

        public required int[] Recommended { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public IReadOnlyList<DropFileEntry>? Drops { get; init; }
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
                MinimumStars = entry.MinimumStars ?? 1,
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
                MinimumStars = record.MinimumStars == 1 ? null : record.MinimumStars,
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

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? MinimumStars { get; init; }
    }
}
