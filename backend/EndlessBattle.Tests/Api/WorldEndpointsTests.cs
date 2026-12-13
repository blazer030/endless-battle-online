using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 新角色 Lv1、位於 1 測試平原・甲地
public class WorldEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<HttpClient> CreateClientWithCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("世界")))).EnsureSuccessStatusCode();
        await client.EnterAdventureAsync();
        return client;
    }

    private static Task<HttpResponseMessage> MoveAsync(HttpClient client, int placeId, int? subPlace) =>
        client.PutAsJsonAsync("/api/world/location", new { placeId, subPlace }, CancellationToken);

    // 直接寫入鑰匙：取得鑰匙要靠勳章所，這裡跳過
    private static async Task GiveKeysAsync(EndlessBattleApiFactory factory, HttpClient client, int quantity)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        await scope.ServiceProvider.GetRequiredService<IInventoryRepository>()
            .AddAsync(character!.Id, TestItems.Entry(0, "test-key", quantity), CancellationToken);
    }

    private static async Task<JsonElement> PlaceAsync(HttpClient client, int placeId) =>
        (await client.GetFromJsonAsync<JsonElement>("/api/world", CancellationToken)).EnumerateArray()
            .SelectMany(area => area.GetProperty("places").EnumerateArray())
            .Single(place => place.GetProperty("id").GetInt32() == placeId);

    // 甲地有雪精（常見）與寒狼（稀有）；地點層同一份；測試神廟沒有小地區
    [Fact]
    public async Task World_ListsMonstersWithFrequency()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var plain = await PlaceAsync(client, 1);

        static List<(string?, string?, int, int, string?)> Monsters(JsonElement owner) => owner.GetProperty("monsters").EnumerateArray()
            .Select(monster => (monster.GetProperty("monsterId").GetString(), monster.GetProperty("name").GetString(),
                monster.GetProperty("minimumLevel").GetInt32(), monster.GetProperty("maximumLevel").GetInt32(), monster.GetProperty("frequency").GetString()))
            .ToList();
        List<(string?, string?, int, int, string?)> expected = [("test-sprite", "測試雪精", 1, 1, "Common"), ("test-wolf", "測試寒狼", 1, 1, "Rare")];
        Assert.Equal(expected, Monsters(plain));
        Assert.Equal(expected, Monsters(plain.GetProperty("subPlaces")[0]));
        Assert.Equal([("test-guardian", "測試守衛", 1, 1, "Common")], Monsters(await PlaceAsync(client, 20)));
    }

    // 測試平原的建議等級是 1～10
    [Fact]
    public async Task World_RecommendedRangeUsesCompleteNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var areas = (await client.GetFromJsonAsync<JsonElement>("/api/world", CancellationToken)).EnumerateArray();

        var recommended = areas.First().GetProperty("places")[0].GetProperty("recommended");
        Assert.Equal((1, 10), (recommended.GetProperty("minimum").GetInt32(), recommended.GetProperty("maximum").GetInt32()));
        Assert.False(recommended.TryGetProperty("min", out _));
    }

    [Fact]
    public async Task World_ListsAreasWithCurrentAndRecommendation()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var areas = (await client.GetFromJsonAsync<JsonElement>("/api/world", CancellationToken)).EnumerateArray().ToList();

        Assert.Equal(["central", "restricted"], areas.Select(area => area.GetProperty("id").GetString()));
        Assert.Equal("測試大陸", areas[0].GetProperty("name").GetString());
        var places = areas[0].GetProperty("places").EnumerateArray().ToList();
        Assert.Equal([1, 2, 20], places.Select(place => place.GetProperty("id").GetInt32()));
        var plain = places[0];
        Assert.Equal("測試平原", plain.GetProperty("name").GetString());
        Assert.True(plain.GetProperty("current").GetBoolean());
        Assert.Equal("Recommended", plain.GetProperty("recommendation").GetString());
        Assert.Equal(1, plain.GetProperty("recommended").GetProperty("minimum").GetInt32());
        Assert.Equal(10, plain.GetProperty("recommended").GetProperty("maximum").GetInt32());
        Assert.Equal(1, plain.GetProperty("subPlaces")[0].GetProperty("index").GetInt32());
        Assert.Equal("甲地", plain.GetProperty("subPlaces")[0].GetProperty("name").GetString());
        Assert.False(places[1].GetProperty("current").GetBoolean());
        Assert.Equal("TooHard", places[1].GetProperty("recommendation").GetString());
        Assert.Empty(places[2].GetProperty("subPlaces").EnumerateArray());
        var restricted = areas[1].GetProperty("places")[0];
        Assert.True(restricted.GetProperty("restricted").GetBoolean());
        Assert.Equal("None", restricted.GetProperty("recommendation").GetString());
    }

    // 把角色放進內容裡沒有的地區 999（模擬營運者移除了地區）
    private static async Task PutInRemovedPlaceAsync(EndlessBattleApiFactory factory, HttpClient client)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
        var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        await characters.UpdateAsync(character! with { PlaceId = 999, SubPlace = null }, CancellationToken);
    }

    // 內容移除了角色所在的地區（999）：時間沒有前進時可以移回存在的地區
    [Fact]
    public async Task Move_LeavesRemovedPlaceWithoutElapsedTime()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await PutInRemovedPlaceAsync(factory, client);

        var response = await MoveAsync(client, 1, 1);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("character");
        Assert.Equal(1, body.GetProperty("placeId").GetInt32());
    }

    // 已移除地區、離線 600 秒：讀角色時送回起始地區 1・甲地
    [Fact]
    public async Task Get_RemovedPlaceReturnsToStartingPlace()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await PutInRemovedPlaceAsync(factory, client);
        factory.Clock.Advance(TimeSpan.FromSeconds(600));

        var response = await client.GetAsync("/api/characters/me", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(1, body.GetProperty("placeId").GetInt32());
        Assert.Equal(1, body.GetProperty("subPlace").GetInt32());
    }

    // 已移除地區、離線 600 秒：推進不打怪、經驗金錢不變，角色存回起始地區
    [Fact]
    public async Task Advance_RemovedPlaceWithElapsedTimeRelocates()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var before = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        await PutInRemovedPlaceAsync(factory, client);
        factory.Clock.Advance(TimeSpan.FromSeconds(600));

        var response = await client.PostAsync("/api/adventure/advance", null, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Empty(body.GetProperty("events").EnumerateArray());
        var character = body.GetProperty("character");
        Assert.Equal(1, character.GetProperty("placeId").GetInt32());
        Assert.Equal(before.GetProperty("experience").GetInt64(), character.GetProperty("experience").GetInt64());
        Assert.Equal(before.GetProperty("money").GetInt64(), character.GetProperty("money").GetInt64());
    }

    // 已移除地區、離線 600 秒：照樣能移到存在的地區
    [Fact]
    public async Task Move_FromRemovedPlaceWithElapsedTime()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await PutInRemovedPlaceAsync(factory, client);
        factory.Clock.Advance(TimeSpan.FromSeconds(600));

        var response = await MoveAsync(client, 2, 3);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("character");
        Assert.Equal(2, body.GetProperty("placeId").GetInt32());
    }

    [Fact]
    public async Task Move_ChangesLocation_AndMeAgrees()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        factory.Clock.Advance(TimeSpan.FromSeconds(20));

        var response = await MoveAsync(client, 2, 3);

        response.EnsureSuccessStatusCode();
        var body = (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("character");
        Assert.Equal(2, body.GetProperty("placeId").GetInt32());
        Assert.Equal("測試洞窟", body.GetProperty("placeName").GetString());
        Assert.Equal(3, body.GetProperty("subPlace").GetInt32());
        Assert.Equal("三洞", body.GetProperty("subPlaceName").GetString());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        foreach (var field in new[] { "placeId", "subPlace", "experience", "healthPoints" })
        {
            Assert.Equal(body.GetProperty(field).GetInt64(), me.GetProperty(field).GetInt64());
        }

        var world = await client.GetFromJsonAsync<JsonElement>("/api/world", CancellationToken);
        Assert.Equal(
            [2],
            world.EnumerateArray().SelectMany(area => area.GetProperty("places").EnumerateArray())
                .Where(place => place.GetProperty("current").GetBoolean())
                .Select(place => place.GetProperty("id").GetInt32()));
    }

    [Fact]
    public async Task Move_Returns400_WithReasons()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var response = await MoveAsync(client, 17, 1);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["RESTRICTED"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(1, me.GetProperty("placeId").GetInt32());
        Assert.Equal(
            HttpStatusCode.BadRequest,
            (await client.PutAsJsonAsync("/api/world/location", new { }, CancellationToken)).StatusCode);
    }

    [Fact]
    public async Task World_ShowsKeysAndPass()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await GiveKeysAsync(factory, client, 2);

        var restricted = await PlaceAsync(client, 17);
        Assert.Equal((2, JsonValueKind.Null), (restricted.GetProperty("keys").GetInt32(), restricted.GetProperty("passExpiresAt").ValueKind));
        var plain = await PlaceAsync(client, 2);
        Assert.Equal((0, JsonValueKind.Null), (plain.GetProperty("keys").GetInt32(), plain.GetProperty("passExpiresAt").ValueKind));

        (await MoveAsync(client, 17, 1)).EnsureSuccessStatusCode();

        restricted = await PlaceAsync(client, 17);
        Assert.Equal(1, restricted.GetProperty("keys").GetInt32());
        Assert.Equal(factory.Clock.UtcNow.AddSeconds(3600), restricted.GetProperty("passExpiresAt").GetDateTimeOffset());
    }

    // 用鑰匙進入禁區；之後的推進回應帶著通行證到期時刻
    [Fact]
    public async Task World_EnterRestrictedWithKey()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await GiveKeysAsync(factory, client, 1);

        var response = await MoveAsync(client, 17, 1);

        response.EnsureSuccessStatusCode();
        var body = (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("character");
        Assert.Equal((17, "測試禁地"), (body.GetProperty("placeId").GetInt32(), body.GetProperty("placeName").GetString()));
        var expiresAt = factory.Clock.UtcNow.AddSeconds(3600);
        factory.Clock.Advance(TimeSpan.FromSeconds(10));
        var advance = await (await client.PostAsync("/api/adventure/advance", null, CancellationToken)).Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(expiresAt, advance.GetProperty("areaPassExpiresAt").GetDateTimeOffset());
        Assert.Equal(0, (await PlaceAsync(client, 17)).GetProperty("keys").GetInt32());
    }

    // 直接改角色狀態：倒下、門檻這些要靠戰鬥才會出現的狀態，這裡跳過
    private static async Task<Character> StoredCharacterAsync(EndlessBattleApiFactory factory, HttpClient client)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
        return (await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken))!;
    }

    private static async Task UpdateCharacterAsync(EndlessBattleApiFactory factory, HttpClient client, Func<Character, Character> change)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
        var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        await characters.UpdateAsync(change(character!), CancellationToken);
    }

    private static async Task<JsonElement> MovedAsync(HttpClient client, int placeId, int? subPlace)
    {
        var response = await MoveAsync(client, placeId, subPlace);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    // 規格 Moving during a wait with nothing new to settle：倒下（HP 0）後的推進先住宿 20 秒；第 8 秒移動，那次結算沒有新事件，
    // 等待還剩 12 秒、不重算，等待事件是存下來的那段住宿
    [Fact]
    public async Task Move_reports_the_wait_left_after_a_defeat()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await UpdateCharacterAsync(factory, client, character => character with { HealthPoints = 0, LastSettledAt = factory.Clock.UtcNow, SavedWait = SavedWait.None });
        factory.Clock.Advance(TimeSpan.FromSeconds(1));
        (await client.PostAsync("/api/adventure/advance", null, CancellationToken)).EnsureSuccessStatusCode();
        factory.Clock.Advance(TimeSpan.FromSeconds(7));

        var body = await MovedAsync(client, 2, 3);

        Assert.Equal(12, body.GetProperty("waitSecondsLeft").GetDouble(), 9);
        var wait = body.GetProperty("waitEvent");
        Assert.Equal("rest", wait.GetProperty("type").GetString());
        Assert.True(wait.GetProperty("defeated").GetBoolean());
        Assert.Equal(20, wait.GetProperty("waitSeconds").GetDouble());
        Assert.Equal(2, body.GetProperty("character").GetProperty("placeId").GetInt32());
        factory.Clock.Advance(TimeSpan.FromSeconds(11));
        var advance = await (await client.PostAsync("/api/adventure/advance", null, CancellationToken)).Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Empty(advance.GetProperty("events").EnumerateArray());
    }

    // HP 1、力量智力 1、不看 HP 門檻、不逃跑：移動那次結算的第一場（沒在看、第 0 秒開打）被打倒，住宿跟那場一起結算；
    // 回應沒有事件，帶那段住宿與剩下的秒數：結算點＝倒下的時刻＋20 秒（那場整場結算，倒下在第 0 秒之後），剩下的秒數＝結算點－移動的時刻
    [Fact]
    public async Task Move_reports_the_rest_of_a_fight_it_settled()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var start = factory.Clock.UtcNow;
        await UpdateCharacterAsync(factory, client, character => character with
        {
            HealthPoints = 1,
            Base = character.Base with { Strength = 1, Intelligence = 1 },
            LastSettledAt = start,
            SavedWait = SavedWait.None,
            Settings = character.Settings with { RestHealthPointsPercent = AdventureSettings.Skip, EscapeHealthPointsPercent = 0 },
        });
        factory.Clock.Advance(TimeSpan.FromSeconds(1));

        var body = await MovedAsync(client, 2, 3);

        var wait = body.GetProperty("waitEvent");
        Assert.Equal("rest", wait.GetProperty("type").GetString());
        Assert.True(wait.GetProperty("defeated").GetBoolean());
        Assert.Equal(20, wait.GetProperty("waitSeconds").GetDouble());
        var settledAt = (await StoredCharacterAsync(factory, client)).LastSettledAt;
        Assert.True(settledAt > start.AddSeconds(20));
        Assert.Equal((settledAt - factory.Clock.UtcNow).TotalSeconds, body.GetProperty("waitSecondsLeft").GetDouble(), 6);
    }

    // 剛建好的角色還沒推進過：沒有等待
    [Fact]
    public async Task Move_reports_no_wait_when_none_is_left()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var body = await MovedAsync(client, 2, 3);

        Assert.Equal(0, body.GetProperty("waitSecondsLeft").GetDouble());
        Assert.Equal(JsonValueKind.Null, body.GetProperty("waitEvent").ValueKind);
    }

    [Fact]
    public async Task World_RequiresAuthentication()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/world", CancellationToken)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await MoveAsync(client, 2, 1)).StatusCode);
    }

    [Fact]
    public async Task World_Returns404_WhenNoCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync("/api/world", CancellationToken)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await MoveAsync(client, 2, 1)).StatusCode);
    }
}
