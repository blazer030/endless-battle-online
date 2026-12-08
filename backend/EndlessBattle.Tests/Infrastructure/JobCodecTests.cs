using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Infrastructure;

public class JobCodecTests
{
    public static TheoryData<string> ContentDirectories => CodecRoundTrip.ContentDirectories;

    [Theory]
    [MemberData(nameof(ContentDirectories))]
    public void JobCodec_RoundTripsContentFiles(string directory) =>
        CodecRoundTrip.AssertByteIdentical(directory, new JobCodec());

    [Fact]
    public void JobCodec_UnknownStatFailsAndNamesTheJob()
    {
        var codec = new JobCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        var text = files["jobs.json"];
        var withRequirement = text.Replace("\"statRequirements\": []", "\"statRequirements\": [{\"stat\": \"luck\", \"minimum\": 1}]", StringComparison.Ordinal);
        Assert.NotEqual(text, withRequirement);
        files["jobs.json"] = withRequirement;

        var exception = Assert.Throws<GameContentException>(() => codec.Read(files));

        Assert.Contains("luck", exception.Message);
    }

    // 規格 job-proficiency-levels：職業內容不再有 unlockLevel、proficiencyRequired；後台的格式嚴格，寫了就當未知欄位拒絕
    [Theory]
    [InlineData("\"unlockLevel\": 1")]
    [InlineData("\"proficiencyRequired\": 0")]
    public void JobCodec_RemovedFieldIsUnknown(string removed)
    {
        var codec = new JobCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        files["jobs.json"] = files["jobs.json"].Replace("\"id\": \"warrior\"", $"{removed}, \"id\": \"warrior\"", StringComparison.Ordinal);

        var exception = Assert.Throws<GameContentException>(() => codec.Read(files));

        Assert.Contains("jobs.json", exception.Message);
        Assert.Contains(removed.Split('"')[1], exception.Message);
    }
}
