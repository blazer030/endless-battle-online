namespace EndlessBattle.Domain.World;

// 遭遇列「幾星以上才出現」的內容規則；內容載入與後台存檔前的檢查共用
public static class EncounterStarRules
{
    // 不能超過地點所在大區的星數；全域的列到最多星數。minimumStars 沒問題時是 null
    public static string? FindProblem(EncounterRow row, int areaStars)
    {
        var maximumStars = row.PlaceId == MonsterPool.GlobalPlaceId ? AreaStar.MaximumStars : areaStars;
        return row.MinimumStars < 1 || row.MinimumStars > maximumStars ? $"minimumStars 必須在 1～{maximumStars}" : null;
    }

    // 地點有自己的列時，其中要有 1 星就遇得到的一般怪（傭兵遇不到全域的怪，所以全域的列不算）；沒有時回傳其中第一列
    public static EncounterRow? FindMissingFirstStar(int placeId, IReadOnlyList<EncounterRow> encounters, Func<string, bool> isMissionMonster)
    {
        var rows = encounters.Where(row => row.PlaceId == placeId).ToList();
        return rows.Any(row => row.MinimumStars == 1 && !isMissionMonster(row.MonsterId)) ? null : rows.FirstOrDefault();
    }
}
