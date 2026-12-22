using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

// 角色位於地區 1・子地區 1
public class PlaceMoveTests
{
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);

    private static PlaceDefinition Place(int id, int subPlaceCount) => new(
        id,
        $"地區{id}",
        "area",
        Enumerable.Range(1, subPlaceCount).Select(index => new SubPlaceDefinition(index, $"子地區{index}")).ToList(),
        new LevelRange(1, 10),
        Restricted: false);

    private static IReadOnlyList<string> Evaluate(PlaceDefinition target, int? subPlace) =>
        PlaceMove.Evaluate(TestCharacters.Default(1, "測試者", 1, 1, Now), target, subPlace);

    // 沒有子地區（如黑曜神廟）卻帶子地區
    [Fact]
    public void Validate_ReportsSubPlaceNotAllowed()
    {
        Assert.Equal(["SUB_PLACE_NOT_ALLOWED"], Evaluate(Place(20, 0), 1));
    }

    // SAME_PLACE 要地區與子地區都相同；目前在子地區 1，未給子地區 ≠ 子地區 1，所以只有 SUB_PLACE_REQUIRED
    [Fact]
    public void Validate_ReportsOnlySubPlaceRequired_WhenSamePlaceWithoutSubPlace()
    {
        Assert.Equal(["SUB_PLACE_REQUIRED"], Evaluate(Place(1, 4), null));
    }

    // 超出範圍的子地區必然不等於目前（合法）的子地區，所以不會同時是 SAME_PLACE
    [Fact]
    public void Validate_ReportsOutOfRange_WithoutSamePlace()
    {
        Assert.Equal(["SUB_PLACE_OUT_OF_RANGE"], Evaluate(Place(1, 4), 5));
    }
}
