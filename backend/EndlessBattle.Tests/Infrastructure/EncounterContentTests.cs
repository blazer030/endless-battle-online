using System.Text.Json;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 遭遇清單（encounters.json）、大區的經驗倍率、地點的掉落：讀取與載入檢查
public class EncounterContentTests
{
    private static readonly string TestContentDirectory = Path.Combine(AppContext.BaseDirectory, "TestContent");

    // 複製測試內容；encounters 是 null 時沿用測試內容的遭遇清單，edits 可以改其他內容檔的文字
    private static T WithContent<T>(string? encounters, Func<string, T> use, params (string File, string Find, string Replacement)[] edits)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(TestContentDirectory))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            if (encounters is not null)
            {
                File.WriteAllText(Path.Combine(directory.FullName, "encounters.json"), $$"""{ "encounters": [{{encounters}}] }""");
            }

            foreach (var (file, find, replacement) in edits)
            {
                var path = Path.Combine(directory.FullName, file);
                var text = File.ReadAllText(path);
                Assert.Contains(find, text);
                File.WriteAllText(path, text.Replace(find, replacement));
            }

            return use(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private static JsonGameContent Load(string? encounters, params (string File, string Find, string Replacement)[] edits) =>
        WithContent(encounters, JsonGameContent.Load, edits);

    private static GameContentException Rejected(string? encounters, params (string File, string Find, string Replacement)[] edits) =>
        WithContent(encounters, directory => Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory)), edits);

    private static string Row(int placeId, int? subPlace, string monsterId, int minimumLevel = 1, int maximumLevel = 1) =>
        subPlace is { } index
            ? $$"""{ "placeId": {{placeId}}, "subPlace": {{index}}, "monsterId": "{{monsterId}}", "minimumLevel": {{minimumLevel}}, "maximumLevel": {{maximumLevel}} }"""
            : $$"""{ "placeId": {{placeId}}, "monsterId": "{{monsterId}}", "minimumLevel": {{minimumLevel}}, "maximumLevel": {{maximumLevel}} }""";

    // 錯誤訊息點名那一列的地區、分區、怪物
    private static string Names(int placeId, int? subPlace, string monsterId) => EncounterRow.Describe(placeId, subPlace, monsterId);

    // 測試內容裡其他怪物的列：每個地點都要遇得到怪，任務的擊殺目標也要在任務的地點
    private static string OtherRows(params string[] monsterIds)
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(TestContentDirectory, "encounters.json")));
        return string.Join(", ", document.RootElement.GetProperty("encounters").EnumerateArray()
            .Where(row => !monsterIds.Contains(row.GetProperty("monsterId").GetString()))
            .Select(row => row.GetRawText()));
    }

    private static readonly string ShippedContentDirectory = Path.Combine(BackendPaths.BackendDirectory, "content");

    // 搬遷的驗收（tasks 2.1）：每隻怪物在原版紀錄（docs/research/wog45）的每個分區各一列、等級 1 到 1；
    // 沒寫分區的每個分區各一列、全域一列、地點不存在的沒有列。分區名稱照原版地點的分區順序（places.json）換成編號，地點改過名也對得上。
    // 中央大陸重做的怪物沒有原版紀錄，由 CentralContinentMonstersTests 核對
    [Fact]
    public void Every_monster_has_a_row_for_each_sub_place_it_was_in()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);
        var places = content.AllPlaces.ToDictionary(place => place.Id);
        using var source = JsonDocument.Parse(
            File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data/monsters.json")));
        var original = source.RootElement.EnumerateArray().ToDictionary(monster => $"monster-{monster.GetProperty("id").GetInt32()}");
        using var sourcePlaces = JsonDocument.Parse(
            File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data/places.json")));
        var originalSubPlaces = sourcePlaces.RootElement.EnumerateArray().ToDictionary(
            place => place.GetProperty("id").GetInt32(), place => place.GetProperty("subPlaces").EnumerateArray().Select(name => name.GetString()).ToList());

        IEnumerable<EncounterRow> RowsOf(MonsterDefinition monster)
        {
            var record = original[monster.Id];
            var placeId = record.GetProperty("placeId").GetInt32();
            if (placeId == MonsterPool.GlobalPlaceId)
            {
                return [new EncounterRow(0, null, monster.Id, 1, 1)];
            }

            if (!places.TryGetValue(placeId, out var place))
            {
                return [];
            }

            if (!place.HasSubPlaces)
            {
                return [new EncounterRow(place.Id, null, monster.Id, 1, 1)];
            }

            var names = record.GetProperty("subPlaces").ValueKind == JsonValueKind.Array
                ? record.GetProperty("subPlaces").EnumerateArray().Select(name => name.GetString()).ToList()
                : [];
            var indexes = names.Count > 0
                ? names.Select(name => originalSubPlaces[place.Id].FindIndex(subPlace => subPlace == name) + 1).Order()
                : place.SubPlaces.Select(subPlace => subPlace.Index);
            return indexes.Select(subPlace => new EncounterRow(place.Id, subPlace, monster.Id, 1, 1));
        }

        Assert.Equal(
            content.AllMonsters.Where(monster => !CustomContent.IsRedesignedMonster(monster.Id)).SelectMany(RowsOf),
            content.AllEncounters.Where(row => !CustomContent.IsRedesignedMonster(row.MonsterId)));
        // 少的 40 列是移除的任務怪 monster-473、monster-475、monster-476、monster-479、monster-480、monster-481、monster-483、monster-485、monster-490、monster-435
        // 中央大陸怪物重做移出的 8 隻任務怪有 32 列；重做的怪物加了 62 列、移除的舊怪有 144 列；魔法王國怪物重做移出全部任務怪的 140 列
        Assert.Equal(820 - 32 + 62 - 144 - 140 + 58 - 148, content.AllEncounters.Count);
    }

    // 規格 monster-levels「Money is the removed formula's average」：照原版紀錄（docs/research/wog45）的等級、HP、攻擊、魔攻直接算，不抽樣。
    // 原版兩次擲骰都先把上下限往 0 截成整數再取整數，平均就是兩個整數區間的中點；攻擊加魔攻為 0 時是 0
    [Fact]
    public void Money_is_the_removed_formulas_average()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);
        using var source = JsonDocument.Parse(
            File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data/monsters.json")));
        var original = source.RootElement.EnumerateArray().ToDictionary(monster => $"monster-{monster.GetProperty("id").GetInt32()}");

        static double Midpoint(double low, double high) => ((int)low + (int)high) / 2.0;

        long Average(JsonElement record)
        {
            double level = record.GetProperty("level").GetInt32();
            double attackSum = record.GetProperty("at").GetInt32() + record.GetProperty("mat").GetInt32();
            if (attackSum == 0)
            {
                return 0;
            }

            var levelRoll = Midpoint(level / 2.5, level);
            var attackRoll = Midpoint(attackSum / level, record.GetProperty("hp").GetInt32() / attackSum * 0.4);
            return (long)Math.Round(levelRoll * attackRoll * 0.4, MidpointRounding.AwayFromZero);
        }

        Assert.DoesNotContain(
            content.AllMonsters.Where(monster => !CustomContent.IsRedesignedMonster(monster.Id)).Select(monster => (monster.Id, monster.Money, Expected: Average(original[monster.Id]))),
            monster => monster.Money != monster.Expected);
    }

    // 測試內容的 12 列：地點 1 的雪精（分區 1、2）、寒狼（1、3）、信使（四個分區）、首領（1），蝙蝠、守衛、幽靈各一列
    [Fact]
    public void Test_content_has_twelve_rows() =>
        Assert.Equal(12, JsonGameContent.Load(TestContentDirectory).AllEncounters.Count);

    // 規格 monster-levels「A converted monster」：腐蝕龍（monster-10）剛好一列，地點 4 的分區 2、等級 1 到 1
    [Fact]
    public void A_converted_monster()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);

        Assert.Equal(
            [new EncounterRow(4, 2, "monster-10", 1, 1)],
            content.AllEncounters.Where(row => row.MonsterId == "monster-10"));
    }

    // 沒有遭遇清單，每個地點都遇不到怪，載入就擋下
    [Fact]
    public void A_missing_file_leaves_places_without_monsters()
    {
        var exception = WithContent(null, directory =>
        {
            File.Delete(Path.Combine(directory, "encounters.json"));
            return Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory));
        });

        Assert.Contains("沒有任何怪物", exception.Message);
    }

    // 規格 monster-levels「Old placement fields are rejected」：訊息點名怪物與欄位
    [Theory]
    [InlineData("\"level\": 3, ")]
    [InlineData("\"placeId\": 1, ")]
    [InlineData("\"subPlaces\": [1], ")]
    public void Old_placement_fields_are_rejected(string field)
    {
        var exception = Rejected(null, ("monsters.json", "\"id\": \"test-wolf\", ", "\"id\": \"test-wolf\", " + field));

        Assert.Contains("test-wolf", exception.Message);
        Assert.Contains(field.Split('"')[1], exception.Message);
    }

    // 規格 monster-levels「A monster without money is rejected」
    [Fact]
    public void A_monster_without_money_is_rejected()
    {
        var exception = Rejected(null, ("monsters.json", "\"money\": 15, ", ""));

        Assert.Contains("money", exception.Message);
        Assert.Contains("test-guardian", exception.Message);
    }

    // 規格 monster-levels「One monster in two places」
    [Fact]
    public void One_monster_in_two_places()
    {
        var content = Load($"{OtherRows("test-sprite")}, {Row(1, 1, "test-sprite", 1, 3)}, {Row(2, 2, "test-sprite", 30, 34)}");

        Assert.Equal(
            [new EncounterRow(1, 1, "test-sprite", 1, 3), new EncounterRow(2, 2, "test-sprite", 30, 34)],
            content.AllEncounters.Where(row => row.MonsterId == "test-sprite"));
    }

    // 沒有分區的地點與全域的列不寫 subPlace
    [Fact]
    public void Rows_without_a_sub_place_load()
    {
        var content = Load($"{OtherRows("test-guardian", "test-bat")}, {Row(20, null, "test-guardian")}, {Row(0, null, "test-bat", 2, 4)}");

        Assert.Equal(
            [new EncounterRow(20, null, "test-guardian", 1, 1), new EncounterRow(0, null, "test-bat", 2, 4)],
            content.AllEncounters.Where(row => row.MonsterId is "test-guardian" or "test-bat"));
    }

    // 規格 monster-levels「Broken rows are rejected」的例子表，另加「沒有分區的地點寫了 subPlace」
    [Theory]
    [InlineData(99, 1, "test-sprite", 1, 1, "地點不存在")]
    [InlineData(1, null, "test-sprite", 1, 1, "地點有分區、沒寫 subPlace")]
    [InlineData(1, 5, "test-sprite", 1, 1, "subPlace 超出範圍")]
    [InlineData(0, 1, "test-sprite", 1, 1, "全域的列寫了 subPlace")]
    [InlineData(20, 1, "test-guardian", 1, 1, "沒有分區的地點寫了 subPlace")]
    [InlineData(1, 1, "monster-9999", 1, 1, "怪物不存在")]
    [InlineData(1, 1, "test-sprite", 0, 1, "最低等級小於 1")]
    [InlineData(1, 1, "test-sprite", 5, 4, "最低高於最高")]
    [InlineData(1, 1, "test-sprite", 1, 201, "最高等級超過 200")]
    public void Broken_rows_are_rejected(int placeId, int? subPlace, string monsterId, int minimumLevel, int maximumLevel, string why)
    {
        var exception = Rejected(Row(placeId, subPlace, monsterId, minimumLevel, maximumLevel));

        Assert.True(exception.Message.Contains(Names(placeId, subPlace, monsterId)), $"{why}：{exception.Message}");
    }

    [Fact]
    public void A_duplicate_row_is_rejected()
    {
        var exception = Rejected($"{Row(1, 1, "test-sprite")}, {Row(1, 1, "test-sprite", 2, 3)}");

        Assert.Contains(Names(1, 1, "test-sprite"), exception.Message);
    }

    // 1.05 的 199 次方約 16,550 倍：HP 200,000 在 Lv 200 超過整數上限，Lv 100 還放得下
    [Fact]
    public void Health_points_too_large_at_the_maximum_level_are_rejected()
    {
        (string, string, string) hugeGuardian = ("monsters.json", "\"healthPoints\": 400,", "\"healthPoints\": 200000,");

        var exception = Rejected(Row(20, null, "test-guardian", 1, 200), hugeGuardian);
        var content = Load($"{OtherRows("test-guardian")}, {Row(20, null, "test-guardian", 1, 100)}", hugeGuardian);

        Assert.Contains(Names(20, null, "test-guardian"), exception.Message);
        Assert.Single(content.AllEncounters, row => row.MonsterId == "test-guardian");
    }

    // 經驗含大區倍率：測試神廟所在大區的倍率 100 時，經驗 2,000 在 Lv 200 是 2000 × 16,550 × 100，超過整數上限
    [Fact]
    public void Experience_too_large_with_the_area_multiplier_is_rejected()
    {
        var exception = Rejected(
            Row(20, null, "test-guardian", 1, 200),
            ("monsters.json", "\"experience\": 599,", "\"experience\": 2000,"),
            ("world.json", "\"name\": \"測試大陸\",", "\"name\": \"測試大陸\", \"experienceMultiplier\": 100,"));

        Assert.Contains(Names(20, null, "test-guardian"), exception.Message);
    }

    // 規格 monster-levels「Broken rows are rejected」的 money 列，以及每個會照等級放大的值：200,000 × 16,550 超過整數上限，
    // 錯誤另外點名是哪個值；內容沒填的戰鬥值補上去
    [Theory]
    [InlineData("healthPoints")]
    [InlineData("manaPoints")]
    [InlineData("physicalDamage")]
    [InlineData("magicDamage")]
    [InlineData("physicalArmor")]
    [InlineData("magicArmor")]
    [InlineData("strength")]
    [InlineData("intelligence")]
    [InlineData("agility")]
    [InlineData("spirit")]
    [InlineData("hit")]
    [InlineData("evasion")]
    [InlineData("physicalCritical")]
    [InlineData("magicCritical")]
    [InlineData("physicalCriticalResistance")]
    [InlineData("magicCriticalResistance")]
    [InlineData("magicResistance")]
    [InlineData("statusResistance")]
    [InlineData("experience")]
    [InlineData("money")]
    public void A_scaled_value_too_large_at_the_maximum_level_is_rejected(string field)
    {
        var exception = Rejected(Row(20, null, "test-guardian", 1, 200), GuardianWith(field, 200000));

        Assert.Contains(Names(20, null, "test-guardian"), exception.Message);
        Assert.Contains(field, exception.Message);
    }

    // 經驗不乘大區倍率時也要放得下：倍率 0.5 時經驗 200,000 在 Lv 200 乘了倍率放得下、沒乘的放不下
    [Fact]
    public void Experience_too_large_without_the_area_multiplier_is_rejected()
    {
        var exception = Rejected(
            Row(20, null, "test-guardian", 1, 200),
            GuardianWith("experience", 200000),
            ("world.json", "\"name\": \"測試大陸\",", "\"name\": \"測試大陸\", \"experienceMultiplier\": 0.5,"));

        Assert.Contains("experience", exception.Message);
    }

    private const string Guardian =
        "\"name\": \"測試守衛\", \"healthPoints\": 400, \"manaPoints\": 20, \"physicalDamage\": 40, \"magicDamage\": 20, \"physicalArmor\": 25, \"magicArmor\": 20, \"agility\": 20, \"spirit\": 15, \"element\": 0, \"encounterRate\": 0, \"experience\": 599, \"money\": 15, \"drops\": [], \"strength\": 0, \"intelligence\": 0";

    // 把測試守衛的一個值改掉；沒填的就補在最後
    private static (string, string, string) GuardianWith(string field, int value) =>
        ("monsters.json", Guardian, Guardian.Contains($"\"{field}\":", StringComparison.Ordinal)
            ? System.Text.RegularExpressions.Regex.Replace(Guardian, $"\"{field}\": \\d+", $"\"{field}\": {value}")
            : $"{Guardian}, \"{field}\": {value}");

    [Fact]
    public void An_area_without_a_multiplier_multiplies_by_one()
    {
        Assert.All(Load(null).AllAreas, area => Assert.Equal(1, area.ExperienceMultiplier));
    }

    [Fact]
    public void An_area_multiplier_is_read()
    {
        var content = Load(null, ("world.json", "\"name\": \"測試大陸\",", "\"name\": \"測試大陸\", \"experienceMultiplier\": 1.5,"));

        Assert.Equal(1.5, content.GetArea("central").ExperienceMultiplier);
    }

    // 規格 monster-levels「An area multiplies the experience of its places」：大於 0、最多 100，錯誤點名大區
    [Theory]
    [InlineData("0")]
    [InlineData("-1")]
    [InlineData("100.5")]
    public void An_area_multiplier_out_of_range_is_rejected(string multiplier)
    {
        var exception = Rejected(null, ("world.json", "\"name\": \"測試大陸\",", $"\"name\": \"測試大陸\", \"experienceMultiplier\": {multiplier},"));

        Assert.Contains("central", exception.Message);
    }

    [Fact]
    public void Monster_money_is_read()
    {
        var content = Load(null, ("monsters.json", "\"money\": 15,", "\"money\": 40,"));

        Assert.Equal(40, content.GetMonster("test-guardian").Money);
    }

    // 規格 monster-levels「Money is the monster's base money times its level multiplier」：不小於 0，錯誤點名怪物與欄位
    [Fact]
    public void Negative_monster_money_is_rejected()
    {
        var exception = Rejected(null, ("monsters.json", "\"money\": 15,", "\"money\": -1,"));

        Assert.Contains("test-guardian", exception.Message);
        Assert.Contains("money", exception.Message);
    }

    [Fact]
    public void A_place_without_drops_has_none()
    {
        Assert.All(Load(null).AllPlaces, place => Assert.Empty(place.Drops));
    }

    [Fact]
    public void Place_drops_are_read()
    {
        var content = Load(null, ("world.json", "\"name\": \"測試洞窟\",", "\"name\": \"測試洞窟\", \"drops\": [{ \"itemId\": \"test-ore\", \"dropRarity\": 3 }],"));

        Assert.Equal([new DropEntry("test-ore", 3)], content.GetPlace(2).Drops);
    }

    // 規格 monster-levels「A place drop naming a missing item is rejected」，dropRarity 的檢查同怪物的掉落
    [Theory]
    [InlineData("test-nothing", 3)]
    [InlineData("test-ore", 0)]
    public void Broken_place_drops_are_rejected(string itemId, int dropRarity)
    {
        var exception = Rejected(null, ("world.json", "\"name\": \"測試洞窟\",", $"\"name\": \"測試洞窟\", \"drops\": [{{ \"itemId\": \"{itemId}\", \"dropRarity\": {dropRarity} }}],"));

        Assert.Contains("地區 2", exception.Message);
    }
}
