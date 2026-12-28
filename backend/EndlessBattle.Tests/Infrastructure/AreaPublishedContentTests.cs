using System.Text.Json.Nodes;
using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 規格 content-draft「Area records carry the published flag」
public class AreaPublishedContentTests
{
    private static readonly AreaCodec Codec = new();

    private static JsonGameContent LoadWith(string published) =>
        EditedTestContent.Load(EditedTestContent.Central(area => area["published"] = JsonNode.Parse(published)));

    // central 的 published 寫成 json；null 表示沒有這個欄位
    private static Dictionary<string, string> WorldWith(string? json)
    {
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), Codec);
        return json is null ? files : new() { ["world.json"] = files["world.json"].Replace("\"placeIds\": [1, 2, 20]}", $"\"placeIds\": [1, 2, 20], \"published\": {json}}}") };
    }

    private static string Save(bool published, Dictionary<string, string> files)
    {
        var areas = Codec.Read(files);
        return Codec.Write([areas[0] with { Published = published }, .. areas.Skip(1)], files)["world.json"];
    }

    [Fact]
    public void An_area_without_the_field_is_published() => Assert.True(EditedTestContent.Load().GetArea("central").Published);

    [Theory]
    [InlineData("true", true)]
    [InlineData("false", false)]
    public void The_field_is_read(string json, bool published) => Assert.Equal(published, LoadWith(json).GetArea("central").Published);

    public static TheoryData<string> NotBooleans => ["\"no\"", "0", "[]", "null"];

    [Theory]
    [MemberData(nameof(NotBooleans))]
    public void A_value_that_is_not_a_boolean_is_rejected(string json)
    {
        var exception = EditedTestContent.Rejected(("world.json", world =>
            world["areas"]!.AsArray().Single(area => area!["id"]!.GetValue<string>() == "central")!["published"] = JsonNode.Parse(json)));

        Assert.Contains("central", exception.Message);
        Assert.Contains("published", exception.Message);
    }

    [Theory]
    [MemberData(nameof(NotBooleans))]
    public void The_record_rejects_a_value_that_is_not_a_boolean(string json)
    {
        var exception = Assert.Throws<GameContentException>(() => Codec.Read(WorldWith(json)));

        Assert.Contains("central", exception.Message);
        Assert.Contains("published", exception.Message);
    }

    [Fact]
    public void An_unpublished_area_is_written_with_the_field()
    {
        var written = Save(published: false, WorldWith(null));

        Assert.Equal(WorldWith("false")["world.json"], written);
        Assert.False(Codec.Read(new Dictionary<string, string> { ["world.json"] = written })[0].Published);
    }

    [Fact]
    public void A_published_area_is_written_without_the_field() => Assert.Equal(WorldWith(null)["world.json"], Save(published: true, WorldWith("false")));
}
