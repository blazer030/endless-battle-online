using EndlessBattle.Domain.World;

namespace EndlessBattle.Domain.Missions;

// 任務板擊殺目標要標的地點；全域地點（0）表示各地
public static class KillPlace
{
    public static int Of(IReadOnlyList<EncounterRow> encounters, string monsterId, int? missionPlaceId)
    {
        var placeIds = encounters.Where(row => row.MonsterId == monsterId).Select(row => row.PlaceId).ToList();
        if (missionPlaceId is { } own && placeIds.Contains(own))
        {
            return own;
        }

        return placeIds.Count == 0 || placeIds.Contains(MonsterPool.GlobalPlaceId) ? MonsterPool.GlobalPlaceId : placeIds[0];
    }
}
