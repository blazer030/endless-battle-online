using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 遭遇清單（encounters.json）、大區的經驗倍率、地點的掉落：讀取與載入檢查
public class EncounterContentTests
{
    private static readonly string TestContentDirectory = Path.Combine(AppContext.BaseDirectory, "TestContent");

    // 複製測試內容；encounters 是 null 時拿掉 encounters.json，edits 可以改其他內容檔的文字
    private static T WithContent<T>(string? encounters, Func<string, T> use, params (string File, string Find, string Replacement)[] edits)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(TestContentDirectory))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            var encountersPath = Path.Combine(directory.FullName, "encounters.json");
            if (encounters is null)
            {
                File.Delete(encountersPath);
            }
            else
            {
                File.WriteAllText(encountersPath, $$"""{ "encounters": [{{encounters}}] }""");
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

    private static readonly string ShippedContentDirectory = Path.Combine(BackendPaths.BackendDirectory, "content");

    // 搬遷的驗收（tasks 2.1）：每隻怪物原本的每個分區各一列、等級 1 到 1；沒寫分區的每個分區各一列、全域一列、地點不存在的沒有列
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void Every_monster_has_a_row_for_each_sub_place_it_was_in(bool shipped)
    {
        var content = JsonGameContent.Load(shipped ? ShippedContentDirectory : TestContentDirectory);
        var places = content.AllPlaces.ToDictionary(place => place.Id);

        IEnumerable<EncounterRow> RowsOf(MonsterDefinition monster) =>
            monster.PlaceId == MonsterPool.GlobalPlaceId ? [new EncounterRow(0, null, monster.Id, 1, 1)]
            : !places.TryGetValue(monster.PlaceId, out var place) ? []
            : !place.HasSubPlaces ? [new EncounterRow(place.Id, null, monster.Id, 1, 1)]
            : (monster.SubPlaces.Count > 0 ? monster.SubPlaces.Order() : place.SubPlaces.Select(subPlace => subPlace.Index))
                .Select(subPlace => new EncounterRow(place.Id, subPlace, monster.Id, 1, 1));

        var expected = content.AllMonsters.SelectMany(RowsOf).ToList();

        Assert.Equal(expected, content.AllEncounters);
        Assert.Equal(shipped ? 860 : 12, content.AllEncounters.Count);
    }

    // 規格 monster-levels「A converted monster」：史萊姆（monster-1）只有一列，地點 1 的分區 1、等級 1 到 1
    [Fact]
    public void A_converted_monster()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);

        Assert.Equal([new EncounterRow(1, 1, "monster-1", 1, 1)], content.AllEncounters.Where(row => row.MonsterId == "monster-1"));
    }

    [Fact]
    public void A_missing_file_is_an_empty_list()
    {
        Assert.Empty(Load(null).AllEncounters);
    }

    // 規格 monster-levels「One monster in two places」
    [Fact]
    public void One_monster_in_two_places()
    {
        var content = Load($"{Row(1, 1, "test-sprite", 1, 3)}, {Row(2, 2, "test-sprite", 30, 34)}");

        Assert.Equal(
            [new EncounterRow(1, 1, "test-sprite", 1, 3), new EncounterRow(2, 2, "test-sprite", 30, 34)],
            content.AllEncounters);
    }

    // 沒有分區的地點與全域的列不寫 subPlace
    [Fact]
    public void Rows_without_a_sub_place_load()
    {
        var content = Load($"{Row(20, null, "test-guardian")}, {Row(0, null, "test-bat", 2, 4)}");

        Assert.Equal([new EncounterRow(20, null, "test-guardian", 1, 1), new EncounterRow(0, null, "test-bat", 2, 4)], content.AllEncounters);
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
        var content = Load(Row(20, null, "test-guardian", 1, 100), hugeGuardian);

        Assert.Contains(Names(20, null, "test-guardian"), exception.Message);
        Assert.Single(content.AllEncounters);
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
