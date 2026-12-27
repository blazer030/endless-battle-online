using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.World;

// 資訊頁公開哪些地方；怪物與道具兩個分頁共用
internal static class InfoWorld
{
    // 還沒重做完、不公開的大區；做完就從這裡拿掉
    private static readonly HashSet<string> UnpublishedAreaIds = ["restricted"];

    public static IReadOnlyList<AreaDefinition> PublicAreas(IGameContent content) =>
        [.. content.AllAreas.Where(area => !UnpublishedAreaIds.Contains(area.Id))];

    public static IReadOnlyList<(AreaDefinition Area, PlaceDefinition Place)> PublicPlaces(IGameContent content) =>
        [.. PublicAreas(content).SelectMany(area => area.PlaceIds.Select(placeId => (area, content.GetPlace(placeId))))];

    // 只算寫明在這個地點的遭遇列，不含全域的
    public static IEnumerable<PlaceEncounter> EncountersIn(IGameContent content, PlaceDefinition place) =>
        content.EncountersOf(place.Id).Where(encounter => encounter.Row.PlaceId == place.Id);

    // 1 表示一定掉
    public static int DenominatorOf(DropEntry drop) => Math.Max(1, DropRoller.Denominator(drop));
}
