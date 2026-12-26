using System.Text.Json.Nodes;
using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Infrastructure;

public class JobCodecTests
{
    [Fact]
    public void JobCodec_RoundTripsContentFiles() =>
        CodecRoundTrip.AssertByteIdentical(new JobCodec());

    // 跟內容載入一致：暴擊傷害寫成 150.0 也是整數 150，不丟例外
    [Fact]
    public void JobCodec_CriticalDamageWrittenWithADecimalPointIsAnInteger()
    {
        var codec = new JobCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        var text = files["jobs.json"];
        var warrior = text.IndexOf("{\"id\": \"warrior\"", StringComparison.Ordinal);
        var critical = text.IndexOf("\"criticalDamage\": {\"physical\": 150, \"magic\": 130}", warrior, StringComparison.Ordinal);
        files["jobs.json"] = string.Concat(text.AsSpan(0, critical), "\"criticalDamage\": {\"physical\": 150.0, \"magic\": 130.0}",
            text.AsSpan(critical + "\"criticalDamage\": {\"physical\": 150, \"magic\": 130}".Length));

        var record = codec.Read(files).Single(job => job.Id == "warrior");

        Assert.Equal((150, 130), (record.CriticalDamage.Physical, record.CriticalDamage.Magic));
    }

    // 跟內容載入一致：等級獎勵的 level 寫成 1.0 或 1e0 也是整數 1
    [Theory]
    [InlineData("1.0")]
    [InlineData("1e0")]
    public void JobCodec_BonusLevelWrittenWithADecimalPointIsAnInteger(string level)
    {
        var record = ReadWithFirstBonusLevel($"\"level\": {level}, ").Single(job => job.Id == "warrior");

        Assert.Equal(1, record.ProficiencyLevelBonuses[0].Level);
    }

    // 內容載入會擋的寫法這裡也擋，訊息指出職業、第幾筆與欄位
    [Theory]
    [InlineData("")]
    [InlineData("\"level\": null, ")]
    [InlineData("\"level\": 1.5, ")]
    [InlineData("\"level\": 3000000000, ")]
    [InlineData("\"level\": \"1\", ")]
    public void JobCodec_BonusLevelThatIsNotAnIntegerFailsAndNamesTheEntry(string level)
    {
        var exception = Assert.Throws<GameContentException>(() => ReadWithFirstBonusLevel(level));

        Assert.Contains("職業 warrior 的等級獎勵第 1 筆的 level 必須是整數", exception.Message);
    }

    private static IReadOnlyList<JobRecord> ReadWithFirstBonusLevel(string level)
    {
        var codec = new JobCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        var text = files["jobs.json"];
        files["jobs.json"] = text.Replace("{\"level\": 1, \"target\"", $"{{{level}\"target\"", StringComparison.Ordinal);
        Assert.NotEqual(text, files["jobs.json"]);
        return codec.Read(files);
    }

    // 缺陷：草稿的 normalAttack 寫成數字時讀職業會丟例外（API 回 500）；應該讀成 null，交給存檔與草稿檢查回報
    [Fact]
    public void JobCodec_NormalAttackThatIsNotAStringIsNull()
    {
        var codec = new JobCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        var text = files["jobs.json"];
        var warrior = text.IndexOf("{\"id\": \"warrior\"", StringComparison.Ordinal);
        var normalAttack = text.IndexOf("\"normalAttack\": \"Physical\"", warrior, StringComparison.Ordinal);
        files["jobs.json"] = string.Concat(text.AsSpan(0, normalAttack), "\"normalAttack\": 1", text.AsSpan(normalAttack + "\"normalAttack\": \"Physical\"".Length));

        var record = codec.Read(files).Single(job => job.Id == "warrior");

        Assert.Null(record.Damage.NormalAttack);
    }

    // 缺陷：草稿缺一組權重時讀成四個 0，寫回去卻原樣保留缺欄位的 damage，內容載入會拒絕；寫回時要補上空的那一組
    [Theory]
    [InlineData("magicWeights", "warrior", "\"magicWeights\": {}, ")]
    [InlineData("magicWeights", "warrior", "\"magicWeights\": {}, ", "\"magicWeights\": null, ")]
    [InlineData("physicalWeights", "sorcerer", "\"physicalWeights\": {}, ")]
    public void JobCodec_MissingDamageWeightsAreWrittenBackEmpty(string field, string jobId, string written, string replacement = "")
    {
        var codec = new JobCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        var text = files["jobs.json"];
        var at = text.IndexOf(written, text.IndexOf($"{{\"id\": \"{jobId}\"", StringComparison.Ordinal), StringComparison.Ordinal);
        files["jobs.json"] = string.Concat(text.AsSpan(0, at), replacement, text.AsSpan(at + written.Length));

        var saved = JsonNode.Parse(codec.Write(codec.Read(files), files)["jobs.json"])!["jobs"]!.AsArray().Single(job => job!["id"]!.GetValue<string>() == jobId);

        Assert.Equal("{}", saved!["damage"]![field]?.ToJsonString());
    }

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

    // 規格 content-draft「Saving a job writes only the current damage keys」：已移除的鍵（大小寫不拘，跟內容載入一致）不沿用，現行的鍵與值不變
    [Theory]
    [InlineData("weights")]
    [InlineData("physicalMultiplier")]
    [InlineData("magicMultiplier")]
    [InlineData("Weights")]
    public void JobCodec_DropsRemovedDamageKeys(string removed)
    {
        var codec = new JobCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        var clean = files["jobs.json"];
        var stale = JsonNode.Parse(clean)!;
        stale["jobs"]!.AsArray().Single(job => (string?)job!["id"] == "warrior")!["damage"]![removed] = 1;
        files["jobs.json"] = ContentFileFormatter.Format(stale);

        var written = codec.Write(codec.Read(files), files)["jobs.json"];

        Assert.True(JsonNode.DeepEquals(JsonNode.Parse(clean), JsonNode.Parse(written)));
    }
}
