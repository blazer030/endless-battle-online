using System.Text.Json.Nodes;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 規格 region-liberation「A star after the first defines its liberation mission」：解放任務的形狀
public class LiberationDefinitionTests
{
    private const string Valid = """{ "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1 }] }""";

    // 測試大陸三顆星，各星的 liberation；null 是不寫
    private static (string, Action<JsonNode>) CentralWith(params string?[] liberations) => EditedTestContent.Central(area =>
    {
        (int LevelBonus, double Multiplier)[] stars = [(0, 1), (12, 1.2), (26, 1.4)];
        area["stars"] = new JsonArray(stars.Select((star, index) =>
        {
            var node = new JsonObject { ["levelBonus"] = star.LevelBonus, ["experienceMultiplier"] = star.Multiplier };
            if (liberations[index] is { } liberation)
            {
                node["liberation"] = JsonNode.Parse(liberation);
            }

            return (JsonNode?)node;
        }).ToArray());
    });

    // 規格「A liberation mission with a kill target and a delivery」
    [Fact]
    public void A_mission_with_a_kill_target_and_a_delivery_is_read()
    {
        var content = EditedTestContent.Load(CentralWith(
            null,
            """{ "title": "解放測試大陸・2 星", "kills": [{ "monsterId": "test-sprite", "count": 30 }], "deliver": [{ "itemId": "test-ore", "quantity": 5 }] }""",
            Valid));

        var stars = content.GetArea("central").Stars;
        Assert.Null(stars[0].Liberation);
        var mission = stars[1].Liberation!;
        Assert.Equal("解放測試大陸・2 星", mission.Title);
        Assert.Equal([new LiberationKill("test-sprite", 30)], mission.Kills);
        Assert.Equal([new ItemQuantity("test-ore", 5)], mission.Deliver);
    }

    // 沒寫的清單是空的；擊殺目標可以有最低等級
    [Fact]
    public void A_missing_list_is_empty()
    {
        var stars = EditedTestContent.Load(CentralWith(
            null,
            """{ "title": "解放", "deliver": [{ "itemId": "test-ore", "quantity": 5 }] }""",
            """{ "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1, "minimumMonsterLevel": 13 }] }""")).GetArea("central").Stars;

        Assert.Empty(stars[1].Liberation!.Kills);
        Assert.Empty(stars[2].Liberation!.Deliver);
        Assert.Equal(13, Assert.Single(stars[2].Liberation!.Kills).MinimumMonsterLevel);
    }

    [Fact]
    public void The_first_star_with_a_mission_is_rejected()
    {
        var message = EditedTestContent.Rejected(CentralWith(Valid, Valid, Valid)).Message;

        Assert.Contains("central 第 1 星", message);
        Assert.Contains("liberation", message);
    }

    [Fact]
    public void A_later_star_without_a_mission_is_rejected()
    {
        var message = EditedTestContent.Rejected(CentralWith(null, Valid, null)).Message;

        Assert.Contains("central 第 3 星", message);
        Assert.Contains("liberation", message);
    }

    // 規格「Broken liberation missions are rejected」裡形狀不對的列，加上最低等級與重複的繳交道具
    [Theory]
    [InlineData("""{ "title": "", "kills": [{ "monsterId": "test-sprite", "count": 1 }] }""", "title")]
    [InlineData("""{ "title": " ", "kills": [{ "monsterId": "test-sprite", "count": 1 }] }""", "title")]
    [InlineData("""{ "kills": [{ "monsterId": "test-sprite", "count": 1 }] }""", "title")]
    [InlineData("""{ "title": "解放" }""", "kills")]
    [InlineData("""{ "title": "解放", "kills": [], "deliver": [] }""", "kills")]
    [InlineData("""{ "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 0 }] }""", "count")]
    [InlineData("""{ "title": "解放", "kills": [{ "monsterId": "test-sprite" }] }""", "count")]
    [InlineData("""{ "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1, "minimumMonsterLevel": 0 }] }""", "minimumMonsterLevel")]
    [InlineData("""{ "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1 }, { "monsterId": "test-sprite", "count": 2 }] }""", "test-sprite 重複")]
    [InlineData("""{ "title": "解放", "deliver": [{ "itemId": "test-ore", "quantity": 0 }] }""", "quantity")]
    [InlineData("""{ "title": "解放", "deliver": [{ "itemId": "test-ore", "quantity": 1 }, { "itemId": "test-ore", "quantity": 2 }] }""", "test-ore 重複")]
    public void A_broken_mission_is_rejected(string liberation, string named)
    {
        var message = EditedTestContent.Rejected(CentralWith(null, liberation, Valid)).Message;

        Assert.Contains("central 第 2 星", message);
        Assert.Contains(named, message);
    }

    [Fact]
    public void A_mission_id_beginning_with_the_liberation_prefix_is_rejected()
    {
        var message = EditedTestContent.Rejected(("missions.json", file => file["missions"]!.AsArray()
            .Single(mission => mission!["id"]!.GetValue<string>() == "test-stone-reward")!["id"] = "liberation:x")).Message;

        Assert.Contains("liberation:x", message);
        Assert.Contains("liberation: 開頭", message);
    }
}
