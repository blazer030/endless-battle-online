using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 region-liberation「A liberation mission is completed on the map」；怪物與大區見 StarWorld。
// 兩個大區的第 2 星都要 30 隻（測試守衛／測試亡靈）與 5 個測試礦石
public class CompleteLiberationTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Liberate_LockedLastCopyPreservesSettlement()
    {
        var content = StarWorld.With(StarWorld.Liberation("central", 2,
            """{ "title": "解放", "kills": [{ "monsterId": "test-guardian", "count": 1 }], "deliver": [{ "itemId": "test-sword", "quantity": 2 }] }"""));
        await using var factory = new EndlessBattleApiFactory(database) { Content = content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddMinutes(-10), new AreaStars("central", 1, 1, [0]));
        var before = await StarWorld.StoredCharacterAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        var bag = scope.ServiceProvider.GetRequiredService<IInventoryRepository>();
        var favorite = await bag.AddAsync(before.Id, TestItems.Entry(0, "test-sword") with { Locked = true }, CancellationToken);
        var spare = await bag.AddAsync(before.Id, TestItems.Entry(0, "test-sword"), CancellationToken);

        var response = await CompleteAsync(client);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["ITEMS_MISSING"], await response.ReadReasonsAsync());
        var stars = await StarWorld.StoredStarsAsync(factory, client, "central");
        Assert.Equal(1, stars.Unlocked);
        Assert.Equal([1], stars.LiberationProgress);
        Assert.True((await StarWorld.StoredCharacterAsync(factory, client)).Money > before.Money);
        var liberation = (await AreaAsync(client, "central")).GetProperty("liberation");
        Assert.Equal(1, liberation.GetProperty("deliver")[0].GetProperty("owned").GetInt32());
        Assert.False(liberation.GetProperty("ready").GetBoolean());
        var settled = await StarWorld.OfflineAsync(client);
        Assert.False(settled.GetProperty("areaStars").GetProperty("liberationReady").GetBoolean());
        var moved = await client.PutAsJsonAsync("/api/world/location", new { placeId = 1, subPlace = 1 }, CancellationToken);
        var body = await moved.EnsureSuccessStatusCode().Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.False(body.GetProperty("areaStars").GetProperty("liberationReady").GetBoolean());
        var remaining = await bag.ListAsync(before.Id, CancellationToken);
        Assert.Contains(remaining, item => item.Id == favorite && item.Locked);
        Assert.Contains(remaining, item => item.Id == spare);
    }

    private static readonly JsonGameContent Content = StarWorld.With(
        StarWorld.Liberation(
            "central", 2, """{ "title": "解放", "kills": [{ "monsterId": "test-guardian", "count": 30 }], "deliver": [{ "itemId": "test-ore", "quantity": 5 }] }"""),
        StarWorld.Liberation(
            "restricted", 2, """{ "title": "解放", "kills": [{ "monsterId": "test-wraith", "count": 30 }], "deliver": [{ "itemId": "test-ore", "quantity": 5 }] }"""));

    private static Task<HttpResponseMessage> CompleteAsync(HttpClient client, string areaId = "central") =>
        client.PostAsync($"/api/world/areas/{areaId}/liberation", null, CancellationToken);

    private static async Task<int> OreAsync(EndlessBattleApiFactory factory, HttpClient client)
    {
        var character = await StarWorld.StoredCharacterAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        return (await scope.ServiceProvider.GetRequiredService<IInventoryRepository>().ListAsync(character.Id, CancellationToken))
            .Where(entry => entry.ItemId == "test-ore").Sum(entry => entry.Quantity);
    }

    private static async Task<JsonElement> AreaAsync(HttpClient client, string areaId) =>
        (await client.GetFromJsonAsync<JsonElement>("/api/world", CancellationToken)).EnumerateArray().Single(area => area.GetProperty("id").GetString() == areaId);

    // 「Completing opens the next star and starts the mission after it」；沒有任何獎勵
    [Fact]
    public async Task Completing_opens_the_next_star()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("central", 1, 1, [30]));
        await StarWorld.GiveAsync(factory, client, "test-ore", 7);
        var before = await StarWorld.StoredCharacterAsync(factory, client);

        var response = await CompleteAsync(client);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(2, await OreAsync(factory, client));
        var area = await AreaAsync(client, "central");
        Assert.Equal((2, 1), (area.GetProperty("stars").GetProperty("unlocked").GetInt32(), area.GetProperty("stars").GetProperty("selected").GetInt32()));
        Assert.Equal(3, area.GetProperty("liberation").GetProperty("stars").GetInt32());
        Assert.Equal(0, area.GetProperty("liberation").GetProperty("kills")[0].GetProperty("progress").GetInt32());
        var after = await StarWorld.StoredCharacterAsync(factory, client);
        Assert.Equal((before.Experience, before.Money, before.Level), (after.Experience, after.Money, after.Level));
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(after.Money, body.GetProperty("character").GetProperty("money").GetInt64());
        Assert.True(body.GetProperty("waitSecondsLeft").GetDouble() >= 0);
        Assert.True(body.TryGetProperty("waitEvent", out _));
    }

    // 「Kills since the last settlement count」
    [Fact]
    public async Task Kills_since_the_last_settlement_count()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddMinutes(-10), new AreaStars("central", 1, 1, [29]));
        await StarWorld.GiveAsync(factory, client, "test-ore", 5);

        Assert.Equal(HttpStatusCode.OK, (await CompleteAsync(client)).StatusCode);

        var stored = await StarWorld.StoredStarsAsync(factory, client, "central");
        Assert.Equal((2, 1), (stored.Unlocked, stored.Selected));
        Assert.Empty(stored.LiberationProgress);
        Assert.Equal(0, await OreAsync(factory, client));
    }

    // 「Requests that are refused」
    [Theory]
    [InlineData(1, 30, 5, "nowhere", "AREA_UNKNOWN")]
    [InlineData(5, 0, 5, "central", "STARS_ALL_LIBERATED")]
    [InlineData(1, 29, 5, "central", "OBJECTIVE_INCOMPLETE")]
    [InlineData(1, 29, 0, "central", "OBJECTIVE_INCOMPLETE")]
    [InlineData(1, 30, 4, "central", "ITEMS_MISSING")]
    public async Task A_refused_request_changes_nothing(int unlocked, int kills, int ore, string areaId, string reason)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("central", unlocked, 1, [kills]));
        await StarWorld.GiveAsync(factory, client, "test-ore", ore);
        var before = await StarWorld.StoredCharacterAsync(factory, client);

        var response = await CompleteAsync(client, areaId);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal([reason], await response.ReadReasonsAsync());
        var stored = await StarWorld.StoredStarsAsync(factory, client, "central");
        Assert.Equal((unlocked, 1), (stored.Unlocked, stored.Selected));
        Assert.Equal([kills], stored.LiberationProgress);
        Assert.Equal(ore, await OreAsync(factory, client));
        Assert.Equal(before.Version, (await StarWorld.StoredCharacterAsync(factory, client)).Version);
    }

    // 沒有這個大區或已經全部解放：不結算，上次結算以來的 10 分鐘還留著
    [Theory]
    [InlineData(1, "nowhere", "AREA_UNKNOWN")]
    [InlineData(5, "central", "STARS_ALL_LIBERATED")]
    public async Task A_request_with_nothing_to_liberate_settles_nothing(int unlocked, string areaId, string reason)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddMinutes(-10), new AreaStars("central", unlocked, 1, []));
        var before = await StarWorld.StoredCharacterAsync(factory, client);

        var response = await CompleteAsync(client, areaId);

        Assert.Equal([reason], await response.ReadReasonsAsync());
        var after = await StarWorld.StoredCharacterAsync(factory, client);
        Assert.Equal((before.LastSettledAt, before.Version), (after.LastSettledAt, after.Version));
    }

    // 「Areas are independent」；人在 central 也能完成 restricted 的
    [Fact]
    public async Task Areas_are_independent()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(
            factory, factory.Clock.UtcNow, new AreaStars("central", 1, 1, [12]), new AreaStars("restricted", 1, 1, [30]));
        await StarWorld.GiveAsync(factory, client, "test-ore", 5);

        Assert.Equal(HttpStatusCode.OK, (await CompleteAsync(client, "restricted")).StatusCode);

        Assert.Equal(2, (await StarWorld.StoredStarsAsync(factory, client, "restricted")).Unlocked);
        var central = await StarWorld.StoredStarsAsync(factory, client, "central");
        Assert.Equal(1, central.Unlocked);
        Assert.Equal([12], central.LiberationProgress);
    }

    // 結算時角色被別的請求改了：409，星數、進度與背包都不動
    [Fact]
    public async Task A_concurrent_change_of_the_character_changes_nothing()
    {
        var random = new CallbackRandomFactory();
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content, Random = random };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddMinutes(-10), new AreaStars("central", 1, 1, [30]));
        await StarWorld.GiveAsync(factory, client, "test-ore", 5);
        var character = await StarWorld.StoredCharacterAsync(factory, client);
        random.OnCreate = () =>
        {
            using var scope = factory.Services.CreateScope();
            scope.ServiceProvider.GetRequiredService<ICharacterRepository>().UpdateAsync(character with { Money = 777 }, CancellationToken).GetAwaiter().GetResult();
        };

        var response = await CompleteAsync(client);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(["CONCURRENT_UPDATE"], await response.ReadReasonsAsync());
        Assert.Equal(1, (await StarWorld.StoredStarsAsync(factory, client, "central")).Unlocked);
        Assert.Equal(5, await OreAsync(factory, client));
    }

    // 同時送兩次：只解放一次、道具只扣一份
    [Fact]
    public async Task Two_requests_at_once_liberate_one_star()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("central", 1, 1, [30]));
        await StarWorld.GiveAsync(factory, client, "test-ore", 10);

        var responses = await Task.WhenAll(CompleteAsync(client), CompleteAsync(client));

        Assert.Single(responses, response => response.StatusCode == HttpStatusCode.OK);
        Assert.Equal(2, (await StarWorld.StoredStarsAsync(factory, client, "central")).Unlocked);
        Assert.Equal(5, await OreAsync(factory, client));
    }
}
