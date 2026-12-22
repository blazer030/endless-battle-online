using System.Text.Json.Serialization;
using EndlessBattle.Application.Admin.Content;

namespace EndlessBattle.Infrastructure.Content;

// 內容檔裡的一筆掉落，怪物與地點共用；沒有等級條件時不寫那個欄位
internal sealed record DropFileEntry
{
    public required string ItemId { get; init; }

    public required int DropRarity { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? MinimumMonsterLevel { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? MaximumMonsterLevel { get; init; }

    public static MonsterDropRecord ToRecord(DropFileEntry entry) => new()
    {
        ItemId = entry.ItemId,
        DropRarity = entry.DropRarity,
        MinimumMonsterLevel = entry.MinimumMonsterLevel,
        MaximumMonsterLevel = entry.MaximumMonsterLevel,
    };

    public static DropFileEntry From(MonsterDropRecord record) => new()
    {
        ItemId = record.ItemId,
        DropRarity = record.DropRarity,
        MinimumMonsterLevel = record.MinimumMonsterLevel,
        MaximumMonsterLevel = record.MaximumMonsterLevel,
    };
}
