using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Infrastructure.Content;

// 內容檔與 admin 紀錄之間的雙向轉換。內容檔的欄位名稱、省略規則與欄位順序只存在這裡；讀成紀錄再寫回必須逐字相同
public interface IContentCodec<TRecord>
{
    IReadOnlyList<string> FileNames { get; }

    IReadOnlyList<TRecord> Read(IReadOnlyDictionary<string, string> files);

    // files 是目前的檔案內容，供只有部分屬於紀錄的檔案保留其他欄位
    IReadOnlyDictionary<string, string> Write(IReadOnlyList<TRecord> records, IReadOnlyDictionary<string, string> files);
}

public sealed class CodecContentRecordStore<TRecord>(FileContentDraftStore files, IContentCodec<TRecord> codec) : IContentRecordStore<TRecord>
{
    public async Task<IReadOnlyList<TRecord>> ReadAsync(CancellationToken cancellationToken)
    {
        var texts = await files.ReadFilesAsync(codec.FileNames, cancellationToken);
        try
        {
            return codec.Read(texts);
        }
        catch (Exception exception) when (exception is GameContentException or JsonException)
        {
            throw new UnreadableDraftException(exception.Message, exception);
        }
    }

    public async Task WriteAsync(IReadOnlyList<TRecord> records, CancellationToken cancellationToken) =>
        await files.WriteFilesAsync(codec.Write(records, await files.ReadFilesAsync(codec.FileNames, cancellationToken)), cancellationToken);
}

