using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 region-liberation「Settlement and move responses report the stars of the current area」；怪物與大區見 StarWorld
public class AreaStarsResponseTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static readonly JsonGameContent Content = StarWorld.With(
        StarWorld.Liberation(
            "central", 2, """{ "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 30 }], "deliver": [{ "itemId": "test-ore", "quantity": 5 }] }"""),
        StarWorld.Liberation("central", 3, """{ "title": "解放", "kills": [{ "monsterId": "test-guardian", "count": 300 }] }"""));

    private static (int Selected, int Total, bool LiberationReady) Stars(JsonElement body)
    {
        var stars = body.GetProperty("areaStars");
        return (stars.GetProperty("selected").GetInt32(), stars.GetProperty("total").GetInt32(), stars.GetProperty("liberationReady").GetBoolean());
    }

    private static async Task<JsonElement> ReadAsync(Task<HttpResponseMessage> request) =>
        await (await request).EnsureSuccessStatusCode().Content.ReadFromJsonAsync<JsonElement>(CancellationToken);

    // 「The current area's stars after a settlement」「Moving to another area」，加上切換星數與完成解放
    [Fact]
    public async Task Every_settling_request_reports_the_stars_of_the_area_the_character_is_in()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(
            factory, factory.Clock.UtcNow, new AreaStars("central", 2, 2, []), new AreaStars("restricted", 4, 3, [1]));

        Assert.Equal((2, 5, false), Stars(await ReadAsync(client.PostAsync("/api/adventure/advance", null, CancellationToken))));
        Assert.Equal((2, 5, false), Stars(await ReadAsync(client.PostAsync("/api/adventure/offline", null, CancellationToken))));
        Assert.Equal((1, 5, false), Stars(await ReadAsync(client.PutAsJsonAsync("/api/world/areas/central/stars", new { stars = 1 }, CancellationToken))));
        // 改別的大區：回的還是所在的大區
        Assert.Equal((1, 5, false), Stars(await ReadAsync(client.PutAsJsonAsync("/api/world/areas/restricted/stars", new { stars = 4 }, CancellationToken))));
        Assert.Equal((4, 5, true), Stars(await ReadAsync(client.PutAsJsonAsync("/api/world/location", new { placeId = 17, subPlace = 1 }, CancellationToken))));
        Assert.Equal((4, 5, false), Stars(await ReadAsync(client.PostAsync("/api/world/areas/restricted/liberation", null, CancellationToken))));
    }

    // 「The current area can be liberated」
    [Theory]
    [InlineData(29, 5, false)]
    [InlineData(30, 4, false)]
    [InlineData(30, 5, true)]
    public async Task The_current_area_can_be_liberated(int kills, int ore, bool ready)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("central", 1, 1, [kills]));
        await StarWorld.GiveAsync(factory, client, "test-ore", ore);

        Assert.Equal((1, 5, ready), Stars(await AdventureEndpointsTests.AdvanceAsync(client)));
    }

    // 地點不在內容裡（不屬於任何大區）：還沒進過冒險頁的角色不會先被送回起始地區
    [Fact]
    public async Task A_place_without_an_area_reports_one_star()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        using var scope = factory.Services.CreateScope();

        var stars = await scope.ServiceProvider.GetRequiredService<CurrentAreaStarsReader>()
            .ReadAsync(TestCharacters.Default(1, "測試者", 999, 1, factory.Clock.UtcNow), CancellationToken);

        Assert.Equal((1, 1, false), (stars.Selected, stars.Total, stars.LiberationReady));
    }
}
