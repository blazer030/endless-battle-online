using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 region-liberation「The world reports the stars of each area」、monster-encounters「The lists follow the selected stars」：
// 測試大陸五顆星；測試神廟（20，不分區、建議 30～40）有 test-guardian 3～4 級，與兩星才出現的 test-sprite 9 級
public class WorldStarsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static readonly JsonGameContent Content = EditedTestContent.Load(
        EditedTestContent.Central(area => area["stars"] = new JsonArray(new[] { (0, 1), (12, 1.2), (26, 1.4), (43, 1.7), (63, 2) }.Select((star, index) =>
        {
            var node = new JsonObject { ["levelBonus"] = star.Item1, ["experienceMultiplier"] = star.Item2 };
            if (index > 0)
            {
                node["liberation"] = JsonNode.Parse("""{ "title": "解放", "kills": [{ "monsterId": "test-guardian", "count": 1 }] }""");
            }

            return (JsonNode?)node;
        }).ToArray())),
        ("encounters.json", file =>
        {
            var rows = file["encounters"]!.AsArray();
            var guardian = rows.Single(row => row!["monsterId"]!.GetValue<string>() == "test-guardian")!;
            (guardian["minimumLevel"], guardian["maximumLevel"]) = (3, 4);
            rows.Add(JsonNode.Parse("""{ "placeId": 20, "monsterId": "test-sprite", "minimumLevel": 9, "maximumLevel": 9, "minimumStars": 2 }"""));
        }));

    private async Task<List<JsonElement>> WorldAsync(params AreaStars[] stars)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = Content };
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using (var scope = factory.Services.CreateScope())
        {
            var character = (await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
                .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken))!;
            foreach (var row in stars)
            {
                await scope.ServiceProvider.GetRequiredService<IAreaStarsRepository>().SaveAsync(character.Id, row, CancellationToken);
            }
        }

        return (await client.GetFromJsonAsync<JsonElement>("/api/world", CancellationToken)).EnumerateArray().ToList();
    }

    private static JsonElement Area(IEnumerable<JsonElement> world, string areaId) => world.Single(area => area.GetProperty("id").GetString() == areaId);

    private static JsonElement Temple(IEnumerable<JsonElement> world) =>
        Area(world, "central").GetProperty("places").EnumerateArray().Single(place => place.GetProperty("id").GetInt32() == 20);

    private static List<(int Stars, int LevelBonus, double ExperienceMultiplier)> Levels(JsonElement area) =>
        area.GetProperty("stars").GetProperty("levels").EnumerateArray()
            .Select(level => (level.GetProperty("stars").GetInt32(), level.GetProperty("levelBonus").GetInt32(), level.GetProperty("experienceMultiplier").GetDouble()))
            .ToList();

    private static List<(string?, int, int, string?)> Monsters(JsonElement place) =>
        place.GetProperty("monsters").EnumerateArray()
            .Select(monster => (monster.GetProperty("monsterId").GetString(), monster.GetProperty("minimumLevel").GetInt32(),
                monster.GetProperty("maximumLevel").GetInt32(), monster.GetProperty("frequency").GetString()))
            .ToList();

    // 「An area with five stars and two liberated」
    [Fact]
    public async Task An_area_reports_its_stars()
    {
        var area = Area(await WorldAsync(new AreaStars("central", 2, 1, [])), "central");

        Assert.Equal((1, 2), (area.GetProperty("stars").GetProperty("selected").GetInt32(), area.GetProperty("stars").GetProperty("unlocked").GetInt32()));
        Assert.Equal([(1, 0, 1), (2, 12, 1.2), (3, 26, 1.4), (4, 43, 1.7), (5, 63, 2)], Levels(area));
    }

    // 「An area with one star」「A new character starts at one star」
    [Fact]
    public async Task An_area_without_stars_reports_one()
    {
        var world = await WorldAsync();

        Assert.All(world, area => Assert.Equal(
            (1, 1), (area.GetProperty("stars").GetProperty("selected").GetInt32(), area.GetProperty("stars").GetProperty("unlocked").GetInt32())));
        Assert.Equal([(1, 0, 1)], Levels(Area(world, "restricted")));
    }

    // 怪物清單、建議等級與標籤都照目前選的星數，不看解放到幾星
    [Fact]
    public async Task Places_follow_the_selected_stars()
    {
        var oneStar = Temple(await WorldAsync(new AreaStars("central", 5, 1, [])));
        var twoStars = Temple(await WorldAsync(new AreaStars("central", 5, 2, [])));

        Assert.Equal([("test-guardian", 3, 4, "Common")], Monsters(oneStar));
        Assert.Equal([("test-guardian", 15, 16, "Common"), ("test-sprite", 21, 21, "Common")], Monsters(twoStars));
        Assert.Equal((30, 40), Recommended(oneStar));
        Assert.Equal((42, 52), Recommended(twoStars));

        static (int, int) Recommended(JsonElement place) =>
            (place.GetProperty("recommended").GetProperty("minimum").GetInt32(), place.GetProperty("recommended").GetProperty("maximum").GetInt32());
    }

    // 分區的清單也加級；一星大區的地點不受影響
    [Fact]
    public async Task Sub_places_follow_the_selected_stars()
    {
        var world = await WorldAsync(new AreaStars("central", 2, 2, []));

        var plain = Area(world, "central").GetProperty("places").EnumerateArray().Single(place => place.GetProperty("id").GetInt32() == 1);
        Assert.Equal([("test-sprite", 13, 13, "Common"), ("test-wolf", 13, 13, "Rare")], Monsters(plain.GetProperty("subPlaces")[0]));
        Assert.Equal([("test-wraith", 1, 1, "Common")], Monsters(Area(world, "restricted").GetProperty("places")[0]));
    }

    // 標籤用平移後的範圍比：建議 1～10 的地點在一星時 1 級剛好，兩星（13～22）時太難
    [Fact]
    public async Task The_label_follows_the_selected_stars()
    {
        static string? Label(IEnumerable<JsonElement> world) => Area(world, "central").GetProperty("places").EnumerateArray()
            .Single(place => place.GetProperty("id").GetInt32() == 1).GetProperty("recommendation").GetString();

        Assert.Equal("Recommended", Label(await WorldAsync()));
        Assert.Equal("TooHard", Label(await WorldAsync(new AreaStars("central", 2, 2, []))));
    }
}
