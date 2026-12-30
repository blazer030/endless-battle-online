using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 battle-pacing「Moving, changing stars and liberating report the adventure they settled」：
// 同一個種子，留在原地的人從 /api/adventure/offline 拿到的報告就是移動、換星數與解放的回應該帶的那一份
public class MapOfflineReportTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<JsonElement> OfflineOfAsync(Task<HttpResponseMessage> request)
    {
        var response = await request;
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("offline");
    }

    private static long AwaySeconds(JsonElement settled) => settled.GetProperty("offline").GetProperty("awaySeconds").GetInt64();

    private static int Fights(JsonElement settled) => settled.GetProperty("summary").GetProperty("fights").GetInt32();

    // away 之前結算過、照 stars 的兩個人：一個照 act 送請求，一個只結算
    private async Task<(JsonElement Reported, JsonElement Settled)> CompareAsync(
        TimeSpan away, AreaStars stars, Func<HttpClient, Task<HttpResponseMessage>> act)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var settledAt = factory.Clock.UtcNow - away;
        var staying = await StarWorld.CreateClientInTempleAsync(factory, settledAt, stars);
        var acting = await StarWorld.CreateClientInTempleAsync(factory, settledAt, stars);
        return (await OfflineOfAsync(act(acting)), await StarWorld.OfflineAsync(staying));
    }

    // 留在原地的人一次補四小時，補完那次的報告就是移動回報的那一份
    [Fact]
    public async Task Moving_after_eight_hours_reports_them_at_the_place_left()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var settledAt = factory.Clock.UtcNow.AddHours(-8);
        var staying = await StarWorld.CreateClientInTempleAsync(factory, settledAt, new AreaStars("central", 1, 1, []));
        var acting = await StarWorld.CreateClientInTempleAsync(factory, settledAt, new AreaStars("central", 1, 1, []));

        var reported = await OfflineOfAsync(acting.PutAsJsonAsync("/api/world/location", new { placeId = 1, subPlace = 1 }, CancellationToken));
        var settled = (await StarWorld.OfflineUntilCaughtUpAsync(staying))[^1];

        Assert.Equal(28800, AwaySeconds(reported));
        Assert.True(Fights(reported) > 0);
        Assert.Equal(settled.GetProperty("summary").GetRawText(), reported.GetProperty("summary").GetRawText());
        Assert.Equal(settled.GetProperty("offline").GetRawText(), reported.GetProperty("offline").GetRawText());
    }

    [Fact]
    public async Task Changing_stars_after_two_hours_reports_them()
    {
        var (reported, settled) = await CompareAsync(
            TimeSpan.FromHours(2), new AreaStars("central", 2, 1, []),
            client => client.PutAsJsonAsync("/api/world/areas/central/stars", new { stars = 2 }, CancellationToken));

        Assert.Equal(7200, AwaySeconds(reported));
        Assert.True(Fights(reported) > 0);
        Assert.Equal(settled.GetProperty("summary").GetRawText(), reported.GetProperty("summary").GetRawText());
    }

    [Fact]
    public async Task Liberating_after_two_hours_reports_them()
    {
        var (reported, settled) = await CompareAsync(
            TimeSpan.FromHours(2), new AreaStars("central", 1, 1, [1]),
            client => client.PostAsync("/api/world/areas/central/liberation", null, CancellationToken));

        Assert.Equal(7200, AwaySeconds(reported));
        Assert.Equal(settled.GetProperty("summary").GetRawText(), reported.GetProperty("summary").GetRawText());
    }

    [Fact]
    public async Task Moving_with_nothing_to_settle_reports_no_battles()
    {
        var (reported, _) = await CompareAsync(
            TimeSpan.Zero, new AreaStars("central", 1, 1, []),
            client => client.PutAsJsonAsync("/api/world/location", new { placeId = 1, subPlace = 1 }, CancellationToken));

        Assert.Equal((0L, 0), (AwaySeconds(reported), Fights(reported)));
    }
}
