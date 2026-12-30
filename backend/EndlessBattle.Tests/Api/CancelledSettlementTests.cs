using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 adventure-catch-up「A finished pass is stored even when its request was cancelled」
public class CancelledSettlementTests(MySqlDatabaseFixture database)
{
    private static readonly TimeSpan StoreTimeout = TimeSpan.FromSeconds(10);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 情境「The client gives up while the pass is simulated」：7200 秒的結算開始模擬時前端放棄，算完的照樣存下，下一次沒有那 7200 秒可補
    [Fact]
    public async Task Offline_CancelledWhileSimulating_StoresThePass()
    {
        var random = new CallbackRandomFactory();
        await using var factory = new EndlessBattleApiFactory(database) { Random = random };
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);
        var before = await ProgressAsync(client);
        factory.Clock.Advance(TimeSpan.FromSeconds(7200));
        using var gaveUp = new CancellationTokenSource();
        random.OnCreate = gaveUp.Cancel;

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => client.PostAsync("/api/adventure/offline", null, gaveUp.Token));

        var stored = await WaitForChangeAsync(client, before);
        Assert.NotEqual(before, stored);
        await client.EnterAdventureAsync();
        Assert.Equal(stored, await ProgressAsync(client));
    }

    private static async Task<(int Level, long Experience)> ProgressAsync(HttpClient client)
    {
        var character = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        return (character.GetProperty("level").GetInt32(), character.GetProperty("experience").GetInt64());
    }

    // 前端放棄後伺服器還在算，等到存下為止；逾時就回最後讀到的
    private static async Task<(int Level, long Experience)> WaitForChangeAsync(HttpClient client, (int Level, long Experience) before)
    {
        var deadline = DateTime.UtcNow + StoreTimeout;
        var current = await ProgressAsync(client);
        while (current == before && DateTime.UtcNow < deadline)
        {
            await Task.Delay(50, CancellationToken);
            current = await ProgressAsync(client);
        }

        return current;
    }
}
