using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Domain.World;

// 規格 region-liberation「The place of a kill target」：地點 1、2，加級 0、12、26，角色解放到 2 星
public class LiberationPlaceTests
{
    private static readonly AreaDefinition Central = new("central", "中央大陸", [1, 2]) { Stars = [new(0, 1), new(12, 1.2), new(26, 1.4)] };

    [Theory]
    [InlineData(5, 1, null, 1)]
    [InlineData(2, 1, 15, 2)]
    [InlineData(5, 1, 15, 1)]
    [InlineData(5, 3, null, 2)]
    public void The_first_place_where_the_target_can_be_met(int maximumLevelInPlace1, int minimumStarsInPlace1, int? minimumMonsterLevel, int expected)
    {
        EncounterRow[] rows =
        [
            new(2, null, "monster-1", 3, 9),
            new(1, null, "monster-1", 1, maximumLevelInPlace1, minimumStarsInPlace1),
            new(1, null, "monster-2", 100, 100),
        ];

        Assert.Equal(expected, LiberationPlace.Find(Central, rows, new LiberationKill("monster-1", 30, minimumMonsterLevel), stars: 2));
    }
}
