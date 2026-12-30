using EndlessBattle.Domain.Missions;

namespace EndlessBattle.Domain.World;

// 每個大區下一顆星的解放任務，轉成跟任務板同一種進行中任務，一起交給結算累計擊殺
public static class LiberationTracker
{
    // 只含還有擊殺目標沒滿的；全部解放、只要繳交、擊殺都滿了的大區沒有
    public static IReadOnlyList<ActiveMission> Track(IReadOnlyList<AreaDefinition> areas, IReadOnlyList<AreaStars> stored) =>
        Active(areas, stored).Where(mission => !mission.TargetsFull).ToList();

    // 各大區下一顆星的解放任務，擊殺滿了的也含
    public static IReadOnlyList<ActiveMission> Active(IReadOnlyList<AreaDefinition> areas, IReadOnlyList<AreaStars> stored) =>
        areas.Select(area => Active(area, AreaStars.Of(area, stored))).OfType<ActiveMission>().ToList();

    private static ActiveMission? Active(AreaDefinition area, AreaStars stars) =>
        stars.NextLiberation(area) is not { } liberation
            ? null
            : new ActiveMission(
                LiberationMission.IdPrefix + area.Id,
                liberation.Title,
                liberation.Kills.Select((kill, index) => new MissionTarget(kill.MonsterId, kill.Count, stars.ProgressOf(index), kill.MinimumMonsterLevel)).ToList(),
                AcceptedAt: DateTimeOffset.MinValue,
                ExpiresAt: null,
                RequiresDelivery: liberation.Deliver.Count > 0)
            {
                PlaceIds = area.PlaceIds,
            };

    // 結算後的進度寫回哪個大區；不是解放任務時 null
    public static string? AreaIdOf(ActiveMission mission) =>
        mission.MissionId.StartsWith(LiberationMission.IdPrefix, StringComparison.Ordinal) ? mission.MissionId[LiberationMission.IdPrefix.Length..] : null;
}
