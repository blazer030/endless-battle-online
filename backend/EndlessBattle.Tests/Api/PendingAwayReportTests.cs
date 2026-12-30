using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 adventure-catch-up「Gains settled between reports are kept for the next report」：改設定結算了一小時、不回報，由下一個會回報的回應交付
public class PendingAwayReportTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static int Fights(JsonElement settled) => settled.GetProperty("summary").GetProperty("fights").GetInt32();

    private static long AwaySeconds(JsonElement settled) => settled.GetProperty("offline").GetProperty("awaySeconds").GetInt64();

    private static async Task<HttpClient> CreateClientWithPendingReportAsync(EndlessBattleApiFactory factory, Func<HttpClient, Task>? prepare = null, params AreaStars[] stars)
    {
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, stars);
        if (prepare is not null)
        {
            await prepare(client);
        }

        factory.Clock.Advance(TimeSpan.FromHours(1));
        await ChangeSettingsAsync(client);
        return client;
    }

    private static async Task ChangeSettingsAsync(HttpClient client)
    {
        var settings = await client.PutAsJsonAsync("/api/characters/me/settings", new
        {
            potionHealthPointsPercent = 15, potionManaPointsPercent = 100, restHealthPointsPercent = 50, restManaPointsPercent = 15, escapeHealthPointsPercent = 0,
        }, CancellationToken);
        settings.EnsureSuccessStatusCode();
    }

    // 送出會交付報告的請求。takenFirst：結算完、套用改動之前，另一個請求先把報告取走，這次就不能再報一次
    private static async Task AssertDeliversOnceAsync(HttpClient client, WriteInterruptions writes, bool takenFirst, Func<Task<HttpResponseMessage>> send)
    {
        JsonElement? taken = null;
        writes.BeforeUpdate = !takenFirst ? null : async () =>
        {
            var caughtUp = await client.PostAsync("/api/adventure/catch-up", null, CancellationToken);
            taken = await caughtUp.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        };

        var response = await send();
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var reported = (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("offline");

        Assert.True(reported.GetProperty("offline").GetProperty("caughtUp").GetBoolean());
        Assert.Equal(takenFirst, taken is not null);
        var delivered = taken ?? reported;
        Assert.Equal(3600, AwaySeconds(delivered));
        Assert.True(Fights(delivered) > 0);
        if (takenFirst)
        {
            Assert.Equal((0L, 0), (AwaySeconds(reported), Fights(reported)));
        }

        Assert.Equal((0L, 0), await RemainingAsync(client));
    }

    private static async Task<(long AwaySeconds, int Fights)> RemainingAsync(HttpClient client)
    {
        var entered = await StarWorld.OfflineAsync(client);
        return (AwaySeconds(entered), Fights(entered));
    }

    // 情境「Using an item delivers the pending report」
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Using_an_item_delivers_it(bool takenFirst)
    {
        var writes = new WriteInterruptions();
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content, CharacterWrites = writes };
        var client = await CreateClientWithPendingReportAsync(factory, client => StarWorld.GiveAsync(factory, client, "test-exp-elixir", 1));
        var bag = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        var elixir = bag.GetProperty("bag").EnumerateArray().SelectMany(category => category.GetProperty("items").EnumerateArray())
            .Single(item => item.GetProperty("itemId").GetString() == "test-exp-elixir").GetProperty("inventoryId").GetInt64();

        await AssertDeliversOnceAsync(client, writes, takenFirst, () => client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = elixir }, CancellationToken));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task A_move_delivers_it(bool takenFirst)
    {
        var writes = new WriteInterruptions();
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content, CharacterWrites = writes };
        var client = await CreateClientWithPendingReportAsync(factory);

        await AssertDeliversOnceAsync(client, writes, takenFirst, () => client.PutAsJsonAsync("/api/world/location", new { placeId = 1, subPlace = 1 }, CancellationToken));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task A_star_change_delivers_it(bool takenFirst)
    {
        var writes = new WriteInterruptions();
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content, CharacterWrites = writes };
        var client = await CreateClientWithPendingReportAsync(factory, stars: new AreaStars("central", 2, 1, []));

        await AssertDeliversOnceAsync(client, writes, takenFirst, () => client.PutAsJsonAsync("/api/world/areas/central/stars", new { stars = 2 }, CancellationToken));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task A_liberation_delivers_it(bool takenFirst)
    {
        var writes = new WriteInterruptions();
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content, CharacterWrites = writes };
        var client = await CreateClientWithPendingReportAsync(factory);

        await AssertDeliversOnceAsync(client, writes, takenFirst, () => client.PostAsync("/api/world/areas/central/liberation", null, CancellationToken));
    }

    // 情境「A rebirth delivers the pending report」
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task A_rebirth_delivers_it(bool takenFirst)
    {
        var writes = new WriteInterruptions();
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content, CharacterWrites = writes };
        var client = await CreateClientWithPendingReportAsync(factory, client => SetAsync(factory, client, character => character with { Level = 180 }));

        await AssertDeliversOnceAsync(client, writes, takenFirst, () => client.PostAsync("/api/rebirth", null, CancellationToken));
    }

    // 情境「Changing a skill slot keeps the gains for later」
    [Fact]
    public async Task Changing_a_skill_slot_keeps_it()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);
        factory.Clock.Advance(TimeSpan.FromHours(1));

        (await client.PutAsJsonAsync("/api/skills/slots", new { slots = Array.Empty<object>() }, CancellationToken)).EnsureSuccessStatusCode();

        var (awaySeconds, fights) = await RemainingAsync(client);
        Assert.Equal(3600, awaySeconds);
        Assert.True(fights > 0);
    }

    // 結算之後才被拒的請求不交付，留到下一次
    [Fact]
    public async Task A_refused_rebirth_keeps_it()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await CreateClientWithPendingReportAsync(factory);

        var refused = await client.PostAsync("/api/rebirth", null, CancellationToken);

        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        var (awaySeconds, fights) = await RemainingAsync(client);
        Assert.Equal(3600, awaySeconds);
        Assert.True(fights > 0);
    }

    // 規格「When the character changed job while the report was pending」：轉職後沒再升級，也不報前一個職業的熟練度
    [Fact]
    public async Task A_job_change_without_later_level_ups_reports_the_later_job()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await CreateClientWithPendingReportAsync(factory, client => SetAsync(factory, client, character => character with { PlaceId = 1, SubPlace = 1 }));
        await SetAsync(factory, client, character => character with { JobId = "sorcerer" });

        var levelUp = (await StarWorld.OfflineAsync(client)).GetProperty("levelUp");

        Assert.True(levelUp.GetProperty("levelAfter").GetInt32() > levelUp.GetProperty("levelBefore").GetInt32());
        Assert.Equal(("sorcerer", 0L), (levelUp.GetProperty("jobId").GetString(), levelUp.GetProperty("proficiency").GetInt64()));
    }

    // 改設定時捨棄了超過 24 小時的部分：之後交付的報告還是說得出來。settledHours 是 24 時，那之前的都已經結算過，只剩捨棄
    [Theory]
    [InlineData(0)]
    [InlineData(24)]
    public async Task Time_discarded_before_the_delivery_is_still_reported_as_capped(int settledHours)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);
        await SetAsync(factory, client, character => character with { LastSettledAt = character.LastSettledAt.AddHours(settledHours) });
        factory.Clock.Advance(TimeSpan.FromHours(30));
        await ChangeSettingsAsync(client);

        var first = (await StarWorld.OfflineAsync(client)).GetProperty("offline");
        var second = (await StarWorld.OfflineAsync(client)).GetProperty("offline");

        Assert.True(first.GetProperty("capped").GetBoolean());
        Assert.Equal((30 - settledHours) * 3600, first.GetProperty("awaySeconds").GetInt64());
        Assert.False(second.GetProperty("capped").GetBoolean());
    }

    // 讀不懂的報告丟掉，不擋任何請求：收穫早就存進角色了
    [Theory]
    [InlineData("POST", "/api/adventure/offline")]
    [InlineData("POST", "/api/adventure/catch-up")]
    [InlineData("POST", "/api/adventure/advance")]
    [InlineData("PUT", "/api/world/location")]
    public async Task A_report_that_cannot_be_read_blocks_nothing(string method, string path)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await CreateClientWithPendingReportAsync(factory);
        var characterId = (await StarWorld.StoredCharacterAsync(factory, client)).Id;
        await using var context = database.CreateDbContext();
        await context.CharacterAwayReports.Where(row => row.CharacterId == characterId)
            .ExecuteUpdateAsync(update => update.SetProperty(row => row.Gains, """{"summary":"?"}"""), CancellationToken);

        using var request = new HttpRequestMessage(new HttpMethod(method), path)
        {
            Content = method == "PUT" ? JsonContent.Create(new { placeId = 1, subPlace = 1 }) : null,
        };
        var response = await client.SendAsync(request, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.False(await context.CharacterAwayReports.AnyAsync(row => row.CharacterId == characterId, CancellationToken));
    }

    private static async Task SetAsync(EndlessBattleApiFactory factory, HttpClient client, Func<Character, Character> change)
    {
        var character = await StarWorld.StoredCharacterAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<ICharacterRepository>().UpdateAsync(change(character), CancellationToken);
    }
}
