using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Mercenaries;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 region-liberation「The liberation mission of the next star is always in progress」；怪物與大區見 StarWorld。
// 測試大陸（central）解放第 2 星要打倒 300 隻測試守衛
public class LiberationProgressTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static readonly JsonGameContent Content = StarWorld.With(
        StarWorld.Liberation("central", 2, """{ "title": "解放測試大陸・2 星", "kills": [{ "monsterId": "test-guardian", "count": 300 }] }"""));

    private static async Task<IReadOnlyList<int>> ProgressAsync(EndlessBattleApiFactory factory, HttpClient client, string areaId = "central") =>
        (await StarWorld.StoredStarsAsync(factory, client, areaId)).LiberationProgress;

    private static List<JsonElement> LiberationEvents(JsonElement body) => body.GetProperty("events").EnumerateArray()
        .Where(battleEvent => battleEvent.GetProperty("type").GetString() == "mission" && battleEvent.GetProperty("missionId").GetString() == "liberation:central")
        .ToList();

    private static async Task<List<string?>> MissionIdsAsync(HttpClient client, params string[] lists)
    {
        var board = await client.GetFromJsonAsync<JsonElement>("/api/missions", CancellationToken);
        return lists.SelectMany(list => board.GetProperty(list).EnumerateArray()).Select(mission => mission.GetProperty("id").GetString()).ToList();
    }

    // 「Kills count in any place of the area and for the mercenary」：測試神廟不是這個大區的第一個地點
    [Fact]
    public async Task Kills_of_the_character_and_the_mercenary_count()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var now = factory.Clock.UtcNow;
        var client = await StarWorld.CreateClientInTempleAsync(factory, now.AddMinutes(-10), new AreaStars("central", 1, 1, [10]));
        var character = await StarWorld.StoredCharacterAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<IMercenaryRepository>().AddAsync(
                character.Id, new MercenaryContract("test-honour-mercenary", "阿傭", 5, PlaceId: 20, NextFightAt: now.AddMinutes(-9), HiredAt: now.AddDays(-1)), CancellationToken);
        }

        var body = await StarWorld.OfflineAsync(client);

        var characterWins = body.GetProperty("summary").GetProperty("wins").GetInt32();
        var mercenaryWins = body.GetProperty("mercenary").GetProperty("wins").GetInt32();
        Assert.True(characterWins > 0 && mercenaryWins > 0);
        Assert.Equal([10 + characterWins + mercenaryWins], await ProgressAsync(factory, client));
        Assert.Equal(characterWins, body.GetProperty("summary").GetProperty("missionKills").GetInt32());
        var listed = Assert.Single(body.GetProperty("offline").GetProperty("missions").EnumerateArray());
        Assert.Equal(
            ("liberation:central", "解放測試大陸・2 星", 10 + characterWins + mercenaryWins, 300),
            (listed.GetProperty("missionId").GetString(), listed.GetProperty("title").GetString(), listed.GetProperty("progress").GetInt32(), listed.GetProperty("required").GetInt32()));
    }

    // 看著時每一勝有一個任務進度事件；其他欄位（目前星數）不動
    [Fact]
    public async Task Each_watched_win_reports_the_progress()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("central", 1, 1, [10]));

        for (var win = 1; win <= 3; win++)
        {
            var body = await AdventureEndpointsTests.AdvanceAsync(client);
            var progress = Assert.Single(LiberationEvents(body));
            Assert.Equal((10 + win, 300, "解放測試大陸・2 星"), (progress.GetProperty("progress").GetInt32(), progress.GetProperty("required").GetInt32(), progress.GetProperty("title").GetString()));
            Assert.False(progress.GetProperty("completed").GetBoolean());
            factory.Clock.Advance(TimeSpan.FromSeconds(body.GetProperty("waitSecondsLeft").GetDouble()));
        }

        var stored = await StarWorld.StoredStarsAsync(factory, client, "central");
        Assert.Equal((1, 1), (stored.Unlocked, stored.Selected));
    }

    // 「A new character is already on the second star's mission」：沒接取、沒有紀錄也在累計，而且不在任務板上
    [Fact]
    public async Task A_new_character_makes_progress_without_accepting_anything()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);

        Assert.Single(LiberationEvents(await AdventureEndpointsTests.AdvanceAsync(client)));

        Assert.Equal([1], await ProgressAsync(factory, client));
        Assert.DoesNotContain(await MissionIdsAsync(client, "available", "active", "completed"), id => id!.StartsWith("liberation:", StringComparison.Ordinal));
    }

    // 「A full hand of missions does not matter」
    [Fact]
    public async Task A_full_hand_of_missions_does_not_matter()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);
        string[] hand = ["test-hunt", "test-delivery", "test-sprite-bounty"];
        foreach (var missionId in hand)
        {
            (await client.PostAsJsonAsync("/api/missions/accept", new { missionId }, CancellationToken)).EnsureSuccessStatusCode();
        }

        await AdventureEndpointsTests.AdvanceAsync(client);

        Assert.Equal([1], await ProgressAsync(factory, client));
        Assert.Equal(hand.Order(), (await MissionIdsAsync(client, "active")).Order());
    }

    // 「Kills in another area do not count」：測試守衛也出現在測試禁地
    [Fact]
    public async Task Kills_in_another_area_do_not_count()
    {
        await using var factory = new EndlessBattleApiFactory(database)
        {
            Content = StarWorld.With(
                StarWorld.Liberation("central", 2, """{ "title": "解放", "kills": [{ "monsterId": "test-guardian", "count": 300 }] }"""),
                StarWorld.Liberation("restricted", 2, """{ "title": "解放", "kills": [{ "monsterId": "test-guardian", "count": 300 }] }"""),
                ("encounters.json", file => file["encounters"]!.AsArray().Add(
                    JsonNode.Parse("""{ "placeId": 17, "subPlace": 1, "monsterId": "test-guardian", "minimumLevel": 1, "maximumLevel": 1 }""")))),
        };
        var client = await StarWorld.CreateClientAsync(factory, placeId: 17, subPlace: 1, factory.Clock.UtcNow.AddMinutes(-10), new AreaStars("central", 1, 1, [10]));

        var body = await StarWorld.OfflineAsync(client);

        Assert.Equal([10], await ProgressAsync(factory, client));
        Assert.True(Assert.Single(await ProgressAsync(factory, client, "restricted")) > 0);
        Assert.Equal("liberation:restricted", Assert.Single(body.GetProperty("offline").GetProperty("missions").EnumerateArray()).GetProperty("missionId").GetString());
    }

    // 「A minimum monster level」：第 3 星要 Lv 13 以上；解放到 2 星，選 1 星遇到的是 1 級、選 2 星是 13 級
    [Theory]
    [InlineData(1, 0)]
    [InlineData(2, 1)]
    public async Task The_level_includes_the_bonus_of_the_selected_stars(int selected, int counted)
    {
        await using var factory = new EndlessBattleApiFactory(database)
        {
            Content = StarWorld.With(StarWorld.Liberation(
                "central", 3, """{ "title": "解放", "kills": [{ "monsterId": "test-guardian", "count": 5, "minimumMonsterLevel": 13 }] }""")),
        };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("central", 2, selected, [0]));

        var body = await AdventureEndpointsTests.AdvanceAsync(client);

        Assert.Equal(1, body.GetProperty("summary").GetProperty("wins").GetInt32());
        Assert.Equal(counted, LiberationEvents(body).Count);
        Assert.Equal([counted], await ProgressAsync(factory, client));
    }

    // 「The last kill reports the targets as met」
    [Fact]
    public async Task The_last_kill_reports_the_targets_as_met()
    {
        await using var factory = new EndlessBattleApiFactory(database)
        {
            Content = StarWorld.With(StarWorld.Liberation(
                "central", 2, """{ "title": "解放", "kills": [{ "monsterId": "test-guardian", "count": 30 }], "deliver": [{ "itemId": "test-ore", "quantity": 5 }] }""")),
        };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("central", 1, 1, [29]));

        var body = await AdventureEndpointsTests.AdvanceAsync(client);
        var last = Assert.Single(LiberationEvents(body));

        Assert.Equal((30, 30), (last.GetProperty("progress").GetInt32(), last.GetProperty("required").GetInt32()));
        Assert.True(last.GetProperty("completed").GetBoolean());
        Assert.True(last.GetProperty("requiresDelivery").GetBoolean());
        Assert.False(last.GetProperty("skillTooLow").GetBoolean());
        factory.Clock.Advance(TimeSpan.FromSeconds(body.GetProperty("waitSecondsLeft").GetDouble()));
        var after = await AdventureEndpointsTests.AdvanceAsync(client);
        Assert.Equal(1, after.GetProperty("summary").GetProperty("wins").GetInt32());
        Assert.Empty(LiberationEvents(after));
        Assert.Equal([30], await ProgressAsync(factory, client));
    }
}
