using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 public-game-data「Public rule data for the information page」
public class InfoGuideEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<JsonElement> GuideAsync(params (string File, Action<JsonNode> Edit)[] edits)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = EditedTestContent.Load(edits) };
        return await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/info/guide", CancellationToken);
    }

    private static void AssertJson(string expected, JsonElement actual) =>
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(expected), JsonNode.Parse(actual.GetRawText())), actual.GetRawText());

    [Fact]
    public async Task Info_guide_is_readable_without_a_token()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().GetAsync("/api/public/info/guide", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["areaStars", "inn", "mercenaries", "proficiencyLevelTotals"], data.EnumerateObject().Select(field => field.Name));
    }

    // 規格「Star levels of the public areas」：大區自己的經驗倍率不乘進去，hidden 不公開
    [Fact]
    public async Task Star_levels_of_the_public_areas()
    {
        var data = await GuideAsync(EditedTestContent.HiddenArea, EditedTestContent.Central(area =>
        {
            area["experienceMultiplier"] = 2;
            area["stars"] = JsonNode.Parse("""
                [
                  { "levelBonus": 0, "experienceMultiplier": 1 },
                  {
                    "levelBonus": 12,
                    "experienceMultiplier": 1.2,
                    "liberation": { "title": "解放", "kills": [{ "monsterId": "test-guardian", "count": 30 }, { "monsterId": "test-sprite", "count": 5 }] }
                  }
                ]
                """);
        }));

        AssertJson(
            """
            [{
              "areaId": "central",
              "areaName": "測試大陸",
              "stars": [
                { "stars": 1, "levelBonus": 0, "experienceMultiplier": 1, "liberationKills": null },
                { "stars": 2, "levelBonus": 12, "experienceMultiplier": 1.2, "liberationKills": 35 }
              ]
            }]
            """,
            data.GetProperty("areaStars"));
    }

    // 規格「Inn rooms carry the price per level」
    [Fact]
    public async Task Inn_rooms_carry_the_price_per_level()
    {
        var data = await GuideAsync(("inn.json", inn =>
        {
            (inn["seconds"], inn["pricePerLevel"]) = (28800, 50);
            inn["rooms"] = JsonNode.Parse("""
                [
                  { "id": "apprentice-loft", "name": "學徒閣樓", "kind": "Experience", "multiplier": 1.1, "priceRate": 2 },
                  { "id": "fighters-bunk", "name": "鬥士通鋪", "kind": "Attack", "multiplier": 1.05, "priceRate": 1 }
                ]
                """);
        }));

        AssertJson(
            """
            {
              "seconds": 28800,
              "rooms": [
                { "name": "學徒閣樓", "kind": "Experience", "multiplier": 1.1, "pricePerLevel": 100 },
                { "name": "鬥士通鋪", "kind": "Attack", "multiplier": 1.05, "pricePerLevel": 50 }
              ]
            }
            """,
            data.GetProperty("inn"));
    }

    // 規格「Mercenaries」
    [Fact]
    public async Task Mercenaries()
    {
        var data = await GuideAsync(("mercenaries.json", file =>
        {
            var mercenary = file["mercenaries"]![0]!;
            (mercenary["name"], mercenary["fights"], mercenary["deathCost"]) = ("F級傭兵", 850, 5);
            (mercenary["experiencePercent"], mercenary["moneyPercent"], mercenary["dropPercent"]) = (65, 30, 30);
        }));

        AssertJson(
            """{ "name": "F級傭兵", "fights": 850, "experiencePercent": 65, "moneyPercent": 30, "dropPercent": 30, "deathCost": 5 }""",
            data.GetProperty("mercenaries")[0]);
        Assert.Equal(2, data.GetProperty("mercenaries").GetArrayLength());
    }

    // 規格「Proficiency totals」的例子表
    [Theory]
    [InlineData(1600, "[100, 300, 700, 1500, 3100]")]
    [InlineData(2000, "null")]
    public async Task Proficiency_totals(int lastCostOfOneJob, string expected)
    {
        var data = await GuideAsync(("jobs.json", file =>
        {
            var jobs = file["jobs"]!.AsArray();
            foreach (var job in jobs)
            {
                job!["proficiencyLevelCosts"] = new JsonArray(100, 200, 400, 800, 1600);
            }

            jobs[^1]!["proficiencyLevelCosts"]![4] = lastCostOfOneJob;
        }));

        AssertJson(expected, data.GetProperty("proficiencyLevelTotals"));
    }
}
