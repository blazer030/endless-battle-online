using System.Text;
using System.Text.Json;

namespace EndlessBattle.Infrastructure.Content;

// 內容檔改用完整名稱前的縮寫鍵：還寫著就讀取失敗，免得那項數值默默變成 0
public static class AbbreviatedContentKeys
{
    private static readonly HashSet<string> Keys =
    [
        "at", "mat", "df", "mdf", "str", "smart", "agi", "hp", "sp", "hpMax", "supplyHp", "supplySp", "jobExp", "meet", "topr", "expPercent",
    ];

    public static void Reject(string fileText, string fileName)
    {
        var reader = new Utf8JsonReader(Encoding.UTF8.GetBytes(fileText));
        while (reader.Read())
        {
            if (reader.TokenType == JsonTokenType.PropertyName && reader.GetString() is { } key && Keys.Contains(key))
            {
                throw new GameContentException($"{fileName} 用了縮寫的舊鍵「{key}」，要改成完整名稱");
            }
        }
    }
}
