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

    // 1 星時也要遇得到一般怪：全部都要更多星才出現時，回傳其中第一列
    public static EncounterRow? FindMissingFirstStar(int placeId, IReadOnlyList<EncounterRow> encounters, Func<string, bool> isMissionMonster)
    {
        var rows = encounters.Where(row => MonsterPool.InPlace(row, placeId) && !isMissionMonster(row.MonsterId)).ToList();
        return rows.All(row => row.MinimumStars > 1) ? rows.FirstOrDefault() : null;
    }
}
