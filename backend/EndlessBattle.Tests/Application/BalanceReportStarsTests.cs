using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Balance;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// 規格 region-liberation「The balance report fights at one star」
public class BalanceReportStarsTests
{
    private static string Report(JsonGameContent content) =>
        JsonSerializer.Serialize(new BalanceReportService().Build(new ReportContent(content), new BalanceReportOptions(DuelsPerMonster: 5)));

    private static JsonNode PlainWolf(JsonNode encounters) => encounters["encounters"]!.AsArray()
        .First(row => row!["placeId"]!.GetValue<int>() == 1 && row["monsterId"]!.GetValue<string>() == "test-wolf")!;

    // 「Stars in the content do not change the report」：每個大區加第 2 星、寒狼在測試平原的一列要兩星，
    // 報告跟沒有星數、也沒有那一列的內容一模一樣
    [Fact]
    public void Stars_in_the_content_do_not_change_the_report()
    {
        var withoutTheRow = EditedTestContent.Load(("encounters.json", file => file["encounters"]!.AsArray().Remove(PlainWolf(file))));
        var withStars = EditedTestContent.Load(
            ("world.json", world =>
            {
                foreach (var area in world["areas"]!.AsArray())
                {
                    var monsterId = area!["id"]!.GetValue<string>() == "central" ? "test-guardian" : "test-wraith";
                    area["stars"] = JsonNode.Parse($$"""
                        [
                          { "levelBonus": 0, "experienceMultiplier": 1 },
                          { "levelBonus": 12, "experienceMultiplier": 1.2, "liberation": { "title": "解放", "kills": [{ "monsterId": "{{monsterId}}", "count": 1 }] } }
                        ]
                        """);
                }
            }),
            ("encounters.json", file => PlainWolf(file)["minimumStars"] = 2));

        Assert.Equal(Report(withoutTheRow), Report(withStars));
        Assert.NotEqual(Report(TestGameContent.Instance), Report(withStars));
    }
}
