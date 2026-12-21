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

    // 規格 content-draft「Skill records carry the mage parts」：延後落下、全部暴擊後再打、改用另一種護甲、改扣 SP、縮短冷卻，整檔讀成紀錄再寫回逐字不變
    //（正式內容還沒有這些零件，加一招測試自己組的技能）
    [Fact]
    public void SkillCodec_RoundTripsTheMageParts()
    {
        const string mage = """
            {"id": "mage", "name": "魔導", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "說明", "maxLevel": 2, "levels": [{"level": 1, "money": 500, "cooldown": 10, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [], "effects": [{"kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical"}], "strikes": [{"source": "MagicDamage", "percent": 400, "damageType": "Magic"}], "strikeDelayRounds": 2}, {"level": 2, "money": 0, "cooldown": 4, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [], "effects": [{"kind": "ArmorSubstitution", "damageType": "Physical", "armor": "MagicArmor", "rounds": 4}, {"kind": "DamageToSkillPoints", "percent": 50, "rounds": 4}], "strikes": [{"source": "MagicDamage", "percent": 100, "damageType": "Magic"}, {"source": "MagicDamage", "percent": 150, "damageType": "Magic", "when": "AllPreviousStrikesCritical"}]}]},
            """;
        var codec = new SkillCodec();
        var files = new Dictionary<string, string>(CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec));
        files["skills.json"] = files["skills.json"].Replace("\"skills\": [\n", "\"skills\": [\n    " + mage + "\n", StringComparison.Ordinal);

        var written = codec.Write(codec.Read(files), files);

        Assert.Contains(mage, files["skills.json"], StringComparison.Ordinal);
        Assert.Equal(files["skills.json"], written["skills.json"]);
    }

    // 規格 content-draft「Skill records carry the fighter parts」：視為普通攻擊、能力增減的累加、累加的回合與落空歸零，整檔讀成紀錄再寫回逐字不變
    //（正式內容還沒有這些零件，加一招測試自己組的技能；沒寫的欄位維持沒寫，寫了 false 的維持 false）
    [Fact]
    public void SkillCodec_RoundTripsTheFighterParts()
    {
        const string fighter = """
            {"id": "fighter", "name": "格鬥", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "說明", "maxLevel": 2, "levels": [{"level": 1, "money": 500, "cooldown": 5, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [], "effects": [{"kind": "StatChange", "target": "Caster", "stat": "HitRating", "percent": -30, "rounds": 1}], "strikes": [{"source": "PhysicalDamage", "percent": 64, "hits": 5, "damageType": "Physical", "countsAsNormalAttack": true}, {"source": "PhysicalDamage", "percent": 150, "damageType": "Physical", "when": "AllPreviousStrikesHit", "countsAsNormalAttack": false}]}, {"level": 2, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [{"kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": {"trigger": "AttackHit", "maximum": 10, "rounds": 5, "resetOnMiss": true}}, {"kind": "ArmorIgnore", "percent": 2, "stacking": {"trigger": "AttackHit", "maximum": 5, "resetOnMiss": false}}]}]},
            """;
        var codec = new SkillCodec();
        var files = new Dictionary<string, string>(CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec));
        files["skills.json"] = files["skills.json"].Replace("\"skills\": [\n", "\"skills\": [\n    " + fighter + "\n", StringComparison.Ordinal);

        var written = codec.Write(codec.Read(files), files);

        Assert.Contains(fighter, files["skills.json"], StringComparison.Ordinal);
        Assert.Equal(files["skills.json"], written["skills.json"]);
    }

    // 規格 content-draft「Skill records carry the elemental swordsman parts」：SP 低於、下一擊、隨機屬性與排除劣勢、一部分轉真實傷害，
    // 整檔讀成紀錄再寫回逐字不變（沒寫的鍵維持沒寫：只有 alwaysCritical 的下一擊、沒寫 excludeDisadvantaged 的隨機屬性、固定屬性）
    [Fact]
    public void ElementalSwordsmanParts_RoundTripUnchanged()
    {
        const string swordsman = """
            {"id": "swordsman", "name": "元素", "slotType": "Active", "timing": "BeforeAttack", "role": "Support", "description": "說明", "maxLevel": 3, "levels": [{"level": 1, "money": 500, "cooldown": 6, "conditions": [{"kind": "SkillPointsBelow", "percent": 50}], "costs": [], "effects": [{"kind": "NextHit", "damagePercent": 30}, {"kind": "NextHit", "alwaysCritical": true}, {"kind": "NextHit", "damagePercent": 12.5, "alwaysCritical": false}]}, {"level": 2, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [{"kind": "AttackElement", "element": "Random", "rounds": 0}, {"kind": "DefenseElement", "element": "Random", "excludeDisadvantaged": true, "rounds": 0}, {"kind": "DefenseElement", "element": "Fire", "rounds": 0}]}, {"level": 3, "money": 0, "cooldown": 4, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [], "effects": [], "strikes": [{"source": "PhysicalDamage", "percent": 150, "damageType": "Physical", "modifiers": [{"kind": "TrueDamageShare", "percent": 30}]}]}]},
            """;
        var codec = new SkillCodec();
        var files = new Dictionary<string, string>(CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec));
        files["skills.json"] = files["skills.json"].Replace("\"skills\": [\n", "\"skills\": [\n    " + swordsman + "\n", StringComparison.Ordinal);

        var written = codec.Write(codec.Read(files), files);

        Assert.Contains(swordsman, files["skills.json"], StringComparison.Ordinal);
        Assert.Equal(files["skills.json"], written["skills.json"]);
    }

    // 規格 content-draft「Skill records carry the hexer parts」：疊層的持續傷害、強化持續傷害（只有 percent、只有 critical、兩項都有）、
    // 雙方的技能發動機率，整檔讀成紀錄再寫回逐字不變（沒寫的鍵維持沒寫）
    [Fact]
    public void HexerParts_RoundTripUnchanged()
    {
        const string hexer = """
            {"id": "hexer", "name": "咒術", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "說明", "maxLevel": 3, "levels": [{"level": 1, "money": 5000, "cooldown": 1, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [{"kind": "SkillPoints", "amount": 14}], "effects": [], "strikes": [{"source": "MagicDamage", "percent": 70, "damageType": "Magic", "onHit": [{"kind": "DamageOverTime", "scaling": [{"basis": "MagicDamage", "ratio": 0.1}], "rounds": 4, "layers": {"perApplication": 1, "maximum": 5}}]}]}, {"level": 2, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [{"kind": "DamageOverTimeBoost", "percent": 15, "rounds": 0}, {"kind": "DamageOverTimeBoost", "critical": true, "rounds": 0}, {"kind": "DamageOverTimeBoost", "percent": 12.5, "critical": false, "rounds": 0}, {"kind": "StatChange", "target": "Caster", "stat": "SkillActivationChance", "percent": 20, "rounds": 0}]}, {"level": 3, "money": 0, "cooldown": 7, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [], "effects": [{"kind": "StatChange", "target": "Opponent", "stat": "SkillActivationChance", "percent": -50, "rounds": 5}]}]},
            """;
        var codec = new SkillCodec();
        var files = new Dictionary<string, string>(CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec));
        files["skills.json"] = files["skills.json"].Replace("\"skills\": [\n", "\"skills\": [\n    " + hexer + "\n", StringComparison.Ordinal);

        var written = codec.Write(codec.Read(files), files);

        Assert.Contains(hexer, files["skills.json"], StringComparison.Ordinal);
        Assert.Equal(files["skills.json"], written["skills.json"]);
    }

    // 規格 content-draft「Skill records carry the tamer parts」：五個新效果種類、新條件、對象 Pet 與 EntryRate，整檔讀成紀錄再寫回逐字不變（沒寫的鍵維持沒寫）
    [Fact]
    public void TamerParts_RoundTripUnchanged()
    {
        const string tamer = """
            {"id": "tamer", "name": "馴獸", "slotType": "Active", "timing": "BeforeAttack", "role": "Attack", "description": "說明", "maxLevel": 3, "levels": [{"level": 1, "money": 5000, "cooldown": 3, "conditions": [{"kind": "Chance", "percent": 100}], "costs": [{"kind": "SkillPoints", "amount": 14}], "effects": [{"kind": "PetAssist", "percent": 120, "alwaysHit": true, "bonus": {"petHitPointsAbove": 50, "percent": 30}, "rounds": 0}, {"kind": "PetEntry", "rolled": true, "rounds": 0, "when": "AnyStrikeHit"}], "strikes": [{"source": "PhysicalDamage", "percent": 100, "damageType": "Physical"}]}, {"level": 2, "money": 0, "cooldown": 4, "conditions": [{"kind": "PetAbsentOrHitPointsBelow", "percent": 50}], "costs": [], "effects": [{"kind": "PetRestore", "percentOfMaximumHitPoints": 15, "rounds": 0}, {"kind": "PetEntry", "rolled": false}, {"kind": "PetAlwaysActs", "rounds": 3}, {"kind": "StatChange", "target": "Pet", "stat": "MagicDamage", "percent": 25, "rounds": 1}, {"kind": "PetAssist", "percent": 80}]}, {"level": 3, "money": 0, "cooldown": 0, "conditions": [], "costs": [], "effects": [{"kind": "PetRevive", "uses": 1, "percentOfMaximumHitPoints": 30, "rounds": 0}, {"kind": "PetRevive", "uses": 2, "percentOfMaximumHitPoints": 10}, {"kind": "StatChange", "target": "Pet", "stat": "EntryRate", "amount": 10, "rounds": 0}]}]},
            """;
        var codec = new SkillCodec();
        var files = new Dictionary<string, string>(CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec));
        files["skills.json"] = files["skills.json"].Replace("\"skills\": [\n", "\"skills\": [\n    " + tamer + "\n", StringComparison.Ordinal);

        var written = codec.Write(codec.Read(files), files);

        Assert.Contains(tamer, files["skills.json"], StringComparison.Ordinal);
        Assert.Equal(files["skills.json"], written["skills.json"]);
    }

    // 規格 content-draft「Skill records carry the ally parts」：條件 AllyHitPointsBelow、回復／持續回復／淨化的 target Ally，整檔讀成紀錄再寫回逐字不變；
    // 沒寫 target 的回復與淨化寫回也不帶這個鍵
    [Fact]
    public void AllyParts_RoundTripUnchanged()
    {
        const string mend = """
            {"id": "mend", "name": "治療", "slotType": "Active", "timing": "BeforeAttack", "role": "Support", "description": "說明", "maxLevel": 2, "levels": [{"level": 1, "money": 5000, "cooldown": 3, "conditions": [{"kind": "AllyHitPointsBelow", "percent": 60}], "costs": [{"kind": "SkillPoints", "amount": 14}], "effects": [{"kind": "Restore", "resource": "HitPoints", "scaling": [{"basis": "Intelligence", "ratio": 3}], "rounds": 0, "lowHitPoints": {"below": 30, "multiplier": 1.5}, "target": "Ally"}, {"kind": "Cleanse", "count": 1, "rounds": 0, "target": "Ally"}, {"kind": "RestoreOverTime", "resource": "HitPoints", "scaling": [{"basis": "Spirit", "ratio": 0.3}], "rounds": 3, "target": "Ally"}]}, {"level": 2, "money": 0, "cooldown": 3, "conditions": [{"kind": "AllyHitPointsBelow", "percent": 60}], "costs": [{"kind": "SkillPoints", "amount": 14}], "effects": [{"kind": "Restore", "resource": "HitPoints", "scaling": [{"basis": "Intelligence", "ratio": 3}], "rounds": 0}, {"kind": "Cleanse", "count": 1, "rounds": 0}]}]},
            """;
        var codec = new SkillCodec();
        var files = new Dictionary<string, string>(CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec));
        files["skills.json"] = files["skills.json"].Replace("\"skills\": [\n", "\"skills\": [\n    " + mend + "\n", StringComparison.Ordinal);

        var written = codec.Write(codec.Read(files), files);

        Assert.Contains(mend, files["skills.json"], StringComparison.Ordinal);
        Assert.Equal(files["skills.json"], written["skills.json"]);
    }

    // 新零件帶不認得的鍵：讀取失敗、點名檔案與鍵
    [Theory]
    [InlineData("""{"kind": "PetRevive", "uses": 1, "percentOfMaximumHitPoints": 30, "rounds": 0, "power": 3}""")]
    [InlineData("""{"kind": "PetAssist", "percent": 80, "bonus": {"petHitPointsAbove": 50, "percent": 30, "power": 3}}""")]
    public void TamerPart_UnknownFieldFailsAndNamesTheFile(string effect)
    {
        var codec = new SkillCodec();
        var files = new Dictionary<string, string>(CodecRoundTrip.ReadFiles(Path.Combine(AppContext.BaseDirectory, "TestContent"), codec));
        files["skills.json"] = files["skills.json"].Replace(
            "\"effects\": [{\"kind\": \"StatChange\", \"target\": \"Caster\", \"stat\": \"PhysicalArmor\", \"percent\": 1, \"rounds\": 0}]",
            $"\"effects\": [{effect}]", StringComparison.Ordinal);

        var exception = Assert.Throws<GameContentException>(() => codec.Read(files));

        Assert.Contains("skills.json", exception.Message);
        Assert.Contains("power", exception.Message);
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
