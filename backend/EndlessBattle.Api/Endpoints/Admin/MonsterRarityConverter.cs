using System.Text.Json;
using System.Text.Json.Serialization;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Api.Endpoints.Admin;

// 後台存檔的稀有度與內容載入用同一個解析：JsonStringEnumConverter 會接受 "Uncommon, Rare" 並當成 Legendary
public sealed class MonsterRarityConverter : JsonConverter<MonsterRarity>
{
    public override MonsterRarity Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options) =>
        reader.TokenType == JsonTokenType.String && MonsterRarities.TryParse(reader.GetString(), out var rarity)
            ? rarity
            : throw new JsonException("rarity 必須是 Common、Uncommon、Rare、Legendary 其中之一");

    public override void Write(Utf8JsonWriter writer, MonsterRarity value, JsonSerializerOptions options) =>
        writer.WriteStringValue(value.ToString());
}
