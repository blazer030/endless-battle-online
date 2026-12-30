using System.Net;
using System.Net.Http.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 adventure-catch-up「Offline time is capped at 24 hours」：玩家的每個請求都把最後操作的時刻移到請求時刻，不必進冒險頁
public class LastSeenTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<(HttpClient Client, Character Before)> CreateAsync(EndlessBattleApiFactory factory)
    {
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);
        return (client, await StarWorld.StoredCharacterAsync(factory, client));
    }

    // 直接讀資料庫：不經過 API，才不會又移動那個時刻
    private static async Task<Character> StoredAsync(EndlessBattleApiFactory factory, long accountId)
    {
        using var scope = factory.Services.CreateScope();
        return (await scope.ServiceProvider.GetRequiredService<ICharacterRepository>().FindByAccountAsync(accountId, CancellationToken))!;
    }

    private static async Task AssertMovesAsync(EndlessBattleApiFactory factory, HttpClient client, Character before, Task<HttpResponseMessage> request)
    {
        Assert.Equal(HttpStatusCode.OK, (await request).StatusCode);
        Assert.Equal(factory.Clock.UtcNow, (await StoredAsync(factory, before.AccountId)).LastSeenAt);
    }

    [Theory]
    [InlineData("GET", "/api/characters/me")]
    [InlineData("GET", "/api/accounts/me")]
    [InlineData("GET", "/api/pets")]
    [InlineData("POST", "/api/adventure/advance")]
    public async Task Any_request_moves_it(string method, string path)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var (client, before) = await CreateAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(60));

        await AssertMovesAsync(factory, client, before, client.SendAsync(new HttpRequestMessage(new HttpMethod(method), path), CancellationToken));
    }

    // 較早的請求較晚寫到：不會把時刻往回推
    [Fact]
    public async Task An_earlier_request_stored_late_does_not_move_it_back()
    {
        var writes = new WriteInterruptions();
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content, CharacterWrites = writes };
        var (client, before) = await CreateAsync(factory);
        writes.BeforeStoreLastSeen = async () =>
        {
            factory.Clock.Advance(TimeSpan.FromSeconds(90));
            (await client.GetAsync("/api/characters/me", CancellationToken)).EnsureSuccessStatusCode();
        };

        await AssertMovesAsync(factory, client, before, client.PostAsync("/api/adventure/catch-up", null, CancellationToken));

        Assert.Null(writes.BeforeStoreLastSeen);
    }

    // 情境「A player in town is not away」：只在城鎮活動 30 小時，離開上限一直跟著往後移
    [Fact]
    public async Task A_player_in_town_is_not_away()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var (client, before) = await CreateAsync(factory);
        for (var hours = 0; hours < 30; hours += 10)
        {
            factory.Clock.Advance(TimeSpan.FromHours(10));
            await AssertMovesAsync(factory, client, before, client.GetAsync("/api/inn", CancellationToken));
        }

        Assert.True((await StoredAsync(factory, before.AccountId)).AwayLimit > before.LastSettledAt.AddHours(30));
    }

    // 只改那一欄：版本不變，不會讓同時在改角色的請求衝突；不到一分鐘的不重寫
    [Fact]
    public async Task Reading_changes_nothing_else_and_writes_once_a_minute()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var (client, before) = await CreateAsync(factory);

        factory.Clock.Advance(TimeSpan.FromSeconds(59));
        await client.GetAsync("/api/characters/me", CancellationToken);
        Assert.Equal(before, await StoredAsync(factory, before.AccountId));

        factory.Clock.Advance(TimeSpan.FromSeconds(1));
        await client.GetAsync("/api/characters/me", CancellationToken);
        Assert.Equal(before with { LastSeenAt = factory.Clock.UtcNow }, await StoredAsync(factory, before.AccountId));
    }

    // 超過離開上限的請求不移動它，要等捨棄上限之後時間的那次結算
    [Theory]
    [InlineData(86_400, true)]
    [InlineData(86_401, false)]
    public async Task A_request_after_the_away_limit_leaves_it(int secondsLater, bool moves)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var (client, before) = await CreateAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(secondsLater));

        await client.GetAsync("/api/characters/me", CancellationToken);

        Assert.Equal(moves ? factory.Clock.UtcNow : before.LastSeenAt, (await StoredAsync(factory, before.AccountId)).LastSeenAt);
    }

    // 沒登入的請求照常
    [Fact]
    public async Task A_request_without_a_token_is_still_refused()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync("/api/characters/me", CancellationToken)).StatusCode);
    }
}
