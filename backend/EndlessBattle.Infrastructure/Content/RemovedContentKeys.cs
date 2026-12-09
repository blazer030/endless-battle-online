using System.Text;
using System.Text.Json;

namespace EndlessBattle.Infrastructure.Content;

// 規則改掉後整個拿掉的鍵：還寫著就讀取失敗，免得以為那項數值還有作用
public static class RemovedContentKeys
{
    private static readonly Dictionary<string, HashSet<string>> KeysByFile = new()
    {
        ["skills.json"] = ["proficiency"],
        ["monsters.json"] = ["jobExperience"],
    };

    public static void Reject(string fileText, string fileName)
    {
        if (!KeysByFile.TryGetValue(fileName, out var keys))
        {
            return;
        }

        var reader = new Utf8JsonReader(Encoding.UTF8.GetBytes(fileText));
        while (reader.Read())
        {
            if (reader.TokenType == JsonTokenType.PropertyName && reader.GetString() is { } key && keys.Contains(key))
            {
                throw new GameContentException($"{fileName} 還有已移除的鍵「{key}」，要刪掉");
            }
        }
    }
}
