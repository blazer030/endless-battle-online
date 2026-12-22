using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 規格 region-liberation「A star after the first defines its liberation mission」：目標要存在，而且前一星就打得到。
// 照規格例子的大區：三顆星加級 0、12、26；test-sprite 一星的列等級 3～5，test-guardian 只有三星才出現的列，test-wraith 只在別的大區
public class LiberationTargetsContentTests
{
    private const string Valid = """{ "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1 }] }""";

    private static string Kill(string monsterId, int? minimumMonsterLevel = null) =>
        $$"""{ "title": "解放", "kills": [{ "monsterId": "{{monsterId}}", "count": 1{{(minimumMonsterLevel is { } level ? $", \"minimumMonsterLevel\": {level}" : "")}} }] }""";

    private static (string, Action<JsonNode>)[] World(string second, string third) =>
    [
        EditedTestContent.Central(area => area["stars"] = JsonNode.Parse($$"""
            [
              { "levelBonus": 0, "experienceMultiplier": 1 },
              { "levelBonus": 12, "experienceMultiplier": 1.2, "liberation": {{second}} },
              { "levelBonus": 26, "experienceMultiplier": 1.4, "liberation": {{third}} }
            ]
            """)),
        ("encounters.json", file =>
        {
            var rows = file["encounters"]!.AsArray();
            foreach (var row in rows.Where(row => row!["monsterId"]!.GetValue<string>() == "test-sprite"))
            {
                row!["minimumLevel"] = 3;
                row["maximumLevel"] = 5;
            }

            rows.Single(row => row!["monsterId"]!.GetValue<string>() == "test-guardian")!["minimumStars"] = 3;
            rows.Add(JsonNode.Parse("""{ "placeId": 20, "monsterId": "test-bat", "minimumLevel": 1, "maximumLevel": 1 }"""));
        }),
    ];

    // 規格「Broken liberation missions are rejected」後半的列；三星才出現的怪在第 2 星的任務也不行
    [Theory]
    [InlineData(2, "test-404", null, "不存在的怪物")]
    [InlineData(2, "test-sprite-chief", null, "任務怪")]
    [InlineData(2, "test-wraith", null, "遇不到")]
    [InlineData(2, "test-guardian", null, "遇不到")]
    [InlineData(3, "test-guardian", null, "遇不到")]
    [InlineData(3, "test-sprite", 18, "遇不到")]
    [InlineData(2, "test-sprite", 6, "遇不到")]
    public void A_kill_target_that_cannot_be_met_is_rejected(int star, string monsterId, int? minimumMonsterLevel, string named)
    {
        var liberation = Kill(monsterId, minimumMonsterLevel);

        var message = EditedTestContent.Rejected(star == 2 ? World(liberation, Valid) : World(Valid, liberation)).Message;

        Assert.Contains($"central 第 {star} 星", message);
        Assert.Contains(monsterId, message);
        Assert.Contains(named, message);
    }

    [Theory]
    [InlineData("""{ "title": "解放", "deliver": [{ "itemId": "test-404", "quantity": 1 }] }""")]
    [InlineData("""{ "title": "解放", "deliver": [{ "quantity": 1 }] }""")]
    public void A_delivery_of_an_item_that_does_not_exist_is_rejected(string liberation)
    {
        var message = EditedTestContent.Rejected(World(liberation, Valid)).Message;

        Assert.Contains("central 第 2 星", message);
        Assert.Contains("不存在的道具", message);
    }

    [Fact]
    public void A_kill_target_without_a_monster_is_rejected()
    {
        var message = EditedTestContent.Rejected(World("""{ "title": "解放", "kills": [{ "count": 1 }] }""", Valid)).Message;

        Assert.Contains("central 第 2 星", message);
        Assert.Contains("不存在的怪物", message);
    }

    // 規格「A minimum level that the star before can reach」：兩星時 test-sprite 是 15～17 級；17 剛好到得了
    [Theory]
    [InlineData(15)]
    [InlineData(17)]
    public void A_minimum_level_that_the_star_before_can_reach_loads(int minimumMonsterLevel)
    {
        var content = EditedTestContent.Load(World(Valid, Kill("test-sprite", minimumMonsterLevel)));

        Assert.Equal(minimumMonsterLevel, content.GetArea("central").Stars[2].Liberation!.Kills[0].MinimumMonsterLevel);
    }

    // 全域的列每個地點都算有，所以每個大區都遇得到
    [Fact]
    public void A_monster_with_a_global_row_can_be_a_target()
    {
        (string, Action<JsonNode>) global = ("encounters.json", file =>
            file["encounters"]!.AsArray().Add(JsonNode.Parse("""{ "placeId": 0, "monsterId": "test-wraith", "minimumLevel": 1, "maximumLevel": 1 }""")));

        Assert.NotNull(EditedTestContent.Load([.. World(Kill("test-wraith"), Valid), global]));
    }
}
