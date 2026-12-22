using System.Text.Json.Nodes;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 規格 monster-encounters「Encounters are listed in their own content file」：遭遇列的 minimumStars 與星數的數值上限
public class EncounterStarsContentTests
{
    // 測試大陸的星；bonuses 依序是各星的加級
    private static (string, Action<JsonNode>) CentralWith(double lastMultiplier, params int[] bonuses) => EditedTestContent.Central(area =>
        area["stars"] = new JsonArray(bonuses.Select((bonus, index) =>
        {
            var node = new JsonObject { ["levelBonus"] = bonus, ["experienceMultiplier"] = index == bonuses.Length - 1 && index > 0 ? lastMultiplier : 1 };
            if (index > 0)
            {
                node["liberation"] = JsonNode.Parse("""{ "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1 }] }""");
            }

            return (JsonNode?)node;
        }).ToArray()));

    // 測試守衛是測試神廟（地點 20、不分區）唯一的怪
    private static (string, Action<JsonNode>) GuardianRow(Action<JsonNode> edit) => ("encounters.json", file =>
        edit(file["encounters"]!.AsArray().Single(row => row!["monsterId"]!.GetValue<string>() == "test-guardian")!));

    private static (string, Action<JsonNode>) Guardian(string field, int value) => ("monsters.json", file =>
        file["monsters"]!.AsArray().Single(monster => monster!["id"]!.GetValue<string>() == "test-guardian")![field] = value);

    // 測試神廟多一隻一星就遇得到的怪，守衛那一列才能設星數
    private static readonly (string, Action<JsonNode>) BatInTheTemple = ("encounters.json", file =>
        file["encounters"]!.AsArray().Add(JsonNode.Parse("""{ "placeId": 20, "monsterId": "test-bat", "minimumLevel": 1, "maximumLevel": 1 }""")));

    private static readonly string GuardianName = EncounterRow.Describe(20, null, "test-guardian");

    [Fact]
    public void A_row_without_stars_is_a_one_star_row()
    {
        Assert.All(EditedTestContent.Load().AllEncounters, row => Assert.Equal(1, row.MinimumStars));
    }

    [Fact]
    public void Minimum_stars_are_read()
    {
        var content = EditedTestContent.Load(CentralWith(1.2, 0, 12), BatInTheTemple, GuardianRow(row => row["minimumStars"] = 2));

        Assert.Equal(2, content.AllEncounters.Single(row => row.MonsterId == "test-guardian").MinimumStars);
    }

    // 規格「Rows with broken stars are rejected」前三列
    [Theory]
    [InlineData(0)]
    [InlineData(6)]
    [InlineData(3)]
    public void Minimum_stars_the_area_never_reaches_are_rejected(int minimumStars)
    {
        var message = EditedTestContent.Rejected(CentralWith(1.2, 0, 12), BatInTheTemple, GuardianRow(row => row["minimumStars"] = minimumStars)).Message;

        Assert.Contains(GuardianName, message);
        Assert.Contains("minimumStars", message);
    }

    // 全域的列不看哪個大區有幾星，但還是 1～5
    [Theory]
    [InlineData(5, true)]
    [InlineData(6, false)]
    public void A_global_row_only_needs_stars_from_one_to_five(int minimumStars, bool loads)
    {
        (string, Action<JsonNode>) global = ("encounters.json", file => file["encounters"]!.AsArray().Add(
            JsonNode.Parse($$"""{ "placeId": 0, "monsterId": "test-bat", "minimumLevel": 1, "maximumLevel": 1, "minimumStars": {{minimumStars}} }""")));

        if (loads)
        {
            Assert.Contains(EditedTestContent.Load(global).AllEncounters, row => row.MinimumStars == minimumStars);
        }
        else
        {
            Assert.Contains(EncounterRow.Describe(0, null, "test-bat"), EditedTestContent.Rejected(global).Message);
        }
    }

    [Fact]
    public void A_place_with_no_monster_at_one_star_is_rejected()
    {
        var message = EditedTestContent.Rejected(CentralWith(1.2, 0, 12), GuardianRow(row => row["minimumStars"] = 2)).Message;

        Assert.Contains(GuardianName, message);
        Assert.Contains("1 星", message);
    }

