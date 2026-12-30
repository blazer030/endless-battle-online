using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Pets;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 scheduled-settlement：直接呼叫排程用例，不靠計時。排程會動到所有角色，每個測試用自己的資料庫
public class IdleSettlementTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private sealed class RecordingLog : ISettlementLog
    {
        public ConcurrentQueue<(long CharacterId, Exception Exception)> Failures { get; } = new();

        public ConcurrentQueue<SettlementRecord> Records { get; } = new();

        public void Settled(SettlementRecord record) => Records.Enqueue(record);

        public void Failed(long characterId, Exception exception) => Failures.Enqueue((characterId, exception));
    }

    private sealed class World : IAsyncDisposable
    {
        private readonly EndlessBattleApiFactory factory;

        private World(MySqlDatabaseFixture database, string connectionString) =>
            factory = new EndlessBattleApiFactory(database)
            {
                Content = StarWorld.Content, Random = Random, SettlementLog = Log, ConnectionString = connectionString,
            };

        public static async Task<World> CreateAsync(MySqlDatabaseFixture database) => new(database, await database.CreateOwnDatabaseAsync());

        public FakeClock Clock => factory.Clock;

        public CallbackRandomFactory Random { get; } = new();

        public RecordingLog Log { get; } = new();

        public async Task<T> UseAsync<TService, T>(Func<TService, Task<T>> use)
            where TService : notnull
        {
            using var scope = factory.Services.CreateScope();
            return await use(scope.ServiceProvider.GetRequiredService<TService>());
        }

        public Task RunScheduleAsync() => UseAsync<IdleSettlementService, bool>(async service =>
        {
            await service.SettleRoundAsync(CancellationToken);
            return true;
        });

        // 站在測試神廟、已經開始冒險的角色；結算點與最後一次玩家請求各在幾秒前
        public async Task<(HttpClient Client, long AccountId)> AddAsync(double settledSecondsAgo, double seenSecondsAgo, Func<Character, Character>? customize = null)
        {
            var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);
            var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
            var accountId = account.GetProperty("accountId").GetInt64();
            var character = await StoredAsync(accountId);
            var placed = character with { PlaceId = 20, SubPlace = null, LastSettledAt = Clock.UtcNow.AddSeconds(-settledSecondsAgo), SavedWait = SavedWait.None };
            await UseAsync<ICharacterRepository, Character>(characters => characters.UpdateAsync(customize is null ? placed : customize(placed), CancellationToken));
            await StarWorld.SetLastSeenAsync(factory, character.Id, Clock.UtcNow.AddSeconds(-seenSecondsAgo));
            return (client, accountId);
        }

        public async Task<Character> StoredAsync(long accountId) =>
            (await UseAsync<ICharacterRepository, Character?>(characters => characters.FindByAccountAsync(accountId, CancellationToken)))!;

        public ValueTask DisposeAsync() => factory.DisposeAsync();
    }

    // 情境「A character left in the field」與 adventure-catch-up「What the schedule settled is reported on return」
    [Fact]
    public async Task A_character_left_in_the_field_is_settled_and_reported_on_return()
    {
        await using var world = await World.CreateAsync(database);
        var (client, accountId) = await world.AddAsync(settledSecondsAgo: 600, seenSecondsAgo: 1800);
        var before = await world.StoredAsync(accountId);

        await world.RunScheduleAsync();

        var after = await world.StoredAsync(accountId);
        Assert.Equal(before.LastSeenAt, after.LastSeenAt);
        Assert.InRange(after.LastSettledAt, world.Clock.UtcNow.AddSeconds(-30), world.Clock.UtcNow.AddSeconds(30));
        var entered = await StarWorld.OfflineAsync(client);
        var summary = entered.GetProperty("summary");
        Assert.InRange(summary.GetProperty("fights").GetInt32(), 1, 100);
        Assert.Equal(after.Money - before.Money, summary.GetProperty("money").GetInt64());
        Assert.Equal(600, entered.GetProperty("offline").GetProperty("awaySeconds").GetInt64());
        Assert.Equal(0, (await StarWorld.OfflineAsync(client)).GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.Empty(world.Log.Failures);
    }

    // 情境「A watching player is left alone」「A character that never entered the adventure」與「The schedule stops at the away limit」：不結算、什麼都不寫
    [Theory]
    [InlineData(5, 5, false)]
    [InlineData(59, 1800, false)]
    [InlineData(600, 1800, true)]
    [InlineData(3_600, 90_000, false)]
    public async Task Characters_that_are_not_due_are_left_alone(double settledSecondsAgo, double seenSecondsAgo, bool awaitingFirstEntry)
    {
        await using var world = await World.CreateAsync(database);
        var (_, accountId) = await world.AddAsync(settledSecondsAgo, seenSecondsAgo, character => character with { AwaitingFirstEntry = awaitingFirstEntry });
        var before = await world.StoredAsync(accountId);

        await world.RunScheduleAsync();

        Assert.Equal(before, await world.StoredAsync(accountId));
        Assert.Empty(world.Log.Failures);
    }

    // 上面那條 59 秒的另一邊：剛好 60 秒就結算
    [Fact]
    public async Task A_character_settled_a_minute_ago_is_due()
    {
        await using var world = await World.CreateAsync(database);
        var (_, accountId) = await world.AddAsync(settledSecondsAgo: 60, seenSecondsAgo: 1800);
        var before = await world.StoredAsync(accountId);

        await world.RunScheduleAsync();

        Assert.True((await world.StoredAsync(accountId)).LastSettledAt > before.LastSettledAt);
    }

    // adventure-catch-up 情境「A player in town is not away」：三十小時沒進冒險頁、但一直在城鎮活動，排程照樣結算
    [Fact]
    public async Task A_player_in_town_keeps_being_settled()
    {
        await using var world = await World.CreateAsync(database);
        var (client, accountId) = await world.AddAsync(settledSecondsAgo: 0, seenSecondsAgo: 0);
        for (var hours = 0; hours < 30; hours += 3)
        {
            world.Clock.Advance(TimeSpan.FromHours(3));
            (await client.GetAsync("/api/inn", CancellationToken)).EnsureSuccessStatusCode();
            await world.RunScheduleAsync();
        }

        Assert.InRange((await world.StoredAsync(accountId)).LastSettledAt, world.Clock.UtcNow.AddSeconds(-30), world.Clock.UtcNow.AddSeconds(30));
        Assert.Empty(world.Log.Failures);
    }

    // 規格「No settlement SHALL settle idle time after the away limit」：只補到離開上限，捨棄留給玩家的請求；再排一輪什麼都不寫
    [Fact]
    public async Task The_schedule_settles_only_up_to_the_away_limit()
    {
        await using var world = await World.CreateAsync(database);
        var (client, accountId) = await world.AddAsync(settledSecondsAgo: 10_000, seenSecondsAgo: 90_000);
        var limit = (await world.StoredAsync(accountId)).AwayLimit;

        await world.RunScheduleAsync();

        var after = await world.StoredAsync(accountId);
        Assert.InRange(after.LastSettledAt, limit.AddSeconds(-30), limit.AddSeconds(30));
        Assert.Equal(limit, after.AwayLimit);
        await world.RunScheduleAsync();
        Assert.Equal(after, await world.StoredAsync(accountId));
        var offline = (await StarWorld.OfflineAsync(client)).GetProperty("offline");
        Assert.True(offline.GetProperty("capped").GetBoolean());
        Assert.Equal(10_000, offline.GetProperty("awaySeconds").GetInt64());
    }

    // adventure-catch-up 情境「Two scheduled passes then a return」：兩輪各一段，回來時合成一份
    [Fact]
    public async Task Two_rounds_settle_a_pass_each_and_are_reported_together()
    {
        await using var world = await World.CreateAsync(database);
        var (client, accountId) = await world.AddAsync(settledSecondsAgo: 28_000, seenSecondsAgo: 28_000, character => character with { Level = 10, PlaceId = 1, SubPlace = 1 });
        var before = await world.StoredAsync(accountId);

        await world.RunScheduleAsync();
        var first = await world.StoredAsync(accountId);
        await world.RunScheduleAsync();
        var second = await world.StoredAsync(accountId);

        Assert.InRange((first.LastSettledAt - before.LastSettledAt).TotalSeconds, 14_390, 14_430);
        Assert.InRange(second.LastSettledAt, world.Clock.UtcNow.AddSeconds(-30), world.Clock.UtcNow.AddSeconds(30));
        var entered = await StarWorld.OfflineAsync(client);
        Assert.True(entered.GetProperty("offline").GetProperty("caughtUp").GetBoolean());
        Assert.Equal(10, entered.GetProperty("offline").GetProperty("levelBefore").GetInt32());
        Assert.Equal(second.Money - before.Money, entered.GetProperty("summary").GetProperty("money").GetInt64());
        Assert.True(first.Level > 10 && second.Money > first.Money);
        Assert.Equal((10, second.Level), (entered.GetProperty("levelUp").GetProperty("levelBefore").GetInt32(), entered.GetProperty("levelUp").GetProperty("levelAfter").GetInt32()));
        var drops = Assert.Single(entered.GetProperty("offline").GetProperty("items").EnumerateArray(), item => item.GetProperty("itemId").GetString() == "test-supply");
        var bag = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        Assert.Equal(
            bag.GetProperty("bag").EnumerateArray().SelectMany(category => category.GetProperty("items").EnumerateArray())
                .Where(item => item.GetProperty("itemId").GetString() == "test-supply").Sum(item => item.GetProperty("quantity").GetInt32()),
            drops.GetProperty("quantity").GetInt32());
    }

    // 規格「Every settlement pass is recorded」情境「A scheduled pass」與玩家的分段：來源、秒數與有沒有剩
    [Fact]
    public async Task Every_pass_is_recorded_with_who_asked_for_it()
    {
        await using var world = await World.CreateAsync(database);
        var (_, scheduled) = await world.AddAsync(settledSecondsAgo: 600, seenSecondsAgo: 600);
        await world.RunScheduleAsync();
        var (client, returning) = await world.AddAsync(settledSecondsAgo: 20_000, seenSecondsAgo: 20_000);
        await StarWorld.OfflineUntilCaughtUpAsync(client);

        var records = world.Log.Records.ToList();
        Assert.Equal(3, records.Count);
        Assert.All(records, record => Assert.InRange(record.Milliseconds, 0, 60_000));
        Assert.Equal(((await world.StoredAsync(scheduled)).Id, true, 600L, true), (records[0].CharacterId, records[0].Scheduled, records[0].IdleSeconds, records[0].CaughtUp));
        var returningId = (await world.StoredAsync(returning)).Id;
        Assert.Equal((returningId, false, 14_400L, false), (records[1].CharacterId, records[1].Scheduled, records[1].IdleSeconds, records[1].CaughtUp));
        Assert.Equal((returningId, false, true), (records[2].CharacterId, records[2].Scheduled, records[2].CaughtUp));
        Assert.InRange(records[2].IdleSeconds, 5_500, 5_600);
    }

    // 情境「Nothing to settle」：剛結算完的請求、只開一場遭遇的推進都沒有紀錄
    [Fact]
    public async Task Nothing_to_settle_is_not_recorded()
    {
        await using var world = await World.CreateAsync(database);
        var (client, _) = await world.AddAsync(settledSecondsAgo: 0, seenSecondsAgo: 0);

        await StarWorld.OfflineAsync(client);
        (await client.PostAsync("/api/adventure/advance", null, CancellationToken)).EnsureSuccessStatusCode();
        await world.RunScheduleAsync();

        Assert.Empty(world.Log.Records);
    }

    // 情境「A conflict in the middle of a round」：第二個在模擬中途被改，只有它留到下一輪，記一筆帶編號的失敗
    [Fact]
    public async Task One_characters_conflict_does_not_stop_the_round()
    {
        await using var world = await World.CreateAsync(database);
        var accounts = new List<long>();
        for (var index = 0; index < 3; index++)
        {
            accounts.Add((await world.AddAsync(settledSecondsAgo: 600, seenSecondsAgo: 600)).AccountId);
        }

        var before = new List<Character>();
        foreach (var accountId in accounts)
        {
            before.Add(await world.StoredAsync(accountId));
        }

        var simulations = 0;
        world.Random.OnEachCreate = () =>
        {
            if (++simulations == 2)
            {
                world.UseAsync<ICharacterRepository, Character>(characters => characters.UpdateAsync(before[1], CancellationToken)).GetAwaiter().GetResult();
            }
        };

        await world.RunScheduleAsync();

        var settled = new List<bool>();
        for (var index = 0; index < 3; index++)
        {
            settled.Add((await world.StoredAsync(accounts[index])).LastSettledAt > before[index].LastSettledAt);
        }

        Assert.Equal([true, false, true], settled);
        Assert.Equal(before[1].Id, Assert.Single(world.Log.Failures).CharacterId);
    }

    // adventure-catch-up 情境「The schedule skips a character being settled」：玩家的請求正在模擬時，排程跳過它、照樣結算別的角色
    [Fact]
    public async Task A_character_being_settled_is_skipped()
    {
        await using var world = await World.CreateAsync(database);
        var (client, busy) = await world.AddAsync(settledSecondsAgo: 600, seenSecondsAgo: 600);
        var (_, other) = await world.AddAsync(settledSecondsAgo: 600, seenSecondsAgo: 600);
        var otherBefore = await world.StoredAsync(other);
        var busyBefore = await world.StoredAsync(busy);
        world.Random.OnCreate = () =>
        {
            // 排程自己也會建立亂數，先拿掉才不會再進來一次
            world.Random.OnCreate = null;
            world.RunScheduleAsync().GetAwaiter().GetResult();
            Assert.True(world.StoredAsync(other).GetAwaiter().GetResult().LastSettledAt > otherBefore.LastSettledAt);
            Assert.Equal(busyBefore.LastSettledAt, world.StoredAsync(busy).GetAwaiter().GetResult().LastSettledAt);
        };

        var response = await client.PostAsync("/api/adventure/offline", null, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Empty(world.Log.Failures);
    }

    // 模擬期間玩家回來了：排程存檔不會把最後一次玩家請求的時刻改回舊的
    [Fact]
    public async Task A_player_returning_during_a_scheduled_pass_stays_seen()
    {
        await using var world = await World.CreateAsync(database);
        var (client, accountId) = await world.AddAsync(settledSecondsAgo: 600, seenSecondsAgo: 1800);
        world.Random.OnCreate = () => client.GetAsync("/api/characters/me", CancellationToken).GetAwaiter().GetResult().EnsureSuccessStatusCode();

        await world.RunScheduleAsync();

        Assert.Equal(world.Clock.UtcNow, (await world.StoredAsync(accountId)).LastSeenAt);
        Assert.Empty(world.Log.Failures);
    }

    // pets 情境「The schedule does not make the pet hungry」：排程結算幾次都不餓，玩家的下一次結算餓一次
    [Fact]
    public async Task The_schedule_does_not_make_the_pet_hungry()
    {
        await using var world = await World.CreateAsync(database);
        var (client, accountId) = await world.AddAsync(settledSecondsAgo: 3600, seenSecondsAgo: 3600);
        var characterId = (await world.StoredAsync(accountId)).Id;
        await world.UseAsync<IPetRepository, long>(pets => pets.AddAsync(characterId, TestPets.Create() with { HungerSince = world.Clock.UtcNow.AddSeconds(-3600) }, CancellationToken));
        async Task<int> SatietyAsync() => (await world.UseAsync<IPetRepository, IReadOnlyList<Pet>>(pets => pets.ListAsync(characterId, CancellationToken))).Single().Satiety;
        var before = await SatietyAsync();

        await world.RunScheduleAsync();
        world.Clock.Advance(TimeSpan.FromSeconds(300));
        await world.RunScheduleAsync();

        Assert.Equal(before, await SatietyAsync());
        world.Clock.Advance(TimeSpan.FromSeconds(60));
        await StarWorld.OfflineAsync(client);
        Assert.InRange(await SatietyAsync(), before - 12, before - 8);
    }
}
