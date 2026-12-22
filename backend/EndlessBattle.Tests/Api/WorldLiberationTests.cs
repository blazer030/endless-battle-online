using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 region-liberation「The world reports the stars of each area」的 liberation；怪物與大區見 StarWorld。
// 測試大陸第 2 星：30 隻測試雪精（第一個遇得到的地點是測試平原）、5 個測試礦石
public class WorldLiberationTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static readonly JsonGameContent Content = StarWorld.With(
        StarWorld.Liberation(
            "central", 2, """{ "title": "解放測試大陸・2 星", "kills": [{ "monsterId": "test-sprite", "count": 30 }], "deliver": [{ "itemId": "test-ore", "quantity": 5 }] }"""),
        StarWorld.Liberation(
            "central", 3, """{ "title": "解放測試大陸・3 星", "kills": [{ "monsterId": "test-guardian", "count": 30, "minimumMonsterLevel": 13 }] }"""),
        ("world.json", world => world["areas"]!.AsArray().Single(area => area!["id"]!.GetValue<string>() == "restricted")!.AsObject().Remove("stars")));

    private async Task<List<JsonElement>> WorldAsync(int ore, params AreaStars[] stars)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddMinutes(-10), stars);
        await StarWorld.GiveAsync(factory, client, "test-ore", ore);
        return (await client.GetFromJsonAsync<JsonElement>("/api/world", CancellationToken)).EnumerateArray().ToList();
    }

    private static JsonElement Liberation(IEnumerable<JsonElement> world, string areaId) =>
        world.Single(area => area.GetProperty("id").GetString() == areaId).GetProperty("liberation");

    // 「The liberation mission of the next star with its progress」。progress 為 null：什麼都沒存；角色有還沒結算的時間，讀清單不結算
    [Theory]
    [InlineData(null, 0, 0, false)]
    [InlineData(12, 7, 12, false)]
    [InlineData(30, 4, 30, false)]
    [InlineData(30, 5, 30, true)]
    [InlineData(31, 5, 30, true)]
    public async Task The_next_star_is_reported_with_its_progress(int? stored, int ore, int progress, bool ready)
    {
        var liberation = Liberation(await WorldAsync(ore, stored is { } kills ? [new AreaStars("central", 1, 1, [kills])] : []), "central");

        Assert.Equal((2, "解放測試大陸・2 星", ready), (liberation.GetProperty("stars").GetInt32(), liberation.GetProperty("title").GetString(), liberation.GetProperty("ready").GetBoolean()));
        var kill = Assert.Single(liberation.GetProperty("kills").EnumerateArray());
        Assert.Equal(
            ("test-sprite", "測試雪精", 30, "測試平原", progress),
            (kill.GetProperty("monsterId").GetString(), kill.GetProperty("monsterName").GetString(), kill.GetProperty("count").GetInt32(),
                kill.GetProperty("placeName").GetString(), kill.GetProperty("progress").GetInt32()));
        Assert.Equal(JsonValueKind.Null, kill.GetProperty("minimumMonsterLevel").ValueKind);
        var delivery = Assert.Single(liberation.GetProperty("deliver").EnumerateArray());
        Assert.Equal(
            ("test-ore", "測試礦石", 5, ore),
            (delivery.GetProperty("itemId").GetString(), delivery.GetProperty("itemName").GetString(), delivery.GetProperty("quantity").GetInt32(), delivery.GetProperty("owned").GetInt32()));
    }

    // 有最低等級、沒有繳交；地點看解放到幾星，不看目前選幾星
    [Fact]
    public async Task The_minimum_level_is_reported()
    {
        var liberation = Liberation(await WorldAsync(0, new AreaStars("central", 2, 1, [30])), "central");

        Assert.Equal(3, liberation.GetProperty("stars").GetInt32());
        var kill = Assert.Single(liberation.GetProperty("kills").EnumerateArray());
        Assert.Equal((13, "測試神廟"), (kill.GetProperty("minimumMonsterLevel").GetInt32(), kill.GetProperty("placeName").GetString()));
        Assert.Empty(liberation.GetProperty("deliver").EnumerateArray());
        Assert.True(liberation.GetProperty("ready").GetBoolean());
    }

    // 「Every star is liberated」「An area with one star」
    [Fact]
    public async Task An_area_with_nothing_left_has_no_liberation()
    {
        var world = await WorldAsync(0, new AreaStars("central", 5, 1, []));

        Assert.Equal(JsonValueKind.Null, Liberation(world, "central").ValueKind);
        Assert.Equal(JsonValueKind.Null, Liberation(world, "restricted").ValueKind);
    }
}
