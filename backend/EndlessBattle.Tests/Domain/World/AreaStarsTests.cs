using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Domain.World;

// 規格 region-liberation「A character has liberated and selected stars for each area」
public class AreaStarsTests
{
    private static AreaDefinition Area(string id, int stars) =>
        new(id, id, [1]) { Stars = Enumerable.Range(0, stars).Select(index => new AreaStar(index * 10, 1)).ToList() };

    [Fact]
    public void A_new_character_starts_at_one_star()
    {
        var stars = AreaStars.Of(Area("central", 5), []);

        Assert.Equal(("central", 1, 1), (stars.AreaId, stars.Unlocked, stars.Selected));
        Assert.Empty(stars.LiberationProgress);
    }

    // 「Stored stars above the content are limited」：上限不超過大區的星數、目前不超過上限
    [Theory]
    [InlineData(4, 3, 5, 4, 3)]
    [InlineData(4, 4, 2, 2, 2)]
    [InlineData(5, 3, 1, 1, 1)]
    public void Stored_stars_above_the_content_are_limited(int storedUnlocked, int storedSelected, int starsOfArea, int unlocked, int selected)
    {
        AreaStars[] stored = [new("north", 5, 5, [9]), new("central", storedUnlocked, storedSelected, [7])];

        var stars = AreaStars.Of(Area("central", starsOfArea), stored);

        Assert.Equal((unlocked, selected), (stars.Unlocked, stars.Selected));
        Assert.Equal([7], stars.LiberationProgress);
        Assert.Same(stored[1], AreaStars.Stored("central", stored));
    }
}
