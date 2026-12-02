using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.World;

// 內容移除了角色所在的地區：送回起始地區，待在已移除地區的時間不結算（結算時刻移到現在）；地區還在時回傳 null
public static class PlaceRecovery
{
    public static Character? Relocate(
        Character character, IEnumerable<int> placeIds, int startingPlaceId, int? startingSubPlace, DateTimeOffset now) =>
        placeIds.Contains(character.PlaceId)
            ? null
            : character with { PlaceId = startingPlaceId, SubPlace = startingSubPlace, LastSettledAt = now };
}
