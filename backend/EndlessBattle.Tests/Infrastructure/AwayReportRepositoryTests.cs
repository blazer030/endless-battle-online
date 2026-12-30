using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

public class AwayReportRepositoryTests(MySqlDatabaseFixture database)
{
    private static readonly DateTimeOffset StartedAt = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero).AddTicks(1234560);

    private static readonly MercenaryFight Won = new(StartedAt.AddSeconds(100), "test-bat", MercenaryFightResult.Won, 7, 2, ["test-ore"]);
    private static readonly MercenaryFight Lost = new(StartedAt.AddSeconds(200), "test-wolf", MercenaryFightResult.Lost, 0, 0, []);

    private static readonly AwayReport Full = new(
        StartedAt,
        LevelBefore: 9,
        new AdvanceSummary(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16),
        [new AwayItem("test-ore", 3), new AwayItem("test-mushroom", 1)],
        DiscardedItems: 2,
        ["test-hunt", "test-bounty"],
        new LevelUpTotals(9, 12, new BaseStats(6, 1, 4, 2), 126, 18, "warrior", 3_500, 1_200),
        new MercenaryReport("test-mercenary", "阿傭", 7, 6, 42, 12, 1, 3, Dismissed: false, [Won, Lost]));

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<long> CreateCharacterAsync()
    {
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", StartedAt, CancellationToken);
        return (await new CharacterRepository(context).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("離開"), 1, 1, StartedAt), CancellationToken)).Id;
    }

    private async Task SaveAsync(long characterId, AwayReport report)
    {
        await using var context = database.CreateDbContext();
        await new AwayReportRepository(context).SaveAsync(characterId, report, CancellationToken);
    }

    private async Task<AwayReport?> FindAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        return await new AwayReportRepository(context).FindAsync(characterId, CancellationToken);
    }

    private static void AssertSame(AwayReport expected, AwayReport? actual)
    {
        Assert.NotNull(actual);
        Assert.Equal((expected.StartedAt, expected.LevelBefore, expected.Summary, expected.DiscardedItems, expected.LevelUps),
            (actual.StartedAt, actual.LevelBefore, actual.Summary, actual.DiscardedItems, actual.LevelUps));
        Assert.Equal(expected.Items, actual.Items);
        Assert.Equal(expected.MissionIds, actual.MissionIds);
        Assert.Equivalent(expected.Mercenary, actual.Mercenary, strict: true);
    }

    [Fact]
    public async Task A_character_without_a_report_has_none() => Assert.Null(await FindAsync(await CreateCharacterAsync()));

    [Fact]
    public async Task What_is_saved_is_read_back()
    {
        var characterId = await CreateCharacterAsync();
        var other = await CreateCharacterAsync();

        await SaveAsync(characterId, Full);

        AssertSame(Full, await FindAsync(characterId));
        Assert.Null(await FindAsync(other));
    }

    // 沒升級、沒傭兵的報告也存得下
    [Fact]
    public async Task A_report_without_level_ups_or_a_mercenary_is_read_back()
    {
        var characterId = await CreateCharacterAsync();
        var plain = new AwayReport(StartedAt, 1, AdvanceSummary.Empty with { Fights = 1 }, [], 0, [], null, null);

        await SaveAsync(characterId, plain);

        AssertSame(plain, await FindAsync(characterId));
    }

    // 累加：存回去的取代原來那份，每個角色只有一列
    [Fact]
    public async Task Saving_again_replaces_the_report()
    {
        var characterId = await CreateCharacterAsync();
        await SaveAsync(characterId, Full);
        var total = (await FindAsync(characterId))!.Add(Full);

        await SaveAsync(characterId, total);

        AssertSame(total, await FindAsync(characterId));
        Assert.Equal(2, total.Summary.Fights);
    }

    [Fact]
    public async Task A_removed_report_is_gone()
    {
        var characterId = await CreateCharacterAsync();
        await SaveAsync(characterId, Full);
        await using var context = database.CreateDbContext();
        var repository = new AwayReportRepository(context);

        await repository.RemoveAsync(characterId, CancellationToken);
        await repository.RemoveAsync(characterId, CancellationToken);

        Assert.Null(await FindAsync(characterId));
    }
}
