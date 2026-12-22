using System.Text.Json.Nodes;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 規格 region-liberation「Every place is entered without a key or a pass」：地點的 restricted 與道具的 key 移除後不能再寫
public class RemovedPlaceAndItemFieldsTests
{
    private static readonly string TestContentDirectory = Path.Combine(AppContext.BaseDirectory, "TestContent");

    // 複製測試內容，在 file 的 array 裡 id 那一筆加上 field
    private static string LoadRejection(string file, string array, string id, string field, string value)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var source in Directory.GetFiles(TestContentDirectory))
            {
                File.Copy(source, Path.Combine(directory.FullName, Path.GetFileName(source)));
            }

            var path = Path.Combine(directory.FullName, file);
            var root = JsonNode.Parse(File.ReadAllText(path))!;
            root[array]!.AsArray().Single(entry => entry!["id"]!.ToString() == id)![field] = JsonNode.Parse(value);
            File.WriteAllText(path, root.ToJsonString());
            return Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory.FullName)).Message;
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    // The old fields are refused
    [Theory]
    [InlineData("world.json", "places", "17", "restricted", "true", "地區 17")]
    [InlineData("world.json", "places", "17", "restricted", "false", "地區 17")]
    [InlineData("items.json", "items", "test-key", "key", """{ "placeId": 17, "seconds": 86400 }""", "道具 test-key")]
    public void Load_RejectsARemovedField(string file, string array, string id, string field, string value, string named)
    {
        var message = LoadRejection(file, array, id, field, value);

        Assert.Contains(named, message);
        Assert.Contains(field, message);
    }

    // 裝備不能有的欄位只列還存在的
    [Fact]
    public void Load_NamesOnlyExistingFieldsForEquipment()
    {
        Assert.Equal(
            "裝備 test-sword 不能有 consumable、supplyHealthPoints、supplyManaPoints、amount、refine、stone、elixir",
            LoadRejection("items.json", "items", "test-sword", "supplyHealthPoints", "5"));
    }

    // Keys stay as plain items：官方四把鑰匙還是分類 Key，勳章所四個兌換照原本的費用給
    [Fact]
    public void OfficialKeys_StayAsPlainItems()
    {
        var directory = Path.Combine(BackendPaths.BackendDirectory, "content");
        var content = JsonGameContent.Load(directory);
        var items = JsonNode.Parse(File.ReadAllText(Path.Combine(directory, "items.json")))!["items"]!.AsArray();
        (string Id, string Name, string ExchangeId, (string, int)[] Cost)[] expected =
        [
            ("item-1338", "洞窟鑰匙", "honour-3", [("item-1306", 2)]),
            ("item-1339", "日末鑰匙", "honour-4", [("item-1307", 4)]),
            ("item-1405", "靜止鑰匙", "honour-29", [("item-1305", 3), ("item-1307", 3)]),
            ("item-1522", "黑曜鑰匙", "honour-101", [("item-1306", 8), ("item-1307", 5)]),
        ];

        Assert.Equal(expected.Select(key => key.Id), content.AllItems.Where(item => item.Category == ItemCategory.Key).Select(item => item.Id));
        foreach (var (id, name, exchangeId, cost) in expected)
        {
            Assert.Equal(name, content.GetItem(id).Name);
            Assert.False(items.Single(item => item!["id"]!.ToString() == id)!.AsObject().ContainsKey("key"));
            var exchange = content.HonourShop.Single(entry => entry.Id == exchangeId);
            Assert.Equal((id, 1), (exchange.ItemId, exchange.Quantity));
            Assert.Equal(cost, exchange.Cost.Select(entry => (entry.ItemId, entry.Quantity)));
        }
    }
}
