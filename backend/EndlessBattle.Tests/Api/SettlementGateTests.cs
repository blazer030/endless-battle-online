using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 adventure-catch-up「One settlement at a time for a character」
public class SettlementGateTests(MySqlDatabaseFixture database)
{
    private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(10);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 開始模擬時先停住，直到放行；Started 每有一個開始模擬就放一次
    private sealed class PausedSimulations
    {
        private readonly ManualResetEventSlim released = new(false);

        public PausedSimulations()
        {
            Random = new CallbackRandomFactory
            {
                OnEachCreate = () =>
                {
                    Interlocked.Increment(ref count);
                    Started.Release();
                    released.Wait(Timeout);
                },
            };
        }

        private int count;

        public int Count => count;

        public SemaphoreSlim Started { get; } = new(0);

        public CallbackRandomFactory Random { get; }

        public void Release() => released.Set();
    }

    // 情境「A retry does not simulate the same time twice」：第二個等第一個存好才讀角色，沒有東西可結算，兩個都不是 409
    [Fact]
    public async Task A_retry_does_not_simulate_the_same_time_twice()
    {
        var simulations = new PausedSimulations();
        await using var factory = new EndlessBattleApiFactory(database) { Random = simulations.Random };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddSeconds(-7200));

        var first = client.PostAsync("/api/adventure/offline", null, CancellationToken);
        Assert.True(await simulations.Started.WaitAsync(Timeout, CancellationToken));
        var second = client.PostAsync("/api/adventure/offline", null, CancellationToken);
        Assert.False(await simulations.Started.WaitAsync(TimeSpan.FromMilliseconds(500), CancellationToken));
        simulations.Release();
        var responses = await Task.WhenAll(first, second);

        Assert.All(responses, response => Assert.Equal(HttpStatusCode.OK, response.StatusCode));
        Assert.Equal(1, simulations.Count);
        Assert.True(await FightsAsync(responses[0]) > 0);
        Assert.Equal(0, await FightsAsync(responses[1]));
    }

    // 不同角色互不等待：一個停在模擬中，另一個照樣開始模擬
    [Fact]
    public async Task Different_characters_do_not_wait_for_each_other()
    {
        var simulations = new PausedSimulations();
        await using var factory = new EndlessBattleApiFactory(database) { Random = simulations.Random };
        var one = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddSeconds(-7200));
        var other = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddSeconds(-7200));

        var requests = new[] { one, other }.Select(client => client.PostAsync("/api/adventure/offline", null, CancellationToken)).ToList();
        var bothStarted = await simulations.Started.WaitAsync(Timeout, CancellationToken) && await simulations.Started.WaitAsync(Timeout, CancellationToken);
        simulations.Release();
        await Task.WhenAll(requests);

        Assert.True(bothStarted);
    }

    private static async Task<int> FightsAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("summary").GetProperty("fights").GetInt32();
}
