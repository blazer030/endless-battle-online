using System.Text.Json.Nodes;
using EndlessBattle.Domain.Content;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Infrastructure;

// 規格 content-draft「Reading an unreadable draft is refused, not a server error」：手改壞的內容檔讀成紀錄時，
// 一律是帶訊息的 GameContentException（後台據此回 409），不是別種例外
public class UnreadableContentTests
{
    // 型別不對
    [Theory]
    [InlineData("damage", "5")]
    [InlineData("damage", """{ "physicalWeights": 5, "magicWeights": {}, "stability": 75 }""")]
    [InlineData("damage", """{ "physicalWeights": { "strength": "1" }, "magicWeights": {}, "stability": 75 }""")]
    [InlineData("damage", """{ "physicalWeights": {}, "magicWeights": {}, "stability": "75" }""")]
    [InlineData("damage", """{ "physicalWeights": {}, "magicWeights": {}, "stability": 75.5 }""")]
    [InlineData("damage", """{ "physicalWeights": {}, "magicWeights": {}, "stability": 75, "stability": 80 }""")]
    [InlineData("combatWeights", "[]")]
    [InlineData("combatWeights", """{ "hit": "x" }""")]
    [InlineData("combatWeights", """{ "hit": { "agility": true } }""")]
    [InlineData("criticalDamage", "true")]
    [InlineData("criticalDamage", """{ "physical": "150", "magic": 150 }""")]
    public void 職業的數值設定形狀不對時指出職業與欄位(string field, string value)
    {
        var message = Refusal(new JobCodec(), "jobs.json", "jobs", 0, field, value);

        Assert.Contains("warrior", message);
        Assert.Contains(field, message);
    }

    [Theory]
    [InlineData("title", null)]
    [InlineData("title", "null")]
    [InlineData("title", "5")]
    [InlineData("id", null)]
    [InlineData("daily", "\"yes\"")]
    public void 任務缺欄位或型別不對時指出檔案(string field, string? value) =>
        Assert.Contains("missions.json", Refusal(new MissionSummaryCodec(), "missions.json", "missions", 0, field, value));

    // 技能零件沒寫 kind 就不知道是哪一種
    [Theory]
    [InlineData("conditions")]
    [InlineData("costs")]
    [InlineData("effects")]
    public void 技能零件缺kind時指出檔案(string part)
    {
        var level = new JsonObject
        {
            ["level"] = 1, ["money"] = 0, ["cooldown"] = 0, ["conditions"] = new JsonArray(), ["costs"] = new JsonArray(), ["effects"] = new JsonArray(),
        };
        level[part] = new JsonArray(new JsonObject());

        Assert.Contains("skills.json", Refusal(new SkillCodec(), "skills.json", "skills", 0, "levels", new JsonArray(level).ToJsonString()));
    }

    // 陣列裡的 null：清單本身與巢狀的清單
    [Fact]
    public void 清單裡有null時指出檔案與位置()
    {
        AssertNullEntryRefused(new ItemCodec(), "items.json", "items");
        AssertNullEntryRefused(new MonsterCodec(), "monsters.json", "monsters");
        AssertNullEntryRefused(new MonsterCodec(), "monster-skills.json", "monsterSkills");
        AssertNullEntryRefused(new JobCodec(), "jobs.json", "jobs");
        AssertNullEntryRefused(new SkillCodec(), "skills.json", "skills");
        AssertNullEntryRefused(new SkillCodec(), "job-skills.json", "jobSkills");
        AssertNullEntryRefused(new AreaCodec(), "world.json", "areas");
        AssertNullEntryRefused(new PlaceCodec(), "world.json", "places");
        AssertNullEntryRefused(new EncounterCodec(), "encounters.json", "encounters");
        AssertNullEntryRefused(new MissionSummaryCodec(), "missions.json", "missions");
        Assert.Contains("[0].drops[0]", Refusal(new MonsterCodec(), "monsters.json", "monsters", 0, "drops", "[null]"));
    }

    [Fact]
    public void 最外層的鍵重複時指出檔案() =>
        Assert.Contains("items.json", RefusalOf(new ItemCodec(), "items.json", """{ "items": [], "items": [] }"""));

    private static void AssertNullEntryRefused<TRecord>(IContentCodec<TRecord> codec, string fileName, string array)
    {
        var file = JsonNode.Parse(Files(codec)[fileName])!;
        file[array]!.AsArray().Insert(1, null);

        var message = RefusalOf(codec, fileName, file.ToJsonString());

        Assert.Contains(fileName, message);
        Assert.Contains("[1]", message);
    }

    // 把陣列第 index 筆的一個欄位換成 value（照原文放進檔案；null 是拿掉那個欄位）
    private static string Refusal<TRecord>(IContentCodec<TRecord> codec, string fileName, string array, int index, string field, string? value)
    {
        var file = JsonNode.Parse(Files(codec)[fileName])!;
        var entry = file[array]![index]!.AsObject();
        entry.Remove(field);
        if (value is null)
        {
            return RefusalOf(codec, fileName, file.ToJsonString());
        }

        entry[field] = "@value@";
        return RefusalOf(codec, fileName, file.ToJsonString().Replace("\"@value@\"", value));
    }

    private static string RefusalOf<TRecord>(IContentCodec<TRecord> codec, string fileName, string text) =>
        Assert.Throws<GameContentException>(() => codec.Read(new Dictionary<string, string>(Files(codec)) { [fileName] = text })).Message;

    private static Dictionary<string, string> Files<TRecord>(IContentCodec<TRecord> codec) =>
        codec.FileNames.ToDictionary(name => name, name => File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "TestContent", name)));
}
