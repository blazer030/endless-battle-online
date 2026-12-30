using System.Globalization;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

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
        new MercenaryReport("test-mercenary", "阿傭", 7, 6, 42, 12, 1, 3, Dismissed: false, [Won, Lost]))
    {
        Capped = true,
    };

    private readonly RecordingLogger<AwayReportRepository> logger = new();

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
        await new AwayReportRepository(context, logger).SaveAsync(characterId, report, CancellationToken);
    }

    private async Task<AwayReport?> FindAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        return await new AwayReportRepository(context, logger).FindAsync(characterId, CancellationToken);
    }

    private static void AssertSame(AwayReport expected, AwayReport? actual)
    {
        Assert.NotNull(actual);
        Assert.Equal((expected.StartedAt, expected.LevelBefore, expected.Summary, expected.DiscardedItems, expected.Capped, expected.LevelUps),
            (actual.StartedAt, actual.LevelBefore, actual.Summary, actual.DiscardedItems, actual.Capped, actual.LevelUps));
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
    public async Task A_report_can_be_taken_only_once()
    {
        var characterId = await CreateCharacterAsync();
        await SaveAsync(characterId, Full);
        await using var context = database.CreateDbContext();
        var repository = new AwayReportRepository(context, logger);

        var first = await repository.TakeAsync(characterId, CancellationToken);
        var second = await repository.TakeAsync(characterId, CancellationToken);

        AssertSame(Full, first);
        Assert.Null(second);
        Assert.Null(await FindAsync(characterId));
    }

    // 兩個交易同時取：後到的等前一個提交，然後拿不到
    [Fact]
    public async Task Two_transactions_taking_at_once_get_it_once()
    {
        var characterId = await CreateCharacterAsync();
        await SaveAsync(characterId, Full);
        await using var context = database.CreateDbContext();
        await using var otherContext = database.CreateDbContext();
        Task<AwayReport?>? other = null;

        var first = await new EfUnitOfWork(context).RunAsync(async cancellationToken =>
        {
            var taken = await new AwayReportRepository(context, logger).TakeAsync(characterId, cancellationToken);
            other = new EfUnitOfWork(otherContext).RunAsync(
                token => new AwayReportRepository(otherContext, logger).TakeAsync(characterId, token), cancellationToken);
            await Task.Delay(300, cancellationToken);
            Assert.False(other.IsCompleted);
            return taken;
        }, CancellationToken);

        Assert.NotNull(first);
        Assert.Null(await other!);
    }

    private async Task StoreGainsAsync(long characterId, string gains)
    {
        await SaveAsync(characterId, Full);
        await using var context = database.CreateDbContext();
        await context.CharacterAwayReports.Where(row => row.CharacterId == characterId)
            .ExecuteUpdateAsync(update => update.SetProperty(row => row.Gains, gains), CancellationToken);
    }

    // 已經存在資料庫裡的報告：Domain 的屬性改名不能讓它讀不回來
    [Fact]
    public async Task The_stored_keys_do_not_change()
    {
        var characterId = await CreateCharacterAsync();
        await StoreGainsAsync(characterId, """
            {
              "summary": {
                "fights": 1, "wins": 2, "losses": 3, "timeouts": 4, "experience": 5, "money": 6, "proficiency": 7, "levelsGained": 8,
                "skillsCast": 9, "drops": 10, "potionsUsed": 11, "missionKills": 12, "escapes": 13, "rests": 14, "restCost": 15, "restPenalties": 16
              },
              "items": [{ "itemId": "test-ore", "quantity": 3 }, { "itemId": "test-mushroom", "quantity": 1 }],
              "discardedItems": 2,
              "capped": true,
              "missionIds": ["test-hunt", "test-bounty"],
              "levelUps": {
                "levelBefore": 9, "levelAfter": 12, "growth": { "strength": 6, "intelligence": 1, "agility": 4, "spirit": 2 },
                "maxHealthPointsGrowth": 126, "maxManaPointsGrowth": 18, "jobId": "warrior", "proficiencyBefore": 3500, "proficiency": 1200
              },
              "mercenary": {
                "mercenaryId": "test-mercenary", "name": "阿傭", "fights": 7, "wins": 6, "experience": 42, "money": 12,
                "levelsGained": 1, "remaining": 3, "dismissed": false,
                "recent": [
                  { "at": "2026-03-04T05:07:47.123456+00:00", "monsterId": "test-bat", "result": "Won", "experience": 7, "money": 2, "drops": ["test-ore"] },
                  { "at": "2026-03-04T05:09:27.123456+00:00", "monsterId": "test-wolf", "result": "Lost", "experience": 0, "money": 0, "drops": [] }
                ]
              }
            }
            """);

        AssertSame(Full, await FindAsync(characterId));
    }

    // 以後加的欄位，舊報告裡沒有：用預設值，不是讀不懂
    [Fact]
    public async Task Missing_fields_take_their_defaults()
    {
        var characterId = await CreateCharacterAsync();
        await StoreGainsAsync(characterId, """{ "summary": { "fights": 4 } }""");

        AssertSame(
            new AwayReport(StartedAt, Full.LevelBefore, AdvanceSummary.Empty with { Fights = 4 }, [], 0, [], null, null), await FindAsync(characterId));
        Assert.Empty(logger.Entries);
    }

    [Theory]
    [InlineData("[]")]
    [InlineData("null")]
    [InlineData("""{ "summary": "?" }""")]
    [InlineData("""{ "items": null }""")]
    [InlineData("""{ "items": [{ "quantity": 1 }] }""")]
    [InlineData("""{ "mercenary": { "mercenaryId": "guard", "name": "阿傭", "recent": [{ "at": "2026-03-04T05:07:47Z", "monsterId": "test-bat", "result": "?" }] } }""")]
    public async Task An_unreadable_report_is_warned_about_and_dropped(string gains)
    {
        var characterId = await CreateCharacterAsync();
        await StoreGainsAsync(characterId, gains);

        Assert.Null(await FindAsync(characterId));
        Assert.Null(await FindAsync(characterId));

        var (level, message, _) = Assert.Single(logger.Entries);
        Assert.Equal(LogLevel.Warning, level);
        Assert.Contains(characterId.ToString(CultureInfo.InvariantCulture), message, StringComparison.Ordinal);
        await SaveAsync(characterId, Full);
        AssertSame(Full, await FindAsync(characterId));
    }
}
