using System.Text.Json.Nodes;
using EndlessBattle.Application.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// 規格 public-game-data「Public monster data for the information page」
public class InfoMonsterServiceTests
{
    // 規格「Rows that start at different star levels」：等級範圍只算那個星數遇得到的列
    [Fact]
    public void Levels_only_count_the_rows_met_at_the_star_level()
    {
        var content = EditedTestContent.Load(
            EditedTestContent.Central(area => area["stars"] = JsonNode.Parse(
                """
                [
                  { "levelBonus": 0, "experienceMultiplier": 1 },
                  { "levelBonus": 0, "experienceMultiplier": 1, "liberation": { "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1 }] } }
                ]
                """)),
            ("encounters.json", file =>
            {
                var rows = file["encounters"]!.AsArray();
                foreach (var row in rows.Where(row => row!["monsterId"]!.GetValue<string>() == "test-wolf").ToList())
                {
                    rows.Remove(row);
                }

                rows.Add(JsonNode.Parse("""{ "placeId": 1, "subPlace": 1, "monsterId": "test-wolf", "minimumLevel": 2, "maximumLevel": 4 }"""));
                rows.Add(JsonNode.Parse("""{ "placeId": 1, "subPlace": 2, "monsterId": "test-wolf", "minimumLevel": 8, "maximumLevel": 9, "minimumStars": 2 }"""));
            }));

        var wolf = new InfoMonsterService(content).GetAll().Monsters.Single(monster => monster.Monster.Id == "test-wolf");

        Assert.Equal([new InfoStarLevelsView(1, 2, 4), new InfoStarLevelsView(2, 2, 9)], wolf.Stars.Select(star => star.Levels));
    }
}
