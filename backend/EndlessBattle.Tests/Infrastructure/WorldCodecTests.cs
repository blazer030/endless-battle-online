using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Infrastructure;

public class WorldCodecTests
{
    [Fact]
    public void WorldCodec_RoundTripsContentFiles()
    {
        CodecRoundTrip.AssertByteIdentical(new AreaCodec());
        CodecRoundTrip.AssertByteIdentical(new PlaceCodec());
    }

    [Fact]
    public void WorldCodec_KeepsTheOtherArrayAndStartingPlaceWhenWriting()
    {
        var codec = new PlaceCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        var places = codec.Read(files);

        var written = codec.Write([places[0] with { Name = "改名" }, .. places.Skip(1)], files)["world.json"];

        Assert.Contains("\"name\": \"改名\"", written);
        Assert.Contains("\"startingPlaceId\": 1", written);
        Assert.Contains("\"areas\": [", written);
    }

    // 大區的經驗倍率與地點的掉落：寫了就讀進紀錄、寫回原樣；沒寫時紀錄是 1 與空清單，寫回也不出現
    [Fact]
    public void WorldCodec_ReadsAndWritesTheExperienceMultiplierAndPlaceDrops()
    {
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), new PlaceCodec());
        var world = files["world.json"]
            .Replace("\"placeIds\": [1, 2, 20]}", "\"placeIds\": [1, 2, 20], \"experienceMultiplier\": 1.5}")
            .Replace("\"recommended\": [6, 15]}", "\"recommended\": [6, 15], \"drops\": [{\"itemId\": \"test-ore\", \"dropRarity\": 3}]}");
        Assert.Contains("\"experienceMultiplier\": 1.5", world);
        Assert.Contains("\"drops\": [", world);
        var edited = new Dictionary<string, string> { ["world.json"] = ContentFileFormatter.Format(System.Text.Json.Nodes.JsonNode.Parse(world)!.AsObject()) };

        var areas = new AreaCodec().Read(edited);
        var places = new PlaceCodec().Read(edited);

        Assert.Equal(1.5, areas.Single(area => area.Name == "測試大陸").ExperienceMultiplier);
        Assert.All(areas.Where(area => area.Name != "測試大陸"), area => Assert.Equal(1, area.ExperienceMultiplier));
        var cave = places.Single(place => place.Name == "測試洞窟");
        Assert.Equal([new MonsterDropRecord { ItemId = "test-ore", DropRarity = 3, MinimumMonsterLevel = null, MaximumMonsterLevel = null }], cave.Drops);
        Assert.All(places.Where(place => place.Name != "測試洞窟"), place => Assert.Empty(place.Drops));
        Assert.Equal(edited["world.json"], new AreaCodec().Write(areas, edited)["world.json"]);
        Assert.Equal(edited["world.json"], new PlaceCodec().Write(places, edited)["world.json"]);
    }

    // 大區的星數與解放任務（擊殺、交付、怪物等級下限）讀成紀錄再寫回，逐字不變
    [Fact]
    public void WorldCodec_RoundTripsAreaStars()
    {
        var world = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), new AreaCodec())["world.json"].Replace(
            "\"placeIds\": [1, 2, 20]}",
            """
            "placeIds": [1, 2, 20], "stars": [{"levelBonus": 0, "experienceMultiplier": 1}, {"levelBonus": 12, "experienceMultiplier": 1.2, "liberation": {"title": "解放測試大陸・2 星", "kills": [{"monsterId": "test-sprite", "count": 30}, {"monsterId": "test-guardian", "count": 5, "minimumMonsterLevel": 13}], "deliver": [{"itemId": "test-ore", "quantity": 5}]}}]}
            """);
        Assert.Contains("\"stars\": [", world);
        var files = new Dictionary<string, string> { ["world.json"] = world };

        var areas = new AreaCodec().Read(files);

        Assert.Equal(2, areas[0].Stars!.Count);
        Assert.Equal(world, new AreaCodec().Write(areas, files)["world.json"]);
        Assert.Equal(world, new PlaceCodec().Write(new PlaceCodec().Read(files), files)["world.json"]);
    }
}
