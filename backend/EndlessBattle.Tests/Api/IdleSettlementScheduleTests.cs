using EndlessBattle.Api.Settlement;
using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace EndlessBattle.Tests.Api;

// 規格 scheduled-settlement「The server settles idle time on a schedule」的設定：開關與間隔
public class IdleSettlementScheduleTests(MySqlDatabaseFixture database)
{
    private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(10);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<Character> StoredAsync(EndlessBattleApiFactory factory, long accountId)
    {
        using var scope = factory.Services.CreateScope();
        return (await scope.ServiceProvider.GetRequiredService<ICharacterRepository>().FindByAccountAsync(accountId, CancellationToken))!;
    }

    private static async Task<Character> AddDueCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddSeconds(-600));
        return await StarWorld.StoredCharacterAsync(factory, client);
    }

    // 開著時，每個間隔排一輪
    [Fact]
    public async Task Every_interval_settles_a_round()
    {
        var timers = new ManualTimerProvider();
        await using var factory = new EndlessBattleApiFactory(database)
        {
            Content = StarWorld.Content, ConnectionString = await database.CreateOwnDatabaseAsync(), Timers = timers, IdleSettlementSeconds = 120,
        };
        var before = await AddDueCharacterAsync(factory);
        Assert.Contains(TimeSpan.FromSeconds(120), timers.Periods);
        Assert.Equal(before, await StoredAsync(factory, before.AccountId));

        timers.Tick();
        var first = await WaitForSettlementAfterAsync(factory, before);
        Assert.True(first.LastSettledAt > before.LastSettledAt);

        factory.Clock.Advance(TimeSpan.FromSeconds(600));
        timers.Tick();
        Assert.True((await WaitForSettlementAfterAsync(factory, first)).LastSettledAt > first.LastSettledAt);
    }

    // 整輪失敗（例如資料庫連不上）：排程不會停，下一輪照常
    [Fact]
    public async Task A_round_that_fails_does_not_stop_the_schedule()
    {
        var timers = new ManualTimerProvider();
        var writes = new WriteInterruptions();
        await using var factory = new EndlessBattleApiFactory(database)
        {
            Content = StarWorld.Content, ConnectionString = await database.CreateOwnDatabaseAsync(), Timers = timers, IdleSettlementSeconds = 120, CharacterWrites = writes,
        };
        var before = await AddDueCharacterAsync(factory);
        var failed = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        writes.BeforeList = () =>
        {
            failed.SetResult();
            throw new InvalidOperationException("資料庫連不上");
        };

        timers.Tick();
        await failed.Task.WaitAsync(Timeout, CancellationToken);
        Assert.Equal(before.LastSettledAt, (await StoredAsync(factory, before.AccountId)).LastSettledAt);
        timers.Tick();

        Assert.True((await WaitForSettlementAfterAsync(factory, before)).LastSettledAt > before.LastSettledAt);
    }

    // 情境「The schedule is turned off」：沒有排程在跑
    [Fact]
    public async Task Turned_off_there_is_no_schedule()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        Assert.Empty(factory.Services.GetServices<IHostedService>().OfType<IdleSettlementSchedule>());
    }

    // 間隔沒設定時是 300 秒；不是正數就不讓它啟動
    [Theory]
    [InlineData(null, 300.0)]
    [InlineData(45.0, 45.0)]
    public void Interval_defaults_to_five_minutes(double? seconds, double expected)
    {
        Assert.Equal(TimeSpan.FromSeconds(expected), IdleSettlementSchedule.IntervalOf(seconds));
    }

    [Theory]
    [InlineData(0.0)]
    [InlineData(-5.0)]
    public void Interval_must_be_positive(double seconds)
    {
        Assert.Throws<InvalidOperationException>(() => IdleSettlementSchedule.IntervalOf(seconds));
    }

    private static async Task<Character> WaitForSettlementAfterAsync(EndlessBattleApiFactory factory, Character before)
    {
        var deadline = DateTime.UtcNow + Timeout;
        var stored = await StoredAsync(factory, before.AccountId);
        while (stored.LastSettledAt == before.LastSettledAt && DateTime.UtcNow < deadline)
        {
            await Task.Delay(50, CancellationToken);
            stored = await StoredAsync(factory, before.AccountId);
        }

        return stored;
    }
}
