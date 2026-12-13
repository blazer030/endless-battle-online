using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Domain.Missions;

public class KillPlaceTests
{
    private static EncounterRow Row(int placeId, string monsterId = "slime") => new(placeId, 1, monsterId, 1, 1);

    [Fact]
    public void Of_IsTheMissionsOwnPlaceWhenTheMonsterHasARowThere()
    {
        Assert.Equal(4, KillPlace.Of([Row(1), Row(4)], "slime", missionPlaceId: 4));
    }

    // 每日任務沒有自己的地點
    [Fact]
    public void Of_IsAnywhereForAMonsterWithAGlobalRow()
    {
        Assert.Equal(MonsterPool.GlobalPlaceId, KillPlace.Of([Row(1), Row(MonsterPool.GlobalPlaceId)], "slime", missionPlaceId: null));
    }

    [Fact]
    public void Of_IsTheFirstRowsPlaceOtherwise()
    {
        Assert.Equal(3, KillPlace.Of([Row(2, "bat"), Row(3), Row(1)], "slime", missionPlaceId: null));
    }
}
