using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 adventure-catch-up「A settlement advances at most four hours at a time」
public class SettlementPassTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 情境「A move after ten hours settles everything first」：三段各自存下（每段開始模擬時，前一段已經在資料庫裡），第三段之後才換地方
    [Fact]
    public async Task A_move_after_ten_hours_stores_three_passes_first()
    {
        var random = new CallbackRandomFactory();
        await using var factory = new EndlessBattleApiFactory(database) { Random = random };
        var start = factory.Clock.UtcNow.AddSeconds(-36_000);
        var client = await StarWorld.CreateClientInTempleAsync(factory, start);
        var stored = new List<(double SettledSeconds, int PlaceId)>();
        random.OnEachCreate = () =>
        {
            var character = StarWorld.StoredCharacterAsync(factory, client).GetAwaiter().GetResult();
            stored.Add(((character.LastSettledAt - start).TotalSeconds, character.PlaceId));
        };

        var response = await client.PutAsJsonAsync("/api/world/location", new { placeId = 1, subPlace = 1 }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(3, stored.Count);
        Assert.Equal(0, stored[0].SettledSeconds);
        Assert.InRange(stored[1].SettledSeconds, 14_390, 14_430);
        Assert.InRange(stored[2].SettledSeconds, 28_780, 28_860);
        Assert.All(stored, pass => Assert.Equal(20, pass.PlaceId));
        Assert.Equal(1, (await StarWorld.StoredCharacterAsync(factory, client)).PlaceId);
    }

    // 情境「Ten hours away take three requests」
    [Fact]
    public async Task Ten_hours_away_take_three_offline_requests()
    {
        var passes = 0;
        await using var factory = new EndlessBattleApiFactory(database) { Random = new CallbackRandomFactory { OnEachCreate = () => passes++ } };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddSeconds(-36_000));

        var responses = await StarWorld.OfflineUntilCaughtUpAsync(client);

        Assert.Equal((3, 3), (responses.Count, passes));
        var fights = responses.Select(response => response.GetProperty("summary").GetProperty("fights").GetInt32()).ToList();
        Assert.True(0 < fights[0] && fights[0] < fights[1] && fights[1] < fights[2]);
        Assert.Equal(36_000, responses[2].GetProperty("offline").GetProperty("awaySeconds").GetInt64());
        var after = await StarWorld.OfflineAsync(client);
        Assert.Equal((0, true), (after.GetProperty("summary").GetProperty("fights").GetInt32(), after.GetProperty("offline").GetProperty("caughtUp").GetBoolean()));
    }

    // 規格「Returning to the game settles the time away」情境「Ten hours away are settled on returning」
    [Fact]
    public async Task Ten_hours_away_take_three_catch_up_requests()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddSeconds(-36_000));

        var responses = new List<JsonElement>();
        for (var request = 1; request <= 3; request++)
        {
            responses.Add(await CatchUpAsync(client));
        }

        Assert.Equal([false, false, true], responses.Select(response => response.GetProperty("offline").GetProperty("caughtUp").GetBoolean()));
        var fights = responses.Select(response => response.GetProperty("summary").GetProperty("fights").GetInt32()).ToList();
        Assert.True(0 < fights[0] && fights[0] < fights[1] && fights[1] < fights[2]);
        Assert.Equal(36_000, responses[2].GetProperty("offline").GetProperty("awaySeconds").GetInt64());
        // 已經回報：進冒險頁不會再有一次；欄位跟進冒險頁的回應一樣
        var entered = await StarWorld.OfflineAsync(client);
        Assert.Equal(0, entered.GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.Equal(entered.EnumerateObject().Select(field => field.Name), responses[2].EnumerateObject().Select(field => field.Name));
    }

    // 情境「A character that never departed」：不替他開始冒險，之後第一次進冒險頁照常開始
    [Fact]
    public async Task Catch_up_does_not_begin_the_adventure()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody(TestNames.Unique("未出發")), CancellationToken)).EnsureSuccessStatusCode();
        factory.Clock.Advance(TimeSpan.FromHours(3));
        var before = await StarWorld.StoredCharacterAsync(factory, client);

        var response = await CatchUpAsync(client);

        Assert.Equal((0, 0L, true), (
            response.GetProperty("summary").GetProperty("fights").GetInt32(),
            response.GetProperty("offline").GetProperty("awaySeconds").GetInt64(),
            response.GetProperty("offline").GetProperty("caughtUp").GetBoolean()));
        Assert.Equal(before, await StarWorld.StoredCharacterAsync(factory, client));
        Assert.True(before.AwaitingFirstEntry);
        await StarWorld.OfflineAsync(client);
        var started = await StarWorld.StoredCharacterAsync(factory, client);
        Assert.Equal((false, factory.Clock.UtcNow), (started.AwaitingFirstEntry, started.LastSettledAt));
    }

    [Fact]
    public async Task Catch_up_requires_a_token()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().PostAsync("/api/adventure/catch-up", null, CancellationToken)).StatusCode);
    }

    private static async Task<JsonElement> CatchUpAsync(HttpClient client)
    {
        var response = await client.PostAsync("/api/adventure/catch-up", null, CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }
}
