using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

public sealed record PlaceDefinition(
    int Id,
    string Name,
    string AreaId,
    IReadOnlyList<SubPlaceDefinition> SubPlaces,
    LevelRange Recommended,
    bool Restricted)
{
    public bool HasSubPlaces => SubPlaces.Count > 0;

    // 地點自己的掉落表：打贏時在怪物的掉落之後擲，沒寫是空的
    public IReadOnlyList<DropEntry> Drops { get; init; } = [];
}
