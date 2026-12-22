using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Infrastructure;

public class EncounterCodecTests
{
    public static TheoryData<string> ContentDirectories => CodecRoundTrip.ContentDirectories;

    [Theory]
    [MemberData(nameof(ContentDirectories))]
    public void EncounterCodec_RoundTripsContentFiles(string directory) =>
        CodecRoundTrip.AssertByteIdentical(directory, new EncounterCodec());

    // 規格 content-draft：紀錄的 id 是 <placeId>:<subPlace>:<monsterId>，沒有分區寫 0；id 不寫進 encounters.json
    [Fact]
    public void EncounterCodec_NamesEachRowByPlaceSubPlaceAndMonster()
    {
        var codec = new EncounterCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);

        var records = codec.Read(files);

        Assert.Equal(
            new EncounterRecord { PlaceId = 1, SubPlace = 1, MonsterId = "test-sprite", MinimumLevel = 1, MaximumLevel = 1, MinimumStars = 1 },
            records[0]);
        Assert.Equal("1:1:test-sprite", records[0].Id);
        Assert.Equal("20:0:test-guardian", records.Single(record => record.MonsterId == "test-guardian").Id);
        Assert.DoesNotContain("\"id\"", codec.Write(records, files)["encounters.json"]);
    }
}
