using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Tests.Domain;

public class BaseStatsTests
{
    private static readonly BaseStats Original = new(Strength: 1, Intelligence: 2, Life: 3, Vitality: 4, Agility: 5, Charisma: 6, Faith: 7);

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
