using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 region-liberation「Changing the selected stars settles first」；怪物與大區見 StarWorld
public class ChangeAreaStarsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static Task<HttpResponseMessage> SelectAsync(HttpClient client, string areaId, object body) =>
        client.PutAsJsonAsync($"/api/world/areas/{areaId}/stars", body, CancellationToken);

    // 「Requests that are refused」：五星的大區、解放了 2 星
    [Theory]
    [InlineData("nowhere", 1, "AREA_UNKNOWN")]
    [InlineData("central", 0, "STARS_OUT_OF_RANGE")]
    [InlineData("central", 6, "STARS_OUT_OF_RANGE")]
    [InlineData("central", null, "STARS_OUT_OF_RANGE")]
    [InlineData("central", 3, "STARS_NOT_LIBERATED")]
    [InlineData("central", 2, null)]
    public async Task Only_liberated_stars_can_be_selected(string areaId, int? stars, string? refusedWith)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddMinutes(-30), new AreaStars("central", 2, 1, [4]));
        var before = await StarWorld.StoredCharacterAsync(factory, client);

        var response = await SelectAsync(client, areaId, stars is { } value ? new { stars = value } : new { });

        if (refusedWith is null)
        {
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            Assert.Equal(2, (await StarWorld.StoredStarsAsync(factory, client, "central")).Selected);
            return;
        }

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal([refusedWith], await response.ReadReasonsAsync());
        Assert.Equal(1, (await StarWorld.StoredStarsAsync(factory, client, "central")).Selected);
        Assert.Equal(before.Version, (await StarWorld.StoredCharacterAsync(factory, client)).Version);
    }

    // 「Time before the change is settled at the old stars」：前 30 分鐘賺的跟沒切換的人一樣（同一個種子），之後 10 分鐘每場都高 12 級
    [Fact]
    public async Task Time_before_the_change_is_settled_at_the_old_stars()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var halfAnHourAgo = factory.Clock.UtcNow.AddMinutes(-30);
        var staying = await StarWorld.CreateClientInTempleAsync(factory, halfAnHourAgo, new AreaStars("central", 2, 1, []));
        var changing = await StarWorld.CreateClientInTempleAsync(factory, halfAnHourAgo, new AreaStars("central", 2, 1, []));
        StarWorld.AssertEveryWinAtLevel(1, (await StarWorld.OfflineAsync(staying)).GetProperty("summary"));

        var response = await SelectAsync(changing, "central", new { stars = 2 });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var settled = await StarWorld.StoredCharacterAsync(factory, changing);
        Assert.Equal((await StarWorld.StoredCharacterAsync(factory, staying)).Money, settled.Money);
        factory.Clock.Advance(TimeSpan.FromMinutes(10));
        StarWorld.AssertEveryWinAtLevel(13, (await StarWorld.OfflineAsync(changing)).GetProperty("summary"));

        // 回應跟換地點一樣：結算後的角色、到下一場的秒數與收尾的等待
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(settled.Money, body.GetProperty("character").GetProperty("money").GetInt64());
        Assert.True(body.GetProperty("waitSecondsLeft").GetDouble() >= 0);
        Assert.Equal(JsonValueKind.Object, body.GetProperty("waitEvent").ValueKind);
    }

    // 「Lowering the stars again」：上限與解放進度不變，下一隻照列的等級
    [Fact]
    public async Task Lowering_the_stars_keeps_what_was_liberated()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("central", 3, 3, []));

        Assert.Equal(HttpStatusCode.OK, (await SelectAsync(client, "central", new { stars = 1 })).StatusCode);

        var stored = await StarWorld.StoredStarsAsync(factory, client, "central");
        Assert.Equal((3, 1), (stored.Unlocked, stored.Selected));
        var body = await AdventureEndpointsTests.AdvanceAsync(client);
        var encounter = Assert.Single(body.GetProperty("events").EnumerateArray(), battleEvent => battleEvent.GetProperty("type").GetString() == "encounter");
        Assert.Equal(1, encounter.GetProperty("monsterLevel").GetInt32());
    }

    // 內容的星數比存著的少（5 星減成 2 星）：改星數與結算都不改寫存著的上限
    [Fact]
    public async Task Fewer_stars_in_the_content_keep_what_was_liberated()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.With(StarWorld.OnlyFirstStars("central", 2)) };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddMinutes(-10), new AreaStars("central", 5, 3, [4]));

        StarWorld.AssertEveryWinAtLevel(13, (await StarWorld.OfflineAsync(client)).GetProperty("summary"));

        var settled = await StarWorld.StoredStarsAsync(factory, client, "central");
        Assert.Equal((5, 3), (settled.Unlocked, settled.Selected));
        Assert.Equal([4], settled.LiberationProgress);

        Assert.Equal(HttpStatusCode.OK, (await SelectAsync(client, "central", new { stars = 1 })).StatusCode);

        var changed = await StarWorld.StoredStarsAsync(factory, client, "central");
        Assert.Equal((5, 1), (changed.Unlocked, changed.Selected));
    }

    // 人不在那個大區也能改，選跟目前一樣的也成功
    [Theory]
    [InlineData(2)]
    [InlineData(1)]
    public async Task Another_area_can_be_changed(int stars)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddMinutes(-1), new AreaStars("restricted", 2, 1, []));

        Assert.Equal(HttpStatusCode.OK, (await SelectAsync(client, "restricted", new { stars })).StatusCode);

        Assert.Equal(stars, (await StarWorld.StoredStarsAsync(factory, client, "restricted")).Selected);
    }

    // 結算模擬時（讀完角色、寫入之前）角色被別的請求改了：409，星數與角色都不動
    [Fact]
    public async Task A_concurrent_change_of_the_character_changes_nothing()
    {
        var random = new CallbackRandomFactory();
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content, Random = random };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddMinutes(-30), new AreaStars("central", 2, 1, []));
        var character = await StarWorld.StoredCharacterAsync(factory, client);
        random.OnCreate = () =>
        {
            using var scope = factory.Services.CreateScope();
            scope.ServiceProvider.GetRequiredService<ICharacterRepository>().UpdateAsync(character with { Money = 777 }, CancellationToken).GetAwaiter().GetResult();
        };

        var response = await SelectAsync(client, "central", new { stars = 2 });

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(["CONCURRENT_UPDATE"], await response.ReadReasonsAsync());
        Assert.Equal(1, (await StarWorld.StoredStarsAsync(factory, client, "central")).Selected);
        Assert.Equal(777, (await StarWorld.StoredCharacterAsync(factory, client)).Money);
    }
}
