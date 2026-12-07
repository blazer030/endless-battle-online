using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Tests.Domain;

public class BaseStatsTests
{
    private static readonly BaseStats Original = new(Strength: 1, Intelligence: 2, Agility: 5, Spirit: 6);

    [Fact]
    public void With_ReplacesOnlyTheGivenStat()
    {
        foreach (var stat in Enum.GetValues<BaseStat>())
        {
            var changed = Original.With(stat, 99);

            Assert.Equal(99, changed.Of(stat));
            Assert.All(
                Enum.GetValues<BaseStat>().Where(other => other != stat),
                other => Assert.Equal(Original.Of(other), changed.Of(other)));
        }
    }
}