    // 傭兵遇不到全域的怪：地點自己的列都要更多星時，有一星的全域列也不行
    [Fact]
    public void A_global_row_does_not_count_as_the_places_own_monster_at_one_star()
    {
        (string, Action<JsonNode>) global = ("encounters.json", file =>
            file["encounters"]!.AsArray().Add(JsonNode.Parse("""{ "placeId": 0, "monsterId": "test-bat", "minimumLevel": 1, "maximumLevel": 1 }""")));

        var message = EditedTestContent.Rejected(CentralWith(1.2, 0, 12), global, GuardianRow(row => row["minimumStars"] = 2)).Message;

        Assert.Contains(GuardianName, message);
        Assert.Contains("地區 20 在 1 星時", message);
    }

    // 地點沒有自己的列時靠全域的列：其中也要有一星就遇得到的，不然 1 星的角色沒有怪可打
    [Theory]
    [InlineData(1, true)]
    [InlineData(2, false)]
    public void A_place_that_only_has_global_rows_needs_a_monster_at_one_star(int minimumStars, bool loads)
    {
        // 測試神廟自己的列拿掉，另有一列 2 星才出現的全域怪
        (string, Action<JsonNode>) onlyGlobal = ("encounters.json", file =>
        {
            var rows = file["encounters"]!.AsArray();
            rows.Remove(rows.Single(row => row!["monsterId"]!.GetValue<string>() == "test-guardian"));
            rows.Add(JsonNode.Parse("""{ "placeId": 0, "monsterId": "test-wraith", "minimumLevel": 1, "maximumLevel": 1, "minimumStars": 2 }"""));
            rows.Add(JsonNode.Parse($$"""{ "placeId": 0, "monsterId": "test-bat", "minimumLevel": 1, "maximumLevel": 1, "minimumStars": {{minimumStars}} }"""));
        });

        if (loads)
        {
            Assert.NotNull(EditedTestContent.Load(onlyGlobal));
        }
        else
        {
            Assert.Contains("地區 20 在 1 星時沒有任何怪物", EditedTestContent.Rejected(onlyGlobal).Message);
        }
    }

    // 任務怪不算數：只剩任務怪是一星時還是沒有怪
    [Fact]
    public void A_mission_monster_does_not_count_as_a_monster_at_one_star()
    {
        (string, Action<JsonNode>) chief = ("encounters.json", file =>
            file["encounters"]!.AsArray().Add(JsonNode.Parse("""{ "placeId": 20, "monsterId": "test-sprite-chief", "minimumLevel": 1, "maximumLevel": 1 }""")));

        var message = EditedTestContent.Rejected(CentralWith(1.2, 0, 12), chief, GuardianRow(row => row["minimumStars"] = 2)).Message;

        Assert.Contains(GuardianName, message);
    }

    // money 100,000,000 在 Lv 1 放得下、最後一星加 63 級後的 Lv 64 放不下
    [Fact]
    public void Money_too_large_at_the_last_star_is_rejected()
    {
        EditedTestContent.Load(Guardian("money", 100_000_000));
        var message = EditedTestContent.Rejected(CentralWith(1.2, 0, 63), Guardian("money", 100_000_000)).Message;

        Assert.Contains(GuardianName, message);
        Assert.Contains("Lv 64", message);
        Assert.Contains("money", message);
    }

    // 經驗另外乘最大的星數倍率：1,000,000,000 乘 2 放得下、乘 3 放不下（沒有加級）
    [Theory]
    [InlineData(2, true)]
    [InlineData(3, false)]
    public void Experience_is_checked_with_the_largest_star_multiplier(double multiplier, bool loads)
    {
        (string, Action<JsonNode>)[] edits = [CentralWith(multiplier, 0, 0), Guardian("experience", 1_000_000_000)];

        if (loads)
        {
            Assert.NotNull(EditedTestContent.Load(edits));
        }
        else
        {
            Assert.Contains("experience", EditedTestContent.Rejected(edits).Message);
        }
    }

    // 全域的列用所有大區裡最大的加級
    [Fact]
    public void A_global_row_is_checked_with_the_largest_bonus_of_any_area()
    {
        (string, Action<JsonNode>) global = ("encounters.json", file =>
            file["encounters"]!.AsArray().Add(JsonNode.Parse("""{ "placeId": 0, "monsterId": "test-wraith", "minimumLevel": 1, "maximumLevel": 1 }""")));
        (string, Action<JsonNode>) rich = ("monsters.json", file =>
            file["monsters"]!.AsArray().Single(monster => monster!["id"]!.GetValue<string>() == "test-wraith")!["money"] = 100_000_000);

        Assert.NotNull(EditedTestContent.Load(CentralWith(1.2, 0, 12), global, rich));
        Assert.Contains(EncounterRow.Describe(0, null, "test-wraith"), EditedTestContent.Rejected(CentralWith(1.2, 0, 63), global, rich).Message);
    }
}