// codec 共用的讀寫：內容檔有紀錄沒涵蓋的欄位時讀取失敗並指出檔案，而不是存檔時默默丟掉
public static class ContentFileJson
{
    private static readonly JsonSerializerOptions Options = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow,
        RespectNullableAnnotations = true,
        // 寫出後由 ContentFileFormatter 保留原文，中文不能變成 \uXXXX
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        // 列舉在內容檔與 API 都寫成首字大寫的完整名稱
        Converters = { new JsonStringEnumConverter(allowIntegerValues: false) },
    };

    private static readonly JsonSerializerOptions OptionsIgnoringUnknownFields = new(Options) { UnmappedMemberHandling = JsonUnmappedMemberHandling.Skip };

    // 去掉結尾的 0（100.0 寫成 100）：除以小數位很多的 1 會得到最短的寫法，值不變
    public static decimal Plain(decimal value) => value / 1.0000000000000000000000000000m;

    public static IReadOnlyList<TEntry> ReadArray<TEntry>(string fileText, string fileName, string arrayProperty)
    {
        var root = ParseRoot(fileText, fileName);
        if (root.Count != 1 || root[arrayProperty] is not JsonArray entries)
        {
            throw new GameContentException($"{fileName} 應該只有 {arrayProperty} 陣列");
        }

        return ReadEntries<TEntry>(entries, fileName);
    }

    public static JsonObject ParseRoot(string fileText, string fileName)
    {
        AbbreviatedContentKeys.Reject(fileText, fileName);
        var root = JsonNode.Parse(fileText) as JsonObject ?? throw new GameContentException($"內容檔的最外層必須是物件：{fileName}");
        RejectDuplicateKeys(root, fileName);
        return root;
    }

    // ignoreUnknownFields：紀錄只是檔案的一部分（只讀不寫）時才用，其他情況多出來的欄位要拒絕
    public static IReadOnlyList<TEntry> ReadEntries<TEntry>(JsonArray entries, string fileName, bool ignoreUnknownFields = false)
    {
        RejectNullEntries(JsonSerializer.SerializeToElement(entries), fileName);
        try
        {
            return entries.Deserialize<List<TEntry>>(ignoreUnknownFields ? OptionsIgnoringUnknownFields : Options)
                ?? throw new GameContentException($"{fileName} 的陣列不可為 null");
        }
        catch (JsonException exception)
        {
            throw new GameContentException($"{fileName} 無法轉換成紀錄（{exception.Path}）：{exception.Message}");
        }
        // 技能的條件、消耗、效果沒寫 kind 時，序列化器丟的是這一種
        catch (NotSupportedException exception)
        {
            throw new GameContentException($"{fileName} 無法轉換成紀錄：{exception.Message}");
        }
    }

    // 讀紀錄與草稿檢查共用：序列化器會放過清單裡的 null，要自己找
    public static void RejectNullEntries(JsonElement content, string fileName)
    {
        if (NullEntryPath(content, "") is { } path)
        {
            throw new GameContentException($"{fileName} 的清單裡不可有 null：{path}");
        }
    }

    // 沒有就回 null
    private static string? NullEntryPath(JsonElement element, string path) => element.ValueKind switch
    {
        JsonValueKind.Array => element.EnumerateArray()
            .Select((entry, index) => entry.ValueKind == JsonValueKind.Null ? $"{path}[{index}]" : NullEntryPath(entry, $"{path}[{index}]"))
            .FirstOrDefault(found => found is not null),
        JsonValueKind.Object => element.EnumerateObject()
            .Select(property => NullEntryPath(property.Value, $"{path}.{property.Name}"))
            .FirstOrDefault(found => found is not null),
        _ => null,
    };

    // 沒有型別可對的節點（JsonNode）用這兩個讀：沒寫是 null，形狀不對就指出 owner，不丟 JsonNode 自己的例外
    public static JsonNode? Property(JsonNode? node, string name, string owner)
    {
        if (node is null)
        {
            return null;
        }

        var item = node as JsonObject ?? throw new GameContentException($"{owner} 必須是物件：{node.ToJsonString()}");
        RejectDuplicateKeys(item, owner);
        return item[name];
    }

    public static double? ToNumber(JsonNode? node, string owner) =>
        node is null ? null
        : node is JsonValue value && value.TryGetValue<double>(out var number) ? number
        : throw new GameContentException($"{owner} 必須是數字：{node.ToJsonString()}");

    // 同 ToNumber，但有小數或超出 int 也拒絕；150.0 也是整數 150
    public static int? ToInteger(JsonNode? node, string owner) =>
        ToNumber(node, owner) is not { } number ? null
        : number == Math.Truncate(number) && Math.Abs(number) <= int.MaxValue ? (int)number
        : throw new GameContentException($"{owner} 必須是整數：{node!.ToJsonString()}");

    // JsonObject 到第一次取用才整理鍵，重複時丟 ArgumentException
    private static void RejectDuplicateKeys(JsonObject item, string owner)
    {
        try
        {
            _ = item.Count;
        }
        catch (ArgumentException exception)
        {
            throw new GameContentException($"{owner} 有重複的鍵：{exception.Message}");
        }
    }

    public static string WriteArray<TEntry>(string arrayProperty, IEnumerable<TEntry> entries) =>
        ContentFileFormatter.Format(new JsonObject { [arrayProperty] = ToNode(entries) });

    public static JsonArray ToNode<TEntry>(IEnumerable<TEntry> entries) =>
        JsonSerializer.SerializeToNode(entries.ToList(), Options)!.AsArray();

    private static readonly Dictionary<string, ContentStat> StatsByFileName = new()
    {
        ["Strength"] = ContentStat.Strength,
        ["Intelligence"] = ContentStat.Intelligence,
        ["Agility"] = ContentStat.Agility,
        ["Spirit"] = ContentStat.Spirit,
    };

    public static ContentStat ToStat(string fileName, string owner) =>
        StatsByFileName.TryGetValue(fileName, out var stat)
            ? stat
            : throw new GameContentException($"{owner} 引用了不存在的能力值：{fileName}");

    public static string FromStat(ContentStat stat) => StatsByFileName.First(pair => pair.Value == stat).Key;

    // 內容檔的範圍寫成 [最小, 最大]
    public static ContentRange ToRange(int[] range, string owner) =>
        range.Length == 2
            ? new ContentRange { Minimum = range[0], Maximum = range[1] }
            : throw new GameContentException($"{owner} 的範圍必須是 [最小, 最大]");

    public static int[] FromRange(ContentRange range) => [range.Minimum, range.Maximum];

    // 只認列舉的名稱（大小寫要一致），數字或別的寫法都拒絕
    public static TEnum ToEnum<TEnum>(string name, string owner)
        where TEnum : struct, Enum =>
        TryToEnum<TEnum>(name, out var value) ? value : throw new GameContentException($"{owner} 不是有效的值：{name}");

    // 同上，不丟例外：不是列舉的名稱（含 null、數字字串）時回 false，錯誤訊息由呼叫端決定
    public static bool TryToEnum<TEnum>(string? name, out TEnum value)
        where TEnum : struct, Enum
    {
        var isName = name is not null && Enum.GetNames<TEnum>().Contains(name);
        value = isName ? Enum.Parse<TEnum>(name!) : default;
        return isName;
    }

    public static ContentElement ToElement(int value, string owner) =>
        Enum.IsDefined((ContentElement)value)
            ? (ContentElement)value
            : throw new GameContentException($"{owner} 的 element {value} 不是有效的屬性");

    // 內容載入與後台草稿共用：1.0、1e0 也是整數 1；沒寫、有小數、超出 int 或不是數字都拒絕
    public static int ToInteger(JsonElement? value, string owner) =>
        value is { ValueKind: JsonValueKind.Number } element && element.GetDouble() is var number
            && number == Math.Truncate(number) && Math.Abs(number) <= int.MaxValue
            ? (int)number
            : throw new GameContentException($"{owner} 必須是整數：{(value is { } written ? written.GetRawText() : "沒有寫")}");

    // 內容載入與後台草稿共用：大區沒寫 published 是公開。沒寫是 Undefined，寫成 null 要拒絕（JsonElement? 會把 null 讀成沒寫）
    public static bool ToPublished(JsonElement value, string areaId) => value.ValueKind switch
    {
        JsonValueKind.Undefined or JsonValueKind.True => true,
        JsonValueKind.False => false,
        _ => throw new GameContentException($"區域 {areaId} 的 published 必須是 true 或 false：{value.GetRawText()}"),
    };

    // 內容載入與後台草稿共用：沒寫是 null，寫了就必須是四個名稱之一
    public static MonsterRarity? ToRarity(string? value, string monsterId) =>
        value is null ? null
        : MonsterRarities.TryParse(value, out var rarity) ? rarity
        : throw new GameContentException($"怪物 {monsterId} 的 rarity 無法辨識：{value}");
}
