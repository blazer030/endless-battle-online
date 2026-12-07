using System.Text.Json;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 character-stats：道具的生命、體質、信仰照等值換成 HP 上限 ×25、物理護甲、魔法護甲；能力藥水另有例外
public class OfficialItemStatsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    // 能力型別已經沒有生命、體質、信仰；這裡直接掃內容檔，確認被移除的鍵一個都不剩
    [Theory]
    [InlineData("items.json", new[] { "life", "vit", "be", "au" })]
    [InlineData("jobs.json", new[] { "life", "vit", "be", "au" })]
    [InlineData("monsters.json", new[] { "life", "vit", "be", "au" })]
    public void OfficialContent_HasNoRemovedStatKeys(string file, string[] removedKeys)
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", file)));

        Assert.Empty(KeysOf(document.RootElement).Where(removedKeys.Contains).Distinct());
    }

    // 技能的能力欄位（stat、basis）不再出現 vitality、faith、charisma
    [Fact]
    public void OfficialSkills_HaveNoRemovedStat()
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "skills.json")));

        Assert.Empty(StatValuesOf(document.RootElement).Where(value => value is "vitality" or "faith" or "charisma").Distinct());
    }

    private static IEnumerable<string> KeysOf(JsonElement element) => element.ValueKind switch
    {
        JsonValueKind.Object => element.EnumerateObject().SelectMany(property => KeysOf(property.Value).Prepend(property.Name)),
        JsonValueKind.Array => element.EnumerateArray().SelectMany(KeysOf),
        _ => [],
    };

    private static IEnumerable<string> StatValuesOf(JsonElement element) => element.ValueKind switch
    {
        JsonValueKind.Object => element.EnumerateObject().SelectMany(property =>
            property.Name is "stat" or "basis" && property.Value.ValueKind == JsonValueKind.String
                ? [property.Value.GetString()!]
                : StatValuesOf(property.Value)),
        JsonValueKind.Array => element.EnumerateArray().SelectMany(StatValuesOf),
        _ => [],
    };

    // item-1384 巨石槌原本是力量 5、智力 13、體質 14、魅力 15、信仰 16、物攻 225
    // item-589 生命魔石LV1 原本是生命 3、HP 上限 15；item-1893 綠精鍊石LV1 原本是生命 2～3
    [Fact]
    public void ConvertedEquipment_KeepsWhatItGave()
    {
        var hammer = Content.GetItem("item-1384");
        Assert.Equal(StatBonus.Zero with { Strength = 5, Intelligence = 13, Spirit = 15, Attack = 225, Defense = 14, MagicDefense = 16 }, hammer.Bonus);
        Assert.Equal(145, hammer.Requires.Strength);

        Assert.Equal(StatBonus.Zero with { MaxHealthPoints = 90 }, Content.GetItem("item-589").Stone!.Fixed);
        Assert.Equal(new StatRange(50, 75), Content.GetItem("item-1893").Refine!.MaxHealthPoints);
    }

    [Theory]
    [InlineData("item-283", 3, 0, 0, 0, 0)]
    [InlineData("item-284", 0, 0, 3, 0, 0)]
    [InlineData("item-285", 0, 3, 0, 0, 0)]
    [InlineData("item-286", 0, 0, 0, 0, 75)]
    [InlineData("item-287", 0, 0, 0, 0, 75)]
    [InlineData("item-288", 0, 0, 0, 3, 0)]
    [InlineData("item-289", 0, 0, 0, 3, 0)]
    public void StatPotions_GiveBaseMaximumHealthOrSpirit(string itemId, int strength, int intelligence, int agility, int spirit, int maxHealthPoints) =>
        Assert.Equal(
            StatBonus.Zero with { Strength = strength, Intelligence = intelligence, Agility = agility, Spirit = spirit, MaxHealthPoints = maxHealthPoints },
            Content.GetItem(itemId).Bonus);
}
