using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 region-liberation「Every place is entered without a key or a pass」：17 測試禁地跟其他地點一樣進出與結算
public class UnrestrictedPlacesTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<Character> StoredCharacterAsync(EndlessBattleApiFactory factory, HttpClient client)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        return (await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken))!;
    }

    private static async Task<IReadOnlyList<InventoryEntry>> BagAsync(EndlessBattleApiFactory factory, long characterId)
    {
        using var scope = factory.Services.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<IInventoryRepository>().ListAsync(characterId, CancellationToken);
    }

    // Moving into a place that used to be restricted：背包沒有鑰匙也能去，什麼都不扣
    [Fact]
    public async Task Move_WithoutAKey_SucceedsAndTakesNothing()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);
        var characterId = (await StoredCharacterAsync(factory, client)).Id;
        var before = await BagAsync(factory, characterId);

        var response = await client.PutAsJsonAsync("/api/world/location", new { placeId = 17, subPlace = 1 }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var character = (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("character");
        Assert.Equal((17, 1), (character.GetProperty("placeId").GetInt32(), character.GetProperty("subPlace").GetInt32()));
        Assert.DoesNotContain(before, entry => entry.ItemId == "test-key");
        Assert.Equal(before, await BagAsync(factory, characterId));
    }

    private static async Task<HttpClient> CreateClientInPlace17Async(EndlessBattleApiFactory factory, DateTimeOffset settledAt)
    {
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);
        var character = await StoredCharacterAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<ICharacterRepository>().UpdateAsync(
            character with { PlaceId = 17, SubPlace = 1, LastSettledAt = settledAt, LastSeenAt = settledAt, SavedWait = SavedWait.None }, CancellationToken);
        return client;
    }

    private static async Task<JsonElement> OfflineAsync(HttpClient client)
    {
        var response = await client.PostAsync("/api/adventure/offline", null, CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    // 一次只補一段：打到補完為止，把各段的場數加起來
    private static async Task<(int Fights, bool Capped)> SettleAllAsync(HttpClient client)
    {
        var fights = 0;
        for (var pass = 1; pass <= 7; pass++)
        {
            var body = await OfflineAsync(client);
            fights += body.GetProperty("summary").GetProperty("fights").GetInt32();
            if (body.GetProperty("offline").GetProperty("capped").GetBoolean())
            {
                return (fights, true);
            }
        }

        return (fights, false);
    }

    // A long stay is settled in full：離開 30 小時只結算前 24 小時，跟剛好離開 24 小時（同一個種子）打的場數一樣，只有前者標成超過上限
    [Fact]
    public async Task Offline_ThirtyHoursAway_SettlesTheFirstDay()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var now = factory.Clock.UtcNow;
        var thirtyHours = await SettleAllAsync(await CreateClientInPlace17Async(factory, now.AddSeconds(-108000)));
        var oneDay = await SettleAllAsync(await CreateClientInPlace17Async(factory, now.AddSeconds(-86400)));

        Assert.True(oneDay.Fights > 0);
        Assert.Equal((oneDay.Fights, true), thirtyHours);
        Assert.False(oneDay.Capped);
    }

    // 看著時的推進：等待走完就在請求當下開一場遭遇，跟其他地點一樣
    [Fact]
    public async Task Advance_OpensOneEncounter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientInPlace17Async(factory, factory.Clock.UtcNow);

        var body = await AdventureEndpointsTests.AdvanceAsync(client);

        var encounter = Assert.Single(body.GetProperty("events").EnumerateArray(), battleEvent => battleEvent.GetProperty("type").GetString() == "encounter");
        Assert.Equal("test-wraith", encounter.GetProperty("monsterId").GetString());
        Assert.Equal(1, body.GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.False(body.TryGetProperty("areaPassExpiresAt", out _));
    }
}
