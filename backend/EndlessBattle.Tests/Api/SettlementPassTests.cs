using System.Net;
using System.Net.Http.Json;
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
}
