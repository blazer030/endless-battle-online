using System.Text.Json;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Infrastructure.Persistence;

// characters.bag_expansions：鍵是分類的 enum 名稱、值是擴充格數，只存大於 0 的分類
internal static class BagExpansionsJson
{
    public static string Serialize(BagExpansions expansions) =>
        JsonSerializer.Serialize(expansions.Slots.OrderBy(pair => pair.Key).ToDictionary(pair => pair.Key.ToString(), pair => pair.Value));

    public static BagExpansions Deserialize(string json) =>
        BagExpansions.From(JsonSerializer.Deserialize<Dictionary<string, int>>(json)!
            .ToDictionary(pair => Enum.Parse<ItemCategory>(pair.Key), pair => pair.Value));
}
