using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

public class AreaStarsRepositoryTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<long> CreateCharacterAsync()
    {
        var now = DateTimeOffset.UtcNow;
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, CancellationToken);
        var character = await new CharacterRepository(context).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("星數"), 1, 1, now), CancellationToken);
        return character.Id;
    }

    private async Task SaveAsync(long characterId, AreaStars stars)
    {
        await using var context = database.CreateDbContext();
        await new AreaStarsRepository(context).SaveAsync(characterId, stars, CancellationToken);
    }

    private async Task<IReadOnlyList<AreaStars>> ListAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        return await new AreaStarsRepository(context).ListAsync(characterId, CancellationToken);
    }

    private static void AssertSame(AreaStars expected, AreaStars actual)
    {
        Assert.Equal((expected.AreaId, expected.Unlocked, expected.Selected), (actual.AreaId, actual.Unlocked, actual.Selected));
        Assert.Equal(expected.LiberationProgress, actual.LiberationProgress);
    }

    [Fact]
    public async Task A_character_with_no_rows_has_an_empty_list()
    {
        Assert.Empty(await ListAsync(await CreateCharacterAsync()));
    }

    // 每個角色每個大區一列，讀回同一筆
    [Fact]
    public async Task What_is_saved_is_read_back()
    {
        var characterId = await CreateCharacterAsync();
        var other = await CreateCharacterAsync();
        var central = new AreaStars("central", 4, 2, [30, 0, 5]);
        var north = new AreaStars("north", 1, 1, []);
        await SaveAsync(characterId, north);
        await SaveAsync(characterId, central);
        await SaveAsync(other, new AreaStars("central", 5, 5, [1]));

        var stored = await ListAsync(characterId);

        Assert.Equal(2, stored.Count);
        AssertSame(central, stored.Single(stars => stars.AreaId == "central"));
        AssertSame(north, stored.Single(stars => stars.AreaId == "north"));
    }

    [Fact]
    public async Task Saving_the_same_area_again_updates_it()
    {
        var characterId = await CreateCharacterAsync();
        await SaveAsync(characterId, new AreaStars("central", 1, 1, [29]));
        var liberated = new AreaStars("central", 2, 1, []);

        await SaveAsync(characterId, liberated);

        AssertSame(liberated, Assert.Single(await ListAsync(characterId)));
    }
}
