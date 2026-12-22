using EndlessBattle.Domain.Missions;

namespace EndlessBattle.Tests.Domain.Missions;

// 規格 region-liberation「A minimum monster level」
public class KillCounterMinimumLevelTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 23, 3, 0, 0, TimeSpan.Zero);

    private static KillResult Kill(int? minimumLevel, int monsterLevel) => KillCounter.Apply(
        [new ActiveMission("m", "任務", [new MissionTarget("monster-1", Required: 5, Progress: 0, minimumLevel)], Now, ExpiresAt: null)],
        new Kill("monster-1", monsterLevel, PlaceId: 1, Now));

    [Theory]
    [InlineData(15, 14, false)]
    [InlineData(15, 15, true)]
    [InlineData(15, 17, true)]
    [InlineData(null, 1, true)]
    [InlineData(null, 200, true)]
    public void Only_a_monster_met_at_the_minimum_level_counts(int? minimumLevel, int monsterLevel, bool counted)
    {
        var result = Kill(minimumLevel, monsterLevel);

        Assert.Equal(counted ? 1 : 0, result.Missions[0].Targets[0].Progress);
        Assert.Equal(counted ? 1 : 0, result.Advanced.Count);
    }
}
