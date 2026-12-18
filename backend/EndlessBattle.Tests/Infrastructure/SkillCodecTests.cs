using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Infrastructure;

public class SkillCodecTests
{
    public static TheoryData<string> ContentDirectories => CodecRoundTrip.ContentDirectories;

    [Theory]
    [MemberData(nameof(ContentDirectories))]
    public void SkillCodec_RoundTripsContentFiles(string directory) =>
        CodecRoundTrip.AssertByteIdentical(directory, new SkillCodec());

    // 規格 battle-turn-flow「Skills have a role」：讀成紀錄的類型（測試內容的連擊是攻擊、爆氣是輔助），寫回時逐字保留在 timing 之後
    [Fact]
    public void SkillCodec_KeepsTheRole()
    {
        var codec = new SkillCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);

        var records = codec.Read(files);

        Assert.Equal((SkillRole.Attack, SkillRole.Support), (records.Single(record => record.Id == "combo").Role, records.Single(record => record.Id == "burst").Role));
        Assert.Contains("\"timing\": \"BeforeAttack\", \"role\": \"Attack\",", files["skills.json"], StringComparison.Ordinal);
        Assert.Equal(files["skills.json"], codec.Write(records, files)["skills.json"]);
    }

    // 規格 content-draft「Skill records carry the priest parts」：低血加倍、常駐以最大值比例的持續回復、解除減益、低血回復、看雙方 HP 比例的傷害倍率，
    // 整檔讀成紀錄再寫回逐字不變（正式內容還沒有這些零件，加一招測試自己組的技能）
    [Fact]
    public void SkillCodec_RoundTripsThePriestParts()
    {
        const string priest = """
            {"id": "priest", "name": "祈禱", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "說明", "maxLevel": 2, "levels": [{"level": 1, "money": 500, "cooldown": 1, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [], "effects": [{"kind": "Cleanse", "count": 1, "rounds": 0}], "strikes": [{"source": "MagicDamage", "percent": 100, "damageType": "Magic", "modifiers": [{"kind": "DamageMultiplier", "percent": 125, "opponentHitPointsShareAboveOwn": true}], "onHit": [{"kind": "Restore", "resource": "HitPoints", "percentOfDamage": 22, "rounds": 0, "lowHitPoints": {"below": 50, "multiplier": 2}}]}]}, {"level": 2, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [{"kind": "RestoreOverTime", "resource": "SkillPoints", "percentOfMaximum": 2, "rounds": 0}, {"kind": "Rescue", "hitPointsBelow": 25, "percentOfMaximumHitPoints": 40, "uses": 1, "rounds": 0}]}]},
            """;
        var codec = new SkillCodec();
        var files = new Dictionary<string, string>(CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec));
        files["skills.json"] = files["skills.json"].Replace("\"skills\": [\n", "\"skills\": [\n    " + priest + "\n", StringComparison.Ordinal);

        var written = codec.Write(codec.Read(files), files);

        Assert.Contains(priest, files["skills.json"], StringComparison.Ordinal);
        Assert.Equal(files["skills.json"], written["skills.json"]);
    }

    // 規格 content-draft「Skill records carry the bard parts」：對象我方、封鎖機率加成、有增益時才回復、施放時放大，整檔讀成紀錄再寫回逐字不變
    [Fact]
    public void SkillCodec_RoundTripsTheBardParts()
    {
        const string bard = """
            {"id": "bard", "name": "吟遊", "slotType": "Active", "timing": "BeforeAttack", "role": "Support", "description": "說明", "maxLevel": 2, "levels": [{"level": 1, "money": 500, "cooldown": 6, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [], "effects": [{"kind": "StatChange", "target": "OwnSide", "stat": "MagicDamage", "percent": 15, "rounds": 3}, {"kind": "Silence", "chance": 27, "rounds": 2, "chanceBonus": {"opponentHitPointsAbove": 50, "amount": 15}}]}, {"level": 2, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [{"kind": "RestoreOverTime", "resource": "HitPoints", "percentOfMaximum": 1.5, "rounds": 0, "whileBuffed": true}, {"kind": "CastAmplify", "chance": 25, "percent": 100, "rounds": 0}]}]},
            """;
        var codec = new SkillCodec();
        var files = new Dictionary<string, string>(CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec));
        files["skills.json"] = files["skills.json"].Replace("\"skills\": [\n", "\"skills\": [\n    " + bard + "\n", StringComparison.Ordinal);

        var written = codec.Write(codec.Read(files), files);

        Assert.Contains(bard, files["skills.json"], StringComparison.Ordinal);
        Assert.Equal(files["skills.json"], written["skills.json"]);
    }

    [Fact]
    public void SkillCodec_UnknownEffectFieldFailsAndNamesTheFile()
    {
        var codec = new SkillCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        files["skills.json"] = files["skills.json"].Replace("\"kind\": \"StatChange\",", "\"kind\": \"StatChange\", \"power\": 3,", StringComparison.Ordinal);

        var exception = Assert.Throws<GameContentException>(() => codec.Read(files));

        Assert.Contains("skills.json", exception.Message);
        Assert.Contains("power", exception.Message);
    }

    [Fact]
    public void SkillCodec_JobRowOfUnknownSkillFailsInsteadOfBeingDropped()
    {
        var codec = new SkillCodec();
        var files = CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec);
        files["job-skills.json"] = files["job-skills.json"].Replace("\"skillId\": \"burst\"", "\"skillId\": \"no-such-skill\"", StringComparison.Ordinal);

        var exception = Assert.Throws<GameContentException>(() => codec.Read(files));

        Assert.Contains("job-skills.json", exception.Message);
    }
}
