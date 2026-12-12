using System.Text.Json.Serialization;

namespace EndlessBattle.Application.Admin.Content;

public sealed record AreaRecord : IContentRecord
{
    public required string Id { get; init; }

    public required string Name { get; init; }

    public required IReadOnlyList<int> PlaceIds { get; init; }

    // 大區裡每個地點的經驗倍率；內容檔沒寫是 1
    public required double ExperienceMultiplier { get; init; }

    [JsonIgnore]
    public string RecordId => Id;
}

public sealed record PlaceRecord : IContentRecord
{
    public required int Id { get; init; }

    public required string Name { get; init; }

    public required IReadOnlyList<string> SubPlaceNames { get; init; }

    public required ContentRange RecommendedLevel { get; init; }

    public required bool Restricted { get; init; }

    // 打贏後接在怪物的掉落之後擲；內容檔沒寫是空的
    public required IReadOnlyList<MonsterDropRecord> Drops { get; init; }

    [JsonIgnore]
    public string RecordId => Id.ToString(System.Globalization.CultureInfo.InvariantCulture);
}

// encounters.json 的一列：怪物在哪個地點（0 是全域）、哪個分區（沒有分區是 null）、幾級遇到
public sealed record EncounterRecord : IContentRecord
{
    // 由地點、分區、怪物組成，不寫進內容檔；沒有分區時分區寫 0
    public string Id => $"{PlaceId}:{SubPlace ?? 0}:{MonsterId}";

    public required int PlaceId { get; init; }

    public required int? SubPlace { get; init; }

    public required string MonsterId { get; init; }

    public required int MinimumLevel { get; init; }

    public required int MaximumLevel { get; init; }

    [JsonIgnore]
    public string RecordId => Id;
}
