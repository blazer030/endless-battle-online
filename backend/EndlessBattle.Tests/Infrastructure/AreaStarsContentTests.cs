using System.Text.Json.Nodes;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 規格 region-liberation「An area defines its stars」：大區的 stars 清單
public class AreaStarsContentTests
{
    // 每筆是 (levelBonus, experienceMultiplier)；第 2 星起帶一個打得到的解放任務
    private static JsonArray Stars(params (int LevelBonus, double ExperienceMultiplier)[] stars) =>
        new(stars.Select((star, index) =>
        {
            var node = new JsonObject { ["levelBonus"] = star.LevelBonus, ["experienceMultiplier"] = star.ExperienceMultiplier };
            if (index > 0)
            {
                node["liberation"] = JsonNode.Parse("""{ "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1 }] }""");
            }

            return (JsonNode?)node;
        }).ToArray());

    private static JsonGameContent LoadWith(JsonArray stars) => EditedTestContent.Load(EditedTestContent.Central(area => area["stars"] = stars));

    [Fact]
    public void Five_stars_are_read_in_order()
    {
        var stars = LoadWith(Stars((0, 1), (12, 1.2), (26, 1.4), (43, 1.7), (63, 2))).GetArea("central").Stars;

        Assert.Equal([(0, 1), (12, 1.2), (26, 1.4), (43, 1.7), (63, 2)], stars.Select(star => (star.LevelBonus, star.ExperienceMultiplier)));
    }

    [Fact]
    public void An_area_without_stars_has_one()
    {
        var star = Assert.Single(EditedTestContent.Load().GetArea("central").Stars);

        Assert.Equal((0, 1d), (star.LevelBonus, star.ExperienceMultiplier));
    }

    // 規格「Broken stars are rejected」的九列，錯誤點名大區與哪裡不對
    public static TheoryData<(int, double)[], string> BrokenStars => new()
    {
        { [], "1～5 顆星" },
        { [(0, 1), (1, 1), (2, 1), (3, 1), (4, 1), (5, 1)], "1～5 顆星" },
        { [(5, 1), (12, 1.2)], "第 1 星" },
        { [(0, 1.5)], "第 1 星" },
        { [(0, 1), (-1, 1.2)], "第 2 星的 levelBonus" },
        { [(0, 1), (201, 1.2)], "第 2 星的 levelBonus" },
        { [(0, 1), (12, 1.2), (10, 1.4)], "第 3 星的 levelBonus" },
        { [(0, 1), (12, 0)], "第 2 星的 experienceMultiplier" },
        { [(0, 1), (12, 101)], "第 2 星的 experienceMultiplier" },
    };

    [Theory]
    [MemberData(nameof(BrokenStars))]
    public void Broken_stars_are_rejected((int, double)[] stars, string named)
    {
        var exception = EditedTestContent.Rejected(EditedTestContent.Central(area => area["stars"] = Stars(stars)));

        Assert.Contains("central", exception.Message);
        Assert.Contains(named, exception.Message);
    }

    [Theory]
    [InlineData("levelBonus")]
    [InlineData("experienceMultiplier")]
    public void A_star_without_a_number_is_rejected(string field)
    {
        var stars = Stars((0, 1), (12, 1.2));
        stars[1]!.AsObject().Remove(field);

        var exception = EditedTestContent.Rejected(EditedTestContent.Central(area => area["stars"] = stars));

        Assert.Contains("central", exception.Message);
        Assert.Contains($"第 2 星的 {field}", exception.Message);
    }
}
