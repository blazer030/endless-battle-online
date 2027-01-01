using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 public-game-data「Public monster data for the information page」
public class InfoMonsterEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<JsonElement> InfoMonstersAsync(IGameContent? content = null)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = content };
        return await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/info/monsters", CancellationToken);
    }

    private static List<JsonElement> List(JsonElement parent, string name) => [.. parent.GetProperty(name).EnumerateArray()];

    private static IEnumerable<string?> Texts(JsonElement parent, string name) => List(parent, name).Select(item => item.GetString());

    private static IEnumerable<string?> Ids(JsonElement data, string name) => List(data, name).Select(item => item.GetProperty("id").ToString());

    private static JsonElement Monster(JsonElement data, string id) => List(data, "monsters").Single(monster => monster.GetProperty("id").GetString() == id);

    private static void AssertJson(string expected, JsonElement actual) =>
        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(expected), JsonNode.Parse(actual.GetRawText())), actual.GetRawText());

    private static (string File, Action<JsonNode> Edit) Encounters(string monsterId, params string[] rows) => ("encounters.json", file =>
    {
        var list = file["encounters"]!.AsArray();
        foreach (var row in list.Where(row => row!["monsterId"]!.GetValue<string>() == monsterId).ToList())
        {
            list.Remove(row);
        }

        foreach (var row in rows)
        {
            var node = JsonNode.Parse(row)!;
            node["monsterId"] = monsterId;
            list.Add(node);
        }
    });

    private static (string File, Action<JsonNode> Edit) MonsterFile(string monsterId, Action<JsonNode> edit) =>
        ("monsters.json", file => edit(file["monsters"]!.AsArray().Single(monster => monster!["id"]!.GetValue<string>() == monsterId)!));

    [Fact]
    public async Task Info_monsters_are_readable_without_a_token()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().GetAsync("/api/public/info/monsters", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["areas", "places", "monsters"], data.EnumerateObject().Select(field => field.Name));
        var wolf = Monster(data, "test-wolf");
        Assert.Equal(
            ("測試寒狼", 2, "水", "Uncommon", 1),
            (wolf.GetProperty("name").GetString(), wolf.GetProperty("element").GetInt32(), wolf.GetProperty("elementName").GetString(),
                wolf.GetProperty("rarity").GetString(), wolf.GetProperty("placeId").GetInt32()));
    }

    [Fact]
    public async Task Unpublished_areas_are_left_out()
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(EditedTestContent.HiddenArea));

        AssertJson("""[{ "id": "central", "name": "測試大陸" }]""", data.GetProperty("areas"));
        Assert.Equal(["1", "2", "20"], Ids(data, "places"));
        Assert.All(List(data, "places"), place => Assert.Equal("central", place.GetProperty("areaId").GetString()));
        Assert.DoesNotContain("test-wraith", Ids(data, "monsters"));
    }

    // 公不公開只看欄位，不認 id
    [Fact]
    public async Task An_area_without_the_flag_is_public()
    {
        var data = await InfoMonstersAsync();

        Assert.Equal(["central", "restricted"], Ids(data, "areas"));
        Assert.Equal(["1", "2", "20", "17"], Ids(data, "places"));
        Assert.Contains("test-sprite", Ids(data, "monsters"));
        Assert.Contains("test-wraith", Ids(data, "monsters"));
    }

    // 同時驗順序：先照地點，同地點照 id 的數字，沒有數字的照內容順序在後
    [Fact]
    public async Task A_monster_met_nowhere_is_left_out()
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(
            EditedTestContent.HiddenArea,
            ("monsters.json", file =>
            {
                var monsters = file["monsters"]!.AsArray();
                foreach (var id in new[] { "monster-10", "monster-9" })
                {
                    var copy = monsters.Single(monster => monster!["id"]!.GetValue<string>() == "test-bat")!.DeepClone();
                    copy["id"] = id;
                    monsters.Add(copy);
                }
            }),
            Encounters("monster-10", """{ "placeId": 2, "subPlace": 1, "minimumLevel": 1, "maximumLevel": 1 }"""),
            Encounters("monster-9", """{ "placeId": 2, "subPlace": 1, "minimumLevel": 1, "maximumLevel": 1 }""")));

        Assert.Equal(
            ["test-sprite", "test-wolf", "test-herald", "test-sprite-chief", "monster-9", "monster-10", "test-bat", "test-guardian"],
            Ids(data, "monsters"));
    }

    [Fact]
    public async Task Encounter_rows_are_merged()
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(Encounters(
            "test-wolf",
            """{ "placeId": 1, "subPlace": 2, "minimumLevel": 2, "maximumLevel": 3 }""",
            """{ "placeId": 1, "subPlace": 1, "minimumLevel": 1, "maximumLevel": 2 }""")));

        var wolf = Monster(data, "test-wolf");
        Assert.Equal(["甲地", "乙地"], Texts(wolf, "subPlaces"));
        var first = List(wolf, "stars")[0];
        Assert.Equal((1, 1, 3), (first.GetProperty("stars").GetInt32(), first.GetProperty("minimumLevel").GetInt32(), first.GetProperty("maximumLevel").GetInt32()));
    }

    // test-guardian 的地點沒有分區、列也沒寫；test-herald 的各列合起來是全部四個分區
    [Fact]
    public async Task A_monster_met_in_the_whole_place_names_no_sub_place()
    {
        var data = await InfoMonstersAsync();

        Assert.Empty(Texts(Monster(data, "test-guardian"), "subPlaces"));
        Assert.Empty(Texts(Monster(data, "test-herald"), "subPlaces"));
    }

    [Theory]
    [InlineData(1, 1)]
    [InlineData(3, 2)]
    [InlineData(4, 3)]
    [InlineData(112, 100)]
    [InlineData(1440, 1296)]
    public async Task Drop_denominators(int dropRarity, int denominator)
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(MonsterFile(
            "test-wolf", monster => monster["drops"] = JsonNode.Parse($$"""[{ "itemId": "test-ore", "dropRarity": {{dropRarity}}, "minimumMonsterLevel": 10 }]"""))));

        AssertJson(
            $$"""[{ "itemId": "test-ore", "itemName": "測試礦石", "denominator": {{denominator}}, "minimumMonsterLevel": 10, "maximumMonsterLevel": null }]""",
            List(Monster(data, "test-wolf"), "stars")[0].GetProperty("drops"));
    }

    // 規格「Drops follow the star's entry」：2 星有自己的設定，其他星照原本的；怪物本身不列掉落
    [Fact]
    public async Task Drops_follow_the_entry_of_the_star()
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(
            EditedTestContent.Central(area => area["stars"] = JsonNode.Parse(FlatStars(5))),
            MonsterFile("test-wolf", monster =>
            {
                monster["drops"] = JsonNode.Parse("""[{ "itemId": "test-supply", "dropRarity": 4 }]""");
                monster["stars"] = JsonNode.Parse("""[{ "star": 2, "drops": [{ "itemId": "test-ore", "dropRarity": 112 }, { "itemId": "test-sword", "dropRarity": 4 }] }, { "star": 4, "drops": [] }]""");
            })));

        var wolf = Monster(data, "test-wolf");
        Assert.False(wolf.TryGetProperty("drops", out _));
        Assert.Equal(
            ["test-supply/3", "test-ore/100 test-sword/3", "test-supply/3", "", "test-supply/3"],
            List(wolf, "stars").Select(star => string.Join(" ", List(star, "drops").Select(drop => $"{drop.GetProperty("itemId")}/{drop.GetProperty("denominator")}"))));
    }

    [Fact]
    public async Task Place_drops_are_listed_with_the_place()
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(
            ("world.json", world =>
            {
                world["places"]![0]!["drops"] = JsonNode.Parse("""[{ "itemId": "test-ore", "dropRarity": 112 }]""");
                world["areas"]![0]!["stars"] = JsonNode.Parse(TwoStars);
            }),
            MonsterFile("test-wolf", monster => monster["drops"] = JsonNode.Parse("""[{ "itemId": "test-supply", "dropRarity": 4 }]"""))));

        AssertJson(
            """
            {
              "id": 1, "name": "測試平原", "areaId": "central", "subPlaces": ["甲地", "乙地", "丙地", "丁地"],
              "stars": [{ "stars": 1, "minimumLevel": 1, "maximumLevel": 10 }, { "stars": 2, "minimumLevel": 13, "maximumLevel": 22 }],
              "drops": [{ "itemId": "test-ore", "itemName": "測試礦石", "denominator": 100, "minimumMonsterLevel": null, "maximumMonsterLevel": null }]
            }
            """,
            List(data, "places")[0]);
        var stars = List(Monster(data, "test-wolf"), "stars");
        Assert.Equal(2, stars.Count);
        Assert.All(stars, star =>
        {
            var drop = Assert.Single(List(star, "drops"));
            Assert.Equal(("test-supply", 3), (drop.GetProperty("itemId").GetString(), drop.GetProperty("denominator").GetInt32()));
        });
    }

    // 規格「A place drop with a level limit」
    [Fact]
    public async Task A_place_drop_carries_its_level_limit()
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(("world.json", world =>
            world["places"]![0]!["drops"] = JsonNode.Parse("""[{ "itemId": "test-ore", "dropRarity": 112, "minimumMonsterLevel": 10 }]"""))));

        AssertJson(
            """[{ "itemId": "test-ore", "itemName": "測試礦石", "denominator": 100, "minimumMonsterLevel": 10, "maximumMonsterLevel": null }]""",
            List(data, "places")[0].GetProperty("drops"));
    }

    // 規格「A monster met from star level 3」
    [Fact]
    public async Task A_monster_met_from_star_level_3_has_no_lower_star_levels()
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(
            EditedTestContent.Central(area => area["stars"] = JsonNode.Parse(FlatStars(5))),
            Encounters("test-wolf", """{ "placeId": 1, "subPlace": 1, "minimumLevel": 3, "maximumLevel": 4, "minimumStars": 3 }""")));

        Assert.Equal([3, 4, 5], List(Monster(data, "test-wolf"), "stars").Select(star => star.GetProperty("stars").GetInt32()));
        Assert.Equal([1, 2, 3, 4, 5], List(Monster(data, "test-sprite"), "stars").Select(star => star.GetProperty("stars").GetInt32()));
    }

    // 規格「An area with two star levels」
    [Fact]
    public async Task An_area_with_two_star_levels_has_no_more_entries()
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(EditedTestContent.HiddenArea, EditedTestContent.Central(area => area["stars"] = JsonNode.Parse(FlatStars(2)))));

        Assert.All(List(data, "places").Concat(List(data, "monsters")), entry =>
            Assert.Equal([1, 2], List(entry, "stars").Select(star => star.GetProperty("stars").GetInt32())));
    }

    // 等級 3～4 的怪，2 星加 12 級、經驗 1.2 倍
    [Fact]
    public async Task Levels_and_numbers_per_star_level()
    {
        var data = await InfoMonstersAsync(EditedTestContent.Load(
            EditedTestContent.Central(area => area["stars"] = JsonNode.Parse(TwoStars)),
            MonsterFile("test-wolf", monster =>
            {
                (monster["healthPoints"], monster["experience"], monster["money"]) = (100, 50, 20);
                (monster["manaPoints"], monster["physicalDamage"], monster["magicDamage"]) = (10, 20, 30);
                (monster["physicalArmor"], monster["magicArmor"]) = (40, 50);
                (monster["strength"], monster["intelligence"], monster["agility"], monster["spirit"]) = (60, 70, 80, 90);
            }),
            Encounters("test-wolf", """{ "placeId": 1, "subPlace": 1, "minimumLevel": 3, "maximumLevel": 4 }""")));

        var stars = List(Monster(data, "test-wolf"), "stars");
        int Number(JsonElement star, string end, string field) => star.GetProperty(end).GetProperty(field).GetInt32();
        Assert.Equal(
            [(1, 3, 4, 110, 116, 55, 58, 22, 23), (2, 15, 16, 198, 208, 119, 125, 40, 42)],
            stars.Select(star => (
                star.GetProperty("stars").GetInt32(), star.GetProperty("minimumLevel").GetInt32(), star.GetProperty("maximumLevel").GetInt32(),
                Number(star, "minimum", "healthPoints"), Number(star, "maximum", "healthPoints"),
                Number(star, "minimum", "experience"), Number(star, "maximum", "experience"),
                Number(star, "minimum", "money"), Number(star, "maximum", "money"))));
        // 十項能力各自對到自己的欄位：Lv 3 是 1.1025 倍
        AssertJson(
            """
            {
              "healthPoints": 110, "manaPoints": 11, "physicalDamage": 22, "magicDamage": 33, "physicalArmor": 44, "magicArmor": 55,
              "strength": 66, "intelligence": 77, "agility": 88, "spirit": 99, "experience": 55, "money": 22
            }
            """,
            stars[0].GetProperty("minimum"));
    }

    // 內容寫的發動率取代技能自己的；列與登入後的技能頁同一份
    [Fact]
    public async Task Skill_level_follows_the_monsters_level()
    {
        var content = EditedTestContent.Load(
            EditedTestContent.Central(area => area["stars"] = JsonNode.Parse(TwoStars)),
            Encounters("test-wolf", """{ "placeId": 1, "subPlace": 1, "minimumLevel": 3, "maximumLevel": 4 }"""),
            ("monster-skills.json", file => file["monsterSkills"]!.AsArray().Add(
                JsonNode.Parse("""{ "monsterId": "test-wolf", "skillId": "burst", "level": 1, "rate": 15 }"""))));

        var data = await InfoMonstersAsync(content);

        var burst = content.GetSkill("burst");
        Assert.Equal(
            new[] { 1, 2 }.Select(level => ("burst", "爆氣", 15, level, RowsText(SkillSummary.RowsOf(burst.LevelAt(level), burst.Role, burst.Timing)))),
            List(Monster(data, "test-wolf"), "stars").Select(star =>
            {
                var skill = Assert.Single(List(star, "skills"));
                return (
                    skill.GetProperty("id").GetString()!, skill.GetProperty("name").GetString()!, skill.GetProperty("rate").GetInt32(), skill.GetProperty("level").GetInt32(),
                    string.Join("|", List(skill, "rows").Select(row => $"{row.GetProperty("kind").GetString()} {row.GetProperty("text").GetString()}")));
            }));
        Assert.All(List(Monster(data, "test-sprite"), "stars"), star => Assert.Empty(List(star, "skills")));
    }

    private static string RowsText(IEnumerable<SkillDetailRow> rows) => string.Join("|", rows.Select(row => $"{row.Kind} {row.Text}"));

    // 規格 Scenario「The job data is unchanged」
    [Fact]
    public async Task Info_jobs_response_is_unchanged()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var jobs = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/api/public/info/jobs", CancellationToken);

        Assert.All(jobs.EnumerateArray(), job => Assert.Equal(
            [
                "id", "name", "tier", "statRequirements", "proficiencyRequirements", "mainStat", "growth", "startingHealthPoints", "startingManaPoints",
                "bonuses", "damage", "combatWeights", "criticalDamage", "proficiencyLevelCosts", "proficiencyLevelBonuses", "skills",
            ],
            job.EnumerateObject().Select(field => field.Name)));
        Assert.Equal(
            ["id", "name", "type", "description", "icon", "maxLevel", "mastery", "levels"],
            jobs[0].GetProperty("skills")[0].EnumerateObject().Select(field => field.Name));
    }

    // count 級星數，都不加級；2 星以上要有解放條件
    private static string FlatStars(int count) => $"[{string.Join(", ", Enumerable.Range(1, count).Select(star => star == 1
        ? """{ "levelBonus": 0, "experienceMultiplier": 1 }"""
        : """{ "levelBonus": 0, "experienceMultiplier": 1, "liberation": { "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1 }] } }"""))}]";

    private const string TwoStars =
        """
        [
          { "levelBonus": 0, "experienceMultiplier": 1 },
          { "levelBonus": 12, "experienceMultiplier": 1.2, "liberation": { "title": "解放", "kills": [{ "monsterId": "test-sprite", "count": 1 }] } }
        ]
        """;
}
