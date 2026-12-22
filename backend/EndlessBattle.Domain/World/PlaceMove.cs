using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.World;

// 移動免費、不看等級；代碼依序：UNKNOWN_PLACE、SUB_PLACE_NOT_ALLOWED、SUB_PLACE_REQUIRED、SUB_PLACE_OUT_OF_RANGE、SAME_PLACE
public static class PlaceMove
{
    public static IReadOnlyList<string> Evaluate(Character character, PlaceDefinition? target, int? subPlace)
    {
        if (target is null)
        {
            return [ErrorCodes.UnknownPlace];
        }

        var reasons = new List<string>();
        if (!target.HasSubPlaces && subPlace is not null)
        {
            reasons.Add(ErrorCodes.SubPlaceNotAllowed);
        }

        if (target.HasSubPlaces && subPlace is null)
        {
            reasons.Add(ErrorCodes.SubPlaceRequired);
        }

        if (target.HasSubPlaces && subPlace is { } index && target.SubPlaces.All(candidate => candidate.Index != index))
        {
            reasons.Add(ErrorCodes.SubPlaceOutOfRange);
        }

        if (character.PlaceId == target.Id && character.SubPlace == subPlace)
        {
            reasons.Add(ErrorCodes.SamePlace);
        }

        return reasons;
    }
}
