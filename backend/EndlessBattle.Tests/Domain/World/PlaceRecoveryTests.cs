using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

// 內容裡的地區是 1、2、5；起始地區 1・子地區 1
public class PlaceRecoveryTests
{
    private static readonly DateTimeOffset LastSettled = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Now = LastSettled.AddSeconds(600);
    private static readonly int[] PlaceIds = [1, 2, 5];

    [Fact]
    public void Relocate_ExistingPlaceStays()
    {
        var character = TestCharacters.Default(1, "測試者", 5, null, LastSettled);

        Assert.Null(PlaceRecovery.Relocate(character, PlaceIds, startingPlaceId: 1, startingSubPlace: 1, Now));
    }

    [Fact]
    public void Relocate_RemovedPlaceGoesToStartingPlaceWithoutSettling()
    {
        var character = TestCharacters.Default(1, "測試者", 999, 3, LastSettled);

        var relocated = PlaceRecovery.Relocate(character, PlaceIds, startingPlaceId: 1, startingSubPlace: 1, Now);

        Assert.Equal(character with { PlaceId = 1, SubPlace = 1, LastSettledAt = Now }, relocated);
    }

    [Fact]
    public void Relocate_StartingPlaceWithoutSubPlaces()
    {
        var character = TestCharacters.Default(1, "測試者", 999, 3, LastSettled);

        var relocated = PlaceRecovery.Relocate(character, PlaceIds, startingPlaceId: 2, startingSubPlace: null, Now);

        Assert.Equal((2, (int?)null), (relocated!.PlaceId, relocated.SubPlace));
    }
}
