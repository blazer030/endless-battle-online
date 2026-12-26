using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Honour;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

public class JsonGameContentTests
{
    private static readonly string ShippedContentDirectory = Path.Combine(BackendPaths.BackendDirectory, "content");

    // 怪物用測試內容（每一欄都不同的數值），道具照抄 backend/content 的 items.json：內容檔的鍵是儲存格式，Domain 改名後也要讀出同樣的值
    [Fact]
    public void JsonGameContent_LoadsMonsterStatsFromContentKeys()
    {
        var wolf = EditedTestContent.Load(EditWolf(monster => (monster["strength"], monster["intelligence"]) = (31, 32))).GetMonster("test-wolf");
        Assert.Equal(
            (95, 10, 20, 6, 9, 5, 13, 7, 31, 32),
            (wolf.HealthPoints, wolf.ManaPoints, wolf.Attack, wolf.MagicAttack, wolf.Defense, wolf.MagicDefense, wolf.Agility, wolf.Spirit, wolf.Strength, wolf.Intelligence));

        var content = JsonGameContent.Load(ShippedContentDirectory);

        var staff = content.GetItem("item-6");
        Assert.Equal(new StatBonus(0, 0, 0, 0, 0, 18, 0, 0), staff.Bonus);
        Assert.Equal(new EquipmentRequirement(8, 8, 8, 0), staff.Requires);

        var lifeStone = content.GetItem("item-589").Stone!;
        // 原本生命 3、HP 上限 15：生命換成 HP 上限 ×25
        Assert.Equal(StatBonus.Zero with { MaxHealthPoints = 90 }, lifeStone.Fixed);

        var randomStone = content.GetItem("item-2265").Stone!;
        // 原本體質 10～21：換成物理護甲
        Assert.Equal(StatBonus.Zero with { Strength = 25, Defense = 10, MaxHealthPoints = 700 }, randomStone.Min);
        Assert.Equal(StatBonus.Zero with { Strength = 40, Defense = 21, MaxHealthPoints = 1900 }, randomStone.Max);
    }

    // 規格「Content files use complete names」：縮寫的舊鍵不相容，載入失敗並指出檔案與鍵
    [Theory]
    [InlineData("monsters.json", "\"physicalDamage\":", "\"at\":", "at")]
    [InlineData("items.json", "\"strength\":", "\"str\":", "str")]
    [InlineData("jobs.json", "\"healthPoints\":", "\"hp\":", "hp")]
    [InlineData("monsters.json", "\"dropRarity\":", "\"topr\":", "topr")]
    [InlineData("monsters.json", "\"encounterRate\":", "\"meet\":", "meet")]
    public void Load_RejectsAbbreviatedKeys(string fileName, string completeKey, string abbreviatedKey, string key)
    {
        var exception = LoadShippedContentWith(fileName, completeKey, abbreviatedKey);
        Assert.Contains(fileName, exception.Message);
        Assert.Contains($"「{key}」", exception.Message);
    }

    // 規格「Content files use complete names」的值：列舉值首字大寫、不縮寫，舊值載入失敗並指出值
    [Theory]
    [InlineData("jobs.json", "\"mainStat\": \"Strength\"", "\"mainStat\": \"str\"", "str")]
    [InlineData("items.json", "\"kind\": \"Experience\"", "\"kind\": \"Exp\"", "Exp")]
    [InlineData("inn.json", "\"kind\": \"JobExperience\"", "\"kind\": \"JobExp\"", "JobExp")]
    [InlineData("skills.json", "\"stat\": \"EvasionRating\"", "\"stat\": \"evasionRating\"", "evasionRating")]
    [InlineData("skills.json", "\"basis\": \"Intelligence\"", "\"basis\": \"intelligence\"", "intelligence")]
    public void Load_RejectsOldEnumerationValues(string fileName, string completeValue, string oldValue, string value)
    {
        var exception = LoadShippedContentWith(fileName, completeValue, oldValue);
        Assert.Contains(value, exception.Message);
    }

    // 規格「Skill effects apply to the new battle values」：舊的戰鬥數值名稱載入失敗並指出技能
    [Theory]
    [InlineData("\"stat\": \"PhysicalDamage\"", "\"stat\": \"Attack\"", "skill-1", "Attack")]
    [InlineData("\"stat\": \"PhysicalCriticalDamage\"", "\"stat\": \"PhysicalCriticalCap\"", "skill-464", "PhysicalCriticalCap")]
    [InlineData("\"stat\": \"MagicArmor\"", "\"stat\": \"MagicDefense\"", "skill-51", "MagicDefense")]
    public void Load_RejectsOldBattleValueNames(string newValue, string oldValue, string skillId, string value)
    {
        var exception = LoadShippedContentWith("skills.json", newValue, oldValue);
        Assert.Contains(skillId, exception.Message);
        Assert.Contains(value, exception.Message);
    }

    // 需求「Every level is set separately up to the maximum level」：每一級只有金幣花費，帶舊的 proficiency 載入失敗並指出鍵
    [Fact]
    public void 技能等級帶proficiency載入失敗() =>
        AssertSkillsRejected(
            ComposedSkillJson("burst", 1,
                $$"""{ "level": 1, "money": 500, "proficiency": 300, "cooldown": 0, "conditions": {{ChanceForty}}, "costs": [], "effects": {{AttackUp}} }"""),
            "「proficiency」");

    // 設計「怪物的 jobExperience 欄位整個拿掉」：熟練度只靠升級，怪物還寫著這個鍵就載入失敗並指出鍵
    [Fact]
    public void 怪物帶jobExperience載入失敗()
    {
        var exception = LoadShippedContentWith("monsters.json", "\"encounterRate\":", "\"jobExperience\": 1, \"encounterRate\":");
        Assert.Contains("monsters.json", exception.Message);
        Assert.Contains("「jobExperience」", exception.Message);
    }

    // 規格 monster-experience「A monster without experience」：缺 experience 載入失敗，訊息指出怪物與欄位
    [Fact]
    public void 怪物缺experience載入失敗()
    {
        var exception = EditedTestContent.Rejected(EditWolf(monster => monster.Remove("experience")));
        Assert.Contains("test-wolf", exception.Message);
        Assert.Contains("experience", exception.Message);
    }

    // 規格 monster-experience「A negative experience」
    [Fact]
    public void 怪物experience為負載入失敗()
    {
        var exception = EditedTestContent.Rejected(EditWolf(monster => monster["experience"] = -1));
        Assert.Contains("test-wolf", exception.Message);
        Assert.Contains("experience", exception.Message);
    }

    // 規格 monster-experience「The script produces the starting value」的例子表：匯入時填的初始值式子本身（正式內容之後可手調，不比對）
    [Theory]
    [InlineData(2, 19, 15, 13)]
    [InlineData(100, 300, 100, 9000)]
    [InlineData(450, 2000, 1000, 167670)]
    public void 初始經驗式子符合例子表(int level, int physicalDamage, int magicDamage, int expected) =>
        Assert.Equal(expected, StartingExperience(level, physicalDamage, magicDamage));

    // 規格「A hand-tuned value is accepted」：經驗與初始值式子不同也照常載入，數字照內容
    [Fact]
    public void 怪物experience可以不等於初始值式子()
    {
        var experience = EditedTestContent.Load(EditWolf(monster => monster["experience"] = 500)).GetMonster("test-wolf").Experience;

        Assert.Equal(500, experience);
    }

    // （（物理傷害＋魔法傷害）÷ 2 ＋ 等級 ÷ 2）× 等級 × 0.36，等級 450 以上再 ×0.6，.5 遠離零
    private static int StartingExperience(int level, int physicalDamage, int magicDamage)
    {
        var value = ((physicalDamage + magicDamage) / 2m + level / 2m) * level * 0.36m * (level >= 450 ? 0.6m : 1m);
        return (int)Math.Round(value, MidpointRounding.AwayFromZero);
    }

    // 需求「Content files use complete names」：正式內容不再有這次拿掉的鍵
    [Fact]
    public void 正式內容沒有被移除的鍵()
    {
        Assert.DoesNotContain("\"jobExperience\"", File.ReadAllText(Path.Combine(ShippedContentDirectory, "monsters.json")), StringComparison.Ordinal);
        Assert.DoesNotContain("\"proficiency\"", File.ReadAllText(Path.Combine(ShippedContentDirectory, "skills.json")), StringComparison.Ordinal);
    }

    // 規格「A stun chance can depend on comparing a stat」已移除：暈眩帶 chanceByStat 載入失敗並指出技能
    [Fact]
    public void Load_RejectsChanceByStat() =>
        AssertSkillsRejected(
            ComposedSkillJson("apparent-death", 1, ComposedLevel(1, ChanceForty,
                """[{ "kind": "Stun", "chance": 14, "chanceByStat": { "stat": "Intelligence", "percent": 5 }, "rounds": 1 }]""")),
            "apparent-death");

    // 改測試內容裡的測試寒狼（test-wolf）
    private static (string File, Action<JsonNode> Edit) EditWolf(Action<JsonObject> edit) =>
        ("monsters.json", file => edit(file["monsters"]!.AsArray().Single(monster => (string?)monster!["id"] == "test-wolf")!.AsObject()));

    // 複製正式內容、把檔案裡第一個 find 換成 replacement 後載入，回傳載入失敗的例外
    private static GameContentException LoadShippedContentWith(string fileName, string find, string replacement) =>
        WithShippedContent(fileName, find, replacement, directory => Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory)));

    // 複製正式內容、把檔案裡第一個 find 換成 replacement，交給 use 處理複製出來的目錄
    private static T WithShippedContent<T>(string fileName, string find, string replacement, Func<string, T> use)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(ShippedContentDirectory, "*.json"))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            var path = Path.Combine(directory.FullName, fileName);
            var text = File.ReadAllText(path);
            var at = text.IndexOf(find, StringComparison.Ordinal);
            File.WriteAllText(path, at < 0 ? text : string.Concat(text.AsSpan(0, at), replacement, text.AsSpan(at + find.Length)));

            return use(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private const string ValidMonster =
        """{ "id": "sprite", "name": "雪精", "healthPoints": 60, "manaPoints": 10, "physicalDamage": 14, "magicDamage": 8, "physicalArmor": 6, "magicArmor": 4, "agility": 9, "spirit": 6, "element": 2, "encounterRate": 0, "experience": 10, "money": 5 }""";

    // ValidMonster 是全域怪，每個地區都遇得到
    private const string ValidEncounters = """{ "encounters": [{ "placeId": 0, "monsterId": "sprite", "minimumLevel": 1, "maximumLevel": 1 }] }""";

    private const string ValidMonsters = $$"""{ "monsters": [{{ValidMonster}}] }""";

    private const string ValidGrowth =
        """{ "strength": [2, 3], "intelligence": [0, 1], "agility": [1, 2], "spirit": [0, 1], "healthPoints": [40, 60], "manaPoints": [2, 4] }""";

    private const string ValidDamage =
        """{ "physicalWeights": { "strength": 1.2, "agility": 0.4 }, "magicWeights": {}, "stability": 75, "normalAttack": "Physical" }""";

    private const string ValidLevelCosts = "[4000, 6000, 9000, 13000, 18000]";

    // 規格 combat-stat-weights「A complete set of weights loads」
    private const string ValidCombatWeights =
        """{ "hit": { "strength": 0.3, "agility": 0.7 }, "evasion": { "agility": 1 }, "physicalCritical": { "agility": 1 }, "magicCritical": { "spirit": 1 }, "physicalCriticalResistance": { "agility": 1 }, "magicCriticalResistance": { "spirit": 1 }, "magicResistance": { "spirit": 1 }, "statusResistance": { "spirit": 1 }, "physicalArmor": { "strength": 0.2 }, "magicArmor": { "spirit": 0.1 } }""";

    private const string ValidCriticalDamage = """{ "physical": 150, "magic": 130 }""";

    private const string ValidFourLevelBonuses =
        """{ "level": 1, "target": "Strength", "kind": "Flat", "value": 10 }, { "level": 2, "target": "Strength", "kind": "Flat", "value": 10 }, { "level": 3, "target": "Strength", "kind": "Flat", "value": 10 }, { "level": 4, "target": "Strength", "kind": "Flat", "value": 10 }""";

    private const string ValidLastLevelBonus = """{ "level": 5, "target": "Strength", "kind": "Flat", "value": 10 }""";

    private const string ValidLevelBonuses = $"[{ValidFourLevelBonuses}, {ValidLastLevelBonus}]";

    private const string ValidWarrior =
        $$"""{ "id": "warrior", "name": "戰士", "tier": 1, "parentId": null, "proficiencyLevelCosts": {{ValidLevelCosts}}, "proficiencyRequirements": [], "proficiencyLevelBonuses": {{ValidLevelBonuses}}, "statRequirements": [], "mainStat": "Strength", "damage": {{ValidDamage}}, "combatWeights": {{ValidCombatWeights}}, "criticalDamage": {{ValidCriticalDamage}}, "growth": {{ValidGrowth}}, "start": { "healthPoints": 350, "manaPoints": 60 } }""";

    private const string ValidBerserkerRequirements = """[{ "jobId": "warrior", "level": 3 }]""";

    private const string ValidBerserker =
        $$"""{ "id": "berserker", "name": "劍士", "tier": 2, "parentId": "warrior", "proficiencyLevelCosts": {{ValidLevelCosts}}, "proficiencyRequirements": {{ValidBerserkerRequirements}}, "proficiencyLevelBonuses": {{ValidLevelBonuses}}, "statRequirements": [], "mainStat": "Strength", "damage": {{ValidDamage}}, "combatWeights": {{ValidCombatWeights}}, "criticalDamage": {{ValidCriticalDamage}}, "growth": {{ValidGrowth}} }""";

    private const string ValidWorld = """
        { "startingPlaceId": 1, "startingSubPlace": 1,
          "areas": [{ "id": "central", "name": "中", "placeIds": [1, 2] }],
          "places": [
            { "id": 1, "name": "甲", "subPlaces": ["a", "b", "c", "d"], "recommended": [1, 10] },
            { "id": 2, "name": "乙", "subPlaces": [], "recommended": [5, 15] }] }
        """;

    private const string ValidSkills = """{ "skills": [] }""";

    private const string ValidItems = """{ "items": [] }""";

    private const string ValidRecipes = """{ "recipes": [] }""";

    private const string ValidMissions = """{ "missions": [] }""";

    private const string ValidMercenaries = """{ "mercenaries": [] }""";

    private const string ValidHonourShop = """{ "exchanges": [] }""";

    private const string ValidInn =
        """{ "seconds": 28800, "pricePerLevel": 50, "rooms": [{ "id": "loft", "name": "閣樓", "kind": "Experience", "multiplier": 1.10, "priceRate": 2 }] }""";

    // 主動技能的一級；被動常駐，sp／rounds／chance 都是 0
    private const string ValidJobs = $$"""{ "jobs": [{{ValidWarrior}}] }""";

    // 怪物數值範圍：hp、agi（命中公式的分母）必須大於 0，屬性 0～6，遇敵率 0～100
    public static TheoryData<string, string> InvalidMonsterStats => new()
    {
        { "\"healthPoints\": 60", "\"healthPoints\": 0" },
        { "\"agility\": 9", "\"agility\": 0" },
        { "\"element\": 2", "\"element\": 7" },
        { "\"element\": 2", "\"element\": -1" },
        { "\"encounterRate\": 0", "\"encounterRate\": 101" },
        { "\"encounterRate\": 0", "\"encounterRate\": -1" },
    };

    public static TheoryData<string, string> InvalidJobs => new()
    {
        { $$"""{ "jobs": [{ "id": "orphan", "name": "孤兒", "tier": 2, "parentId": "nobody", "statRequirements": [], "mainStat": "Strength", "damage": {{ValidDamage}}, "growth": {{ValidGrowth}} }] }""", "orphan" },
        { $$"""{ "jobs": [{{ValidWarrior}}, { "id": "rooted", "name": "有根", "tier": 1, "parentId": "warrior", "statRequirements": [], "mainStat": "Strength", "damage": {{ValidDamage}}, "growth": {{ValidGrowth}}, "start": { "healthPoints": 350, "manaPoints": 60 } }] }""", "rooted" },
        { $$"""{ "jobs": [{ "id": "shrunk", "name": "縮水", "tier": 1, "parentId": null, "statRequirements": [], "mainStat": "Strength", "damage": {{ValidDamage}}, "growth": {{ValidGrowth.Replace("\"strength\": [2, 3]", "\"strength\": [3, 2]")}}, "start": { "healthPoints": 350, "manaPoints": 60 } }] }""", "shrunk" },
        { $$"""{ "jobs": [{ "id": "gambler", "name": "賭徒", "tier": 1, "parentId": null, "statRequirements": [{ "stat": "luck", "minimum": 10 }], "mainStat": "Strength", "damage": {{ValidDamage}}, "growth": {{ValidGrowth}}, "start": { "healthPoints": 350, "manaPoints": 60 } }] }""", "gambler" },
        { $$"""{ "jobs": [{{ValidWarrior}}, {{ValidWarrior}}] }""", "warrior" },
        { $$"""{ "jobs": [{ "id": "rootless", "name": "無根", "tier": 2, "parentId": null, "statRequirements": [], "mainStat": "Strength", "damage": {{ValidDamage}}, "growth": {{ValidGrowth}} }] }""", "rootless" },
        { $$"""{ "jobs": [{ "id": "drained", "name": "枯竭", "tier": 1, "parentId": null, "statRequirements": [], "mainStat": "Strength", "damage": {{ValidDamage}}, "growth": {{ValidGrowth.Replace("\"spirit\": [0, 1]", "\"spirit\": [-1, 1]")}}, "start": { "healthPoints": 350, "manaPoints": 60 } }] }""", "drained" },
    };

    // 規格「Jobs define how damage is built」：正式內容的職業照表（原版 12 個與元素劍士）
    [Fact]
    public void OfficialJobs_HaveTheDamageSettingsOfTheTable()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);

        JobDamage Damage(StatWeights physical, StatWeights magic, int stability, NormalAttack normalAttack) =>
            new(physical, magic, stability) { NormalAttack = normalAttack };

        var expected = new Dictionary<string, JobDamage>
        {
            ["job-6"] = Damage(new(1.2, 0, 0.4, 0), new(0, 0.6, 0, 0.2), 75, NormalAttack.Physical),
            ["job-7"] = Damage(new(0.6, 0, 0.2, 0), new(0, 1.3, 0, 0.3), 70, NormalAttack.Magic),
            ["job-8"] = Damage(new(0.6, 0, 1, 0), new(0, 0.6, 0, 0.2), 65, NormalAttack.Physical),
            ["job-9"] = Damage(new(0, 0, 0.3, 0.5), new(0, 0.6, 0, 1), 70, NormalAttack.Magic),
            ["job-10"] = Damage(new(1.5, 0, 0.3, 0), new(0, 0.6, 0, 0.2), 55, NormalAttack.Physical),
            ["job-11"] = Damage(new(1.1, 0, 0, 0.3), new(0, 0.3, 0, 0.6), 85, NormalAttack.Physical),
            ["job-12"] = Damage(new(0.6, 0, 0.2, 0), new(0, 1.6, 0, 0.2), 65, NormalAttack.Magic),
            ["job-13"] = Damage(new(0.5, 0, 0, 0.2), new(0, 1, 0, 0.5), 80, NormalAttack.Magic),
            ["job-14"] = Damage(new(0.5, 0, 1.2, 0), new(0, 0.6, 0, 0.2), 60, NormalAttack.Physical),
            ["job-15"] = Damage(new(0.8, 0, 0.9, 0), new(0, 0.6, 0, 0.2), 75, NormalAttack.Physical),
            ["job-16"] = Damage(new(0, 0, 0.4, 0.2), new(0, 0.6, 0, 1.1), 70, NormalAttack.Magic),
            ["job-17"] = Damage(new(0, 0, 0.9, 0.7), new(0, 0.2, 0, 0.5), 70, NormalAttack.Physical),
            ["job-18"] = Damage(new(1, 0, 0.2, 0), new(0, 1, 0, 0.2), 70, NormalAttack.Both),
            ["job-19"] = Damage(new(0.2, 0, 0.4, 0), new(0, 1.2, 0.4, 0), 70, NormalAttack.Magic),
        };

        Assert.Equal(expected, content.AllJobs.ToDictionary(job => job.Id, job => job.Damage));
    }

    // 缺少傷害設定、兩組權重全 0、權重是負數、少一組、穩定度不在 1～100、還帶著舊欄位都載入失敗並指出職業
    [Theory]
    [InlineData("\"damage\": {{DAMAGE}}, ", "")]
    [InlineData("\"strength\": 1.2, \"agility\": 0.4", "\"strength\": 0")]
    [InlineData("\"magicWeights\": {}, ", "")]
    [InlineData("\"magicWeights\": {}", "\"magicWeights\": { \"spirit\": -0.1 }")]
    [InlineData("\"magicWeights\": {}", "\"magicWeights\": { \"luck\": 1 }")]
    [InlineData("\"stability\": 75", "\"stability\": 75, \"physicalMultiplier\": 1")]
    [InlineData("\"stability\": 75", "\"stability\": 75, \"magicMultiplier\": 0")]
    [InlineData("\"stability\": 75", "\"stability\": 75, \"weights\": {}")]
    [InlineData("\"agility\": 0.4", "\"agility\": -0.4")]
    [InlineData("\"stability\": 75", "\"stability\": 0")]
    [InlineData("\"stability\": 75", "\"stability\": 101")]
    public void Load_RejectsAJobWithoutDamageSettings(string valid, string invalid)
    {
        var warrior = ValidWarrior.Replace(valid.Replace("{{DAMAGE}}", ValidDamage), invalid, StringComparison.Ordinal);
        Assert.NotEqual(ValidWarrior, warrior);

        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{warrior}}] }""", "warrior");
    }

    // 規格 combat-formulas「A job with an invalid normal attack is rejected」：缺少、不是三個值之一、指到權重全 0 的面都載入失敗並指出職業
    [Theory]
    [InlineData(", \"normalAttack\": \"Physical\"", "")]
    [InlineData("\"normalAttack\": \"Physical\"", "\"normalAttack\": \"Ranged\"")]
    [InlineData("\"normalAttack\": \"Physical\"", "\"normalAttack\": \"Both\"")]
    [InlineData("\"physicalWeights\": { \"strength\": 1.2, \"agility\": 0.4 }, \"magicWeights\": {}", "\"physicalWeights\": {}, \"magicWeights\": { \"spirit\": 1 }")]
    [InlineData("\"physicalWeights\": { \"strength\": 1.2, \"agility\": 0.4 }, \"magicWeights\": {}, \"stability\": 75, \"normalAttack\": \"Physical\"", "\"physicalWeights\": {}, \"magicWeights\": { \"spirit\": 1 }, \"stability\": 75, \"normalAttack\": \"Both\"")]
    public void Job_with_an_invalid_normal_attack_is_rejected(string valid, string invalid)
    {
        var warrior = ValidWarrior.Replace(valid, invalid, StringComparison.Ordinal);
        Assert.NotEqual(ValidWarrior, warrior);

        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{warrior}}] }""", "warrior");
    }

    // 規格 combat-stat-weights「A complete set of weights loads」：沒寫的能力是 0
    [Fact]
    public void Jobs_CombatWeights_AreLoaded()
    {
        var weights = LoadJobs($$"""{ "jobs": [{{ValidWarrior}}] }""").GetJob("warrior").CombatWeights;

        Assert.Equal(new StatWeights(0.3, 0, 0.7, 0), weights.Hit);
        Assert.Equal(new StatWeights(0.2, 0, 0, 0), weights.PhysicalArmor);
        Assert.Equal(new StatWeights(0, 0, 0, 0.1), weights.MagicArmor);
    }

    // 缺 combatWeights、少一個鍵、多一個鍵、權重寫了不是能力的鍵、規則不合（Domain 的 CombatWeights.FindProblem）都載入失敗並指出職業與鍵
    [Theory]
    [InlineData("\"combatWeights\": {{WEIGHTS}}, ", "", "warrior 缺少 combatWeights")]
    [InlineData("\"evasion\": { \"agility\": 1 }, ", "", "warrior 的 combatWeights.evasion")]
    [InlineData("\"magicArmor\": { \"spirit\": 0.1 }", "\"magicArmor\": { \"spirit\": 0.1 }, \"armor\": { \"strength\": 1 }", "warrior 的 combatWeights.armor")]
    [InlineData("\"evasion\": { \"agility\": 1 }", "\"evasion\": { \"luck\": 1 }", "warrior 的 combatWeights.evasion")]
    [InlineData("\"physicalArmor\": { \"strength\": 0.2 }", "\"physicalArmor\": { \"spirit\": 0.2 }", "warrior 的 combatWeights.physicalArmor")]
    public void Jobs_CombatWeights_InvalidAreRejected(string valid, string invalid, string offendingText)
    {
        var warrior = ValidWarrior.Replace(valid.Replace("{{WEIGHTS}}", ValidCombatWeights), invalid, StringComparison.Ordinal);
        Assert.NotEqual(ValidWarrior, warrior);

        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{warrior}}] }""", offendingText);
    }

    // 規格 combat-stat-weights「Jobs define their critical damage」
    [Fact]
    public void Jobs_CriticalDamage_IsLoaded()
    {
        var warrior = ValidWarrior.Replace(ValidCriticalDamage, """{ "physical": 170, "magic": 140 }""", StringComparison.Ordinal);

        Assert.Equal(new JobCriticalDamage(170, 140), LoadJobs($$"""{ "jobs": [{{warrior}}] }""").GetJob("warrior").CriticalDamage);
    }

    // 缺欄位、少一項、超出 100～300、不是整數都載入失敗並指出職業
    [Theory]
    [InlineData("\"criticalDamage\": {{DAMAGE}}, ", "", "warrior 缺少 criticalDamage")]
    [InlineData("{{DAMAGE}}", "{ \"physical\": 150 }", "warrior 的 criticalDamage.magic")]
    [InlineData("{{DAMAGE}}", "{ \"physical\": 99, \"magic\": 130 }", "warrior 的 criticalDamage.physical")]
    [InlineData("{{DAMAGE}}", "{ \"physical\": 150, \"magic\": 301 }", "warrior 的 criticalDamage.magic")]
    [InlineData("{{DAMAGE}}", "{ \"physical\": 150.5, \"magic\": 130 }", "warrior 的 criticalDamage.physical")]
    public void Jobs_CriticalDamage_InvalidIsRejected(string valid, string invalid, string offendingText)
    {
        var warrior = ValidWarrior.Replace(valid.Replace("{{DAMAGE}}", ValidCriticalDamage), invalid, StringComparison.Ordinal);
        Assert.NotEqual(ValidWarrior, warrior);

        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{warrior}}] }""", offendingText);
    }

    // 規格 job-proficiency-levels「Job content carries level costs and proficiency requirements」
    [Fact]
    public void Load_ReadsProficiencyLevelCostsAndRequirements()
    {
        var berserker = LoadJobs($$"""{ "jobs": [{{ValidWarrior}}, {{ValidBerserker}}] }""").GetJob("berserker");

        Assert.Equal([4000, 6000, 9000, 13000, 18000], berserker.ProficiencyLevelCosts);
        Assert.Equal([new ProficiencyRequirement("warrior", 3)], berserker.ProficiencyRequirements);
    }

    // 規格 job-mastery-rewards「Jobs define five level bonuses and an optional mastery skill」：照順序讀進來，一級可以有兩筆，不同等級的目標可以重複
    [Fact]
    public void Load_ReadsLevelBonusesInOrder()
    {
        var bonuses = """[{ "level": 1, "target": "Agility", "kind": "Flat", "value": 5 }, { "level": 2, "target": "Evasion", "kind": "Flat", "value": 50 }, { "level": 3, "target": "Agility", "kind": "Percent", "value": 3 }, { "level": 4, "target": "Evasion", "kind": "Flat", "value": 50 }, { "level": 5, "target": "Agility", "kind": "Percent", "value": 3 }, { "level": 5, "target": "Evasion", "kind": "Percent", "value": 2 }]""";
        var warrior = ValidWarrior.Replace(ValidLevelBonuses, bonuses, StringComparison.Ordinal);

        var loaded = LoadJobs($$"""{ "jobs": [{{warrior}}] }""").GetJob("warrior");

        Assert.Equal(
            [
                new JobLevelBonus(1, new(JobBonusTarget.Agility, JobBonusKind.Flat, 5)),
                new JobLevelBonus(2, new(JobBonusTarget.Evasion, JobBonusKind.Flat, 50)),
                new JobLevelBonus(3, new(JobBonusTarget.Agility, JobBonusKind.Percent, 3)),
                new JobLevelBonus(4, new(JobBonusTarget.Evasion, JobBonusKind.Flat, 50)),
                new JobLevelBonus(5, new(JobBonusTarget.Agility, JobBonusKind.Percent, 3)),
                new JobLevelBonus(5, new(JobBonusTarget.Evasion, JobBonusKind.Percent, 2)),
            ],
            loaded.ProficiencyLevelBonuses);
    }

    // 同一條需求的例子表「rejected job content」的等級獎勵部分：訊息要指出是哪個職業
    [Theory]
    [InlineData($", {ValidLastLevelBonus}]", "]")]
    [InlineData($"\"proficiencyLevelBonuses\": {ValidLevelBonuses}, ", "")]
    [InlineData(ValidLastLevelBonus, """{ "target": "Strength", "kind": "Flat", "value": 10 }""")]
    [InlineData(ValidLastLevelBonus, """{ "level": 6, "target": "Strength", "kind": "Flat", "value": 10 }""")]
    [InlineData(ValidLastLevelBonus, """{ "level": 5.5, "target": "Strength", "kind": "Flat", "value": 10 }""")]
    [InlineData(ValidLastLevelBonus, """{ "level": "5", "target": "Strength", "kind": "Flat", "value": 10 }""")]
    [InlineData(ValidLastLevelBonus, """{ "level": 5, "target": "Strength", "kind": "Flat", "value": 0 }""")]
    [InlineData(ValidLastLevelBonus, """{ "level": 5, "target": "Strength", "kind": "Percent", "value": -101 }""")]
    [InlineData(ValidLastLevelBonus, """{ "level": 5, "target": "Strength", "kind": "Percent", "value": 1.25 }""")]
    [InlineData(ValidLastLevelBonus, """{ "level": 5, "target": "Luck", "kind": "Flat", "value": 10 }""")]
    [InlineData(ValidLastLevelBonus, """{ "level": 5, "target": "MagicCriticalDamage", "kind": "Percent", "value": 10 }""")]
    public void Load_RejectsInvalidLevelBonuses(string valid, string invalid)
    {
        var berserker = ValidBerserker.Replace(valid, invalid, StringComparison.Ordinal);
        Assert.NotEqual(ValidBerserker, berserker);

        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{ValidWarrior}}, {{berserker}}] }""", "berserker");
    }

    private static string MasteryLevel(int level = 1, int money = 0) =>
        $$"""{ "level": {{level}}, "money": {{money}}, "cooldown": 0, "conditions": {{ChanceForty}}, "costs": [{ "kind": "SkillPoints", "amount": 2 }], "effects": {{AttackUp}} }""";

    private static string MasterySkills(string masteryLevels) =>
        $$"""{ "skills": [{{ComposedSkillJson("mastery", 1, masteryLevels)}}] }""";

    private static string WithMastery(string job, string skillId) =>
        job.Replace("\"statRequirements\": []", $"\"masterySkillId\": \"{skillId}\", \"statRequirements\": []", StringComparison.Ordinal);

    // 規格 job-mastery-rewards「Jobs define five level bonuses and an optional mastery skill」：職業用 masterySkillId 指到奧義
    [Fact]
    public void Load_ReadsMasterySkillId()
    {
        var content = LoadJobs($$"""{ "jobs": [{{WithMastery(ValidWarrior, "mastery")}}, {{ValidBerserker}}] }""", MasterySkills(MasteryLevel()));

        Assert.Equal("mastery", content.GetJob("warrior").MasterySkillId);
        Assert.Null(content.GetJob("berserker").MasterySkillId);
    }

    // 同一條需求的例子表「rejected job content」後五列；訊息要指出是哪個職業
    public static TheoryData<string, string, string> InvalidMasterySkills => new()
    {
        { "ghost", MasterySkills(MasteryLevel()), NoJobSkills },
        { "mastery", MasterySkills($"{MasteryLevel(1)}, {MasteryLevel(2)}").Replace("\"maxLevel\": 1", "\"maxLevel\": 2", StringComparison.Ordinal), NoJobSkills },
        { "mastery", MasterySkills(MasteryLevel(money: 100)), NoJobSkills },
        { "mastery", MasterySkills(MasteryLevel()), """{ "jobSkills": [{ "jobId": "warrior", "skillId": "mastery" }] }""" },
    };

    [Theory]
    [MemberData(nameof(InvalidMasterySkills))]
    public void Load_RejectsInvalidMasterySkill(string masterySkillId, string skills, string jobSkills) =>
        AssertLoadRejects(
            ValidMonsters, $$"""{ "jobs": [{{ValidWarrior}}, {{WithMastery(ValidBerserker, masterySkillId)}}] }""", "berserker",
            skillsJson: skills, jobSkillsJson: jobSkills);

    // 兩個職業指到同一個奧義：指出第二個職業
    [Fact]
    public void Load_RejectsAMasterySkillSharedByTwoJobs() =>
        AssertLoadRejects(
            ValidMonsters, $$"""{ "jobs": [{{WithMastery(ValidWarrior, "mastery")}}, {{WithMastery(ValidBerserker, "mastery")}}] }""", "berserker",
            skillsJson: MasterySkills(MasteryLevel()));

    // 遊戲的內容載入對未知欄位一向略過：舊內容還寫著 unlockLevel、proficiencyRequired 也照常載入，條件只看 proficiencyRequirements
    [Fact]
    public void Load_IgnoresRemovedJobFields()
    {
        var berserker = ValidBerserker.Replace("\"tier\": 2,", "\"tier\": 2, \"unlockLevel\": 150, \"proficiencyRequired\": 3500,", StringComparison.Ordinal);
        Assert.NotEqual(ValidBerserker, berserker);

        var loaded = LoadJobs($$"""{ "jobs": [{{ValidWarrior}}, {{berserker}}] }""").GetJob("berserker");

        Assert.Equal([new ProficiencyRequirement("warrior", 3)], loaded.ProficiencyRequirements);
    }

    // Example「rejected job content」六列，加上兩個欄位沒寫；訊息要指出是哪個職業
    [Theory]
    [InlineData(ValidLevelCosts, "[4000, 6000, 9000, 13000]")]
    [InlineData(ValidLevelCosts, "[4000, 0, 9000, 13000, 18000]")]
    [InlineData(ValidBerserkerRequirements, """[{ "jobId": "job-9999", "level": 3 }]""")]
    [InlineData(ValidBerserkerRequirements, """[{ "jobId": "berserker", "level": 3 }]""")]
    [InlineData(ValidBerserkerRequirements, """[{ "jobId": "warrior", "level": 3 }, { "jobId": "warrior", "level": 2 }]""")]
    [InlineData(ValidBerserkerRequirements, """[{ "jobId": "warrior", "level": 6 }]""")]
    [InlineData(ValidBerserkerRequirements, """[{ "jobId": "warrior", "level": 0 }]""")]
    [InlineData($$"""
"proficiencyLevelCosts": {{ValidLevelCosts}},
""", "")]
    [InlineData($$"""
"proficiencyRequirements": {{ValidBerserkerRequirements}},
""", "")]
    public void Load_RejectsInvalidProficiencyContent(string valid, string invalid)
    {
        var berserker = ValidBerserker.Replace(valid.Trim(), invalid, StringComparison.Ordinal);
        Assert.NotEqual(ValidBerserker, berserker);

        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{ValidWarrior}}, {{berserker}}] }""", "berserker");
    }

    private static readonly HashSet<string> OfficialJobIds = [.. Enumerable.Range(6, 13).Select(number => $"job-{number}")];

    [Fact]
    public void Load_ShippedContent_IsValid()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);
        Assert.NotEmpty(content.EncountersOf(content.StartingPlaceId));
        // 原版的 12 個職業（一轉 4 個、二轉 8 個）與之後新增的二轉職業都在；不寫總數，新增職業時不用改
        Assert.Superset(OfficialJobIds, content.AllJobs.Select(job => job.Id).ToHashSet());
        Assert.All(content.AllJobs, job => Assert.False(CustomContent.IsCustom(job.Id)));
        Assert.All(
            content.AllJobs.Where(job => job.Tier == 2),
            job => Assert.Equal(1, content.GetJob(job.ParentId!).Tier));
    }

    [Fact]
    public void Load_TestContent_ExposesJobs()
    {
        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        Assert.Equal(9, content.AllJobs.Count);
        var berserker = content.GetJob("berserker");
        Assert.Equal("warrior", berserker.ParentId);
        Assert.Equal(new StatRequirement(BaseStat.Strength, 60), berserker.StatRequirements[0]);
        Assert.Equal(new StatRange(3, 4), berserker.Growth.Strength);
    }

    // 規格「Jobs define bonuses」：測試哨兵帶補正，其他測試職業沒有
    [Fact]
    public void Jobs_LoadBonuses()
    {
        var content = JsonGameContent.Load(TestContentDirectory);

        Assert.Equal(
            [
                new JobBonus(JobBonusTarget.Strength, JobBonusKind.Percent, -10),
                new JobBonus(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 20),
                new JobBonus(JobBonusTarget.Evasion, JobBonusKind.Flat, -3),
            ],
            content.GetJob("sentinel").Bonuses);
        Assert.Empty(content.GetJob("warrior").Bonuses);
    }

    [Fact]
    public void Load_TestContent_ExposesMonsters()
    {
        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        Assert.Equal(
            ["test-sprite", "test-wolf", "test-bat", "test-guardian", "test-wraith", "test-herald", "test-sprite-chief", "test-decimal-beast"],
            content.AllMonsters.Select(monster => monster.Id));
        Assert.Equal(["test-sprite", "test-wolf", "test-herald", "test-sprite-chief"], content.EncountersOf(1).Select(encounter => encounter.Monster.Id).Distinct());
        Assert.Equal("test-chief-hunt", content.GetMonster("test-sprite-chief").MissionId);
        Assert.Null(content.GetMonster("test-sprite").MissionId);
        // Drops 是清單，record 的 Equals 只比參考，改用結構比對
        Assert.Equivalent(
            new MonsterDefinition("test-wolf", "測試寒狼", HealthPoints: 95, ManaPoints: 10, Attack: 20, MagicAttack: 6, Defense: 9, MagicDefense: 5, Agility: 13, Spirit: 7, Element: 2, Meet: 30, Drops: [new DropEntry("test-ore", 3)]) { Experience = 28, Money = 4 },
            content.GetMonster("test-wolf"),
            strict: true);
        Assert.Equivalent(
            new MonsterDefinition("test-sprite", "測試雪精", HealthPoints: 30, ManaPoints: 10, Attack: 14, MagicAttack: 8, Defense: 6, MagicDefense: 4, Agility: 9, Spirit: 6, Element: 2, Meet: 0, Drops: [new DropEntry("test-supply", 1)]) { Experience = 14, Money = 3 },
            content.GetMonster("test-sprite"),
            strict: true);
    }

    // 規格 region-eggs「Defaults follow the encounter rate」：沒寫 rarity、hatchable 時，出現率 0 是 Common、其他 Uncommon；有任務（含 NPC）不可孵
    [Theory]
    [InlineData("test-sprite", MonsterRarity.Common, true)]
    [InlineData("test-wolf", MonsterRarity.Uncommon, true)]
    [InlineData("test-herald", MonsterRarity.Common, false)]
    [InlineData("test-sprite-chief", MonsterRarity.Uncommon, false)]
    public void Load_DerivesRarityAndHatchableWhenNotStated(string monsterId, MonsterRarity rarity, bool hatchable)
    {
        var monster = JsonGameContent.Load(TestContentDirectory).GetMonster(monsterId);

        Assert.Equal((rarity, hatchable), (monster.Rarity, monster.Hatchable));
    }

    // 規格「Stated values win over the defaults」
    [Fact]
    public void Load_StatedRarityAndHatchableWinOverTheDefaults()
    {
        var monster = ValidMonster.Replace("\"money\": 5", "\"money\": 5, \"rarity\": \"Legendary\", \"hatchable\": false");

        var sprite = LoadMonsters($$"""{ "monsters": [{{monster}}] }""").GetMonster("sprite");

        Assert.Equal((MonsterRarity.Legendary, false), (sprite.Rarity, sprite.Hatchable));
    }

    // 規格「A mission monster cannot be marked hatchable」：test-chief-hunt 的任務怪 test-sprite-chief
    [Fact]
    public void Load_RejectsAHatchableMissionMonster()
    {
        var exception = EditedTestContent.Rejected(("monsters.json", file =>
            file["monsters"]!.AsArray().Single(monster => (string?)monster!["id"] == "test-sprite-chief")!["hatchable"] = true));

        Assert.Contains("test-sprite-chief", exception.Message);
        Assert.Contains("hatchable", exception.Message);
    }

    // 稀有度只能是四個名稱之一（大小寫要相同）；數字字串與逗號組合不是名稱
    [Theory]
    [InlineData("Epic")]
    [InlineData("3")]
    [InlineData("Uncommon, Rare")]
    [InlineData("legendary")]
    public void Load_RejectsAnUnknownRarity(string rarity)
    {
        var exception = EditedTestContent.Rejected(EditWolf(monster => monster["rarity"] = rarity));

        Assert.Contains("test-wolf", exception.Message);
        Assert.Contains("rarity", exception.Message);
    }

    // 規格「Only the rare monsters of the redesigned areas state a rarity」：重做的每個地點剛好一隻寫 Rare；沒有怪寫 hatchable；
    // 每一隻都可孵、都在 21 個地點之一遇得到；沒寫稀有度的都是 Common 或 Uncommon
    [Fact]
    public void Official_rare_monsters_state_their_rarity_and_ordinary_monsters_hatch()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);
        var rare = content.AllMonsters.Where(monster => monster.StatedRarity is not null).ToList();

        IEnumerable<int> PlacesOf(MonsterDefinition monster) => content.AllEncounters.Where(row => row.MonsterId == monster.Id).Select(row => row.PlaceId).Distinct();
        Assert.Equal(
            content.AllMonsters.Where(monster => CustomContent.IsRedesignedMonster(monster.Id)).SelectMany(PlacesOf).Distinct().Order(),
            rare.SelectMany(PlacesOf).Order());
        Assert.All(rare, monster => Assert.True(CustomContent.IsRedesignedMonster(monster.Id), monster.Id));
        Assert.All(rare, monster => Assert.Equal(MonsterRarity.Rare, monster.Rarity));
        Assert.All(content.AllMonsters, monster => Assert.Null(monster.StatedHatchable));
        Assert.All(content.AllMonsters, monster => Assert.True(monster.Hatchable, monster.Id));
        Assert.All(content.AllMonsters, monster => Assert.Contains(PlacesOf(monster), placeId => placeId != 0));
        Assert.All(content.AllMonsters.Except(rare), monster => Assert.Contains(monster.Rarity, new[] { MonsterRarity.Common, MonsterRarity.Uncommon }));
    }

    [Fact]
    public void Load_Rejects_DuplicateMonsterId()
    {
        AssertLoadRejects($$"""{ "monsters": [{{ValidMonster}}, {{ValidMonster}}] }""", ValidJobs, "sprite");
    }

    [Theory]
    [MemberData(nameof(InvalidMonsterStats))]
    public void Load_Rejects_MonsterStatsOutOfRange(string validField, string invalidField)
    {
        Assert.Contains(validField, ValidMonster);
        var monstersJson = $$"""{ "monsters": [{{ValidMonster.Replace(validField, invalidField)}}] }""";
        AssertLoadRejects(monstersJson, ValidJobs, "sprite");
    }

    // 規格「Monsters use the same formulas with their content values」：命中、迴避、穩定度、穿甲都是可選的
    [Fact]
    public void Load_ReadsOptionalMonsterCombatFields()
    {
        var withFields = ValidMonster.Replace("\"money\": 5", "\"money\": 5, \"hit\": 30, \"evasion\": 40, \"stability\": 90, \"armorPenetration\": 25");
        var plain = ValidMonster.Replace("\"sprite\"", "\"plain\"");

        var content = LoadMonsters($$"""{ "monsters": [{{withFields}}, {{plain}}] }""");

        var sprite = content.GetMonster("sprite");
        Assert.Equal((30, 40, 90, 25), (sprite.Hit, sprite.Evasion, sprite.Stability, sprite.ArmorPenetration));
        var other = content.GetMonster("plain");
        Assert.Equal(((int?)null, (int?)null, (int?)null, (int?)null), (other.Hit, other.Evasion, other.Stability, other.ArmorPenetration));
    }

    // 規格「Monsters use the same formulas with their content values」：穿甲是扣掉的護甲值，不設上限
    [Fact]
    public void Load_AcceptsArmorPenetrationAboveOneHundred()
    {
        var monster = ValidMonster.Replace("\"money\": 5", "\"money\": 5, \"armorPenetration\": 300");

        var content = LoadMonsters($$"""{ "monsters": [{{monster}}] }""");

        Assert.Equal(300, content.GetMonster("sprite").ArmorPenetration);
    }

    // 規格 Scenario「Armor penetration above 100 is accepted」：從內容載入的怪物出手時扣掉 300 護甲，
    // 對護甲 200 打 100 → 有效護甲 −100 → 增傷 100÷(100＋100)＝50% → 150（同減傷表 200／100／穿甲 300 那列）
    [Fact]
    public void LoadedMonster_PenetrationSubtractsFromTheDefendersArmor()
    {
        var monster = ValidMonster
            .Replace("\"physicalDamage\": 14", "\"physicalDamage\": 100")
            .Replace("\"money\": 5", "\"money\": 5, \"stability\": 100, \"armorPenetration\": 300");
        var attacker = CombatantState.From(LoadMonsters($$"""{ "monsters": [{{monster}}] }""").GetMonster("sprite"));
        var defender = new CombatantState(100, 100, 0, 0, null, null, PhysicalArmor: 200, MagicArmor: 0, Agility: 10, Spirit: 10, Element: 2, Strength: 10, Intelligence: 0);

        var result = RoundResolver.Strike(attacker, defender, [AttackKind.Physical], new ScriptedRandom(0, 0.0, 0.99, 0.0));

        Assert.Equal((150, 1.0), (result.Damage, result.ElementMultiplier));
    }

    [Theory]
    [InlineData("\"stability\": 0")]
    [InlineData("\"stability\": 101")]
    [InlineData("\"armorPenetration\": -1")]
    [InlineData("\"magicResistance\": -1")]
    [InlineData("\"hit\": -1")]
    public void Load_RejectsOutOfRangeMonsterCombatFields(string field)
    {
        var monster = ValidMonster.Replace("\"money\": 5", $"\"money\": 5, {field}");
        AssertLoadRejects($$"""{ "monsters": [{{monster}}] }""", ValidJobs, "sprite");
    }

    // 規格 monster-levels「A monster is defined at level 1 and scaled by its level」：會隨等級放大的 20 個欄位可以寫一位小數
    [Fact]
    public void Load_KeepsOneDecimalPlaceOfMonsterValues()
    {
        const string monster =
            """{ "id": "sprite", "name": "雪精", "healthPoints": 13.9, "manaPoints": 1.1, "physicalDamage": 3.5, "magicDamage": 1.2, "physicalArmor": 2.1, "magicArmor": 1.3, "agility": 2.7, "spirit": 1.4, "strength": 1.5, "intelligence": 1.6, "element": 2, "encounterRate": 0, "experience": 7.6, "money": 1.7, "hit": 2.1, "evasion": 2.2, "physicalCritical": 2.3, "magicCritical": 2.4, "physicalCriticalResistance": 2.5, "magicCriticalResistance": 2.6, "magicResistance": 2.8, "statusResistance": 2.9 }""";

        var sprite = LoadMonsters($$"""{ "monsters": [{{monster}}] }""").GetMonster("sprite");

        Assert.Equal<decimal?>(
            [13.9m, 1.1m, 3.5m, 1.2m, 2.1m, 1.3m, 2.7m, 1.4m, 1.5m, 1.6m, 7.6m, 1.7m, 2.1m, 2.2m, 2.3m, 2.4m, 2.5m, 2.6m, 2.8m, 2.9m],
            [sprite.HealthPoints, sprite.ManaPoints, sprite.Attack, sprite.MagicAttack, sprite.Defense, sprite.MagicDefense, sprite.Agility, sprite.Spirit,
                sprite.Strength, sprite.Intelligence, sprite.Experience, sprite.Money, sprite.Hit, sprite.Evasion, sprite.PhysicalCritical, sprite.MagicCritical,
                sprite.PhysicalCriticalResistance, sprite.MagicCriticalResistance, sprite.MagicResistance, sprite.StatusResistance]);
    }

    // 規格 monster-levels「More than one decimal place is rejected」：訊息指出怪物與欄位
    [Theory]
    [InlineData("\"physicalDamage\": 14", "\"physicalDamage\": 3.25", "physicalDamage")]
    [InlineData("\"money\": 5", "\"money\": 1.25", "money")]
    [InlineData("\"money\": 5", "\"money\": 5, \"hit\": 0.05", "hit")]
    public void Load_RejectsMoreThanOneDecimalPlace(string validField, string invalidField, string named)
    {
        Assert.Contains(validField, ValidMonster);

        var exception = Assert.Throws<GameContentException>(
            () => LoadMonsters($$"""{ "monsters": [{{ValidMonster.Replace(validField, invalidField)}}] }"""));

        Assert.Contains("sprite", exception.Message);
        Assert.Contains(named, exception.Message);
    }

    // 不隨等級放大的欄位維持整數
    [Theory]
    [InlineData("\"element\": 2", "\"element\": 2.5")]
    [InlineData("\"encounterRate\": 0", "\"encounterRate\": 0.5")]
    [InlineData("\"money\": 5", "\"money\": 5, \"stability\": 70.5")]
    [InlineData("\"money\": 5", "\"money\": 5, \"armorPenetration\": 1.5")]
    public void Load_RejectsDecimalsInFieldsThatAreNotScaled(string validField, string invalidField)
    {
        Assert.Contains(validField, ValidMonster);

        Assert.Throws<JsonException>(() => LoadMonsters($$"""{ "monsters": [{{ValidMonster.Replace(validField, invalidField)}}] }"""));
    }

    // 敏捷是命中公式的分母、HP 0 不能打：Lv 1 四捨五入後是 0 的也不行
    [Theory]
    [InlineData("\"healthPoints\": 60", "\"healthPoints\": 0.4")]
    [InlineData("\"agility\": 9", "\"agility\": 0.4")]
    public void Load_RejectsHealthOrAgilityThatRoundsToZero(string validField, string invalidField)
    {
        Assert.Contains(validField, ValidMonster);
        AssertLoadRejects($$"""{ "monsters": [{{ValidMonster.Replace(validField, invalidField)}}] }""", ValidJobs, "必須大於 0");
    }

    private static JsonGameContent LoadMonsters(string monsters)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), monsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), ValidJobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), ValidSkills);
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), ValidWorld);
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), ValidItems);
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), ValidRecipes);
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), ValidMissions);
            WriteCompanionContent(directory.FullName);
            return JsonGameContent.Load(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private const string HerbItems =
        """{ "items": [{ "id": "herb", "name": "藥草", "category": "Material", "price": 1, "shopLevel": 1, "shopSellable": false }] }""";

    private static string MonsterDropping(string itemId, int topr) =>
        $$"""{ "monsters": [{{ValidMonster.Replace("\"encounterRate\": 0", $"\"encounterRate\": 0, \"drops\": [{{ \"itemId\": \"{itemId}\", \"dropRarity\": {topr} }}]")}}] }""";

    [Fact]
    public void Monster_RejectsUnknownDropItem() =>
        AssertLoadRejects(MonsterDropping("ghost-item", 5), ValidJobs, "ghost-item", itemsJson: HerbItems);

    [Fact]
    public void Monster_RejectsDropWithToprBelowOne() =>
        AssertLoadRejects(MonsterDropping("herb", 0), ValidJobs, "dropRarity", itemsJson: HerbItems);

    // ValidWorld 的地區 2 沒有任何遭遇列（也沒有全域列）
    [Fact]
    public void Content_RejectsPlaceWithoutMonsters() =>
        AssertLoadRejects(
            ValidMonsters, ValidJobs, "地區 2",
            encountersJson: """{ "encounters": [{ "placeId": 1, "subPlace": 1, "monsterId": "sprite", "minimumLevel": 1, "maximumLevel": 1 }] }""");

    [Theory]
    [MemberData(nameof(InvalidJobs))]
    public void Load_Rejects_InvalidJobs(string jobsJson, string offendingId)
    {
        AssertLoadRejects(ValidMonsters, jobsJson, offendingId);
    }

    // 規格「Jobs define bonuses」的表格：錯誤訊息指出職業與第幾筆補正
    [Theory]
    [InlineData("""{ "target": "Luck", "kind": "Percent", "value": 10 }""", "warrior 的補正第 2 筆")]
    [InlineData("""{ "target": "3", "kind": "Percent", "value": 10 }""", "warrior 的補正第 2 筆")]
    [InlineData("""{ "target": "Strength", "kind": "Ratio", "value": 10 }""", "warrior 的補正第 2 筆")]
    [InlineData("""{ "target": "Strength", "kind": "Percent", "value": 0 }""", "warrior 的補正第 2 筆")]
    [InlineData("""{ "target": "Strength", "kind": "Flat", "value": 2.5 }""", "warrior 的補正第 2 筆")]
    [InlineData("""{ "target": "Strength", "kind": "Percent", "value": 1.25 }""", "warrior 的補正第 2 筆")]
    [InlineData("""{ "target": "Spirit", "kind": "Percent", "value": -101 }""", "warrior 的補正第 2 筆")]
    [InlineData("""{ "target": "Evasion", "kind": "Percent", "value": 10 }""", "warrior 的補正第 2 筆")]
    [InlineData("""{ "target": "PhysicalCriticalDamage", "kind": "Percent", "value": 10 }""", "warrior 的補正第 2 筆")]
    [InlineData("""{ "target": "DamageOverTime", "kind": "Flat", "value": 5 }""", "warrior 的補正第 2 筆")]
    public void Load_Rejects_InvalidJobBonuses(string bonus, string offendingText)
    {
        var warrior = WarriorWithBonuses($$"""[{ "target": "Evasion", "kind": "Flat", "value": -30 }, {{bonus}}]""");

        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{warrior}}] }""", offendingText);
    }

    [Fact]
    public void Load_AcceptsValidJobBonuses()
    {
        var warrior = WarriorWithBonuses(
            """[{ "target": "Strength", "kind": "Percent", "value": 1.5 }, { "target": "Evasion", "kind": "Flat", "value": -30 }, { "target": "Spirit", "kind": "Percent", "value": -100 }, { "target": "PhysicalCriticalDamage", "kind": "Flat", "value": -40 }, { "target": "DamageOverTime", "kind": "Percent", "value": 2 }]""");

        Assert.Equal(
            [
                new JobBonus(JobBonusTarget.Strength, JobBonusKind.Percent, 1.5m),
                new JobBonus(JobBonusTarget.Evasion, JobBonusKind.Flat, -30),
                new JobBonus(JobBonusTarget.Spirit, JobBonusKind.Percent, -100),
                new JobBonus(JobBonusTarget.PhysicalCriticalDamage, JobBonusKind.Flat, -40),
                new JobBonus(JobBonusTarget.DamageOverTime, JobBonusKind.Percent, 2),
            ],
            LoadJobs($$"""{ "jobs": [{{warrior}}] }""").GetJob("warrior").Bonuses);
    }

    private static string WarriorWithBonuses(string bonuses) =>
        ValidWarrior.Replace("\"mainStat\": \"Strength\"", $"\"mainStat\": \"Strength\", \"bonuses\": {bonuses}");

    private static JsonGameContent LoadJobs(string jobs, string skills = ValidSkills)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), ValidMonsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), jobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), skills);
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), ValidWorld);
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), ValidItems);
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), ValidRecipes);
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), ValidMissions);
            WriteCompanionContent(directory.FullName);
            return JsonGameContent.Load(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    // 規格「A removed key is refused」的魅力部分：au 改名 spirit 後，道具、職業、怪物裡再出現 au 就載入失敗並指出是哪一筆
    public static TheoryData<string, string, string, string> ContentWithTheKeyAu => new()
    {
        { ValidMonster.Replace("\"agility\": 9,", "\"agility\": 9, \"au\": 6,"), ValidWarrior, ValidItem, "sprite" },
        { ValidMonster, ValidWarrior.Replace("\"agility\": [1, 2],", "\"agility\": [1, 2], \"au\": [0, 1],"), ValidItem, "warrior" },
        { ValidMonster, ValidWarrior.Replace("\"mainStat\": \"Strength\"", "\"mainStat\": \"au\""), ValidItem, "warrior" },
        { ValidMonster, ValidWarrior, ValidItem.Replace("\"bonus\": { \"physicalAttack\": 8 }", "\"bonus\": { \"physicalAttack\": 8, \"au\": 3 }"), "blade" },
        { ValidMonster, ValidWarrior, ValidItem.Replace("\"requires\": { \"strength\": 10 }", "\"requires\": { \"au\": 10 }"), "blade" },
        { ValidMonster, ValidWarrior, ValidRefineStone.Replace("\"physicalAttack\": [1, 2]", "\"au\": [1, 2]"), "whetstone" },
        { ValidMonster, ValidWarrior, ValidStone.Replace("\"fixed\": { \"physicalAttack\": 5 }", "\"fixed\": { \"au\": 5 }"), "gem" },
    };

    [Theory]
    [MemberData(nameof(ContentWithTheKeyAu))]
    public void Content_WithTheKeyAu_FailsToLoad(string monster, string job, string item, string offendingId) =>
        AssertLoadRejects($$"""{ "monsters": [{{monster}}] }""", $$"""{ "jobs": [{{job}}] }""", offendingId, itemsJson: $$"""{ "items": [{{item}}] }""");

    // 規格「A removed key is refused」：生命、體質、信仰（道具、職業、怪物）與技能的 vitality、faith、charisma 都載入失敗並指出是哪一筆
    public static TheoryData<string, string, string, string> ContentWithARemovedStatKey => new()
    {
        { ValidMonster, ValidWarrior, ValidItem.Replace("\"bonus\": { \"physicalAttack\": 8 }", "\"bonus\": { \"physicalAttack\": 8, \"vit\": 3 }"), "blade" },
        { ValidMonster, ValidWarrior, ValidItem.Replace("\"bonus\": { \"physicalAttack\": 8 }", "\"bonus\": { \"life\": 2 }"), "blade" },
        { ValidMonster, ValidWarrior, ValidRefineStone.Replace("\"physicalAttack\": [1, 2]", "\"be\": [1, 2]"), "whetstone" },
        { ValidMonster, ValidWarrior, ValidStone.Replace("\"fixed\": { \"physicalAttack\": 5 }", "\"fixed\": { \"life\": 5 }"), "gem" },
        { ValidMonster, ValidWarrior.Replace("\"agility\": [1, 2],", "\"agility\": [1, 2], \"life\": [1, 2],"), ValidItem, "warrior" },
        { ValidMonster, ValidWarrior.Replace("\"agility\": [1, 2],", "\"agility\": [1, 2], \"be\": [0, 1],"), ValidItem, "warrior" },
        { ValidMonster, ValidWarrior.Replace("\"mainStat\": \"Strength\"", "\"mainStat\": \"vit\""), ValidItem, "warrior" },
        { ValidMonster.Replace("\"agility\": 9,", "\"agility\": 9, \"vit\": 7,"), ValidWarrior, ValidItem, "sprite" },
        { ValidMonster.Replace("\"agility\": 9,", "\"agility\": 9, \"be\": 5,"), ValidWarrior, ValidItem, "sprite" },
    };

    [Theory]
    [MemberData(nameof(ContentWithARemovedStatKey))]
    public void Content_WithARemovedStatKey_FailsToLoad(string monster, string job, string item, string offendingId) =>
        AssertLoadRejects($$"""{ "monsters": [{{monster}}] }""", $$"""{ "jobs": [{{job}}] }""", offendingId, itemsJson: $$"""{ "items": [{{item}}] }""");

    [Theory]
    [InlineData("stat", "vitality")]
    [InlineData("stat", "faith")]
    [InlineData("stat", "charisma")]
    [InlineData("basis", "vitality")]
    [InlineData("basis", "faith")]
    [InlineData("basis", "charisma")]
    public void Skill_WithARemovedStat_FailsToLoad(string field, string stat)
    {
        var effects = field == "stat"
            ? $$"""[{ "kind": "StatChange", "target": "Caster", "stat": "{{stat}}", "percent": 1, "rounds": 3 }]"""
            : $$"""[{ "kind": "BonusDamage", "attackKind": "Any", "scaling": [{ "basis": "{{stat}}", "ratio": 0.1 }], "rounds": 1 }]""";

        AssertSkillsRejected(ComposedSkillJson("removed-stat-skill", 1, ComposedLevel(1, ChanceForty, effects)), "removed-stat-skill");
    }

    // 規格 combat-stat-weights Scenario「A base stat is rejected」：技能不能改四項能力，只能改戰鬥值
    [Theory]
    [InlineData("Agility")]
    [InlineData("Spirit")]
    [InlineData("Strength")]
    [InlineData("Intelligence")]
    public void Skills_StatChangeOnBaseStat_IsRejected(string stat) =>
        AssertSkillsRejected(
            ComposedSkillJson("base-stat-skill", 1, ComposedLevel(1, ChanceForty, $$"""[{ "kind": "StatChange", "target": "Caster", "stat": "{{stat}}", "percent": 10, "rounds": 3 }]""")),
            "base-stat-skill");

    // 八個戰鬥值可以用百分比、固定值或依能力，自己或對手都可以
    [Theory]
    [InlineData("""[{ "kind": "StatChange", "target": "Caster", "stat": "EvasionRating", "percent": 10, "rounds": 3 }]""")]
    [InlineData("""[{ "kind": "StatChange", "target": "Opponent", "stat": "MagicResistanceRating", "amount": -20, "rounds": 0 }]""")]
    [InlineData("""[{ "kind": "StatChange", "target": "Caster", "stat": "HitRating", "scaling": [{ "basis": "Spirit", "ratio": 0.05 }], "rounds": 3 }]""")]
    [InlineData("""[{ "kind": "StatChange", "target": "Opponent", "stat": "StatusResistanceRating", "percent": -5, "rounds": 2, "chance": 50 }]""")]
    public void Skills_StatChangeOnRatingLoads(string effects) =>
        Assert.NotNull(LoadSkills(ComposedSkillJson("rating-skill", 1, ComposedLevel(1, ChanceForty, effects))).GetSkill("rating-skill"));

    [Fact]
    public void Job_WithoutStartingValues_FailsToLoad() =>
        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{ValidWarrior.Replace(", \"start\": { \"healthPoints\": 350, \"manaPoints\": 60 }", "")}}] }""", "warrior");

    [Fact]
    public void Job_WithoutMainStat_FailsToLoad() =>
        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{ValidWarrior.Replace("\"mainStat\": \"Strength\", ", "")}}] }""", "warrior");

    [Fact]
    public void Job_WithAnUnknownMainStat_FailsToLoad() =>
        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{ValidWarrior.Replace("\"mainStat\": \"Strength\"", "\"mainStat\": \"luck\"")}}] }""", "warrior");

    [Fact]
    public void Job_WithoutHealthGrowth_FailsToLoad() =>
        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{ValidWarrior.Replace(", \"healthPoints\": [40, 60]", "")}}] }""", "warrior");

    [Fact]
    public void Job_WithoutManaGrowth_FailsToLoad() =>
        AssertLoadRejects(ValidMonsters, $$"""{ "jobs": [{{ValidWarrior.Replace(", \"manaPoints\": [2, 4]", "")}}] }""", "warrior");

    private static void AssertSkillsRejected(string skills, string offendingText) =>
        AssertLoadRejects(ValidMonsters, ValidJobs, offendingText, $$"""{ "skills": [{{skills}}] }""");

    // 新格式：每一級由發動條件、消耗、效果組成
    private static string ComposedLevel(int level, string conditions, string effects, string costs = """[{ "kind": "SkillPoints", "amount": 2 }]""", int cooldown = 0) =>
        $$"""{ "level": {{level}}, "money": 500, "cooldown": {{cooldown}}, "conditions": {{conditions}}, "costs": {{costs}}, "effects": {{effects}} }""";

    private const string ChanceForty = """[{ "kind": "Chance", "percent": 40 }]""";

    private const string AttackUp = """[{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 1, "rounds": 3 }]""";

    private static string ComposedSkillJson(string id, int maxLevel, params string[] levels) => SkillJson(id, "Active", "BeforeAttack", "Support", maxLevel, levels);

    // role 為 null 時不寫 role 欄
    private static string SkillJson(string id, string slotType, string timing, string? role, int maxLevel, params string[] levels) =>
        $$"""{ "id": "{{id}}", "name": "技", "slotType": "{{slotType}}", "timing": "{{timing}}", {{(role is null ? "" : $"\"role\": \"{role}\", ")}}"description": "說明", "maxLevel": {{maxLevel}}, "levels": [{{string.Join(", ", levels)}}] }""";

    private const string DoubleHit = """[{ "kind": "MultiHit", "attackKind": "Physical", "hits": 2, "rounds": 1 }]""";

    private static string AttackLevel(int level, string effects = DoubleHit, int cooldown = 4, string conditions = ChanceForty) =>
        ComposedLevel(level, conditions, effects, cooldown: cooldown);

    [Fact]
    public void Skill_ComposedLevelsLoad()
    {
        var skill = LoadSkills(ComposedSkillJson("burst", 2, ComposedLevel(1, ChanceForty, AttackUp), ComposedLevel(2, ChanceForty, AttackUp)))
            .GetSkill("burst");

        Assert.Equal(2, skill.MaxLevel);
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 40)], skill.LevelAt(2).Conditions!);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, 2)], skill.LevelAt(2).Costs!);
        Assert.Equal(new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, 3), Assert.Single(skill.LevelAt(1).Effects!));
    }

    // 規格 battle-turn-flow「A skill's role is read from the content」
    [Fact]
    public void Skill_role_is_read_from_content()
    {
        var skill = LoadSkills(SkillJson("strike", "Active", "BeforeAttack", "Attack", 1, AttackLevel(1))).GetSkill("strike");

        Assert.Equal(SkillRole.Attack, skill.Role);
    }

    // 規格 battle-turn-flow「Roles are checked at load」的「rejected skills」六列；訊息點名技能（與等級）以及違反的限制
    public static TheoryData<string, string> InvalidRoles => new()
    {
        { SkillJson("strike", "Active", "BeforeAttack", null, 1, AttackLevel(1)), "strike 缺少 role" },
        { SkillJson("strike", "Passive", "BeforeAttack", "Attack", 1, AttackLevel(1)), "strike 的攻擊技能只能放主動欄" },
        { SkillJson("strike", "Active", "AfterHit", "Attack", 1, AttackLevel(1)), "strike 的攻擊技能時機必須是 BeforeAttack" },
        { SkillJson("strike", "Active", "BeforeAttack", "Attack", 2, AttackLevel(1), AttackLevel(2, cooldown: 0)), "strike 第 2 級的攻擊技能冷卻至少 1" },
        {
            SkillJson("strike", "Active", "BeforeAttack", "Attack", 1, AttackLevel(1, """[{ "kind": "MultiHit", "attackKind": "Physical", "hits": 2, "rounds": 3 }]""")),
            "strike 第 1 級的攻擊技能作用在自己身上的效果只能持續 0 或 1 回合"
        },
        {
            SkillJson("strike", "Active", "BeforeAttack", "Attack", 1,
                ComposedLevel(1, "[]", """[{ "kind": "MultiHit", "attackKind": "Physical", "hits": 2, "rounds": 0 }]""", costs: "[]")),
            "strike 第 1 級的攻擊技能必須有發動條件"
        },
        {
            SkillJson("strike", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike), CasterBuff(""))),
            "strike 第 1 級的攻擊技能作用在自己身上的效果只能持續 0 或 1 回合"
        },
    };

    // 自己物理傷害 +50%、3 回合（JSON 陣列）；when 是附加在後面的欄位文字
    private static string CasterBuff(string when) =>
        $$"""[{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 50, "rounds": 3{{when}} }]""";

    // 規格 skill-strikes「A lasting attack skill loads」、battle-turn-flow「Triggered effects on the caster may last several rounds」：
    // 有 when 的效果與 onHit 的效果不受「自己身上最多 1 回合」限制
    public static TheoryData<string> LastingTriggeredSkills => new()
    {
        SkillJson("strike", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1,
            One(StrikeOnHit("""[{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 20, "rounds": 2 }]""")),
            CasterBuff(", \"when\": \"AnyStrikeHit\""))),
        SkillJson("strike", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1,
            One(StrikeOnHit(CasterBuff(""))),
            CasterBuff(", \"when\": \"AnyStrikeHit\""))),
    };

    [Theory]
    [MemberData(nameof(LastingTriggeredSkills))]
    public void Lasting_triggered_effects_load(string skill) =>
        Assert.Equal(SkillRole.Attack, LoadSkills(skill).GetSkill("strike").Role);

    [Theory]
    [MemberData(nameof(InvalidRoles))]
    public void Invalid_skill_roles_are_rejected(string skill, string offendingText) => AssertSkillsRejected(skill, offendingText);

    // 作用在對手身上的效果可以持續好幾回合
    [Fact]
    public void Attack_skill_may_weaken_the_opponent_for_several_rounds()
    {
        var skill = LoadSkills(SkillJson("strike", "Active", "BeforeAttack", "Attack", 1, AttackLevel(1, """
            [{ "kind": "BonusDamage", "attackKind": "Any", "scaling": [{ "basis": "Strength", "ratio": 0.1 }], "rounds": 1 },
             { "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -10, "rounds": 3 }]
            """))).GetSkill("strike");

        Assert.Equal(SkillRole.Attack, skill.Role);
    }

    // 對手的能力增減；沒有出手設定的一級至少要有一個效果時用
    private const string WeakenOpponent = """[{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -10, "rounds": 3 }]""";

    // 攻擊技能的一級，帶出手清單（strikes 是 JSON 陣列；有出手時可以沒有效果）
    private static string StrikeLevel(int level, string? strikes, string effects = "[]")
    {
        var json = AttackLevel(level, effects);
        return strikes is null ? json : json[..json.LastIndexOf('}')] + $$""", "strikes": {{strikes}} }""";
    }

    // 一筆的出手清單
    private static string One(string entry) => $"[{entry}]";

    // 規格 skill-strikes「A single strike is loaded with its values」：hits 省略是 1
    [Fact]
    public void Strike_is_loaded_with_its_values()
    {
        var skill = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1,
            StrikeLevel(1, """[{ "source": "PhysicalDamage", "percent": 150, "damageType": "True" }]"""))).GetSkill("pierce");

        var strike = Assert.Single(skill.LevelAt(1).Strikes);
        Assert.Equal(new SkillStrike(StrikeSource.PhysicalDamage, 150, 1, DamageType.True, JudgedAs: null), strike);
        Assert.Equal(AttackKind.Physical, strike.JudgedSide);
    }

    // 規格 skill-strikes「A stat source names its judged side」
    [Fact]
    public void Strike_with_a_stat_source_names_its_judged_side()
    {
        var skill = LoadSkills(SkillJson("soul", "Active", "BeforeAttack", "Attack", 1,
            StrikeLevel(1, """[{ "source": "Spirit", "percent": 200, "hits": 2, "damageType": "Magic", "judgedAs": "Magic" }]"""))).GetSkill("soul");

        var strike = Assert.Single(skill.LevelAt(1).Strikes);
        Assert.Equal(new SkillStrike(StrikeSource.Spirit, 200, 2, DamageType.Magic, AttackKind.Magic), strike);
        Assert.Equal(AttackKind.Magic, strike.JudgedSide);
    }

    // 規格 skill-strikes「A two-sided source is loaded with its two percentages」：沒有 percent、damageType、judgedAs，hits 省略是 1
    [Fact]
    public void Two_sided_strike_is_loaded_with_its_two_percentages()
    {
        var skill = LoadSkills(SkillJson("blade", "Active", "BeforeAttack", "Attack", 1,
            StrikeLevel(1, """[{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]"""))).GetSkill("blade");

        var strike = Assert.Single(skill.LevelAt(1).Strikes);
        Assert.Equal(
            (StrikeSource.BothDamage, (double?)90, (double?)120, 1, (double?)null, (DamageType?)null, (AttackKind?)null),
            (strike.Source, strike.PhysicalPercent, strike.MagicPercent, strike.Hits, strike.Percent, strike.DamageType, strike.JudgedAs));
    }

    // 規格 skill-strikes「Wrong fields on a two-sided entry are rejected」的例子表（後三列是邊界與其他不該有的鍵）：訊息指名技能與第 1 級
    [Theory]
    [InlineData("""{ "source": "BothDamage", "physicalPercent": 90 }""")]
    [InlineData("""{ "source": "BothDamage", "physicalPercent": 0, "magicPercent": 90 }""")]
    [InlineData("""{ "source": "BothDamage", "percent": 90, "physicalPercent": 90, "magicPercent": 90 }""")]
    [InlineData("""{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 90, "damageType": "Physical" }""")]
    [InlineData("""{ "source": "PhysicalDamage", "percent": 90, "magicPercent": 90, "damageType": "Physical" }""")]
    [InlineData("""{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 10001 }""")]
    [InlineData("""{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 90, "judgedAs": "Physical" }""")]
    [InlineData("""{ "source": "MagicDamage", "percent": 90, "physicalPercent": 90, "damageType": "Magic" }""")]
    public void Rejected_two_sided_entries(string entry) =>
        AssertSkillsRejected(SkillJson("blade", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(entry))), "blade 第 1 級");

    // 兩面的出手：物理、魔法的百分比都到上限 10000 可以載入，其他來源缺 percent 仍被拒
    [Fact]
    public void Two_sided_strike_of_10000_percent_is_loaded_and_other_sources_still_need_a_percent()
    {
        var skill = LoadSkills(SkillJson("blade", "Active", "BeforeAttack", "Attack", 1,
            StrikeLevel(1, """[{ "source": "BothDamage", "physicalPercent": 10000, "magicPercent": 10000, "hits": 2 }]"""))).GetSkill("blade");

        Assert.Equal(((double?)10000, (double?)10000, 2), (skill.LevelAt(1).Strikes[0].PhysicalPercent, skill.LevelAt(1).Strikes[0].MagicPercent, skill.LevelAt(1).Strikes[0].Hits));
        AssertSkillsRejected(SkillJson("blade", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, """[{ "source": "PhysicalDamage", "damageType": "Physical" }]""")), "blade 第 1 級");
    }

    // 規格 skill-strikes「Entries keep their order and their own values」：80%×2 物理、200% 真實（hits 省略是 1）
    [Fact]
    public void Strikes_list_is_loaded_in_order_with_each_entry_s_values()
    {
        var skill = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, """
            [{ "source": "PhysicalDamage", "percent": 80, "hits": 2, "damageType": "Physical" }, { "source": "PhysicalDamage", "percent": 200, "damageType": "True" }]
            """))).GetSkill("pierce");

        Assert.Equal(
            [
                new SkillStrike(StrikeSource.PhysicalDamage, 80, 2, DamageType.Physical, JudgedAs: null),
                new SkillStrike(StrikeSource.PhysicalDamage, 200, 1, DamageType.True, JudgedAs: null),
            ],
            skill.LevelAt(1).Strikes);
    }

    // 規格 skill-strikes「Modifiers are loaded in order」：必定暴擊、再傷害 ×1.5（機率 50）
    [Fact]
    public void Strike_modifiers_are_loaded_in_order()
    {
        var skill = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, """
            [{ "source": "PhysicalDamage", "percent": 200, "damageType": "Physical",
               "modifiers": [{ "kind": "AlwaysCritical" }, { "kind": "DamageMultiplier", "percent": 150, "chance": 50 }] }]
            """))).GetSkill("pierce");

        Assert.Equal(
            [
                new StrikeModifier(StrikeModifierKind.AlwaysCritical, Percent: null, Amount: null, Chance: null),
                new StrikeModifier(StrikeModifierKind.DamageMultiplier, Percent: 150, Amount: null, Chance: 50),
            ],
            Assert.Single(skill.LevelAt(1).Strikes).Modifiers);
    }

    // 規格 skill-strikes「An entry without modifiers」：沒有鍵與空清單相同
    [Theory]
    [InlineData("")]
    [InlineData(", \"modifiers\": []")]
    public void Entry_without_modifiers_has_none(string modifiers)
    {
        var skill = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1,
            StrikeLevel(1, $$"""[{ "source": "PhysicalDamage", "percent": 150, "damageType": "True"{{modifiers}} }]"""))).GetSkill("pierce");

        Assert.Empty(Assert.Single(skill.LevelAt(1).Strikes).Modifiers);
    }

    // 物理判定的一筆帶 modifiers（JSON 陣列）；來源、類型、判定面可換
    private static string ModifiedStrike(string modifiers, string source = "PhysicalDamage", string damageType = "Physical", string? judgedAs = null) =>
        $$"""{ "source": "{{source}}", "percent": 100, "damageType": "{{damageType}}"{{(judgedAs is null ? "" : $", \"judgedAs\": \"{judgedAs}\"")}}, "modifiers": {{modifiers}} }""";

    // 兩級的攻擊技能，第 2 級是要測的那一筆
    private static string SecondLevelStrike(string entry) =>
        SkillJson("pierce", "Active", "BeforeAttack", "Attack", 2, StrikeLevel(1, One(PierceStrike)), StrikeLevel(2, One(entry)));

    // 規格 skill-strikes「Rejected modifiers」的例子表：訊息指名技能與第 2 級
    public static TheoryData<string> RejectedStrikeModifiers => new()
    {
        ModifiedStrike("""[{ "kind": "Pierce" }]"""),
        ModifiedStrike("""[{ "kind": "DamageMultiplier", "percent": 0 }]"""),
        ModifiedStrike("""[{ "kind": "DamageMultiplier", "percent": 10001 }]"""),
        ModifiedStrike("""[{ "kind": "DamageMultiplier" }]"""),
        ModifiedStrike("""[{ "kind": "HitRate", "amount": 0 }]"""),
        ModifiedStrike("""[{ "kind": "HitRate", "amount": 101 }]"""),
        ModifiedStrike("""[{ "kind": "CriticalChance", "amount": -101 }]"""),
        ModifiedStrike("""[{ "kind": "IgnoreArmor", "percent": 0 }]"""),
        ModifiedStrike("""[{ "kind": "IgnoreArmor", "percent": 101 }]"""),
        ModifiedStrike("""[{ "kind": "AlwaysHit", "amount": 5 }]"""),
        ModifiedStrike("""[{ "kind": "AlwaysCritical", "chance": 0 }]"""),
        ModifiedStrike("""[{ "kind": "AlwaysCritical", "chance": 101 }]"""),
        ModifiedStrike("""[{ "kind": "AlwaysCritical" }, { "kind": "AlwaysCritical" }]"""),
        ModifiedStrike("""[{ "kind": "HitRate", "amount": -10 }]""", source: "MagicDamage", damageType: "Magic"),
        ModifiedStrike("""[{ "kind": "AlwaysHit" }]""", source: "Spirit", damageType: "Magic", judgedAs: "Magic"),
        ModifiedStrike("""[{ "kind": "IgnoreArmor", "percent": 50 }]""", damageType: "True"),
        ModifiedStrike("[null]"),
        ModifiedStrike("""[{ "kind": "HitRate", "amont": -10 }]"""),
    };

    [Theory]
    [MemberData(nameof(RejectedStrikeModifiers))]
    public void Rejected_strike_modifiers(string entry) => AssertSkillsRejected(SecondLevelStrike(entry), "pierce 第 2 級");

    // 規格 skill-strikes「Accepted modifiers」的例子表：值是那一筆的調整數
    public static TheoryData<string, int> AcceptedStrikeModifiers => new()
    {
        { ModifiedStrike("""[{ "kind": "HitRate", "amount": -100 }]""", source: "Strength", judgedAs: "Physical"), 1 },
        {
            ModifiedStrike("""
                [{ "kind": "DamageMultiplier", "percent": 10000 }, { "kind": "IgnoreArmor", "percent": 100 }, { "kind": "CriticalChance", "amount": 100 },
                 { "kind": "AlwaysHit" }, { "kind": "AlwaysCritical", "chance": 100 }]
                """),
            5
        },
        { ModifiedStrike("""[{ "kind": "AlwaysHit" }]""", damageType: "True"), 1 },
        // 來源是普通攻擊、兩面的一筆沒有固定的判定面，命中的調整作用在物理那一份
        { """{ "source": "NormalAttack", "percent": 100, "modifiers": [{ "kind": "AlwaysHit" }, { "kind": "HitRate", "amount": -10 }] }""", 2 },
        { """{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120, "modifiers": [{ "kind": "AlwaysHit" }] }""", 1 },
    };

    [Theory]
    [MemberData(nameof(AcceptedStrikeModifiers))]
    public void Accepted_strike_modifiers(string entry, int modifiers) =>
        Assert.Equal(modifiers, Assert.Single(LoadSkills(SecondLevelStrike(entry)).GetSkill("pierce").LevelAt(2).Strikes).Modifiers.Count);

    // 規格 skill-strikes「A damage adjustment can depend on the opponent's HP」的「Placements that are refused」例表
    [Theory]
    [InlineData("""[{ "kind": "DamageMultiplier", "percent": 130, "opponentHitPointsBelow": 0 }]""", false)]
    [InlineData("""[{ "kind": "DamageMultiplier", "percent": 130, "opponentHitPointsBelow": 100 }]""", false)]
    [InlineData("""[{ "kind": "DamageMultiplier", "percent": 130, "opponentHitPointsBelow": 30, "chance": 50 }]""", false)]
    [InlineData("""[{ "kind": "IgnoreArmor", "percent": 30, "opponentHitPointsBelow": 30 }]""", false)]
    [InlineData("""[{ "kind": "DamageMultiplier", "percent": 130, "opponentHitPointsBelow": 30 }]""", true)]
    public void A_multiplier_on_the_opponents_hit_points_is_checked_at_load(string modifiers, bool loads)
    {
        var skill = SecondLevelStrike(ModifiedStrike(modifiers));
        if (loads)
        {
            Assert.Equal(30, Assert.Single(Assert.Single(LoadSkills(skill).GetSkill("pierce").LevelAt(2).Strikes).Modifiers).OpponentHitPointsBelow);
        }
        else
        {
            AssertSkillsRejected(skill, "pierce 第 2 級");
        }
    }

    // 規格 skill-strikes「A damage adjustment can depend on the two sides' HP shares」的「Placements that are refused」例表
    [Theory]
    [InlineData("""[{ "kind": "DamageMultiplier", "percent": 125, "opponentHitPointsShareAboveOwn": false }]""", false)]
    [InlineData("""[{ "kind": "DamageMultiplier", "percent": 125, "opponentHitPointsShareAboveOwn": true, "chance": 50 }]""", false)]
    [InlineData("""[{ "kind": "DamageMultiplier", "percent": 125, "opponentHitPointsShareAboveOwn": true, "opponentHitPointsBelow": 30 }]""", false)]
    [InlineData("""[{ "kind": "IgnoreArmor", "percent": 30, "opponentHitPointsShareAboveOwn": true }]""", false)]
    [InlineData("""[{ "kind": "DamageMultiplier", "percent": 125, "opponentHitPointsShareAboveOwn": true }]""", true)]
    public void A_multiplier_on_the_two_sides_hit_point_shares_is_checked_at_load(string modifiers, bool loads)
    {
        var skill = SecondLevelStrike(ModifiedStrike(modifiers));
        if (loads)
        {
            Assert.True(Assert.Single(Assert.Single(LoadSkills(skill).GetSkill("pierce").LevelAt(2).Strikes).Modifiers).OpponentHitPointsShareAboveOwn);
        }
        else
        {
            AssertSkillsRejected(skill, "pierce 第 2 級");
        }
    }

    // 規格 skill-strikes「Strike entries can carry effects on hit」：onHit 用 effects 的寫法，照順序
    [Fact]
    public void Strike_on_hit_effects_are_loaded()
    {
        var skill = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, """
            [{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical",
               "onHit": [{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -20, "rounds": 3 }, { "kind": "Stun", "chance": 30, "rounds": 1 }] }]
            """))).GetSkill("pierce");

        Assert.Equal(
            [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, null, null, 3), new StunEffect(30, 1)],
            Assert.Single(skill.LevelAt(1).Strikes).OnHit);
    }

    // 物理判定的一筆帶 onHit（JSON 陣列）
    private static string StrikeOnHit(string onHit) =>
        $$"""{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical", "onHit": {{onHit}} }""";

    // 規格 skill-strikes「Rejected effects on hit」的例子表：訊息指名技能與第 2 級
    public static TheoryData<string> RejectedStrikeOnHitEffects => new()
    {
        StrikeOnHit("""[{ "kind": "MultiHit", "attackKind": "Physical", "hits": 2, "rounds": 1 }]"""),
        StrikeOnHit("""[{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -20, "rounds": 3, "when": "AnyStrikeHit" }]"""),
        StrikeOnHit("""[{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "rounds": 3 }]"""),
        StrikeOnHit("[null]"),
    };

    [Theory]
    [MemberData(nameof(RejectedStrikeOnHitEffects))]
    public void Rejected_strike_on_hit_effects(string entry) => AssertSkillsRejected(SecondLevelStrike(entry), "pierce 第 2 級");

    // 規格 skill-strikes「Level effects can wait for the strikes」：沒寫 when 是 null
    [Fact]
    public void Effect_when_is_loaded()
    {
        var skill = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike), """
            [{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -10, "rounds": 3, "when": "AllStrikesHit" },
             { "kind": "StatChange", "target": "Opponent", "stat": "MagicArmor", "percent": -10, "rounds": 3 }]
            """))).GetSkill("pierce");

        Assert.Equal([SkillEffectWhen.AllStrikesHit, null], skill.LevelAt(1).Effects.Select(effect => effect.When));
    }

    // 對手護甲 -10%、3 回合，生效時機是 when（JSON 陣列）
    private static string WeakenOpponentWhen(string when) =>
        $$"""[{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -10, "rounds": 3, "when": "{{when}}" }]""";

    // 規格 skill-strikes「Rejected timings」的例子表：訊息指名技能與第 2 級。不認得的 when 見 Rejected_effect_timing_values
    public static TheoryData<string> RejectedEffectTimings => new()
    {
        SkillJson("pierce", "Active", "BeforeAttack", "Attack", 2, StrikeLevel(1, strikes: null, WeakenOpponent), StrikeLevel(2, strikes: null, WeakenOpponentWhen("AllStrikesHit"))),
        SkillJson("pierce", "Active", "BeforeAttack", "Support", 2, AttackLevel(1, WeakenOpponent), AttackLevel(2, WeakenOpponentWhen("AnyStrikeHit"))),
    };

    [Theory]
    [MemberData(nameof(RejectedEffectTimings))]
    public void Rejected_effect_timings(string skill) => AssertSkillsRejected(skill, "pierce 第 2 級");

    // 規格 skill-strikes「Rejected timings」的前兩列與不是字串的 when：第 1 級放同一種效果（不帶 when），只剩 when 這一個拒絕原因；
    // 訊息說 when 的值不對，不說缺少
    [Theory]
    [InlineData("\"OnCast\"")]
    [InlineData("\"AfterStrikes\"")]
    [InlineData("null")]
    [InlineData("1")]
    public void Rejected_effect_timing_values(string when)
    {
        var waiting = $$"""[{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -10, "rounds": 3, "when": {{when}} }]""";

        var message = Assert.Throws<GameContentException>(() => LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 2,
            StrikeLevel(1, One(PierceStrike), WeakenOpponent), StrikeLevel(2, One(PierceStrike), waiting)))).Message;

        Assert.Contains("pierce 第 2 級", message);
        Assert.Contains("when", message);
        Assert.DoesNotContain("缺少", message);
    }

    // 規格 skill-strikes「A level with only strikes loads and strikes」：有出手的一級可以沒有其他效果
    [Fact]
    public void Level_with_only_a_strike_is_loaded()
    {
        var skill = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike)))).GetSkill("pierce");

        Assert.Empty(skill.LevelAt(1).Effects);
        Assert.Single(skill.LevelAt(1).Strikes);
    }

    // 規格 skill-strikes「Strike settings are checked at load」：倍率上限 10000 可以載入（10001 被拒）
    [Fact]
    public void Strike_of_10000_percent_is_loaded()
    {
        var skill = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike.Replace("\"percent\": 150", "\"percent\": 10000"))))).GetSkill("pierce");

        Assert.Equal(10000, Assert.Single(skill.LevelAt(1).Strikes).Percent);
    }

    // 規格 skill-strikes「Accepted strikes」的例子表：每一列各自是一份內容；值是各級的筆數
    public static TheoryData<string, int[]> AcceptedStrikeSkills => new()
    {
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(WithHits(20)))), [1] },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 2, StrikeLevel(1, One(PierceStrike)), StrikeLevel(2, $"[{PierceStrike}, {PierceStrike}, {PierceStrike}]")), [1, 3] },
    };

    [Theory]
    [MemberData(nameof(AcceptedStrikeSkills))]
    public void Accepted_strikes(string skill, int[] entries) =>
        Assert.Equal(entries, LoadSkills(skill).GetSkill("pierce").Levels.Select(level => level.Strikes.Count));

    // 規格 skill-strikes「A level without strikes still needs an effect」
    [Fact]
    public void Level_without_strike_or_effect_is_rejected() =>
        AssertSkillsRejected(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, strikes: null, effects: "[]")), "pierce 第 1 級至少要有一個效果");

    // 規格 skill-strikes「Only the new skills have strikes」：每一級都有出手設定的就是這幾招，其他技能沒有
    // （隕星、重斬、魔力過載、連擊、迴響、十字斬、盾擊、要害狙擊、魔法連擊、葬心、流星拳、聖光、夾擊、元素斬、施毒，以及怪物專用的毒牙、毒沫、雙連斬、灼熱黏液、熔岩吐息、晶刺、連咬、蓄力重咬、腐毒、火球、灼咬、連撲、破甲槍、光羽、連射、落火、放電、霧刃、沼毒吐息、斷魂斬、吸血、蓄力重擊、冰封、冰霜吐息、雷鳴衝撞、隕火吐息、晶爪連擊、墜星、毒螫、彎刀連斬、謎問、影襲、熔核吐息、鋼拳連打、龍威、魅惑之歌、鏈彈砲擊、亡者齊射、靈魂汲取、滅世之炎、溶蝕、亂足、雙重撕咬、零號脈衝、攻城弩箭、處刑連斬、焚燒、殲滅指令、鐘鳴、封喉、擺盪、終刻、侵蝕、神罰、半身之握）
    [Fact]
    public void Only_the_new_skills_have_strikes()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);

        var withStrikes = content.AllSkills.Where(skill => skill.Levels.Any(level => level.Strikes.Count > 0)).ToList();
        Assert.Equal(["skill-1001", "skill-1002", "skill-1006", "skill-1008", "skill-1009", "skill-1011", "skill-1012", "skill-1015", "skill-1016", "skill-1017", "skill-1019", "skill-1021", "skill-1026", "skill-1027", "skill-1028", "skill-1029", "skill-1030", "skill-1033", "skill-1034", "skill-1035", "skill-1036", "skill-1037", "skill-1038", "skill-1039", "skill-1040", "skill-1041", "skill-1044", "skill-1045", "skill-1046", "skill-1049", "skill-1050", "skill-1051", "skill-1052", "skill-1054", "skill-1057", "skill-1058", "skill-1060", "skill-1061", "skill-1062", "skill-1064", "skill-1065", "skill-1066", "skill-1069", "skill-1070", "skill-1072", "skill-1073", "skill-1074", "skill-1076", "skill-1078", "skill-1079", "skill-1082", "skill-1083", "skill-1084", "skill-1086", "skill-1087", "skill-607", "skill-701", "skill-703", "skill-705", "skill-708", "skill-711", "skill-721", "skill-731", "skill-741", "skill-751", "skill-761", "skill-771", "skill-781", "skill-791", "skill-801"],
            withStrikes.Select(skill => skill.Id).Order());
        Assert.All(withStrikes, skill => Assert.All(skill.Levels, level => Assert.NotEmpty(level.Strikes)));
    }

    private const string PierceStrike = """{ "source": "PhysicalDamage", "percent": 150, "damageType": "True" }""";

    // 前面的出手全部命中才打的一筆
    private const string WaitingStrike = """{ "source": "PhysicalDamage", "percent": 75, "damageType": "Physical", "when": "AllPreviousStrikesHit" }""";

    // 規格 skill-strikes「A strike entry can wait for the earlier entries」：第二筆起可以帶 when，讀進來是 AllPreviousStrikesHit；沒寫的是 null
    [Fact]
    public void Strike_entry_can_wait_for_the_earlier_entries()
    {
        var strikes = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $"[{PierceStrike}, {WaitingStrike}]")))
            .GetSkill("pierce").LevelAt(1).Strikes;

        Assert.Equal([null, StrikeWhen.AllPreviousStrikesHit], strikes.Select(strike => strike.When));
    }

    // 規格 skill-strikes「A strike entry can count as a normal attack」：出手一筆的 countsAsNormalAttack 讀進來；沒寫的是 false
    [Fact]
    public void Strike_entry_can_count_as_a_normal_attack()
    {
        var flagged = PierceStrike.Replace("\"damageType\": \"True\"", "\"damageType\": \"True\", \"countsAsNormalAttack\": true");
        var strikes = LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $"[{PierceStrike}, {flagged}]")))
            .GetSkill("pierce").LevelAt(1).Strikes;

        Assert.Equal([false, true], strikes.Select(strike => strike.CountsAsNormalAttack));
    }

    // 規格 skill-strikes「Where the flag is accepted」的 countsAsNormalAttack 1：不是 true 或 false 就拒絕，訊息指出技能與等級
    [Fact]
    public void Strike_entry_flag_must_be_true_or_false()
    {
        var flagged = PierceStrike.Replace("\"damageType\": \"True\"", "\"damageType\": \"True\", \"countsAsNormalAttack\": 1");

        var error = Assert.Throws<GameContentException>(() => LoadSkills(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $"[{flagged}]"))));

        Assert.Contains("pierce 第 1 級的出手設定（strikes）的 countsAsNormalAttack 必須是 true 或 false", error.Message);
    }

    private static string WithHits(int hits) => PierceStrike.Replace("\"percent\": 150", $"\"percent\": 150, \"hits\": {hits}");

    // 規格 skill-strikes「Strike settings are checked at load」的例子表：每一列各自是一份內容，訊息指出技能，等級有問題時含等級
    public static TheoryData<string, string> RejectedStrikeSkills => new()
    {
        { SkillJson("pierce", "Active", "BeforeAttack", "Support", 1, StrikeLevel(1, One(PierceStrike))), "pierce 的出手設定（strikes）只有攻擊技能與普通攻擊命中後的技能可以有" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 2, StrikeLevel(1, One(PierceStrike), WeakenOpponent), StrikeLevel(2, strikes: null, WeakenOpponent)), "pierce 的出手設定（strikes）必須每一級都有或都沒有" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, "[]", WeakenOpponent)), "pierce 第 1 級" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, AttackLevel(1, WeakenOpponent)[..AttackLevel(1, WeakenOpponent).LastIndexOf('}')] + $$""", "strike": {{PierceStrike}} }"""), "pierce 第 1 級" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike.Replace("PhysicalDamage", "Luck")))), "pierce 第 1 級" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike.Replace("\"percent\": 150", "\"percent\": 0")))), "pierce 第 1 級" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike.Replace("\"percent\": 150", "\"percent\": 10001")))), "pierce 第 1 級" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(WithHits(0)))), "pierce 第 1 級" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $"[{WithHits(20)}, {WithHits(1)}]")), "pierce 第 1 級" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $"[{WithHits(int.MaxValue)}, {WithHits(int.MaxValue)}]")), "pierce 第 1 級的出手設定（strikes）的總下數不能超過 20" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, "[null]")), "pierce 第 1 級" },
        // 規格 skill-strikes「A strike entry can wait for the earlier entries」：第一筆不能等（兩個值都是）、when 只有 AllPreviousStrikesHit 與 AllPreviousStrikesCritical
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $"[{WaitingStrike}, {PierceStrike}]")), "pierce 第 1 級的出手設定（strikes）的第一筆不能有 when" },
        {
            SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $"[{WaitingStrike.Replace("AllPreviousStrikesHit", "AllPreviousStrikesCritical")}, {PierceStrike}]")),
            "pierce 第 1 級的出手設定（strikes）的第一筆不能有 when"
        },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $"[{PierceStrike}, {WaitingStrike.Replace("AllPreviousStrikesHit", "AllStrikesHit")}]")), "的 when 必須是 AllPreviousStrikesHit、AllPreviousStrikesCritical：AllStrikesHit" },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike.Replace("\"percent\": 150", "\"percent\": 150, \"hit\": 3")))), "pierce 第 1 級" },
        {
            SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1,
                StrikeLevel(1, """[{ "source": "Spirit", "percent": 200, "damageType": "Magic" }]""")),
            "pierce 第 1 級"
        },
        {
            SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1,
                StrikeLevel(1, """[{ "source": "MagicDamage", "percent": 150, "damageType": "Magic", "judgedAs": "Physical" }]""")),
            "pierce 第 1 級"
        },
        { SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike), DoubleHit)), "pierce 第 1 級" },
    };

    [Theory]
    [MemberData(nameof(RejectedStrikeSkills))]
    public void Rejected_strikes(string skill, string offendingText) => AssertSkillsRejected(skill, offendingText);

    [Fact]
    public void Skill_MissingEffectValueIsRejected() =>
        AssertSkillsRejected(
            ComposedSkillJson("burst", 1, ComposedLevel(1, ChanceForty, """[{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "rounds": 3 }]""")),
            "burst 第 1 級");

    private const string Reduction = """{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 3 }""";

    private const string Bonus = """{ "kind": "BonusDamage", "attackKind": "Physical", "scaling": [{ "basis": "Strength", "ratio": 0.45 }], "rounds": 1 }""";

    private const string HitDown = """{ "kind": "StatChange", "target": "Caster", "stat": "HitRate", "amount": -30, "rounds": 1 }""";

    private static string PassiveLevel(int level, params string[] effects) => ComposedLevel(level, "[]", $"[{string.Join(", ", effects)}]", costs: "[]");

    private static string SupportLevel(int level, params string[] effects) => ComposedLevel(level, ChanceForty, $"[{string.Join(", ", effects)}]");

    // 規格 skill-effects「Levels have their own effects」的例子表：每一列是一招三級的技能，都可以載入；第 3 級的效果照寫的讀
    public static TheoryData<string, string[]> SkillsWithTheirOwnLevelEffects => new()
    {
        {
            SkillJson("guard", "Passive", "BeforeAttack", "Support", 3, PassiveLevel(1, Reduction), PassiveLevel(2, Reduction), PassiveLevel(3, Reduction, Reduction)),
            ["DamageReductionEffect", "DamageReductionEffect"]
        },
        {
            SkillJson("guard", "Active", "BeforeAttack", "Attack", 3, StrikeLevel(1, One(PierceStrike)), StrikeLevel(2, One(PierceStrike)),
                StrikeLevel(3, One(PierceStrike), """[{ "kind": "ResetCooldown", "when": "AnyStrikeCritical" }]""")),
            ["ResetCooldownEffect"]
        },
        {
            SkillJson("guard", "Active", "BeforeAttack", "Support", 3, SupportLevel(1, Bonus, HitDown), SupportLevel(2, Bonus, HitDown), SupportLevel(3, Bonus)),
            ["BonusDamageEffect"]
        },
        {
            SkillJson("guard", "Passive", "BeforeAttack", "Support", 3, PassiveLevel(1, Reduction),
                PassiveLevel(2, """{ "kind": "StatChange", "target": "Caster", "stat": "HitRate", "amount": 5, "rounds": 0 }""", Reduction),
                PassiveLevel(3, """{ "kind": "Restore", "resource": "HitPoints", "percentOfMaximum": 5, "rounds": 0 }""")),
            ["RestoreEffect"]
        },
    };

    [Theory]
    [MemberData(nameof(SkillsWithTheirOwnLevelEffects))]
    public void Levels_have_their_own_effects(string skill, string[] levelThreeEffects) =>
        Assert.Equal(levelThreeEffects, LoadSkills(skill).GetSkill("guard").LevelAt(3).Effects.Select(effect => effect.GetType().Name));

    // 規格 skill-effects「Conditions and costs still match」的例子表：第一列可以載入，其餘指出技能與第 2 級
    public static TheoryData<string, bool> LevelConditionsAndCosts => new()
    {
        { ComposedSkillJson("guard", 2, ComposedLevel(1, ChanceForty, AttackUp), ComposedLevel(2, ChanceForty, AttackUp)), true },
        {
            ComposedSkillJson("guard", 2, ComposedLevel(1, ChanceForty, AttackUp),
                ComposedLevel(2, """[{ "kind": "Chance", "percent": 40 }, { "kind": "HitPointsBelow", "percent": 50 }]""", AttackUp)),
            false
        },
        {
            ComposedSkillJson("guard", 2, ComposedLevel(1, ChanceForty, AttackUp),
                ComposedLevel(2, ChanceForty, AttackUp, costs: """[{ "kind": "HitPoints", "amount": 5 }]""")),
            false
        },
    };

    [Theory]
    [MemberData(nameof(LevelConditionsAndCosts))]
    public void Conditions_and_costs_still_match(string skill, bool loads)
    {
        if (loads)
        {
            Assert.Equal(2, LoadSkills(skill).GetSkill("guard").MaxLevel);
        }
        else
        {
            AssertSkillsRejected(skill, "guard 第 2 級");
        }
    }

    [Fact]
    public void Skill_LevelsMustMatchMaxLevel() =>
        AssertSkillsRejected(ComposedSkillJson("burst", 2, ComposedLevel(1, ChanceForty, AttackUp)), "burst");

    // 前置技能要存在、等級在 1～前置技能的 maxLevel
    [Theory]
    [InlineData("ghost", 1, "advanced 的前置技能 ghost 第 1 級不存在")]
    [InlineData("burst", 2, "advanced 的前置技能 burst 第 2 級不存在")]
    public void Skill_MissingPrerequisiteIsRejected(string prerequisiteId, int level, string message)
    {
        var burst = ComposedSkillJson("burst", 1, ComposedLevel(1, ChanceForty, AttackUp));
        var advanced = ComposedSkillJson("advanced", 1, ComposedLevel(1, ChanceForty, AttackUp))
            .Replace("\"maxLevel\": 1,", "\"maxLevel\": 1, \"prerequisite\": { \"skillId\": \"" + prerequisiteId + "\", \"level\": " + level + " },");

        AssertSkillsRejected($"{burst}, {advanced}", message);
    }

    // 互為前置的技能永遠學不到
    [Fact]
    public void Skill_PrerequisiteCycleIsRejected()
    {
        string Requiring(string id, string prerequisiteId) =>
            ComposedSkillJson(id, 1, ComposedLevel(1, ChanceForty, AttackUp))
                .Replace("\"maxLevel\": 1,", "\"maxLevel\": 1, \"prerequisite\": { \"skillId\": \"" + prerequisiteId + "\", \"level\": 1 },");

        AssertSkillsRejected($"{Requiring("burst", "advanced")}, {Requiring("advanced", "burst")}", "技能 burst 的前置鏈有循環");
    }

    [Fact]
    public void Skill_AlwaysOnLevelWithCostIsRejected() =>
        AssertSkillsRejected(
            ComposedSkillJson("burst", 1, ComposedLevel(1, "[]", """[{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalArmor", "percent": 1, "rounds": 0 }]""",
                costs: """[{ "kind": "SkillPoints", "amount": 3 }]""")),
            "burst 第 1 級");

    // 以 TestContent 為底，在指定道具加上附帶技能
    private static JsonGameContent LoadWithWeaponSkill(string itemId, string weaponSkill)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(TestContentDirectory))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            var path = Path.Combine(directory.FullName, "items.json");
            var marker = $$"""{"id": "{{itemId}}", """;
            File.WriteAllText(path, File.ReadAllText(path).Replace(marker, $$"""{{marker}}"weaponSkill": {{weaponSkill}}, """));
            return JsonGameContent.Load(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Fact]
    public void Load_WeaponSkill_IsOnItem()
    {
        var content = LoadWithWeaponSkill("test-sword", """{ "skillId": "burst", "level": 2, "rate": 12 }""");

        Assert.Equal(new WeaponSkillSpec("burst", 2, 12) { SkillName = "爆氣" }, content.GetItem("test-sword").WeaponSkill);
        Assert.Null(content.GetItem("test-axe").WeaponSkill);
    }

    [Theory]
    [InlineData("test-helm", """{ "skillId": "burst", "level": 1, "rate": 12 }""")]
    [InlineData("test-sword", """{ "skillId": "skill-x", "level": 1, "rate": 12 }""")]
    [InlineData("test-sword", """{ "skillId": "burst", "level": 0, "rate": 12 }""")]
    [InlineData("test-sword", """{ "skillId": "burst", "level": 99, "rate": 12 }""")]
    [InlineData("test-sword", """{ "skillId": "burst", "level": 1, "rate": 0 }""")]
    [InlineData("test-sword", """{ "skillId": "burst", "level": 1, "rate": 101 }""")]
    public void Load_InvalidWeaponSkill_Throws(string itemId, string weaponSkill)
    {
        var exception = Assert.Throws<GameContentException>(() => LoadWithWeaponSkill(itemId, weaponSkill));

        Assert.Contains(itemId, exception.Message);
    }

    private static JsonGameContent LoadWithMonsterSkills(string? rows)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(TestContentDirectory))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            var path = Path.Combine(directory.FullName, "monster-skills.json");
            if (rows is null)
            {
                File.Delete(path);
            }
            else
            {
                File.WriteAllText(path, $$"""{ "monsterSkills": [{{rows}}] }""");
            }

            return JsonGameContent.Load(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Fact]
    public void Load_MonsterSkillRow_IsOnItsMonster()
    {
        var content = LoadWithMonsterSkills("""
            { "monsterId": "test-sprite", "skillId": "burst", "level": 2, "rate": 10 },
            { "monsterId": "test-sprite", "skillId": "combo", "level": 1, "rate": 20 }
            """);

        var skills = content.GetMonster("test-sprite").Skills;

        Assert.Equal([("burst", 2, 1), ("combo", 1, 2)], skills.Select(skill => (skill.Skill.Id, skill.Level, skill.Slot)));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 10)],
            skills[0].Skill.LevelAt(2).Conditions.Where(condition => condition.Kind == SkillConditionKind.Chance));
        Assert.Empty(content.GetMonster("test-wolf").Skills);
    }

    [Theory]
    [InlineData("""{ "monsterId": "monster-x", "skillId": "burst", "level": 1, "rate": 10 }""", "monster-x")]
    [InlineData("""{ "monsterId": "test-sprite", "skillId": "skill-x", "level": 1, "rate": 10 }""", "skill-x")]
    [InlineData("""{ "monsterId": "test-sprite", "skillId": "burst", "level": 0, "rate": 10 }""", "test-sprite")]
    [InlineData("""{ "monsterId": "test-sprite", "skillId": "burst", "level": 99, "rate": 10 }""", "test-sprite")]
    [InlineData("""{ "monsterId": "test-sprite", "skillId": "burst", "level": 1, "rate": 0 }""", "test-sprite")]
    [InlineData("""{ "monsterId": "test-sprite", "skillId": "burst", "level": 1, "rate": 101 }""", "test-sprite")]
    [InlineData("""{ "monsterId": "test-sprite", "skillId": "burst", "level": 1, "rate": 10 }, { "monsterId": "test-sprite", "skillId": "burst", "level": 2, "rate": 20 }""", "test-sprite＋burst 重複")]
    public void Load_InvalidMonsterSkill_Throws(string rows, string offendingText)
    {
        var exception = Assert.Throws<GameContentException>(() => LoadWithMonsterSkills(rows));

        Assert.Contains(offendingText, exception.Message);
    }

    [Fact]
    public void Load_WithoutMonsterSkillsFile_Throws()
    {
        var exception = Assert.Throws<GameContentException>(() => LoadWithMonsterSkills(null));

        Assert.Contains("monster-skills.json", exception.Message);
    }

    // 以 TestContent 為底，換掉職業與技能的關聯表
    private static void AssertJobSkillsRejected(string jobSkills, string offendingText)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(TestContentDirectory))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            File.WriteAllText(Path.Combine(directory.FullName, "job-skills.json"), $$"""{ "jobSkills": [{{jobSkills}}] }""");
            var exception = Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory.FullName));
            Assert.Contains(offendingText, exception.Message);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Fact]
    public void JsonGameContent_RejectsUnknownStatCode()
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(TestContentDirectory))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            var jobsPath = Path.Combine(directory.FullName, "jobs.json");
            var jobs = File.ReadAllText(jobsPath);
            Assert.Contains("""{"stat": "Strength", "minimum": 60}""", jobs);
            File.WriteAllText(jobsPath, jobs.Replace("""{"stat": "Strength", "minimum": 60}""", """{"stat": "strong", "minimum": 60}""", StringComparison.Ordinal));

            var exception = Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory.FullName));
            Assert.Contains("berserker", exception.Message);
            Assert.Contains("strong", exception.Message);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Fact]
    public void JobSkill_MissingSkillIsRejected() =>
        AssertJobSkillsRejected("""{ "jobId": "warrior", "skillId": "ghost-skill" }""", "warrior＋ghost-skill");

    [Fact]
    public void JobSkill_DuplicatePairIsRejected() =>
        AssertJobSkillsRejected(
            """{ "jobId": "warrior", "skillId": "burst" }, { "jobId": "warrior", "skillId": "burst" }""", "warrior＋burst");

    [Fact]
    public void JobSkills_DecideWhichJobTeachesASkill()
    {
        var content = JsonGameContent.Load(TestContentDirectory);

        Assert.True(content.Teaches("warrior", "burst"));
        Assert.False(content.Teaches("thief", "burst"));
        Assert.Equal(new SkillPrerequisite("burst", 3), content.GetSkill("advanced-burst").Prerequisite);
    }

    [Fact]
    public void Skills_RejectDuplicateId()
    {
        var twin = ComposedSkillJson("twin", 1, ComposedLevel(1, ChanceForty, AttackUp));
        AssertSkillsRejected($"{twin}, {twin}", "twin");
    }

    [Fact]
    public void Skills_LoadHitPointsBelowCondition()
    {
        var skill = LoadSkills(ComposedSkillJson("rescue", 1, ComposedLevel(1, """[{ "kind": "HitPointsBelow", "percent": 50 }]""", AttackUp)))
            .GetSkill("rescue");

        Assert.Equal([new SkillCondition(SkillConditionKind.HitPointsBelow, 50)], skill.LevelAt(1).Conditions);
    }

    // HitPointsBelow 1～99、Chance 1～100
    [Theory]
    [InlineData("HitPointsBelow", 0)]
    [InlineData("HitPointsBelow", 100)]
    [InlineData("Chance", 0)]
    [InlineData("Chance", 101)]
    public void Skills_RejectConditionPercentOutOfRange(string kind, int percent) =>
        AssertSkillsRejected(
            ComposedSkillJson("edge", 1, ComposedLevel(1, $$"""[{ "kind": "{{kind}}", "percent": {{percent}} }]""", AttackUp)), "edge 第 1 級");

    [Fact]
    public void Skills_RejectUnknownConditionKind() =>
        AssertSkillsRejected(ComposedSkillJson("odd", 1, ComposedLevel(1, """[{ "kind": "Moonlight", "percent": 50 }]""", AttackUp)), "odd 第 1 級");

    [Fact]
    public void Skills_RejectNegativeCooldown()
    {
        var patient = ComposedLevel(1, ChanceForty, AttackUp).Replace("\"cooldown\": 0", "\"cooldown\": 4");
        Assert.Equal(4, LoadSkills(ComposedSkillJson("patient", 1, patient)).GetSkill("patient").LevelAt(1).Cooldown);
        AssertSkillsRejected(
            ComposedSkillJson("hasty", 1, ComposedLevel(1, ChanceForty, AttackUp).Replace("\"cooldown\": 0", "\"cooldown\": -1")), "hasty");
    }

    // 命中、迴避、暴擊率等百分點只能用 amount；對手只能增減戰鬥用的能力
    [Theory]
    [InlineData("""[{ "kind": "StatChange", "target": "Caster", "stat": "Evasion", "percent": 5, "rounds": 3 }]""")]
    [InlineData("""[{ "kind": "StatChange", "target": "Opponent", "stat": "EscapeRate", "amount": 5, "rounds": 3 }]""")]
    public void Skills_RejectStatChangesOutsideTheirUse(string effects) =>
        AssertSkillsRejected(ComposedSkillJson("odd-stat", 1, ComposedLevel(1, ChanceForty, effects)), "odd-stat 第 1 級");

    [Fact]
    public void Skill_DamageControlAndElementEffectsLoad()
    {
        const string effects = """
            [{ "kind": "BonusDamage", "attackKind": "Physical", "scaling": [{ "basis": "Agility", "ratio": 0.15 }], "chance": 20, "rounds": 1 },
             { "kind": "Silence", "chance": 10, "rounds": 2 },
             { "kind": "AttackElement", "element": "Fire", "rounds": 5 },
             { "kind": "Restore", "resource": "SkillPoints", "percentOfMaximum": 2, "rounds": 0 }]
            """;

        var level = LoadSkills(ComposedSkillJson("mixed", 1, ComposedLevel(1, ChanceForty, effects))).GetSkill("mixed").LevelAt(1);

        Assert.Equal(20, Assert.IsType<BonusDamageEffect>(level.Effects[0]).Chance);
        Assert.Equal(new SilenceEffect(10, 2), level.Effects[1]);
        Assert.Equal(new AttackElementEffect(new FixedElement(3), 5), level.Effects[2]);
        Assert.Equal(2, Assert.IsType<RestoreEffect>(level.Effects[3]).PercentOfMaximum);
    }

    // 規格 skill-strikes「Rejected effects on hit」：onHit 的效果用與一級的效果相同的數值檢查
    [Theory]
    [InlineData("""[{ "kind": "Stun", "chance": 0, "rounds": 1 }]""")]
    [InlineData("""[{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 150, "rounds": 1 }]""")]
    public void Rejected_on_hit_effect_values(string onHit) =>
        AssertSkillsRejected(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1,
            StrikeLevel(1, $$"""[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical", "onHit": {{onHit}} }]""")), "pierce 第 1 級");

    // 戰鬥用的雙方：玩家物理傷害固定 100，怪物不攻擊、護甲 0（同 WogBattleSkillTests）
    private static CombatantState BattlePlayer() =>
        new(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, 100, 20);

    // 力量 20 等於玩家的敏捷：玩家的物理暴擊率 20%（力量 0 時物理暴擊抵抗 0，會每下都暴擊）
    private static CombatantState BattleMonster() =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(0), Damage.Part(0), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 0);

    // 設計「審查後的補充」：自己的能力增減也可以帶效果機率。載入成功；戰鬥中擲中（0.0）才 +50%，擲不中（0.99）不生效。
    // 擲骰：發動 0.0 → 效果機率 → 先攻 0.0 → 命中 0.0、暴擊 0.5、傷害 0.0
    [Theory]
    [InlineData(0.0, 150)]
    [InlineData(0.99, 100)]
    public void Stat_change_on_the_caster_can_have_its_own_chance(double chanceRoll, int damage)
    {
        var skill = LoadSkills(ComposedSkillJson("lucky-burst", 1, ComposedLevel(1, ChanceForty,
            """[{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 50, "chance": 50, "rounds": 3 }]"""))).GetSkill("lucky-burst");

        var outcome = WogBattle.Run(BattlePlayer(), BattleMonster(), [new EquippedSkill(skill, 1, 1)], new ScriptedRandom(0.99, 0.0, chanceRoll, 0.0, 0.0, 0.5, 0.0));

        Assert.Equal(damage, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Damage);
    }

    // 規格 skill-strikes「The effect's own chance is rolled after the hits」，由內容檔載入：1 下、任一下命中後機率 50 的自己物理傷害 +50%。
    // 擲骰：先攻 → 發動 → 命中 0.0、暴擊 0.5、傷害 → 機率 0.0（擲中）→ 怪物 0.99 落空 → 第 2 回合先攻 → 普通攻擊命中、暴擊 0.5、傷害 → 150。
    // 機率擲在命中之前時，第一下會吃到 0.5 命中、0.0 暴擊
    [Fact]
    public void Loaded_waiting_effect_chance_is_rolled_after_the_hits()
    {
        var skill = LoadSkills(SkillJson("lucky-strike", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1,
            """[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical" }]""",
            """[{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 50, "chance": 50, "rounds": 3, "when": "AnyStrikeHit" }]""")))
            .GetSkill("lucky-strike");

        var outcome = WogBattle.Run(BattlePlayer(), BattleMonster(), [new EquippedSkill(skill, 1, 1)],
            new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.99, 0.0, 0.0, 0.5, 0.0));

        var attacks = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).ToList();
        Assert.Equal((100, false), (attacks[0].Damage, attacks[0].Parts[0].Critical));
        Assert.Equal(150, attacks[1].Damage);
    }

    [Fact]
    public void Skill_ChanceOnUnsupportedEffectIsRejected() =>
        AssertSkillsRejected(
            ComposedSkillJson("lucky", 1, ComposedLevel(1, ChanceForty, """[{ "kind": "MultiHit", "attackKind": "Physical", "hits": 2, "chance": 50, "rounds": 1 }]""")),
            "lucky 第 1 級");

    [Fact]
    public void Skill_ConditionsAndCostsLoad()
    {
        const string conditions = """[{ "kind": "StatAbove", "stat": "Strength" }, { "kind": "HitPointsBelowOpponent" }, { "kind": "Chance", "percent": 40 }]""";
        const string costs = """[{ "kind": "HitPoints", "percent": 45 }, { "kind": "SkillPoints", "all": true }, { "kind": "Money", "amount": 100 }]""";

        var level = LoadSkills(ComposedSkillJson("bold", 1, ComposedLevel(1, conditions, AttackUp, costs))).GetSkill("bold").LevelAt(1);

        Assert.Equal(SkillScalingBasis.Strength, level.Conditions[0].Stat);
        Assert.Equal(SkillConditionKind.HitPointsBelowOpponent, level.Conditions[1].Kind);
        Assert.Equal((45.0, true, 100), (level.Costs[0].Percent!.Value, level.Costs[1].All, level.Costs[2].Amount));
    }

    [Fact]
    public void Skill_CostWithTwoValuesIsRejected() =>
        AssertSkillsRejected(
            ComposedSkillJson("greedy", 1, ComposedLevel(1, ChanceForty, AttackUp, """[{ "kind": "HitPoints", "amount": 10, "percent": 10 }]""")),
            "greedy 第 1 級");

    [Fact]
    public void Skills_RejectUnknownEnumValue()
    {
        AssertSkillsRejected(ComposedSkillJson("bogus-type", 1, ComposedLevel(1, ChanceForty, AttackUp)).Replace("\"Active\"", "\"bogus\""), "bogus-type");
        AssertSkillsRejected(ComposedSkillJson("bogus-stat", 1, ComposedLevel(1, ChanceForty, AttackUp.Replace("PhysicalDamage", "Moonlight"))), "bogus-stat 第 1 級");
    }

    [Fact]
    public void GetSkill_UnknownId_Throws()
    {
        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        var exception = Assert.Throws<GameContentException>(() => content.GetSkill("nope"));
        Assert.Contains("nope", exception.Message);
    }

    private static JsonGameContent LoadSkills(string skills)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), ValidMonsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), ValidJobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), $$"""{ "skills": [{{skills}}] }""");
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), ValidWorld);
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), ValidItems);
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), ValidRecipes);
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), ValidMissions);
            WriteCompanionContent(directory.FullName);
            return JsonGameContent.Load(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Fact]
    public void SkillsOf_ReturnsOnlyThatJob()
    {
        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        Assert.Equal(["burst", "iron-skin"], content.SkillsOf("warrior").Select(skill => skill.Id));
        Assert.Equal("heal", content.GetSkill("heal").Id);
        Assert.Empty(content.SkillsOf("sorcerer"));
        Assert.Equal(["lullaby", "heal"], content.SkillsOf("bard").Select(skill => skill.Id));
    }

    [Fact]
    public void GetMonster_UnknownId_Throws()
    {
        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        var exception = Assert.Throws<GameContentException>(() => content.GetMonster("nobody"));
        Assert.Contains("nobody", exception.Message);
    }

    private static void AssertWorldRejected(string world, string offendingText) =>
        AssertLoadRejects(ValidMonsters, ValidJobs, offendingText, ValidSkills, world);

    private static string PlaceJson(int id, string subPlaces = """["a", "b", "c", "d"]""", string recommended = "[1, 10]") =>
        $$"""{ "id": {{id}}, "name": "地{{id}}", "subPlaces": {{subPlaces}}, "recommended": {{recommended}} }""";

    private static string WorldJson(string areaPlaceIds, string places, string starting = "\"startingPlaceId\": 1, \"startingSubPlace\": 1") =>
        $$"""{ {{starting}}, "areas": [{ "id": "central", "name": "中", "placeIds": [{{areaPlaceIds}}] }], "places": [{{places}}] }""";

    [Fact]
    public void World_LoadsTwentyOnePlacesInFiveAreas()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);

        Assert.Equal(21, content.AllPlaces.Count);
        Assert.Equal(Enumerable.Range(1, 21), content.AllPlaces.Select(place => place.Id).Order());
        Assert.Equal(["central", "magic", "jungle", "doom", "restricted"], content.AllAreas.Select(area => area.Id));
        Assert.Equal([1, 3, 7, 13], content.AllAreas[0].PlaceIds);
        Assert.Equal([2, 8, 12, 15], content.AllAreas[1].PlaceIds);
        Assert.Equal([4, 11, 16, 9], content.AllAreas[2].PlaceIds);
        Assert.Equal([10, 5, 6, 14, 21], content.AllAreas[3].PlaceIds);
        Assert.Equal([17, 18, 19, 20], content.AllAreas[4].PlaceIds);
        Assert.Equal(1, content.StartingPlaceId);
        Assert.Equal(1, content.StartingSubPlace);

        Assert.All(content.AllPlaces, place =>
        {
            Assert.Equal(place.Id != 20 ? 4 : 0, place.SubPlaces.Count);
            Assert.InRange(place.Recommended.Minimum, 1, place.Recommended.Maximum);
            Assert.Equal(content.AllAreas.Single(area => area.PlaceIds.Contains(place.Id)).Id, place.AreaId);
        });
        Assert.False(content.GetPlace(20).HasSubPlaces);

        Assert.Equal(new LevelRange(1, 5), content.GetPlace(1).Recommended);
        Assert.Equal(new LevelRange(11, 15), content.GetPlace(7).Recommended);
        Assert.Equal(new LevelRange(31, 35), content.GetPlace(12).Recommended);

        Assert.Equal("中央平原", content.GetPlace(1).Name);
        Assert.Equal(["香茅綠地", "綠風草地", "白沙海灣", "眠獸洞穴"], content.GetPlace(1).SubPlaces.Select(sub => sub.Name));
        Assert.Equal([1, 2, 3, 4], content.GetPlace(1).SubPlaces.Select(sub => sub.Index));
        Assert.Equal(["試煉之道", "邪靈棧橋", "中央高塔", "熔岩斷層"], content.GetPlace(7).SubPlaces.Select(sub => sub.Name));
        Assert.Equal(["雲端城堡", "輝煌都市", "天使之廳", "封神殿堂"], content.GetPlace(12).SubPlaces.Select(sub => sub.Name));
        Assert.Equal(["寒氣苔原", "覆雪大地", "暴風雪山", "極寒冰峰"], content.GetPlace(16).SubPlaces.Select(sub => sub.Name));
        Assert.Equal(["十字墓地", "惡魔遺蹟", "暗紅神殿", "焦池煉獄"], content.GetPlace(21).SubPlaces.Select(sub => sub.Name));
    }

    [Fact]
    public void GetArea_ReturnsAreaOrThrows()
    {
        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        Assert.Equal("測試大陸", content.GetArea("central").Name);
        Assert.Contains("nowhere", Assert.Throws<GameContentException>(() => content.GetArea("nowhere")).Message);
    }

    [Fact]
    public void World_TestContent_ExposesPlaces()
    {
        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        Assert.Equal([1, 2, 20, 17], content.AllPlaces.Select(place => place.Id));
        Assert.Contains("999", Assert.Throws<GameContentException>(() => content.GetPlace(999)).Message);
    }

    [Fact]
    public void World_RejectsUnknownPlaceInArea() =>
        AssertWorldRejected(WorldJson("1, 7", PlaceJson(1)), "不存在的地區：7");

    [Fact]
    public void World_RejectsPlaceOutsideAnyArea() =>
        AssertWorldRejected(WorldJson("1", $"{PlaceJson(1)}, {PlaceJson(2)}"), "地區 2 不屬於任何區域");

    [Fact]
    public void World_RejectsDuplicatePlaceId() =>
        AssertWorldRejected(WorldJson("1", $"{PlaceJson(1)}, {PlaceJson(1)}"), "重複");

    [Theory]
    [InlineData("""["a", "b", "c"]""")]
    [InlineData("""["a", "b", "c", "d", "e"]""")]
    public void World_RejectsSubPlaceCountOtherThanZeroOrFour(string subPlaces) =>
        AssertWorldRejected(WorldJson("1", PlaceJson(1, subPlaces)), "子地區");

    [Fact]
    public void World_RejectsStartingPlaceWithoutSubPlaceWhenItHasThem() =>
        AssertWorldRejected(
            WorldJson("1", PlaceJson(1), "\"startingPlaceId\": 1, \"startingSubPlace\": null"), "起始");

    [Fact]
    public void World_RejectsStartingSubPlaceWhenPlaceHasNone() =>
        AssertWorldRejected(
            WorldJson("1", PlaceJson(1, "[]"), "\"startingPlaceId\": 1, \"startingSubPlace\": 1"), "起始");

    [Fact]
    public void World_RejectsMissingStartingPlace() =>
        AssertWorldRejected(
            WorldJson("1", PlaceJson(1), "\"startingPlaceId\": 9, \"startingSubPlace\": 1"), "起始");

    [Theory]
    [InlineData("[0, 10]")]
    [InlineData("[10, 5]")]
    public void World_RejectsBadRecommendedRange(string recommended) =>
        AssertWorldRejected(WorldJson("1", PlaceJson(1, recommended: recommended)), "推薦");

    [Theory]
    [InlineData(0)]
    [InlineData(22)]
    public void World_RejectsPlaceIdOutsideOneToTwentyOne(int id) =>
        AssertWorldRejected(WorldJson($"{id}", PlaceJson(id), $"\"startingPlaceId\": {id}, \"startingSubPlace\": 1"), "1～21");

    [Theory]
    [InlineData(0)]
    [InlineData(5)]
    public void World_RejectsStartingSubPlaceOutsideRange(int subPlace) =>
        AssertWorldRejected(
            WorldJson("1", PlaceJson(1), $"\"startingPlaceId\": 1, \"startingSubPlace\": {subPlace}"), "起始");

    [Fact]
    public void World_RejectsPlaceInTwoAreas() =>
        AssertWorldRejected(
            """
            { "startingPlaceId": 1, "startingSubPlace": 1,
              "areas": [{ "id": "a", "name": "甲", "placeIds": [1] }, { "id": "b", "name": "乙", "placeIds": [1] }],
              "places": [{ "id": 1, "name": "地", "subPlaces": ["a", "b", "c", "d"], "recommended": [1, 10] }] }
            """,
            "同時屬於多個區域");

    [Fact]
    public void World_AcceptsEqualRecommendedRange()
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), ValidMonsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), ValidJobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), ValidSkills);
            File.WriteAllText(
                Path.Combine(directory.FullName, "world.json"), WorldJson("1", PlaceJson(1, recommended: "[5, 5]")));
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), ValidItems);
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), ValidRecipes);
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), ValidMissions);
            WriteCompanionContent(directory.FullName);
            Assert.Equal(new LevelRange(5, 5), JsonGameContent.Load(directory.FullName).GetPlace(1).Recommended);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private static readonly string TestContentDirectory = Path.Combine(AppContext.BaseDirectory, "TestContent");

    [Fact]
    public void Load_TestContent_ExposesItemsAndRecipes()
    {
        var content = JsonGameContent.Load(TestContentDirectory);
        Assert.Equal(
            [
                "test-sword", "test-helm", "test-supply", "test-refine-stone", "test-stone", "test-random-stone", "test-ore",
                "test-burst-blade", "test-axe", "test-heavy-sword", "test-power-ring", "test-str-potion",
                "test-bag-expansion", "test-life-amulet", "test-bound-sword",
                "test-refine-stone-2", "item-1378", "item-3361", "safe-refine-stone",
                "test-armor", "test-gloves", "test-boots", "test-medal-a", "test-medal-b", "test-large-supply", "test-key",
                "test-arcane-refine-stone-2", "test-vigor-refine-stone", "test-stone-box", "test-pet-egg",
                "test-exp-elixir", "test-exp-capsule", "test-charm", "test-dragon-tonic", "test-health-refine-stone", "test-life-mail",
                "test-agile-ring", "test-swift-boots", "test-strong-sword", "test-great-sword", "item-1859", "test-wooden-sword", "test-cheap-ore",
                "test-every-stat-axe", "test-every-stat-refine-stone", "test-every-stat-stone", "test-every-stat-random-stone", "test-refine-box",
            ],
            content.AllItems.Select(item => item.Id));
        Assert.Equal(ItemCategory.Key, content.GetItem("test-key").Category);

        var sword = content.GetItem("test-sword");
        Assert.Equal(ItemCategory.Weapon, sword.Category);
        Assert.Equal(ConsumableKind.None, sword.Consumable);
        Assert.Equal(StatBonus.Zero with { Attack = 8 }, sword.Bonus);
        Assert.Equal(new EquipmentRequirement(10, 0, 0, 0), sword.Requires);
        Assert.Equal((1, 4, 200L, 1, true), (sword.Holes, sword.RefineMax, sword.Price, sword.ShopLevel, sword.ShopSellable));
        Assert.True(sword.IsEquipment);
        Assert.False(sword.Stackable);

        var supply = content.GetItem("test-supply");
        Assert.Equal((ConsumableKind.Supply, 50, 25), (supply.Consumable, supply.SupplyHealthPoints, supply.SupplyManaPoints));
        Assert.True(supply.Stackable);

        var refine = content.GetItem("test-refine-stone").Refine!;
        Assert.Equal((1, 1), (refine.Level, refine.Kind));
        Assert.Equal(new StatRange(1, 2), refine.Attack);
        Assert.Null(refine.MagicAttack);

        var stone = content.GetItem("test-stone").Stone!;
        Assert.False(stone.Random);
        Assert.Equal(StatBonus.Zero with { Attack = 5 }, stone.Fixed);
        Assert.Equal(1, stone.BoxClass);
        Assert.Equal((ConsumableKind.StoneBox, 1), (content.GetItem("test-stone-box").Consumable, content.GetItem("test-stone-box").Amount));

        Assert.Equal(["test-forge-sword", "test-forge-locked"], content.AllRecipes.Select(entry => entry.Id));
        var recipe = content.AllRecipes[0];
        Assert.Same(recipe, content.GetRecipe("test-forge-sword"));
        Assert.Null(recipe.RequiredMissionId);
        Assert.Equal("test-hunt", content.GetRecipe("test-forge-locked").RequiredMissionId);
        Assert.Equal(("test-sword", 1, 70), (recipe.ResultItemId, recipe.ResultQuantity, recipe.SuccessRate));
        Assert.Equal([("test-ore", 3)], recipe.Materials);
    }

    [Fact]
    public void GetItem_UnknownThrows()
    {
        var content = JsonGameContent.Load(TestContentDirectory);
        Assert.Contains("ghost-item", Assert.Throws<GameContentException>(() => content.GetItem("ghost-item")).Message);
        Assert.Contains("ghost-recipe", Assert.Throws<GameContentException>(() => content.GetRecipe("ghost-recipe")).Message);
    }

    private const string ValidItem =
        """{ "id": "blade", "name": "刃", "category": "Weapon", "bonus": { "physicalAttack": 8 }, "requires": { "strength": 10 }, "holes": 1, "refineMax": 4, "price": 200, "shopLevel": 1, "shopSellable": true }""";

    private const string ValidOre =
        """{ "id": "ore", "name": "礦", "category": "Material", "price": 10, "shopLevel": 1, "shopSellable": false }""";

    private const string ValidSupply =
        """{ "id": "tonic", "name": "藥", "category": "Consumable", "consumable": "Supply", "supplyHealthPoints": 50, "supplyManaPoints": 25, "price": 20, "shopLevel": 1, "shopSellable": true }""";

    private const string ValidRefineStone =
        """{ "id": "whetstone", "name": "石", "category": "RefineStone", "price": 100, "shopLevel": 1, "shopSellable": false, "refine": { "level": 1, "kind": 1, "physicalAttack": [1, 2] } }""";

    private const string ValidStone =
        """{ "id": "gem", "name": "晶", "category": "Stone", "price": 2000, "shopLevel": 1, "shopSellable": false, "stone": { "random": false, "fixed": { "physicalAttack": 5 } } }""";

    private const string ValidRecipe =
        """{ "id": "forge", "resultItemId": "blade", "resultQuantity": 1, "materials": [{ "itemId": "ore", "quantity": 3 }], "successRate": 70 }""";

    private const string ValidItemList = $"{ValidItem}, {ValidOre}, {ValidSupply}, {ValidRefineStone}, {ValidStone}";

    // 回傳載入失敗的訊息；其他內容檔都用合法值
    private static string ItemRejection(string items, string recipes = ValidRecipe)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), ValidMonsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), ValidJobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), ValidSkills);
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), ValidWorld);
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), $$"""{ "items": [{{items}}] }""");
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), $$"""{ "recipes": [{{recipes}}] }""");
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), ValidMissions);
            WriteCompanionContent(directory.FullName);
            return Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory.FullName)).Message;
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    // 規格 item-use「Content with the removed kind」：consumable 是 ProficiencyBook 的道具載入失敗，訊息指出 items.json 與道具 id
    [Fact]
    public void 道具帶ProficiencyBook載入失敗()
    {
        const string notes = """{ "id": "old-notes", "name": "心得書", "category": "Consumable", "consumable": "ProficiencyBook", "amount": 300, "price": 2000, "shopLevel": 1, "shopSellable": false }""";

        var message = ItemRejection($"{ValidItemList}, {notes}");

        Assert.Contains("items.json", message);
        Assert.Contains("old-notes", message);
    }

    // 規格 item-use「No monster drops a removed book」：正式內容沒有 ProficiencyBook，移除的心得書不是道具，怪物與地點都不掉
    [Fact]
    public void 正式內容沒有心得書種類()
    {
        string[] removed =
        [
            .. Enumerable.Range(1853, 8).Select(number => $"item-{number}"),
            .. Enumerable.Range(2239, 16).Select(number => $"item-{number}"),
        ];
        Assert.Equal(24, removed.Length);
        Assert.DoesNotContain("ProficiencyBook", File.ReadAllText(Path.Combine(ShippedContentDirectory, "items.json")));

        var content = JsonGameContent.Load(ShippedContentDirectory);

        Assert.Empty(content.AllItems.Select(item => item.Id).Intersect(removed));
        var monsterDrops = content.AllMonsters.SelectMany(monster => monster.Drops).Select(drop => drop.ItemId).ToHashSet();
        Assert.Empty(monsterDrops.Intersect(removed));
        Assert.Empty(content.AllPlaces.SelectMany(place => place.Drops).Select(drop => drop.ItemId).Intersect(removed));
    }

    private static string Replace(string json, string validField, string invalidField)
    {
        Assert.Contains(validField, json);
        return json.Replace(validField, invalidField);
    }

    [Fact]
    public void Items_AcceptValidSample()
    {
        Assert.Equal(5, LoadItems(ValidItemList).AllItems.Count);
    }

    // 規格：只給戰鬥值範圍的精鍊石也合法
    [Fact]
    public void Items_AcceptARefineStoneWithOnlyARatingRange()
    {
        var ratingOnly = ValidRefineStone.Replace("\"physicalAttack\": [1, 2]", "\"magicResistance\": [1, 2]");

        var content = LoadItems($"{ValidItem}, {ValidOre}, {ValidSupply}, {ratingOnly}, {ValidStone}");

        Assert.Equal(new StatRange(1, 2), content.AllItems.Single(item => item.Id == "whetstone").Refine!.MagicResistance);
    }

    // 載入指定的道具清單；其他內容檔都用合法值
    private static JsonGameContent LoadItems(string items)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), ValidMonsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), ValidJobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), ValidSkills);
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), ValidWorld);
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), $$"""{ "items": [{{items}}] }""");
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), $$"""{ "recipes": [{{ValidRecipe}}] }""");
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), ValidMissions);
            WriteCompanionContent(directory.FullName);
            return JsonGameContent.Load(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    // 規格 combat-formulas「An item with an element is refused」：裝備沒有屬性，武器帶 element 載入失敗並指出那件道具
    [Fact]
    public void Item_with_an_element_is_rejected()
    {
        var withElement = Replace(ValidItem, "\"id\": \"blade\"", "\"id\": \"fire-blade\", \"element\": 3");

        var message = ItemRejection($"{ValidItemList}, {withElement}");

        Assert.Contains("fire-blade", message);
        Assert.Contains("element", message);
    }

    [Fact]
    public void Items_RejectDuplicateId()
    {
        var message = ItemRejection($"{ValidItemList}, {ValidItem}");
        Assert.Contains("道具 id 重複：blade", message);
    }

    [Theory]
    [InlineData("\"supplyHealthPoints\": 50")]
    [InlineData("\"supplyManaPoints\": 25")]
    [InlineData("\"amount\": 5")]
    [InlineData("\"consumable\": \"Supply\"")]
    public void Items_RejectEquipmentWithSupply(string field)
    {
        var message = ItemRejection(
            $"{Replace(ValidItem, "\"holes\": 1", $"{field}, \"holes\": 1")}, {ValidOre}, {ValidSupply}");
        Assert.Contains("blade", message);
        Assert.Contains("裝備", message);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(8)]
    public void Items_RejectShopLevelOutsideRange(int shopLevel)
    {
        var message = ItemRejection($"{Replace(ValidItem, "\"shopLevel\": 1", $"\"shopLevel\": {shopLevel}")}, {ValidOre}");
        Assert.Contains("blade", message);
        Assert.Contains("shopLevel", message);
    }

    [Theory]
    [InlineData(5)]
    [InlineData(-1)]
    public void Items_RejectHolesAboveFour(int holes)
    {
        var message = ItemRejection($"{Replace(ValidItem, "\"holes\": 1", $"\"holes\": {holes}")}, {ValidOre}");
        Assert.Contains("blade", message);
        Assert.Contains("holes", message);
    }

    [Theory]
    [InlineData("\"resultItemId\": \"blade\"", "\"resultItemId\": \"phantom\"")]
    [InlineData("\"itemId\": \"ore\"", "\"itemId\": \"phantom\"")]
    public void Recipes_RejectUnknownItem(string validField, string invalidField)
    {
        var message = ItemRejection(ValidItemList, Replace(ValidRecipe, validField, invalidField));
        Assert.Contains("forge", message);
        Assert.Contains("phantom", message);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(101)]
    public void Recipes_RejectRateOutsideRange(int rate)
    {
        var message = ItemRejection(ValidItemList, Replace(ValidRecipe, "\"successRate\": 70", $"\"successRate\": {rate}"));
        Assert.Contains("forge", message);
        Assert.Contains("successRate", message);
    }

    // 其餘欄位規則：(要改的道具、原欄位、改成、訊息應含的字)
    public static TheoryData<string, string, string, string> InvalidItemFields => new()
    {
        { ValidItem, "\"category\": \"Weapon\"", "\"category\": \"Spoon\"", "category" },
        { ValidItem, "\"refineMax\": 4", "\"refineMax\": -1", "refineMax" },
        { ValidItem, "\"price\": 200", "\"price\": -1", "price" },
        { ValidItem, "\"holes\": 1", "\"element\": 7, \"holes\": 1", "element" },
        { ValidItem, "\"holes\": 1", "\"jobId\": \"nobody\", \"holes\": 1", "nobody" },
        { ValidItem, "\"holes\": 1", "\"refine\": { \"level\": 1, \"kind\": 1, \"physicalAttack\": [1, 2] }, \"holes\": 1", "裝備" },
        { ValidItem, "\"holes\": 1", "\"stone\": { \"random\": false, \"fixed\": { \"physicalAttack\": 5 } }, \"holes\": 1", "裝備" },
        { ValidSupply, "\"price\": 20", "\"requires\": { \"strength\": 10 }, \"price\": 20", "需求" },
        { ValidSupply, "\"price\": 20", "\"bonus\": { \"physicalAttack\": 5 }, \"price\": 20", "bonus" },
        { ValidSupply, "\"price\": 20", "\"holes\": 1, \"price\": 20", "holes" },
        { ValidSupply, "\"price\": 20", "\"refineMax\": 3, \"price\": 20", "refineMax" },
        { ValidSupply, "\"consumable\": \"Supply\"", "\"consumable\": \"None\"", "consumable" },
        { ValidSupply, "\"supplyHealthPoints\": 50, \"supplyManaPoints\": 25", "\"supplyHealthPoints\": 0, \"supplyManaPoints\": 0", "supply" },
        { ValidSupply, "\"consumable\": \"Supply\"", "\"consumable\": \"StatPotion\"", "bonus" },
        { ValidSupply, "\"consumable\": \"Supply\"", "\"consumable\": \"BagExpansion\"", "amount" },
        { ValidOre, "\"price\": 10", "\"consumable\": \"Supply\", \"supplyHealthPoints\": 50, \"price\": 10", "consumable" },
        { ValidOre, "\"price\": 10", "\"refine\": { \"level\": 1, \"kind\": 1, \"physicalAttack\": [1, 2] }, \"price\": 10", "refine" },
        { ValidOre, "\"price\": 10", "\"stone\": { \"random\": false, \"fixed\": { \"physicalAttack\": 5 } }, \"price\": 10", "stone" },
        { ValidRefineStone, "\"level\": 1", "\"level\": 0", "level" },
        { ValidRefineStone, "\"level\": 1", "\"level\": 11", "level" },
        { ValidRefineStone, "\"kind\": 1", "\"kind\": 0", "kind" },
        { ValidRefineStone, "\"kind\": 1", "\"kind\": 19", "kind" },
        { ValidRefineStone, "\"physicalAttack\": [1, 2]", "\"physicalAttack\": [3, 2]", "範圍" },
        { ValidRefineStone, "\"physicalAttack\": [1, 2]", "\"physicalAttack\": [-1, 2]", "範圍" },
        { ValidRefineStone, "\"physicalAttack\": [1, 2]", "\"armorPenetration\": [3, 2]", "0 ≤ min ≤ max" },
        { ValidItem, "\"physicalAttack\": 8", "\"physicalAttack\": 8, \"statusResistance\": -1", "戰鬥值" },
        // 設計「負護甲與穿甲」：道具的穿甲不可為負（裝備本體、固定魔石；隨機魔石與精鍊石原本就擋）
        { ValidItem, "\"physicalAttack\": 8", "\"physicalAttack\": 8, \"armorPenetration\": -1", "armorPenetration" },
        { ValidStone, "\"fixed\": { \"physicalAttack\": 5 }", "\"fixed\": { \"physicalAttack\": 5, \"armorPenetration\": -1 }", "armorPenetration" },
        { ValidRefineStone, "\"physicalAttack\": [1, 2]", "\"magicResistance\": [3, 2]", "0 ≤ min ≤ max" },
        { ValidStone, "\"random\": false, \"fixed\": { \"physicalAttack\": 5 }", "\"random\": true, \"min\": { \"magicCritical\": 6 }, \"max\": { \"magicCritical\": 5 }", "0 ≤ min ≤ max" },
        { ValidRefineStone, ", \"refine\": { \"level\": 1, \"kind\": 1, \"physicalAttack\": [1, 2] }", "", "refine" },
        { ValidStone, ", \"stone\": { \"random\": false, \"fixed\": { \"physicalAttack\": 5 } }", "", "stone" },
        { ValidStone, "\"fixed\": { \"physicalAttack\": 5 }", "\"fixed\": {}", "fixed" },
        { ValidStone, "\"fixed\": { \"physicalAttack\": 5 }", "\"fixed\": { \"physicalAttack\": 5, \"hit\": -30 }", "戰鬥值" },
        { ValidStone, "\"random\": false, \"fixed\": { \"physicalAttack\": 5 }", "\"random\": true, \"min\": { \"physicalAttack\": 1 }", "min" },
        { ValidStone, "\"random\": false, \"fixed\": { \"physicalAttack\": 5 }", "\"random\": true, \"min\": { \"physicalAttack\": 6 }, \"max\": { \"physicalAttack\": 5 }", "min" },
        { ValidStone, "\"random\": false, \"fixed\": { \"physicalAttack\": 5 }", "\"random\": true, \"min\": { \"armorPenetration\": 6 }, \"max\": { \"armorPenetration\": 5 }", "0 ≤ min ≤ max" },
        { ValidStone, "\"fixed\": { \"physicalAttack\": 5 }", "\"fixed\": { \"physicalAttack\": 5 }, \"min\": { \"physicalAttack\": 1 }", "min" },
        { ValidStone, "\"random\": false", "\"random\": true, \"min\": { \"physicalAttack\": 1 }, \"max\": { \"physicalAttack\": 5 }", "fixed" },
        { ValidRefineStone, ", \"physicalAttack\": [1, 2]", "", "至少" },
        { ValidOre, "\"price\": 10", "\"supplyHealthPoints\": 50, \"price\": 10", "supplyHealthPoints" },
        { ValidSupply, "\"price\": 20", "\"amount\": 5, \"price\": 20", "amount" },
        { ValidOre, "\"price\": 10", "\"jobId\": \"warrior\", \"price\": 10", "jobId" },
    };

    [Theory]
    [MemberData(nameof(InvalidItemFields))]
    public void Items_RejectInvalidFields(string item, string validField, string invalidField, string expected)
    {
        var id = item[(item.IndexOf("\"id\": \"", StringComparison.Ordinal) + 7)..].Split('"')[0];
        var others = new[] { ValidItem, ValidOre, ValidSupply, ValidRefineStone, ValidStone }.Where(other => other != item);
        var message = ItemRejection(string.Join(", ", others.Prepend(Replace(item, validField, invalidField))));
        Assert.Contains(id, message);
        Assert.Contains(expected, message);
    }

    [Theory]
    [InlineData("\"resultQuantity\": 1", "\"resultQuantity\": 0", "resultQuantity")]
    [InlineData("\"quantity\": 3", "\"quantity\": 0", "quantity")]
    [InlineData("\"materials\": [{ \"itemId\": \"ore\", \"quantity\": 3 }]", "\"materials\": []", "materials")]
    public void Recipes_RejectInvalidFields(string validField, string invalidField, string expected)
    {
        var message = ItemRejection(ValidItemList, Replace(ValidRecipe, validField, invalidField));
        Assert.Contains("forge", message);
        Assert.Contains(expected, message);
    }

    [Fact]
    public void Recipes_RejectDuplicateId() =>
        Assert.Contains("配方 id 重複：forge", ItemRejection(ValidItemList, $"{ValidRecipe}, {ValidRecipe}"));

    [Fact]
    public void Load_TestContent_ExposesMissions()
    {
        var content = JsonGameContent.Load(TestContentDirectory);

        Assert.Equal(
            [
                "test-hunt", "test-sprite-bounty", "test-delivery", "test-chief-hunt", "test-skill-reward", "test-daily", "test-daily-pet",
                "test-pet-reward", "test-double-hunt", "test-pet-delivery", "test-skill-gate", "test-npc-visit", "test-stone-reward", "test-order-gate",
            ],
            content.AllMissions.Select(mission => mission.Id));
        Assert.Equivalent(
            new MissionDefinition(
                "test-delivery", "測試鐵匠", "測試交付", "帶三塊測試礦石來。", "收下了。",
                Level: 1, PlaceId: 1, Daily: false, Kills: [], Deliver: [new ItemQuantity("test-ore", 3)],
                Requirements: new MissionRequirements(),
                Rewards: new MissionReward(50, [new ItemQuantity("safe-refine-stone", 1)]),
                DailyKills: [], DailyRewards: []),
            content.GetMission("test-delivery"),
            strict: true);
        Assert.Equal(190, content.GetMission("test-hunt").Experience);

        var skillReward = content.GetMission("test-skill-reward");
        Assert.Equal(new MissionRequirements(JobId: "warrior", PrerequisiteId: "test-hunt"), skillReward.Requirements);
        Assert.Equal(new SkillReward("iron-skin", 1), skillReward.Rewards.Skill);
        Assert.Equal(new KillTarget("test-wolf", 2), Assert.Single(skillReward.Kills));

        Assert.Equal(["test-sprite", "test-wolf"], content.GetMission("test-daily-pet").DailyPets);
        Assert.Equal(new PetReward("test-wolf", 2), content.GetMission("test-pet-reward").Rewards.Pet);

        var daily = content.GetMission("test-daily");
        Assert.True(daily.Daily);
        Assert.Null(daily.PlaceId);
        Assert.Equal([new KillTarget("test-sprite", 2), new KillTarget("test-wolf", 2)], daily.DailyKills);
        Assert.Equivalent(
            new[] { new MissionReward(100, []), new MissionReward(0, [new ItemQuantity("test-supply", 2)]) },
            daily.DailyRewards,
            strict: true);

        Assert.Contains("ghost-mission", Assert.Throws<GameContentException>(() => content.GetMission("ghost-mission")).Message);
    }

    // 任務驗證用的內容：地區 1（有子地區）、2（沒有）、3（有子地區）；任務怪 chief 屬於 chief-hunt；全域怪 puff 讓每個地區都有怪
    private const string MissionWorld = """
        { "startingPlaceId": 1, "startingSubPlace": 1,
          "areas": [{ "id": "central", "name": "中", "placeIds": [1, 2, 3] }],
          "places": [
            { "id": 1, "name": "甲", "subPlaces": ["a", "b", "c", "d"], "recommended": [1, 10] },
            { "id": 2, "name": "乙", "subPlaces": [], "recommended": [5, 15] },
            { "id": 3, "name": "丙", "subPlaces": ["a", "b", "c", "d"], "recommended": [60, 80] }] }
        """;

    private const string MissionItems =
        """{ "items": [{ "id": "herb", "name": "藥草", "category": "Material", "price": 1, "shopLevel": 1, "shopSellable": false }] }""";

    private const string MissionMonsters = """
        { "monsters": [
          { "id": "sprite", "name": "雪精", "healthPoints": 60, "manaPoints": 10, "physicalDamage": 14, "magicDamage": 8, "physicalArmor": 6, "magicArmor": 4, "agility": 9, "spirit": 6, "element": 2, "encounterRate": 0, "experience": 10, "money": 5 },
          { "id": "chief", "name": "首領", "healthPoints": 60, "manaPoints": 10, "physicalDamage": 14, "magicDamage": 8, "physicalArmor": 6, "magicArmor": 4, "agility": 9, "spirit": 6, "element": 2, "encounterRate": 60, "experience": 10, "money": 5, "missionId": "chief-hunt" },
          { "id": "statue", "name": "石像", "healthPoints": 59, "manaPoints": 12, "physicalDamage": 16, "magicDamage": 6, "physicalArmor": 6, "magicArmor": 3, "agility": 7, "spirit": 5, "element": 0, "encounterRate": 0, "experience": 10, "money": 5, "hatchable": false },
          { "id": "puff", "name": "絨球", "healthPoints": 59, "manaPoints": 12, "physicalDamage": 16, "magicDamage": 6, "physicalArmor": 6, "magicArmor": 3, "agility": 7, "spirit": 5, "element": 0, "encounterRate": 95, "experience": 10, "money": 5 }] }
        """;

    // sprite、chief 在地區 1 的分區 1，puff 是全域
    private const string MissionEncounters = """
        { "encounters": [
          { "placeId": 1, "subPlace": 1, "monsterId": "sprite", "minimumLevel": 1, "maximumLevel": 1 },
          { "placeId": 1, "subPlace": 1, "monsterId": "chief", "minimumLevel": 1, "maximumLevel": 1 },
          { "placeId": 0, "monsterId": "puff", "minimumLevel": 1, "maximumLevel": 1 }] }
        """;

    private const string NoJobSkills = """{ "jobSkills": [] }""";

    private static readonly string MissionSkills =
        $$"""{ "skills": [{{ComposedSkillJson("guard", 1, ComposedLevel(1, ChanceForty, AttackUp))}}] }""";

    private const string MissionJobSkills = """{ "jobSkills": [{ "jobId": "warrior", "skillId": "guard" }] }""";

    private const string ValidHunt =
        """{ "id": "hunt", "giver": "村長", "title": "討伐", "level": 1, "placeId": 1, "daily": false, "kills": [{ "monsterId": "sprite", "count": 3 }], "deliver": [{ "itemId": "herb", "quantity": 2 }], "requirements": { "jobId": "warrior" }, "rewards": { "money": 50, "items": [{ "itemId": "herb", "quantity": 1 }], "skill": { "skillId": "guard", "level": 1 } } }""";

    private const string ValidChiefHunt =
        """{ "id": "chief-hunt", "giver": "隊長", "title": "首領", "level": 2, "placeId": 1, "kills": [{ "monsterId": "chief", "count": 1 }], "requirements": { "sex": 2, "birth": 4, "prerequisiteId": "hunt" } }""";

    private const string ValidRival =
        """{ "id": "rival", "giver": "對手", "title": "對手", "level": 1, "placeId": 1, "kills": [{ "monsterId": "sprite", "count": 4 }], "requirements": { "conflictsWith": "hunt" } }""";

    private const string ValidDaily =
        """{ "id": "daily", "giver": "公會", "title": "每日", "level": 1, "placeId": null, "daily": true, "dailyKills": [{ "monsterId": "sprite", "count": 2 }], "dailyRewards": [{ "money": 100, "items": [{ "itemId": "herb", "quantity": 1 }] }] }""";

    private const string ValidMissionList = $"{ValidHunt}, {ValidChiefHunt}, {ValidRival}, {ValidDaily}";

    private static T WithMissionContent<T>(string missions, string monsters, Func<string, T> action, string encounters = MissionEncounters, string items = MissionItems)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), monsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), ValidJobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), MissionSkills);
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), MissionWorld);
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), items);
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), ValidRecipes);
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), $$"""{ "missions": [{{missions}}] }""");
            WriteCompanionContent(directory.FullName, jobSkills: MissionJobSkills, encounters: encounters);
            return action(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private static string MissionRejection(string missions, string monsters = MissionMonsters, string encounters = MissionEncounters) =>
        WithMissionContent(missions, monsters, directory =>
            Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory)).Message, encounters);

    // 片段必須在任務清單中恰好出現一次，避免改到別的任務
    private static string ReplaceOnce(string json, string validField, string invalidField)
    {
        var first = json.IndexOf(validField, StringComparison.Ordinal);
        Assert.True(first >= 0, $"找不到片段：{validField}");
        Assert.Equal(-1, json.IndexOf(validField, first + 1, StringComparison.Ordinal));
        return json.Replace(validField, invalidField);
    }

    private static string MissionFieldRejection(string validField, string invalidField) =>
        MissionRejection(ReplaceOnce(ValidMissionList, validField, invalidField));

    // 地區蛋：任務用的最小內容裡，地點 1 有可孵的 sprite 與任務怪 chief
    private const string PlainEgg =
        """{ "id": "plain-egg", "name": "甲的蛋", "category": "Consumable", "consumable": "PetEgg", "amount": 1, "price": 100, "shopLevel": 1, "shopSellable": false, "eggPlaceId": 1 }""";

    private static string ItemsWith(string extra) => MissionItems.Replace("] }", $", {extra}] }}");

    // 地點 2 的遭遇列只有任務怪 chief 與不可孵的 statue
    private const string NothingToHatchInPlaceTwo = """
        { "encounters": [
          { "placeId": 1, "subPlace": 1, "monsterId": "sprite", "minimumLevel": 1, "maximumLevel": 1 },
          { "placeId": 1, "subPlace": 1, "monsterId": "chief", "minimumLevel": 1, "maximumLevel": 1 },
          { "placeId": 2, "monsterId": "chief", "minimumLevel": 1, "maximumLevel": 1 },
          { "placeId": 2, "monsterId": "statue", "minimumLevel": 1, "maximumLevel": 1 },
          { "placeId": 0, "monsterId": "puff", "minimumLevel": 1, "maximumLevel": 1 }] }
        """;

    // 規格「The official eggs」：21 個地點各一顆，沒有舊的寵物蛋
    [Fact]
    public void Official_content_holds_one_egg_per_place()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);

        var eggs = content.AllItems.Where(item => item.Consumable == ConsumableKind.PetEgg).ToList();
        Assert.Equal(Enumerable.Range(1, 21).Select(placeId => $"region-egg-{placeId}"), eggs.Select(egg => egg.Id));
        Assert.All(eggs, egg => Assert.Equal((1, false, false, $"region-egg-{egg.EggPlaceId}"), (egg.Amount, egg.ShopSellable, egg.Bound, egg.Id)));
        Assert.Equal(("中央平原的蛋", (int?)1), (content.GetItem("region-egg-1").Name, content.GetItem("region-egg-1").EggPlaceId));
        Assert.Equal(("黑曜神廟的蛋", (int?)20), (content.GetItem("region-egg-20").Name, content.GetItem("region-egg-20").EggPlaceId));
        Assert.DoesNotContain(content.AllItems, item => item.Name == "寵物蛋" || item.Id == "pet-egg");
    }

    // 規格「Every official place drops its own egg」：每個地點剛好一顆自己的蛋、dropRarity 112、排第一，怪物都不掉蛋；
    // 只有怪物重做過的地點（規格 central-continent-monsters、magic-kingdom-monsters、wild-frontier-monsters、doom-kingdom-monsters、restricted-zone-monsters）另外有併進來的舊怪掉落，都不是裝備
    [Fact]
    public void Official_places_drop_only_their_own_egg()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);
        static bool IsEgg(DropEntry drop) => drop.ItemId.StartsWith("region-egg-", StringComparison.Ordinal);

        Assert.Equal(21, content.AllPlaces.Count);
        Assert.All(content.AllPlaces, place =>
        {
            Assert.Equal(new DropEntry($"region-egg-{place.Id}", 112), place.Drops[0]);
            Assert.Single(place.Drops, IsEgg);
        });
        Assert.Equal(
            content.AllEncounters.Where(row => CustomContent.IsRedesignedMonster(row.MonsterId)).Select(row => row.PlaceId).Distinct().Order(),
            content.AllPlaces.Where(place => place.Drops.Count > 1).Select(place => place.Id).Order());
        Assert.DoesNotContain(content.AllPlaces.SelectMany(place => place.Drops), drop => Content.EquipmentDropsTests.IsEquipment(drop.ItemId));
        Assert.DoesNotContain(content.AllMonsters.SelectMany(monster => monster.Drops), IsEgg);
    }

    // 規格「Another place's egg is rejected」：試鍊洞窟（地點 2）掉中央平原的蛋
    [Fact]
    public void Load_RejectsAPlaceDroppingAnotherPlacesEgg()
    {
        var exception = LoadShippedContentWith("world.json", "{\"itemId\": \"region-egg-2\", \"dropRarity\": 112}", "{\"itemId\": \"region-egg-1\", \"dropRarity\": 112}");

        Assert.Contains("region-egg-1", exception.Message);
        Assert.Contains("地區 2", exception.Message);
    }

    // 規格 unused-materials「Every reference resolves」：地點掉落指到不存在的道具，載入就擋下
    // （怪物掉落見 Monster_RejectsUnknownDropItem，配方見 Recipes_RejectUnknownItem，兌換見 HonourShop_RejectUnknownItem）
    [Fact]
    public void Load_RejectsAPlaceDroppingAnUnknownItem()
    {
        var exception = EditedTestContent.Rejected(("world.json", world =>
            world["places"]!.AsArray().Single(place => (int?)place!["id"] == 1)!["drops"] = JsonNode.Parse("""[{ "itemId": "ghost-item", "dropRarity": 5 }]""")));

        Assert.Contains("ghost-item", exception.Message);
        Assert.Contains("地區 1", exception.Message);
    }

    // 怪物的掉落不能放任何地區蛋：測試寒狼掉測試平原的蛋
    [Fact]
    public void Load_RejectsAMonsterDroppingAnEgg()
    {
        var exception = EditedTestContent.Rejected(EditWolf(monster =>
            monster["drops"]!.AsArray().Insert(0, new JsonObject { ["itemId"] = "test-pet-egg", ["dropRarity"] = 112 })));

        Assert.Contains("test-pet-egg", exception.Message);
        Assert.Contains("test-wolf", exception.Message);
    }

    [Fact]
    public void Load_ReadsTheEggPlace()
    {
        var content = WithMissionContent(ValidMissionList, MissionMonsters, JsonGameContent.Load, items: ItemsWith(PlainEgg));

        Assert.Equal(1, content.GetItem("plain-egg").EggPlaceId);
        Assert.Null(content.GetItem("herb").EggPlaceId);
    }

    // 規格 region-eggs「Invalid egg content is rejected」的五種錯誤，例外要指出道具
    public static TheoryData<string, string, string> InvalidEggs => new()
    {
        { PlainEgg.Replace(", \"eggPlaceId\": 1", ""), MissionEncounters, "plain-egg" },
        { """{ "id": "tonic", "name": "補藥", "category": "Consumable", "consumable": "Supply", "supplyHealthPoints": 50, "price": 10, "shopLevel": 1, "shopSellable": true, "eggPlaceId": 1 }""", MissionEncounters, "tonic" },
        { PlainEgg.Replace("\"eggPlaceId\": 1", "\"eggPlaceId\": 99"), MissionEncounters, "plain-egg" },
        { PlainEgg.Replace("\"eggPlaceId\": 1", "\"eggPlaceId\": 2"), NothingToHatchInPlaceTwo, "plain-egg" },
        { $"{PlainEgg}, {PlainEgg.Replace("plain-egg", "second-egg")}", MissionEncounters, "second-egg" },
    };

    [Theory]
    [MemberData(nameof(InvalidEggs))]
    public void Load_RejectsInvalidEggContent(string eggs, string encounters, string offendingId)
    {
        var message = WithMissionContent(ValidMissionList, MissionMonsters,
            directory => Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory)).Message, encounters, ItemsWith(eggs));

        Assert.Contains(offendingId, message);
        Assert.Contains("eggPlaceId", message);
    }

    // 規格 region-eggs「Capture items are rejected」：沒有 Capture 這個消耗品種類
    [Fact]
    public void Load_RejectsACaptureItem()
    {
        var message = WithMissionContent(ValidMissionList, MissionMonsters,
            directory => Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory)).Message, items: ItemsWith(
                """{ "id": "net", "name": "捕獸網", "category": "Consumable", "consumable": "Capture", "amount": 1, "price": 10, "shopLevel": 1, "shopSellable": true }"""));

        Assert.Contains("Capture", message);
    }

    [Fact]
    public void Missions_AcceptValidSample()
    {
        var content = WithMissionContent(ValidMissionList, MissionMonsters, JsonGameContent.Load);

        Assert.Equal(["hunt", "chief-hunt", "rival", "daily"], content.AllMissions.Select(mission => mission.Id));
        Assert.Equal(new MissionRequirements(Sex: 2, Birth: 4, PrerequisiteId: "hunt"), content.GetMission("chief-hunt").Requirements);
        Assert.Equal("chief-hunt", content.GetMonster("chief").MissionId);
    }

    // 必填字串漏寫時是內容錯誤（GameContentException），不是 ArgumentNullException；title 是任務的名稱
    [Theory]
    [InlineData("\"title\": \"討伐\", ", "", "hunt", "title")]
    [InlineData("\"giver\": \"村長\", ", "", "hunt", "giver")]
    [InlineData("\"kills\": [{ \"monsterId\": \"sprite\", \"count\": 3 }]", "\"kills\": [{ \"count\": 3 }]", "hunt", "monsterId")]
    [InlineData("\"deliver\": [{ \"itemId\": \"herb\", \"quantity\": 2 }]", "\"deliver\": [{ \"quantity\": 2 }]", "hunt", "itemId")]
    [InlineData("\"skill\": { \"skillId\": \"guard\", \"level\": 1 }", "\"skill\": { \"level\": 1 }", "hunt", "skillId")]
    [InlineData("\"dailyKills\": [{ \"monsterId\": \"sprite\", \"count\": 2 }]", "\"dailyKills\": [{ \"count\": 2 }]", "daily", "monsterId")]
    [InlineData("\"rewards\": { \"money\": 50, \"items\": [{ \"itemId\": \"herb\", \"quantity\": 1 }]", "\"rewards\": { \"money\": 50, \"items\": [{ \"quantity\": 1 }]", "hunt", "itemId")]
    [InlineData("\"skill\": { \"skillId\": \"guard\", \"level\": 1 } }", "\"skill\": { \"skillId\": \"guard\", \"level\": 1 }, \"pet\": { \"level\": 1 } }", "hunt", "pet 的 monsterId")]
    [InlineData("\"dailyRewards\": [{ \"money\": 100, \"items\": [{ \"itemId\": \"herb\", \"quantity\": 1 }] }]", "\"dailyRewards\": [{ \"money\": 100, \"items\": [{ \"quantity\": 1 }] }]", "daily", "dailyRewards items 的 itemId")]
    [InlineData("\"dailyKills\": [{ \"monsterId\": \"sprite\", \"count\": 2 }]", "\"dailyPets\": [null]", "daily", "dailyPets")]
    public void Missions_MissingRequiredStringThrowsGameContentException(string validField, string invalidField, string missionId, string field)
    {
        var message = MissionFieldRejection(validField, invalidField);
        Assert.Contains(missionId, message);
        Assert.Contains(field, message);
    }

    [Fact]
    public void Mission_RejectsRepeatedKillTarget()
    {
        var message = MissionFieldRejection(
            "\"kills\": [{ \"monsterId\": \"sprite\", \"count\": 3 }]",
            "\"kills\": [{ \"monsterId\": \"sprite\", \"count\": 3 }, { \"monsterId\": \"sprite\", \"count\": 1 }]");

        Assert.Contains("重複", message);
    }

    [Fact]
    public void Mission_RejectsKillTargetOutsidePlace()
    {
        var message = MissionFieldRejection(
            "\"kills\": [{ \"monsterId\": \"sprite\", \"count\": 3 }]",
            "\"kills\": [{ \"monsterId\": \"sprite\", \"count\": 3 }, { \"monsterId\": \"puff\", \"count\": 1 }]");

        Assert.Contains("puff", message);
    }

    // chief-hunt 改打 sprite，chief 不是任何任務的擊殺目標，但仍可以屬於一般任務
    [Theory]
    [InlineData("hunt")]
    [InlineData("chief-hunt")]
    public void MissionMonster_MayNotBeKillTarget(string missionId)
    {
        var monsters = MissionMonsters.Replace("\"missionId\": \"chief-hunt\"", $"\"missionId\": \"{missionId}\"");
        var missions = ReplaceOnce(ValidMissionList, "\"monsterId\": \"chief\"", "\"monsterId\": \"sprite\"");

        var chief = WithMissionContent(missions, monsters, directory => JsonGameContent.Load(directory).GetMonster("chief"));

        Assert.Equal(missionId, chief.MissionId);
    }

    [Fact]
    public void Mission_AcceptsDeliverPetOfItsOwnMissionMonster()
    {
        var missions = ReplaceOnce(ValidMissionList, "\"kills\": [{ \"monsterId\": \"chief\", \"count\": 1 }]", "\"deliverPet\": \"chief\"");

        var mission = WithMissionContent(missions, MissionMonsters, directory => JsonGameContent.Load(directory).GetMission("chief-hunt"));

        Assert.Equal("chief", mission.DeliverPet);
    }

    [Theory]
    [InlineData("guard", 99, "level")]
    [InlineData("guard", 0, "level")]
    [InlineData("nothing", 1, "nothing")]
    public void Mission_RejectsInvalidRequiredSkill(string skillId, int level, string expected)
    {
        var message = MissionFieldRejection(
            "\"kills\": [{ \"monsterId\": \"sprite\", \"count\": 3 }]",
            $"\"kills\": [{{ \"monsterId\": \"sprite\", \"count\": 3 }}], \"requiredSkill\": {{ \"skillId\": \"{skillId}\", \"level\": {level} }}");

        Assert.Contains(expected, message);
    }

    [Fact]
    public void Mission_RejectsDailyWithRequiredSkill()
    {
        var message = MissionFieldRejection("\"daily\": true,", "\"daily\": true, \"requiredSkill\": { \"skillId\": \"guard\", \"level\": 1 },");

        Assert.Contains("requiredSkill", message);
    }

    // chief-hunt 以 chief 為擊殺目標；把 chief 改成數值全 0 的 NPC
    private static string ChiefAsNpc(string extra = "") =>
        Regex.Replace(MissionMonsters, "\"id\": \"chief\",.*?\"encounterRate\"", $"\"id\": \"chief\", \"name\": \"首領\", \"healthPoints\": 0, \"manaPoints\": 0, \"physicalDamage\": 0, \"magicDamage\": 0, \"physicalArmor\": 0, \"magicArmor\": 0, \"agility\": 0, \"spirit\": 0, \"element\": 0, \"npc\": true, {extra}\"encounterRate\"");

    [Fact]
    public void Npc_LoadsWithZeroStats()
    {
        var npc = WithMissionContent(
            ValidMissionList, ChiefAsNpc("\"npcMessage\": \"你好\", "), directory => JsonGameContent.Load(directory).GetMonster("chief"));

        Assert.Equal((true, "你好", 0), (npc.Npc, npc.NpcMessage, npc.HealthPoints));
    }

    [Fact]
    public void Npc_LoadsWithoutMessage()
    {
        var npc = WithMissionContent(ValidMissionList, ChiefAsNpc(), directory => JsonGameContent.Load(directory).GetMonster("chief"));

        Assert.Null(npc.NpcMessage);
    }

    [Fact]
    public void Npc_RejectsWithoutMission()
    {
        var monsters = ChiefAsNpc().Replace(", \"missionId\": \"chief-hunt\"", "");
        var missions = ReplaceOnce(ValidMissionList, "\"monsterId\": \"chief\"", "\"monsterId\": \"sprite\"");

        Assert.Contains("chief", MissionRejection(missions, monsters));
    }

    [Fact]
    public void Npc_RejectsNonTarget()
    {
        var missions = ReplaceOnce(ValidMissionList, "\"monsterId\": \"chief\"", "\"monsterId\": \"sprite\"");

        Assert.Contains("chief", MissionRejection(missions, ChiefAsNpc()));
    }

    [Fact]
    public void Npc_RejectsDrops()
    {
        var monsters = ChiefAsNpc("\"drops\": [{ \"itemId\": \"herb\", \"dropRarity\": 5 }], ");

        Assert.Contains("chief", MissionRejection(ValidMissionList, monsters));
    }

    [Fact]
    public void Npc_RejectsSkills()
    {
        var exception = WithMissionContent(ValidMissionList, ChiefAsNpc(), directory =>
        {
            File.WriteAllText(
                Path.Combine(directory, "monster-skills.json"),
                """{ "monsterSkills": [{ "monsterId": "chief", "skillId": "guard", "level": 1, "rate": 10 }] }""");
            return Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory));
        });

        Assert.Contains("chief", exception.Message);
    }

    [Fact]
    public void Monster_RejectsZeroStatsWithoutNpc()
    {
        var monsters = ChiefAsNpc().Replace("\"npc\": true, ", "");

        Assert.Contains("chief", MissionRejection(ValidMissionList, monsters));
    }

    [Fact]
    public void Mission_RejectsNpcAsDeliverPet()
    {
        var missions = ReplaceOnce(ValidMissionList, "\"id\": \"chief-hunt\",", "\"id\": \"chief-hunt\", \"deliverPet\": \"chief\",");

        Assert.Contains("deliverPet", MissionRejection(missions, ChiefAsNpc()));
    }

    private const string HerbRecipe =
        """{ "id": "brew", "resultItemId": "herb", "resultQuantity": 1, "materials": [{ "itemId": "herb", "quantity": 1 }], "successRate": 100, "requiredMissionId": "{0}" }""";

    private static string RecipeRejection(string missionId) => WithMissionContent(ValidMissionList, MissionMonsters, directory =>
    {
        File.WriteAllText(Path.Combine(directory, "recipes.json"), $$"""{ "recipes": [{{HerbRecipe.Replace("{0}", missionId)}}] }""");
        return Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory)).Message;
    });

    [Fact]
    public void Recipe_RejectsDailyPrerequisite() => Assert.Contains("daily", RecipeRejection("daily"));

    [Fact]
    public void Recipe_RejectsUnknownPrerequisite() => Assert.Contains("ghost", RecipeRejection("ghost"));

    [Fact]
    public void Recipe_LoadsItsPrerequisite()
    {
        var recipe = WithMissionContent(ValidMissionList, MissionMonsters, directory =>
        {
            File.WriteAllText(Path.Combine(directory, "recipes.json"), $$"""{ "recipes": [{{HerbRecipe.Replace("{0}", "hunt")}}] }""");
            return JsonGameContent.Load(directory).GetRecipe("brew");
        });

        Assert.Equal("hunt", recipe.RequiredMissionId);
    }

    [Fact]
    public void Mission_AcceptsDeliverPetOnly()
    {
        const string petOnly = """{ "id": "pet-only", "giver": "獸欄", "title": "尋寵", "level": 1, "placeId": 1, "deliverPet": "sprite" }""";

        var mission = WithMissionContent($"{ValidMissionList}, {petOnly}", MissionMonsters, directory =>
            JsonGameContent.Load(directory).GetMission("pet-only"));

        Assert.Equal("sprite", mission.DeliverPet);
        Assert.Equal("sprite", DailyMissions.Resolve(mission, 7, null).DeliverPet);
    }

    [Fact]
    public void Mission_RejectsPetOfAnotherMission()
    {
        const string wrongPet = """{ "id": "wrong-pet", "giver": "獸欄", "title": "尋寵", "level": 1, "placeId": 1, "deliverPet": "chief" }""";

        Assert.Contains("chief", MissionRejection($"{ValidMissionList}, {wrongPet}"));
    }

    [Fact]
    public void Mission_RejectsUnknownPet()
    {
        const string unknownPet = """{ "id": "unknown-pet", "giver": "獸欄", "title": "尋寵", "level": 1, "placeId": 1, "deliverPet": "nobody" }""";

        Assert.Contains("nobody", MissionRejection($"{ValidMissionList}, {unknownPet}"));
    }

    [Fact]
    public void Mission_RejectsDailyWithDeliverPet()
    {
        var message = MissionFieldRejection("\"daily\": true,", "\"daily\": true, \"deliverPet\": \"sprite\",");

        Assert.Contains("deliverPet", message);
    }

    [Fact]
    public void Mission_RejectsNoObjective()
    {
        const string empty = """{ "id": "empty", "giver": "獸欄", "title": "尋寵", "level": 1, "placeId": 1 }""";

        Assert.Contains("deliverPet", MissionRejection($"{ValidMissionList}, {empty}"));
    }

    [Fact]
    public void Missions_RejectDuplicateId()
    {
        var message = MissionRejection($"{ValidMissionList}, {ValidHunt}");
        Assert.Contains("任務 id 重複：hunt", message);
    }

    [Fact]
    public void Missions_RejectIdLongerThan32()
    {
        var longId = new string('a', 33);
        Assert.Contains(longId, MissionFieldRejection("\"id\": \"rival\"", $"\"id\": \"{longId}\""));
        // 剛好 32 字可以
        var maximumId = new string('a', 32);
        var content = WithMissionContent(
            ReplaceOnce(ValidMissionList, "\"id\": \"rival\"", $"\"id\": \"{maximumId}\""), MissionMonsters, JsonGameContent.Load);
        Assert.Equal(maximumId, content.GetMission(maximumId).Id);
    }

    [Fact]
    public void Missions_RejectWithoutObjective()
    {
        var message = MissionFieldRejection(
            "\"kills\": [{ \"monsterId\": \"sprite\", \"count\": 3 }], \"deliver\": [{ \"itemId\": \"herb\", \"quantity\": 2 }], ", "");
        Assert.Contains("hunt", message);
        Assert.Contains("kill", message);
    }

    [Fact]
    public void Missions_RejectKillTargetOutsidePlace()
    {
        var message = MissionFieldRejection("\"placeId\": 1, \"daily\": false", "\"placeId\": 2, \"daily\": false");
        Assert.Contains("hunt", message);
        Assert.Contains("sprite", message);
    }

    [Fact]
    public void Missions_RejectUnknownDeliverItem()
    {
        var message = MissionFieldRejection("\"deliver\": [{ \"itemId\": \"herb\"", "\"deliver\": [{ \"itemId\": \"phantom\"");
        Assert.Contains("hunt", message);
        Assert.Contains("phantom", message);
    }

    [Fact]
    public void Missions_RejectDailyWithFixedObjective()
    {
        var message = MissionFieldRejection("\"daily\": true,", "\"daily\": true, \"kills\": [{ \"monsterId\": \"sprite\", \"count\": 2 }],");
        Assert.Contains("daily", message);
        Assert.Contains("kill", message);
    }

    [Fact]
    public void Missions_RejectDailyPoolWithMissionMonster()
    {
        var message = MissionFieldRejection(
            "\"dailyKills\": [{ \"monsterId\": \"sprite\"", "\"dailyKills\": [{ \"monsterId\": \"chief\"");
        Assert.Contains("daily", message);
        Assert.Contains("chief", message);
    }

    // 沒有遭遇列的怪物在任務板上沒有地點可標，也遇不到
    [Fact]
    public void Missions_RejectDailyPoolWithMonsterWithoutEncounters()
    {
        var monsters = MissionMonsters.Replace(
            "\"money\": 5 }] }",
            "\"money\": 5 }, { \"id\": \"stray\", \"name\": \"流浪者\", \"healthPoints\": 60, \"manaPoints\": 10, \"physicalDamage\": 14, \"magicDamage\": 8, \"physicalArmor\": 6, \"magicArmor\": 4, \"agility\": 9, \"spirit\": 6, \"element\": 2, \"encounterRate\": 0, \"experience\": 10, \"money\": 5 }] }",
            StringComparison.Ordinal);
        var missions = ReplaceOnce(ValidMissionList, "\"dailyKills\": [{ \"monsterId\": \"sprite\"", "\"dailyKills\": [{ \"monsterId\": \"stray\"");

        var message = MissionRejection(missions, monsters);

        Assert.Equal("任務 daily 的 dailyKills 怪物沒有遭遇列：stray", message);
    }

    private const string PetRewardField = "\"skill\": { \"skillId\": \"guard\", \"level\": 1 }";

    private static string WithPetReward(string monsterId, int level) =>
        ReplaceOnce(ValidMissionList, PetRewardField, $"{PetRewardField}, \"pet\": {{ \"monsterId\": \"{monsterId}\", \"level\": {level} }}");

    // 每日任務的報酬池也可以有寵物；level 是寵物等級 1～200
    [Fact]
    public void Missions_AcceptPetReward()
    {
        var missions = ReplaceOnce(
            WithPetReward("sprite", 200),
            "\"dailyRewards\": [{ \"money\": 100,",
            "\"dailyRewards\": [{ \"money\": 0, \"pet\": { \"monsterId\": \"puff\", \"level\": 1 } }, { \"money\": 100,");

        var content = WithMissionContent(missions, MissionMonsters, JsonGameContent.Load);

        Assert.Equal(new PetReward("sprite", 200), content.GetMission("hunt").Rewards.Pet);
        Assert.Equal(new PetReward("puff", 1), content.GetMission("daily").DailyRewards[0].Pet);
    }

    [Fact]
    public void Missions_RejectPetRewardForMissionMonster()
    {
        var message = MissionRejection(WithPetReward("chief", 1));
        Assert.Contains("hunt", message);
        Assert.Contains("chief", message);
        Assert.Contains("寵物", message);

        Assert.Contains("ghost-monster", MissionRejection(WithPetReward("ghost-monster", 1)));
    }

    // 規格 pets「A level outside the range is refused」、wog-content-import「A pet reward level above 200 is refused」：0、201、530 都載入失敗並指出任務
    [Theory]
    [InlineData(0)]
    [InlineData(201)]
    [InlineData(530)]
    public void Pet_reward_level_outside_range_is_refused(int level)
    {
        var message = MissionRejection(WithPetReward("sprite", level));

        Assert.Contains("hunt", message);
        Assert.Contains("level", message);
    }

    [Fact]
    public void Missions_AcceptDailyPets()
    {
        var missions = ReplaceOnce(
            ValidMissionList, "\"dailyKills\": [{ \"monsterId\": \"sprite\", \"count\": 2 }]", "\"dailyPets\": [\"sprite\", \"puff\"]");

        var daily = WithMissionContent(missions, MissionMonsters, JsonGameContent.Load).GetMission("daily");

        Assert.Equal(["sprite", "puff"], daily.DailyPets);
        Assert.Empty(daily.DailyKills);
    }

    [Fact]
    public void Missions_RejectDailyWithBothPools()
    {
        var message = MissionFieldRejection("\"daily\": true,", "\"daily\": true, \"dailyPets\": [\"sprite\"],");
        Assert.Contains("daily", message);
        Assert.Contains("dailyPets", message);

        var neither = MissionFieldRejection("\"dailyKills\": [{ \"monsterId\": \"sprite\", \"count\": 2 }]", "\"dailyPets\": []");
        Assert.Contains("dailyPets", neither);
    }

    [Theory]
    [InlineData("\"ghost-monster\"", "ghost-monster")]
    [InlineData("\"chief\"", "chief")]
    [InlineData("\"sprite\", \"sprite\"", "重複")]
    public void Missions_RejectInvalidDailyPets(string pool, string expected)
    {
        var message = MissionFieldRejection(
            "\"dailyKills\": [{ \"monsterId\": \"sprite\", \"count\": 2 }]", $"\"dailyPets\": [{pool}]");
        Assert.Contains("daily", message);
        Assert.Contains(expected, message);
    }

    [Fact]
    public void Missions_RejectDailyPetsOnNormalMission()
    {
        var message = MissionFieldRejection("\"daily\": false,", "\"daily\": false, \"dailyPets\": [\"sprite\"],");
        Assert.Contains("hunt", message);
        Assert.Contains("dailyPets", message);
    }

    // 已學的技能不分職業都能裝能升，任務的技能獎勵不必是 requirements.jobId 的職業教的技能（tier-two-swordsman 的決定）
    [Fact]
    public void Missions_AcceptSkillRewardNoJobTeaches()
    {
        var missions = ReplaceOnce(ValidMissionList, "\"requirements\": { \"jobId\": \"warrior\" }, ", "");

        var content = WithMissionContent(missions, MissionMonsters, JsonGameContent.Load);

        Assert.Equal(new SkillReward("guard", 1), content.GetMission("hunt").Rewards.Skill);
    }

    [Fact]
    public void Missions_RejectSkillRewardOfMissingSkill()
    {
        var message = MissionFieldRejection(PetRewardField, "\"skill\": { \"skillId\": \"ghost-skill\", \"level\": 1 }");
        Assert.Contains("hunt", message);
        Assert.Contains("引用了不存在的技能：ghost-skill", message);
    }

    // hunt → chief-hunt → hunt
    [Fact]
    public void Missions_RejectPrerequisiteCycle()
    {
        var message = MissionFieldRejection(
            "\"requirements\": { \"jobId\": \"warrior\" }",
            "\"requirements\": { \"jobId\": \"warrior\", \"prerequisiteId\": \"chief-hunt\" }");
        Assert.Contains("hunt", message);
        Assert.Contains("循環", message);
    }

    // 任務怪的 missionId 必須指向一般任務
    [Theory]
    [InlineData("ghost-mission")]
    [InlineData("daily")]
    public void Monsters_RejectMissionIdWithoutMatchingMission(string missionId)
    {
        var monsters = MissionMonsters.Replace("\"missionId\": \"chief-hunt\"", $"\"missionId\": \"{missionId}\"");
        var missions = ReplaceOnce(ValidMissionList, "\"monsterId\": \"chief\"", "\"monsterId\": \"sprite\"");
        var message = MissionRejection(missions, monsters);
        Assert.Contains("怪物 chief", message);
        Assert.Contains(missionId, message);
    }

    [Fact]
    public void Monsters_RejectGlobalMissionMonster()
    {
        // 另加一隻一般的全域怪，讓地區 2、3 仍有怪
        var monsters = MissionMonsters.Replace(
            "\"name\": \"絨球\", ",
            "\"name\": \"絨球\", \"missionId\": \"hunt\", ").Replace("] }", ", " + ValidMonster.Replace("\"sprite\"", "\"wanderer\"") + "] }");
        var encounters = MissionEncounters.Replace("] }", ", { \"placeId\": 0, \"monsterId\": \"wanderer\", \"minimumLevel\": 1, \"maximumLevel\": 1 }] }");
        Assert.NotEqual(MissionMonsters, monsters);
        Assert.Contains("怪物 puff 是全域怪", MissionRejection(ValidMissionList, monsters, encounters));
    }

    // 只有任務怪的地區平常遇不到任何怪
    [Fact]
    public void Content_RejectsPlaceWithOnlyMissionMonsters()
    {
        const string monsters = """
            { "monsters": [
              { "id": "sprite", "name": "雪精", "healthPoints": 60, "manaPoints": 10, "physicalDamage": 14, "magicDamage": 8, "physicalArmor": 6, "magicArmor": 4, "agility": 9, "spirit": 6, "element": 2, "encounterRate": 0, "experience": 10, "money": 5 },
              { "id": "wraith", "name": "亡靈", "healthPoints": 60, "manaPoints": 10, "physicalDamage": 14, "magicDamage": 8, "physicalArmor": 6, "magicArmor": 4, "agility": 9, "spirit": 6, "element": 2, "encounterRate": 0, "experience": 10, "money": 5 },
              { "id": "chief", "name": "首領", "healthPoints": 60, "manaPoints": 10, "physicalDamage": 14, "magicDamage": 8, "physicalArmor": 6, "magicArmor": 4, "agility": 9, "spirit": 6, "element": 2, "encounterRate": 60, "experience": 10, "money": 5, "missionId": "cave-hunt" }] }
            """;
        const string missions =
            """{ "id": "cave-hunt", "giver": "隊長", "title": "洞", "level": 1, "placeId": 2, "kills": [{ "monsterId": "chief", "count": 1 }] }""";
        const string encounters = """
            { "encounters": [
              { "placeId": 1, "subPlace": 1, "monsterId": "sprite", "minimumLevel": 1, "maximumLevel": 1 },
              { "placeId": 3, "subPlace": 1, "monsterId": "wraith", "minimumLevel": 1, "maximumLevel": 1 },
              { "placeId": 2, "monsterId": "chief", "minimumLevel": 1, "maximumLevel": 1 }] }
            """;
        Assert.Contains("地區 2", MissionRejection(missions, monsters, encounters));
    }

    // (原片段、改成、應含的任務 id、應含的欄位或說明)
    public static TheoryData<string, string, string, string> InvalidMissionFields => new()
    {
        { "\"id\": \"rival\"", "\"id\": \" \"", "任務 id", "空" },
        { "\"giver\": \"村長\"", "\"giver\": \"\"", "hunt", "giver" },
        { "\"title\": \"討伐\"", "\"title\": \" \"", "hunt", "title" },
        { "\"level\": 2", "\"level\": 0", "chief-hunt", "level" },
        { "\"placeId\": 1, \"daily\": false", "\"placeId\": 7, \"daily\": false", "hunt", "placeId" },
        { "\"placeId\": 1, \"daily\": false", "\"placeId\": null, \"daily\": false", "hunt", "placeId" },
        { "\"daily\": false,", "\"daily\": false, \"dailyKills\": [{ \"monsterId\": \"sprite\", \"count\": 2 }],", "hunt", "dailyKills" },
        { "\"daily\": false,", "\"daily\": false, \"dailyRewards\": [{ \"money\": 1 }],", "hunt", "dailyRewards" },
        { "\"count\": 3", "\"count\": 0", "hunt", "count" },
        { "\"monsterId\": \"sprite\", \"count\": 3", "\"monsterId\": \"ghost-monster\", \"count\": 3", "hunt", "ghost-monster" },
        { "\"monsterId\": \"sprite\", \"count\": 4", "\"monsterId\": \"chief\", \"count\": 4", "rival", "chief-hunt" },
        { "\"quantity\": 2", "\"quantity\": 0", "hunt", "quantity" },
        { "\"quantity\": 2", "\"quantity\": 100", "hunt", "quantity" },
        { "\"deliver\": [{ \"itemId\": \"herb\", \"quantity\": 2 }]", "\"deliver\": [{ \"itemId\": \"herb\", \"quantity\": 2 }, { \"itemId\": \"herb\", \"quantity\": 1 }]", "hunt", "重複" },
        { "\"placeId\": null, \"daily\": true", "\"placeId\": 1, \"daily\": true", "daily", "placeId" },
        { "\"daily\": true,", "\"daily\": true, \"deliver\": [{ \"itemId\": \"herb\", \"quantity\": 1 }],", "daily", "deliver" },
        { "\"daily\": true,", "\"daily\": true, \"requirements\": { \"prerequisiteId\": \"hunt\" },", "daily", "prerequisiteId" },
        { "\"daily\": true,", "\"daily\": true, \"requirements\": { \"conflictsWith\": \"hunt\" },", "daily", "conflictsWith" },
        { "\"daily\": true,", "\"daily\": true, \"rewards\": { \"money\": 5 },", "daily", "rewards" },
        { "\"daily\": true,", "\"daily\": true, \"rewards\": { \"money\": 0, \"items\": [{ \"itemId\": \"herb\", \"quantity\": 1 }] },", "daily", "rewards" },
        { "\"dailyKills\": [{ \"monsterId\": \"sprite\", \"count\": 2 }]", "\"dailyKills\": []", "daily", "dailyKills" },
        { "\"dailyRewards\": [{ \"money\": 100, \"items\": [{ \"itemId\": \"herb\", \"quantity\": 1 }] }]", "\"dailyRewards\": []", "daily", "dailyRewards" },
        { "\"monsterId\": \"sprite\", \"count\": 2", "\"monsterId\": \"ghost-monster\", \"count\": 2", "daily", "ghost-monster" },
        { "\"monsterId\": \"sprite\", \"count\": 2", "\"monsterId\": \"sprite\", \"count\": 0", "daily", "count" },
        { "\"money\": 100, \"items\": [{ \"itemId\": \"herb\"", "\"money\": 100, \"items\": [{ \"itemId\": \"phantom\"", "daily", "phantom" },
        { "\"jobId\": \"warrior\"", "\"jobId\": \"nobody\"", "hunt", "nobody" },
        { "\"sex\": 2", "\"sex\": 3", "chief-hunt", "sex" },
        { "\"sex\": 2", "\"sex\": 0", "chief-hunt", "sex" },
        { "\"birth\": 4", "\"birth\": 5", "chief-hunt", "birth" },
        { "\"birth\": 4", "\"birth\": 0", "chief-hunt", "birth" },
        { "\"prerequisiteId\": \"hunt\"", "\"prerequisiteId\": \"ghost-mission\"", "chief-hunt", "ghost-mission" },
        { "\"prerequisiteId\": \"hunt\"", "\"prerequisiteId\": \"chief-hunt\"", "chief-hunt", "prerequisiteId" },
        { "\"prerequisiteId\": \"hunt\"", "\"prerequisiteId\": \"daily\"", "chief-hunt", "daily" },
        { "\"conflictsWith\": \"hunt\"", "\"conflictsWith\": \"ghost-mission\"", "rival", "ghost-mission" },
        { "\"conflictsWith\": \"hunt\"", "\"conflictsWith\": \"rival\"", "rival", "conflictsWith" },
        { "\"conflictsWith\": \"hunt\"", "\"conflictsWith\": \"daily\"", "rival", "daily" },
        { "\"money\": 50", "\"money\": -1", "hunt", "money" },
        { "\"items\": [{ \"itemId\": \"herb\", \"quantity\": 1 }], \"skill\"", "\"items\": [{ \"itemId\": \"phantom\", \"quantity\": 1 }], \"skill\"", "hunt", "phantom" },
        { "\"items\": [{ \"itemId\": \"herb\", \"quantity\": 1 }], \"skill\"", "\"items\": [{ \"itemId\": \"herb\", \"quantity\": 0 }], \"skill\"", "hunt", "quantity" },
        { "\"items\": [{ \"itemId\": \"herb\", \"quantity\": 1 }], \"skill\"", "\"items\": [{ \"itemId\": \"herb\", \"quantity\": 100 }], \"skill\"", "hunt", "quantity" },
        { "\"items\": [{ \"itemId\": \"herb\", \"quantity\": 1 }], \"skill\"", "\"items\": [{ \"itemId\": \"herb\", \"quantity\": 1 }, { \"itemId\": \"herb\", \"quantity\": 2 }], \"skill\"", "hunt", "重複" },
        { "\"skillId\": \"guard\", \"level\": 1", "\"skillId\": \"ghost-skill\", \"level\": 1", "hunt", "ghost-skill" },
        { "\"skillId\": \"guard\", \"level\": 1", "\"skillId\": \"guard\", \"level\": 2", "hunt", "level" },
    };

    [Theory]
    [MemberData(nameof(InvalidMissionFields))]
    public void Missions_RejectInvalidFields(string validField, string invalidField, string offendingId, string expected)
    {
        var message = MissionFieldRejection(validField, invalidField);
        Assert.Contains(offendingId, message);
        Assert.Contains(expected, message);
    }

    [Fact]
    public void Load_TestContent_ExposesCompanionContent()
    {
        var content = JsonGameContent.Load(TestContentDirectory);

        Assert.Equal(
            [
                new MercenaryDefinition("test-mercenary", "測試傭兵", 100, 3, 50, 100, 50, 2),
                new MercenaryDefinition("test-honour-mercenary", "測試榮譽傭兵", null, 5, 100, 100, 100, 1),
            ],
            content.AllMercenaries);
        Assert.Equal(3, content.GetMercenary("test-mercenary").Fights);
        Assert.Contains("ghost-mercenary", Assert.Throws<GameContentException>(() => content.GetMercenary("ghost-mercenary")).Message);

        Assert.Equivalent(
            new[]
            {
                new HonourExchange("test-exchange-ore", "test-ore", null, 1, [new ItemQuantity("test-medal-a", 2)]),
                new HonourExchange(
                    "test-exchange-mercenary", null, "test-honour-mercenary", 1,
                    [new ItemQuantity("test-medal-a", 1), new ItemQuantity("test-medal-b", 1)]),
            },
            content.HonourShop,
            strict: true);

        var large = content.GetItem("test-large-supply");
        Assert.Equal((ItemCategory.Consumable, ConsumableKind.Supply, 200), (large.Category, large.Consumable, large.SupplyHealthPoints));
        Assert.Equal(ItemCategory.Medal, content.GetItem("test-medal-a").Category);
        Assert.Equal(ItemCategory.Medal, content.GetItem("test-medal-b").Category);
    }

    private const string ValidMedal =
        """{ "id": "badge", "name": "章", "category": "Medal", "price": 0, "shopLevel": 1, "shopSellable": false }""";

    private const string ValidBagExpansion =
        """{ "id": "ticket", "name": "券", "category": "Consumable", "consumable": "BagExpansion", "amount": 2, "price": 50, "shopLevel": 1, "shopSellable": true }""";

    private const string ValidStoneBox =
        """{ "id": "chest", "name": "箱", "category": "Consumable", "consumable": "StoneBox", "amount": 1, "price": 1000, "shopLevel": 1, "shopSellable": false }""";

    private const string ValidRefineBox =
        """{ "id": "casket", "name": "盒", "category": "Consumable", "consumable": "RefineBox", "amount": 1, "price": 1500, "shopLevel": 1, "shopSellable": false }""";

    private static string ClassOneStone => Replace(ValidStone, "\"fixed\": { \"physicalAttack\": 5 }", "\"fixed\": { \"physicalAttack\": 5 }, \"boxClass\": 1");

    // 魔石寶箱至少要有一顆 boxClass 1 的魔石；amount 1～3；boxClass 0～3
    [Fact]
    public void Items_RejectStoneBoxWithoutClassOneStone()
    {
        var message = ItemRejection($"{ValidItemList}, {ValidStoneBox}");
        Assert.Contains("chest", message);
        Assert.Contains("boxClass", message);

        Assert.Contains("amount", ItemRejection($"{ValidItem}, {ValidOre}, {ValidSupply}, {ValidRefineStone}, {ClassOneStone}, {Replace(ValidStoneBox, "\"amount\": 1", "\"amount\": 4")}"));
        Assert.Contains("boxClass", ItemRejection($"{ValidItem}, {ValidOre}, {ValidSupply}, {ValidRefineStone}, {Replace(ClassOneStone, "\"boxClass\": 1", "\"boxClass\": 4")}"));
    }

    // 精鍊寶盒的 amount 必須是存在的精鍊石等級（樣本只有 Lv1）
    [Fact]
    public void Items_RejectRefineBoxForMissingLevel()
    {
        var message = ItemRejection($"{ValidItemList}, {Replace(ValidRefineBox, "\"amount\": 1", "\"amount\": 2")}");
        Assert.Contains("casket", message);
        Assert.Contains("amount", message);

        Assert.Contains("amount", ItemRejection($"{ValidItemList}, {Replace(ValidRefineBox, "\"amount\": 1, ", "")}"));
    }

    // 背包擴充券只用 amount；勳章不是消耗品，其餘規則同材料
    public static TheoryData<string, string, string, string> InvalidCompanionItems => new()
    {
        { ValidBagExpansion, "\"amount\": 2", "\"amount\": 2, \"supplyHealthPoints\": 10", "supplyHealthPoints" },
        { ValidBagExpansion, "\"amount\": 2", "\"amount\": 2, \"bonus\": { \"physicalAttack\": 1 }", "bonus" },
        { ValidBagExpansion, "\"category\": \"Consumable\"", "\"category\": \"Material\"", "consumable" },
        { ValidMedal, "\"price\": 0", "\"consumable\": \"BagExpansion\", \"amount\": 1, \"price\": 0", "consumable" },
        { ValidMedal, "\"price\": 0", "\"holes\": 1, \"price\": 0", "holes" },
        { ValidMedal, "\"price\": 0", "\"requires\": { \"strength\": 1 }, \"price\": 0", "需求" },
    };

    [Theory]
    [MemberData(nameof(InvalidCompanionItems))]
    public void Items_RejectInvalidCompanionItems(string item, string validField, string invalidField, string expected)
    {
        var id = item[(item.IndexOf("\"id\": \"", StringComparison.Ordinal) + 7)..].Split('"')[0];
        var message = ItemRejection($"{ValidItemList}, {Replace(item, validField, invalidField)}");
        Assert.Contains(id, message);
        Assert.Contains(expected, message);
    }

    private const string ValidMercenary =
        """{ "id": "hireling", "name": "僱傭兵", "price": 100, "fights": 3, "moneyPercent": 50, "dropPercent": 100, "experiencePercent": 50, "deathCost": 2 }""";

    private const string ValidHonourMercenary =
        """{ "id": "veteran", "name": "老兵", "price": null, "fights": 5, "moneyPercent": 100, "dropPercent": 100, "experiencePercent": 100, "deathCost": 1 }""";

    private const string ValidItemExchange =
        """{ "id": "swap-ore", "itemId": "ore", "quantity": 1, "cost": [{ "itemId": "badge", "quantity": 2 }] }""";

    private const string ValidMercenaryExchange =
        """{ "id": "swap-veteran", "mercenaryId": "veteran", "quantity": 1, "cost": [{ "itemId": "badge", "quantity": 1 }] }""";

    private const string ValidMercenaryList = $"{ValidMercenary}, {ValidHonourMercenary}";

    private const string ValidExchangeList = $"{ValidItemExchange}, {ValidMercenaryExchange}";

    private static T WithCompanionContent<T>(string mercenaries, string exchanges, Func<string, T> action)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), ValidMonsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), ValidJobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), ValidSkills);
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), ValidWorld);
            File.WriteAllText(
                Path.Combine(directory.FullName, "items.json"), $$"""{ "items": [{{ValidOre}}, {{ValidSupply}}, {{ValidMedal}}, {{ValidBagExpansion}}] }""");
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), ValidRecipes);
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), ValidMissions);
            WriteCompanionContent(
                directory.FullName,
                $$"""{ "mercenaries": [{{mercenaries}}] }""",
                $$"""{ "exchanges": [{{exchanges}}] }""");
            return action(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private static string CompanionRejection(
        string mercenaries = ValidMercenaryList, string exchanges = ValidExchangeList) =>
        WithCompanionContent(mercenaries, exchanges, directory =>
            Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory)).Message);

    [Fact]
    public void Companions_AcceptValidSample()
    {
        var content = WithCompanionContent(ValidMercenaryList, ValidExchangeList, JsonGameContent.Load);

        Assert.Equal(["hireling", "veteran"], content.AllMercenaries.Select(mercenary => mercenary.Id));
        Assert.Null(content.GetMercenary("veteran").Price);
        Assert.Equal(["swap-ore", "swap-veteran"], content.HonourShop.Select(exchange => exchange.Id));
    }

    [Fact]
    public void Mercenaries_RejectDuplicateId() =>
        Assert.Contains("傭兵 id 重複：hireling", CompanionRejection(mercenaries: $"{ValidMercenaryList}, {ValidMercenary}"));

    [Theory]
    [InlineData(0)]
    [InlineData(101)]
    public void Mercenaries_RejectPercentOutOfRange(int percent)
    {
        var message = CompanionRejection(
            mercenaries: ReplaceOnce(ValidMercenaryList, "\"moneyPercent\": 50", $"\"moneyPercent\": {percent}"));
        Assert.Contains("hireling", message);
        Assert.Contains("moneyPercent", message);
    }

    [Theory]
    [InlineData("\"itemId\": \"ore\"")]
    [InlineData("\"itemId\": \"badge\", \"quantity\": 2")]
    public void HonourShop_RejectUnknownItem(string validField)
    {
        var message = CompanionRejection(exchanges: ReplaceOnce(ValidExchangeList, validField, validField.Replace("ore", "phantom").Replace("badge", "phantom")));

        Assert.Contains("swap-ore", message);
        Assert.Contains("phantom", message);
    }

    [Fact]
    public void HonourShop_RejectNonMedalCost()
    {
        var message = CompanionRejection(
            exchanges: ReplaceOnce(ValidExchangeList, "{ \"itemId\": \"badge\", \"quantity\": 2 }", "{ \"itemId\": \"ore\", \"quantity\": 2 }"));
        Assert.Contains("swap-ore", message);
        Assert.Contains("勳章", message);
    }

    [Fact]
    public void HonourShop_RejectBothItemAndMercenary()
    {
        var message = CompanionRejection(
            exchanges: ReplaceOnce(ValidExchangeList, "\"itemId\": \"ore\",", "\"itemId\": \"ore\", \"mercenaryId\": \"veteran\","));
        Assert.Contains("swap-ore", message);
        Assert.Contains("mercenaryId", message);
    }

    [Fact]
    public void HonourShop_RejectMercenaryQuantityOtherThanOne()
    {
        var message = CompanionRejection(
            exchanges: ReplaceOnce(ValidExchangeList, "\"mercenaryId\": \"veteran\", \"quantity\": 1", "\"mercenaryId\": \"veteran\", \"quantity\": 2"));
        Assert.Contains("swap-veteran", message);
        Assert.Contains("quantity", message);
    }

    [Fact]
    public void HonourShop_RejectDuplicateId() =>
        Assert.Contains("兌換 id 重複：swap-ore", CompanionRejection(exchanges: $"{ValidExchangeList}, {ValidItemExchange}"));

    // (清單、原片段、改成、應含的 id、應含的欄位或說明)
    public static TheoryData<string, string, string, string, string> InvalidCompanionFields => new()
    {
        { "mercenaries", "\"id\": \"hireling\"", "\"id\": \" \"", "傭兵 id", "空" },
        { "mercenaries", "\"id\": \"hireling\"", $"\"id\": \"{new string('m', 33)}\"", new string('m', 33), "32" },
        { "mercenaries", "\"name\": \"僱傭兵\"", "\"name\": \"\"", "hireling", "name" },
        { "mercenaries", "\"name\": \"僱傭兵\"", "\"name\": \"一二三四五六七八九\"", "hireling", "name" },
        { "mercenaries", "\"price\": 100", "\"price\": 0", "hireling", "price" },
        { "mercenaries", "\"fights\": 3", "\"fights\": 0", "hireling", "fights" },
        { "mercenaries", "\"moneyPercent\": 50, \"dropPercent\": 100", "\"moneyPercent\": 50, \"dropPercent\": 0", "hireling", "dropPercent" },
        { "mercenaries", "\"experiencePercent\": 50", "\"experiencePercent\": 101", "hireling", "experiencePercent" },
        { "mercenaries", "\"deathCost\": 2", "\"deathCost\": 0", "hireling", "deathCost" },
        { "exchanges", "\"id\": \"swap-ore\"", "\"id\": \"\"", "兌換 id", "空" },
        { "exchanges", "\"id\": \"swap-ore\"", $"\"id\": \"{new string('x', 33)}\"", new string('x', 33), "32" },
        { "exchanges", "\"itemId\": \"ore\", ", "", "swap-ore", "itemId" },
        { "exchanges", "\"itemId\": \"ore\"", "\"itemId\": \"phantom\"", "swap-ore", "phantom" },
        { "exchanges", "\"mercenaryId\": \"veteran\"", "\"mercenaryId\": \"ghost\"", "swap-veteran", "ghost" },
        { "exchanges", "\"itemId\": \"ore\", \"quantity\": 1", "\"itemId\": \"ore\", \"quantity\": 0", "swap-ore", "quantity" },
        { "exchanges", "\"itemId\": \"ore\", \"quantity\": 1", "\"itemId\": \"ore\", \"quantity\": 100", "swap-ore", "quantity" },
        { "exchanges", "\"cost\": [{ \"itemId\": \"badge\", \"quantity\": 2 }]", "\"cost\": []", "swap-ore", "cost" },
        { "exchanges", "{ \"itemId\": \"badge\", \"quantity\": 2 }", "{ \"itemId\": \"phantom\", \"quantity\": 2 }", "swap-ore", "phantom" },
        { "exchanges", "{ \"itemId\": \"badge\", \"quantity\": 2 }", "{ \"itemId\": \"badge\", \"quantity\": 0 }", "swap-ore", "quantity" },
        { "exchanges", "{ \"itemId\": \"badge\", \"quantity\": 2 }", "{ \"itemId\": \"badge\", \"quantity\": 100 }", "swap-ore", "quantity" },
        { "exchanges", "{ \"itemId\": \"badge\", \"quantity\": 2 }", "{ \"itemId\": \"badge\", \"quantity\": 2 }, { \"itemId\": \"badge\", \"quantity\": 1 }", "swap-ore", "重複" },
    };

    [Theory]
    [MemberData(nameof(InvalidCompanionFields))]
    public void Companions_RejectInvalidFields(string file, string validField, string invalidField, string offendingId, string expected)
    {
        var message = file == "mercenaries"
            ? CompanionRejection(mercenaries: ReplaceOnce(ValidMercenaryList, validField, invalidField))
            : CompanionRejection(exchanges: ReplaceOnce(ValidExchangeList, validField, invalidField));
        Assert.Contains(offendingId, message);
        Assert.Contains(expected, message);
    }

    private static string InnRejection(string inn) =>
        WithInn(inn, directory => Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory)).Message);

    private static T WithInn<T>(string inn, Func<string, T> action)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), ValidMonsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), ValidJobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), ValidSkills);
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), ValidWorld);
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), ValidItems);
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), ValidRecipes);
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), ValidMissions);
            WriteCompanionContent(directory.FullName, inn: inn);
            return action(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Fact]
    public void Inn_LoadsSixRooms()
    {
        var inn = JsonGameContent.Load(ShippedContentDirectory).Inn;

        Assert.Equal(28_800, inn.Seconds);
        Assert.Equal(50, inn.PricePerLevel);
        Assert.Equal(
            [
                new InnRoom("apprentice-loft", "學徒閣樓", BuffKind.Experience, 1.10, 2),
                new InnRoom("training-chamber", "修練廂房", BuffKind.JobExperience, 1.10, 2),
                new InnRoom("fighters-bunk", "鬥士通鋪", BuffKind.Attack, 1.05, 1),
                new InnRoom("stargazer-tower", "星見塔房", BuffKind.Magic, 1.05, 1),
                new InnRoom("bulwark-room", "鐵壁客房", BuffKind.Defense, 1.05, 1),
                new InnRoom("quiet-chapel", "靜謐禱室", BuffKind.MagicDefense, 1.05, 1),
            ],
            inn.Rooms);
    }

    [Fact]
    public void Inn_AcceptsValidSample() =>
        Assert.Equal(["loft"], WithInn(ValidInn, directory => JsonGameContent.Load(directory).Inn.Rooms.Select(room => room.Id)));

    [Theory]
    [InlineData("\"multiplier\": 1.10", "\"multiplier\": 1.0", "multiplier")]
    [InlineData("\"multiplier\": 1.10", "\"multiplier\": 3.01", "multiplier")]
    [InlineData("\"multiplier\": 1.10", "\"multiplier\": 1.255", "multiplier")]
    public void Inn_RejectsMultiplierOutOfRange(string valid, string invalid, string expected)
    {
        var message = InnRejection(Replace(ValidInn, valid, invalid));
        Assert.Contains("loft", message);
        Assert.Contains(expected, message);
    }

    [Fact]
    public void Inn_RejectsDuplicateRoomId()
    {
        const string Room = """{ "id": "loft", "name": "閣樓", "kind": "Experience", "multiplier": 1.10, "priceRate": 2 }""";
        var message = InnRejection($$"""{ "seconds": 28800, "pricePerLevel": 50, "rooms": [{{Room}}, {{Room}}] }""");
        Assert.Contains("loft", message);
    }

    [Theory]
    [InlineData("\"priceRate\": 2", "\"priceRate\": 0", "priceRate")]
    [InlineData("\"pricePerLevel\": 50", "\"pricePerLevel\": 0", "pricePerLevel")]
    [InlineData("\"seconds\": 28800", "\"seconds\": 59", "seconds")]
    [InlineData("\"seconds\": 28800", "\"seconds\": 86401", "seconds")]
    [InlineData("\"kind\": \"Experience\"", "\"kind\": \"Luck\"", "kind")]
    [InlineData("\"kind\": \"Experience\"", "\"kind\": \"Exp\"", "kind")]
    public void Inn_RejectsInvalidFields(string valid, string invalid, string expected) =>
        Assert.Contains(expected, InnRejection(Replace(ValidInn, valid, invalid)));

    [Fact]
    public void Inn_RejectsEmptyRooms() =>
        Assert.Contains("rooms", InnRejection("""{ "seconds": 28800, "pricePerLevel": 50, "rooms": [] }"""));

    private static void WriteCompanionContent(
        string directory, string mercenaries = ValidMercenaries, string honourShop = ValidHonourShop,
        string inn = ValidInn, string jobSkills = NoJobSkills, string encounters = ValidEncounters)
    {
        File.WriteAllText(Path.Combine(directory, "encounters.json"), encounters);
        File.WriteAllText(Path.Combine(directory, "job-skills.json"), jobSkills);
        File.WriteAllText(Path.Combine(directory, "monster-skills.json"), """{ "monsterSkills": [] }""");
        File.WriteAllText(Path.Combine(directory, "inn.json"), inn);
        File.WriteAllText(Path.Combine(directory, "mercenaries.json"), mercenaries);
        File.WriteAllText(Path.Combine(directory, "honour-shop.json"), honourShop);
    }

    private static void AssertLoadRejects(
        string monstersJson,
        string jobsJson,
        string offendingId,
        string skillsJson = ValidSkills,
        string worldJson = ValidWorld,
        string itemsJson = ValidItems,
        string recipesJson = ValidRecipes,
        string missionsJson = ValidMissions,
        string jobSkillsJson = NoJobSkills,
        string encountersJson = ValidEncounters)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), monstersJson);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), jobsJson);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), skillsJson);
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), worldJson);
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), itemsJson);
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), recipesJson);
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), missionsJson);
            WriteCompanionContent(directory.FullName, jobSkills: jobSkillsJson, encounters: encountersJson);
            var exception = Assert.Throws<GameContentException>(() => JsonGameContent.Load(directory.FullName));
            Assert.Contains(offendingId, exception.Message);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    private const string ValidElixir =
        """{ "id": "brew", "name": "密藥", "category": "Consumable", "consumable": "Elixir", "price": 20000, "shopLevel": 6, "shopSellable": true, "elixir": { "kind": "Experience", "multiplier": 1.5, "seconds": 3600 } }""";

    // 密藥必須有 elixir：倍率 1.01～3.00、秒數 60～86 400、kind 寫完整名稱（經驗寫 Experience，不接受舊的 Exp）；非密藥不得有 elixir
    [Theory]
    [InlineData("\"multiplier\": 1.5", "\"multiplier\": 1", "multiplier")]
    [InlineData("\"multiplier\": 1.5", "\"multiplier\": 3.01", "multiplier")]
    [InlineData("\"seconds\": 3600", "\"seconds\": 59", "seconds")]
    [InlineData("\"seconds\": 3600", "\"seconds\": 86401", "seconds")]
    [InlineData("\"kind\": \"Experience\"", "\"kind\": \"Luck\"", "kind")]
    [InlineData("\"kind\": \"Experience\"", "\"kind\": \"Exp\"", "kind")]
    [InlineData(", \"elixir\": { \"kind\": \"Experience\", \"multiplier\": 1.5, \"seconds\": 3600 }", "", "elixir")]
    [InlineData("\"consumable\": \"Elixir\"", "\"consumable\": \"StatPotion\", \"bonus\": { \"strength\": 1 }", "elixir")]
    public void Items_RejectElixirMultiplierOutOfRange(string validField, string invalidField, string expected)
    {
        var message = ItemRejection($"{ValidItemList}, {Replace(ValidElixir, validField, invalidField)}");
        Assert.Contains("brew", message);
        Assert.Contains(expected, message);
    }

    // 欄位是 DECIMAL(4,2)：小數超過兩位存不進去，載入時就擋
    [Fact]
    public void Items_RejectElixirMultiplierWithMoreThanTwoDecimals()
    {
        var message = ItemRejection($"{ValidItemList}, {Replace(ValidElixir, "\"multiplier\": 1.5", "\"multiplier\": 1.255")}");

        Assert.Contains("brew", message);
        Assert.Contains("小數最多兩位", message);
    }

    [Fact]
    public void Items_LoadElixirSpec()
    {
        var content = JsonGameContent.Load(TestContentDirectory);
        Assert.Equal(new ElixirSpec(BuffKind.Experience, 1.5, 3600), content.GetItem("test-exp-elixir").Elixir);
        Assert.Null(content.GetItem("test-supply").Elixir);
    }

    // 範圍兩端都可載入：倍率 1.01 與 3.00、秒數 60 與 86 400（剛好超出的見 Items_RejectElixirMultiplierOutOfRange）
    [Theory]
    [InlineData(1.01, 60)]
    [InlineData(3.00, 86400)]
    [InlineData(1.01, 86400)]
    [InlineData(3.00, 60)]
    public void Items_AcceptElixirBounds(double multiplier, int seconds)
    {
        var elixir = ValidElixir
            .Replace("\"multiplier\": 1.5", $"\"multiplier\": {multiplier.ToString("0.00", CultureInfo.InvariantCulture)}")
            .Replace("\"seconds\": 3600", $"\"seconds\": {seconds}");
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            File.WriteAllText(Path.Combine(directory.FullName, "monsters.json"), ValidMonsters);
            File.WriteAllText(Path.Combine(directory.FullName, "jobs.json"), ValidJobs);
            File.WriteAllText(Path.Combine(directory.FullName, "skills.json"), ValidSkills);
            File.WriteAllText(Path.Combine(directory.FullName, "world.json"), ValidWorld);
            File.WriteAllText(Path.Combine(directory.FullName, "items.json"), $$"""{ "items": [{{ValidItemList}}, {{elixir}}] }""");
            File.WriteAllText(Path.Combine(directory.FullName, "recipes.json"), $$"""{ "recipes": [{{ValidRecipe}}] }""");
            File.WriteAllText(Path.Combine(directory.FullName, "missions.json"), ValidMissions);
            WriteCompanionContent(directory.FullName);
            Assert.Equal(
                new ElixirSpec(BuffKind.Experience, multiplier, seconds), JsonGameContent.Load(directory.FullName).GetItem("brew").Elixir);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    // 常駐輔助技能（被動、沒有條件與消耗）的一級；effects 是 JSON 陣列
    private static string AlwaysOnSkill(string id, string effects) =>
        SkillJson(id, "Passive", "BeforeAttack", "Support", 1, ComposedLevel(1, "[]", effects, costs: "[]"));

    // 規格 skill-effects「An effect can require the caster's HP to be low」的載入檢查例子表（最後一列是條文的「與 when 一起」）
    public static TheoryData<string, bool> HealthPointThresholds => new()
    {
        { AlwaysOnSkill("guard", """[{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 8, "whileHitPointsBelow": 30 }]"""), true },
        { AlwaysOnSkill("guard", """[{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalArmor", "percent": 8, "whileHitPointsBelow": 30 }]"""), true },
        { AlwaysOnSkill("guard", """[{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 8, "whileHitPointsBelow": 0 }]"""), false },
        { AlwaysOnSkill("guard", """[{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 8, "whileHitPointsBelow": 100 }]"""), false },
        { AlwaysOnSkill("guard", """[{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalArmor", "percent": -8, "whileHitPointsBelow": 30 }]"""), false },
        { AlwaysOnSkill("guard", """[{ "kind": "Restore", "resource": "HitPoints", "percentOfMaximum": 5, "whileHitPointsBelow": 30 }]"""), false },
        {
            SkillJson("guard", "Active", "BeforeAttack", "Attack", 1,
                StrikeLevel(1, One(StrikeOnHit("""[{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 8, "rounds": 1, "whileHitPointsBelow": 30 }]""")))),
            false
        },
        {
            SkillJson("guard", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike),
                """[{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 8, "rounds": 1, "when": "AnyStrikeHit", "whileHitPointsBelow": 30 }]""")),
            false
        },
    };

    [Theory]
    [MemberData(nameof(HealthPointThresholds))]
    public void Health_point_thresholds_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.Equal(30, LoadSkills(skill).GetSkill("guard").LevelAt(1).Effects.Single().WhileHitPointsBelow);
        }
        else
        {
            AssertSkillsRejected(skill, "guard 第 1 級");
        }
    }

    // 自己命中率 +20、迴避後生效；extra 是附加在後面的欄位文字
    private static string EvadedHitRate(string extra = "") =>
        $$"""{ "kind": "StatChange", "target": "Caster", "stat": "HitRate", "amount": 20, "trigger": "Evaded"{{extra}} }""";

    // 規格 skill-effects「An effect can start when the caster evades」的載入檢查：第一列可以載入，其餘各違反一項
    public static TheoryData<string, bool> EvasionTriggers => new()
    {
        { AlwaysOnSkill("guard", "[" + EvadedHitRate() + "]"), true },
        { AlwaysOnSkill("guard", """[{ "kind": "StatChange", "target": "Caster", "stat": "HitRate", "amount": 20, "trigger": "Hit" }]"""), false },
        { AlwaysOnSkill("guard", """[{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 8, "trigger": "Evaded" }]"""), false },
        { AlwaysOnSkill("guard", """[{ "kind": "StatChange", "target": "Opponent", "stat": "HitRate", "amount": -20, "trigger": "Evaded" }]"""), false },
        { AlwaysOnSkill("guard", "[" + EvadedHitRate(""", "rounds": 1""") + "]"), false },
        { AlwaysOnSkill("guard", "[" + EvadedHitRate(""", "whileHitPointsBelow": 30""") + "]"), false },
        { SkillJson("guard", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, ChanceForty, "[" + EvadedHitRate() + "]")), false },
        { SkillJson("guard", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(StrikeOnHit("[" + EvadedHitRate() + "]")))), false },
        { SkillJson("guard", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, One(PierceStrike), "[" + EvadedHitRate(""", "when": "AnyStrikeHit" """) + "]")), false },
    };

    [Theory]
    [MemberData(nameof(EvasionTriggers))]
    public void Evasion_triggers_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.Equal(SkillEffectTrigger.Evaded, LoadSkills(skill).GetSkill("guard").LevelAt(1).Effects.Single().Trigger);
        }
        else
        {
            AssertSkillsRejected(skill, "guard 第 1 級");
        }
    }

    // 攻擊技能的一級：冷卻 cooldown、一筆出手、效果 effects
    private static string ResetLevel(string effects, int cooldown = 4, string strikes = "[" + PierceStrike + "]")
    {
        var json = AttackLevel(1, effects, cooldown);
        return strikes == "" ? json : json[..json.LastIndexOf('}')] + $$""", "strikes": {{strikes}} }""";
    }

    private const string ResetOnCritical = """{ "kind": "ResetCooldown", "when": "AnyStrikeCritical" }""";

    // 規格 skill-strikes「An effect can keep the skill off cooldown」的載入檢查：第一列可以載入，其餘各違反一項
    public static TheoryData<string, bool> ResetCooldowns => new()
    {
        { ResetLevel("[" + ResetOnCritical + "]"), true },
        { ResetLevel("""[{ "kind": "ResetCooldown" }]"""), false },
        { ResetLevel("[]", strikes: "[" + StrikeOnHit("[" + ResetOnCritical + "]") + "]"), false },
        { ResetLevel("[" + ResetOnCritical + "]", strikes: ""), false },
        { ResetLevel("[" + ResetOnCritical + "]", cooldown: 0), false },
        { ResetLevel("""[{ "kind": "ResetCooldown", "when": "AnyStrikeCritical", "rounds": 1 }]"""), false },
        { ResetLevel("""[{ "kind": "ResetCooldown", "when": "AnyStrikeCritical", "chance": 50 }]"""), false },
        { ResetLevel("""[{ "kind": "ResetCooldown", "when": "AnyStrikeCritical", "trigger": "Evaded" }]"""), false },
        { ResetLevel("""[{ "kind": "ResetCooldown", "when": "AnyStrikeCritical", "whileHitPointsBelow": 30 }]"""), false },
    };

    [Theory]
    [MemberData(nameof(ResetCooldowns))]
    public void Reset_cooldowns_are_checked_at_load(string level, bool loads)
    {
        var skill = SkillJson("flurry", "Active", "BeforeAttack", "Attack", 1, level);
        if (loads)
        {
            var effect = Assert.IsType<ResetCooldownEffect>(LoadSkills(skill).GetSkill("flurry").LevelAt(1).Effects.Single());
            Assert.Equal(SkillEffectWhen.AnyStrikeCritical, effect.When);
        }
        else
        {
            AssertSkillsRejected(skill, "flurry 第 1 級");
        }
    }

    // 規格 skill-strikes「An effect can shorten the skill's cooldown」：讀進 percent 與 when（其餘的載入檢查在 SkillPartRules）
    [Fact]
    public void A_shorten_cooldown_is_read_with_its_percent_and_when()
    {
        var skill = SkillJson("meteor", "Active", "BeforeAttack", "Attack", 1, ResetLevel("""[{ "kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical" }]""", cooldown: 10));

        var effect = Assert.IsType<ShortenCooldownEffect>(LoadSkills(skill).GetSkill("meteor").LevelAt(1).Effects.Single());

        Assert.Equal((50, SkillEffectWhen.AnyStrikeCritical), (effect.Percent, effect.When));
    }

    // 對手的物理傷害 −50%（攻擊技能作用在自己身上的效果只能持續 0 或 1 回合，所以用對手的減益）
    private static string BuffForRounds(int rounds) =>
        $$"""{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalDamage", "percent": -50, "rounds": {{rounds}} }""";

    // 規格 skill-strikes「An effect can keep the skill off cooldown」：同一級另有 rounds ≥ 2 的效果（effects 或 onHit）時載入失敗；
    // 只持續 1 回合的可以
    public static TheoryData<string, bool> ResetCooldownsBesideLastingEffects => new()
    {
        { ResetLevel("[" + ResetOnCritical + ", " + BuffForRounds(1) + "]"), true },
        { ResetLevel("[" + ResetOnCritical + ", " + BuffForRounds(2) + "]"), false },
        { ResetLevel("[" + ResetOnCritical + "]", strikes: "[" + StrikeOnHit("[" + BuffForRounds(3) + "]") + "]"), false },
    };

    [Theory]
    [MemberData(nameof(ResetCooldownsBesideLastingEffects))]
    public void Reset_cooldowns_beside_lasting_effects_are_checked_at_load(string level, bool loads)
    {
        var skill = SkillJson("flurry", "Active", "BeforeAttack", "Attack", 1, level);
        if (loads)
        {
            Assert.Contains(LoadSkills(skill).GetSkill("flurry").LevelAt(1).Effects, effect => effect is ResetCooldownEffect);
        }
        else
        {
            AssertSkillsRejected(skill, "flurry 第 1 級");
        }
    }

    // 規格 skill-strikes「Level effects can wait for the strikes」：AnyStrikeCritical 可以讀
    [Fact]
    public void Any_strike_critical_is_read()
    {
        var skill = SkillJson("flurry", "Active", "BeforeAttack", "Attack", 1,
            ResetLevel("""[{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 50, "rounds": 3, "when": "AnyStrikeCritical" }]"""));

        Assert.Equal(SkillEffectWhen.AnyStrikeCritical, LoadSkills(skill).GetSkill("flurry").LevelAt(1).Effects.Single().When);
    }

    // SP 消耗的 costs 清單；cost 是一筆消耗的欄位（不含括號）
    private static string ShareCostSkill(string cost) =>
        ComposedSkillJson("overload", 1, ComposedLevel(1, ChanceForty, AttackUp, costs: "[{ " + cost + " }]"));

    // 規格 skill-effects「A skill point cost can be a share of the current SP」的載入檢查：第一列可以載入，其餘各違反一項
    public static TheoryData<string, bool> ShareCosts => new()
    {
        { ShareCostSkill(""" "kind": "SkillPoints", "percentOfCurrent": 10, "maximum": 50 """), true },
        { ShareCostSkill(""" "kind": "SkillPoints", "percentOfCurrent": 10 """), true },
        { ShareCostSkill(""" "kind": "SkillPoints", "percentOfCurrent": 0 """), false },
        { ShareCostSkill(""" "kind": "SkillPoints", "percentOfCurrent": 100.5 """), false },
        { ShareCostSkill(""" "kind": "SkillPoints", "percentOfCurrent": 10, "maximum": 0 """), false },
        { ShareCostSkill(""" "kind": "SkillPoints", "amount": 5, "maximum": 50 """), false },
        { ShareCostSkill(""" "kind": "SkillPoints", "percentOfCurrent": 10, "amount": 5 """), false },
        { ShareCostSkill(""" "kind": "SkillPoints", "percentOfCurrent": 10, "percent": 5 """), false },
        { ShareCostSkill(""" "kind": "SkillPoints", "percentOfCurrent": 10, "all": true """), false },
        { ShareCostSkill(""" "kind": "HitPoints", "percentOfCurrent": 10 """), false },
    };

    [Theory]
    [MemberData(nameof(ShareCosts))]
    public void Shares_of_the_current_skill_points_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.Equal(10, LoadSkills(skill).GetSkill("overload").LevelAt(1).Costs.Single().PercentOfCurrent);
        }
        else
        {
            AssertSkillsRejected(skill, "overload 第 1 級");
        }
    }

    // 規格 skill-strikes「Damage can grow with the skill points spent」的載入檢查：第一列可以載入，其餘各違反一項
    public static TheoryData<string, bool> SkillPointGrowths => new()
    {
        { ModifiedStrike("""[{ "kind": "DamagePerSkillPointSpent", "percent": 1.4 }]""", source: "MagicDamage", damageType: "Magic"), true },
        { ModifiedStrike("""[{ "kind": "DamagePerSkillPointSpent", "percent": 0 }]""", source: "MagicDamage", damageType: "Magic"), false },
        { ModifiedStrike("""[{ "kind": "DamagePerSkillPointSpent", "percent": -1 }]""", source: "MagicDamage", damageType: "Magic"), false },
        { ModifiedStrike("""[{ "kind": "DamagePerSkillPointSpent" }]""", source: "MagicDamage", damageType: "Magic"), false },
        { ModifiedStrike("""[{ "kind": "DamagePerSkillPointSpent", "percent": 1.4, "chance": 50 }]""", source: "MagicDamage", damageType: "Magic"), false },
        { ModifiedStrike("""[{ "kind": "DamagePerSkillPointSpent", "percent": 1.4, "amount": 5 }]""", source: "MagicDamage", damageType: "Magic"), false },
    };

    [Theory]
    [MemberData(nameof(SkillPointGrowths))]
    public void Skill_point_growths_are_checked_at_load(string entry, bool loads)
    {
        if (loads)
        {
            var modifier = Assert.Single(Assert.Single(LoadSkills(SecondLevelStrike(entry)).GetSkill("pierce").LevelAt(2).Strikes).Modifiers);
            Assert.Equal((StrikeModifierKind.DamagePerSkillPointSpent, 1.4), (modifier.Kind, modifier.Percent!.Value));
        }
        else
        {
            AssertSkillsRejected(SecondLevelStrike(entry), "pierce 第 2 級");
        }
    }

    // 魔法命中後的常駐技能；restore 是 Restore 效果除了 kind、resource、rounds 之外的欄位
    private static string AbsorbSkill(string restore) =>
        SkillJson("absorb", "Passive", "AfterMagicHit", "Support", 1,
            ComposedLevel(1, "[]", "[{ \"kind\": \"Restore\", \"resource\": \"SkillPoints\", " + restore + ", \"rounds\": 0 }]", costs: "[]"));

    // 規格 skill-effects「Skills can follow the caster's magic hits」的載入檢查：前兩列可以載入，其餘各違反一項
    public static TheoryData<string, bool> CriticalMultipliers => new()
    {
        { AbsorbSkill(""" "percentOfDamage": 2, "criticalMultiplier": 2 """), true },
        { AbsorbSkill(""" "percentOfDamage": 2, "criticalMultiplier": 1.5 """), true },
        { AbsorbSkill(""" "percentOfDamage": 2, "criticalMultiplier": 1 """), false },
        { AbsorbSkill(""" "percentOfDamage": 2, "criticalMultiplier": 0.5 """), false },
        { AbsorbSkill(""" "percentOfMaximum": 2, "criticalMultiplier": 2 """), false },
        { AbsorbSkill(""" "scaling": [{ "basis": "Spirit", "ratio": 0.1 }], "criticalMultiplier": 2 """), false },
    };

    [Theory]
    [MemberData(nameof(CriticalMultipliers))]
    public void Critical_multipliers_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            var absorb = LoadSkills(skill).GetSkill("absorb");
            Assert.Equal(SkillTiming.AfterMagicHit, absorb.Timing);
            Assert.True(((RestoreEffect)absorb.LevelAt(1).Effects.Single()).CriticalMultiplier > 1);
        }
        else
        {
            AssertSkillsRejected(skill, "absorb 第 1 級");
        }
    }

    // 規格 skill-effects「A restore can be multiplied while the caster's HP is low」：lowHitPoints 讀成門檻與倍率
    [Fact]
    public void Low_hit_points_of_a_restore_is_read()
    {
        var absorb = LoadSkills(AbsorbSkill(""" "percentOfDamage": 2, "lowHitPoints": { "below": 50, "multiplier": 1.5 } """)).GetSkill("absorb");

        Assert.Equal(new LowHitPoints(50, 1.5), ((RestoreEffect)absorb.LevelAt(1).Effects.Single()).LowHitPoints);
    }

    // 規格 skill-effects「A silence can be likelier against a healthy opponent」：chanceBonus 讀成門檻與加成；沒寫時沒有加成
    [Theory]
    [InlineData(""", "chanceBonus": { "opponentHitPointsAbove": 50, "amount": 15 }""", true)]
    [InlineData("", false)]
    public void Chance_bonus_of_a_silence_is_read(string bonus, bool read)
    {
        var hush = LoadSkills(SkillJson("hush", "Active", "BeforeAttack", "Support", 1,
            ComposedLevel(1, ChanceForty, "[{ \"kind\": \"Silence\", \"chance\": 27, \"rounds\": 2" + bonus + " }]"))).GetSkill("hush");

        Assert.Equal(read ? new SilenceChanceBonus(50, 15) : null, ((SilenceEffect)hush.LevelAt(1).Effects.Single()).ChanceBonus);
    }

    // 規格 skill-effects「The bard parts are refused where they are not supported」：正式內容沒有技能因吟遊詩人的新規則載不起來
    [Fact]
    public void Shipped_skills_pass_the_bard_part_rules()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);

        Assert.All(content.AllSkills.SelectMany(skill => skill.Levels.Select(level => (skill.Id, level.Level, Problem: SkillPartRules.BardPartsProblem(level, skill.Role)))),
            entry => Assert.Null(entry.Problem));
    }

    // 規格 skill-effects「The mage parts are refused where they are not supported」與 skill-strikes 兩條新條文的載入檢查：正式內容沒有技能因魔導師的新規則載不起來
    [Fact]
    public void Shipped_skills_pass_the_mage_part_rules()
    {
        var content = JsonGameContent.Load(ShippedContentDirectory);

        Assert.All(content.AllSkills.SelectMany(skill => skill.Levels.Select(level => (skill.Id, level.Level, Problem: SkillPartRules.MagePartsProblem(level, skill.Role)))),
            entry => Assert.Null(entry.Problem));
        Assert.All(content.AllSkills, skill => Assert.Null(SkillPartRules.StrikeProblem(skill)));
    }

    private const string ShieldArmor = """{ "kind": "ArmorSubstitution", "damageType": "Physical", "armor": "MagicArmor", "rounds": 4 }""";

    private const string ShieldPoints = """{ "kind": "DamageToSkillPoints", "percent": 50, "rounds": 4 }""";

    private const string NotWithArmorSubstitution = "的 ArmorSubstitution 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds";

    // 規格 skill-effects「The mage parts are refused where they are not supported」的例表：拒絕的列寫出該擋下它的規則的訊息，確認不是被別的規則先擋下
    public static TheoryData<string, string, string?> MageShieldParts => new()
    {
        { ChanceSkill("mage", ShieldArmor), "ArmorSubstitution Physical, MagicArmor, rounds 4 in a support level with conditions", null },
        { ChanceSkill("mage", """{ "kind": "ArmorSubstitution", "damageType": "Magic", "armor": "PhysicalArmor", "rounds": 3 }"""),
            "ArmorSubstitution Magic, PhysicalArmor, rounds 3 in a support level with conditions", null },
        { ChanceSkill("mage", ShieldArmor.Replace("\"MagicArmor\"", "\"PhysicalArmor\"")), "ArmorSubstitution Physical, PhysicalArmor, rounds 4",
            "的 ArmorSubstitution 的 armor 必須是另一種護甲" },
        { ChanceSkill("mage", ShieldArmor.Replace("\"Physical\"", "\"True\"")), "ArmorSubstitution True, MagicArmor, rounds 4", "的 ArmorSubstitution 的 damageType 不能是 True" },
        { ChanceSkill("mage", ShieldArmor.Replace("\"rounds\": 4", "\"rounds\": 0")), "ArmorSubstitution Physical, MagicArmor, rounds 0", "的 ArmorSubstitution 的 rounds 至少要 1" },
        { AlwaysOnEffect("mage", ShieldArmor), "ArmorSubstitution in an always-on level", "的 ArmorSubstitution 只能放在有發動條件的一級" },
        { StrikeWithOnHit("mage", ShieldArmor), "ArmorSubstitution in an onHit list", "的 onHit 效果不能是 ArmorSubstitution" },
        { SkillJson("mage", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, """[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical" }]""", "[" + ShieldArmor + "]")),
            "ArmorSubstitution in an attack skill", "的攻擊技能不能有 ArmorSubstitution" },
        { ChanceSkill("mage", ShieldArmor.Replace(" }", ", \"trigger\": \"Evaded\" }")), "ArmorSubstitution with trigger Evaded", NotWithArmorSubstitution },
        { ChanceSkill("mage", ShieldArmor.Replace(" }", ", \"whileHitPointsBelow\": 50 }")), "ArmorSubstitution with whileHitPointsBelow 50", NotWithArmorSubstitution },
        { ChanceSkill("mage", ShieldArmor.Replace(" }", Extension)), "ArmorSubstitution with extension", NotWithArmorSubstitution },
        { ChanceSkill("mage", ShieldPoints), "DamageToSkillPoints 50, rounds 4 in a support level with conditions", null },
        { ChanceSkill("mage", """{ "kind": "DamageToSkillPoints", "percent": 99, "rounds": 1 }"""), "DamageToSkillPoints 99, rounds 1 in a support level with conditions", null },
        { ChanceSkill("mage", ShieldPoints.Replace("50", "0")), "DamageToSkillPoints 0, rounds 4", "的 DamageToSkillPoints 的 percent 必須大於 0、最多 99" },
        { ChanceSkill("mage", ShieldPoints.Replace("50", "100")), "DamageToSkillPoints 100, rounds 4", "的 DamageToSkillPoints 的 percent 必須大於 0、最多 99" },
        { ChanceSkill("mage", ShieldPoints.Replace("\"rounds\": 4", "\"rounds\": 0")), "DamageToSkillPoints 50, rounds 0", "的 DamageToSkillPoints 的 rounds 至少要 1" },
        { AlwaysOnEffect("mage", ShieldPoints), "DamageToSkillPoints in an always-on level", "的 DamageToSkillPoints 只能放在有發動條件的一級" },
        { StrikeWithOnHit("mage", ShieldPoints), "DamageToSkillPoints in an onHit list", "的 onHit 效果不能是 DamageToSkillPoints" },
        { SkillJson("mage", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, """[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical" }]""", "[" + ShieldPoints + "]")),
            "DamageToSkillPoints in an attack skill", "的攻擊技能不能有 DamageToSkillPoints" },
        { ChanceSkill("mage", ShieldPoints.Replace(" }", ", \"openingRounds\": 3 }")), "DamageToSkillPoints with openingRounds 3",
            "的 DamageToSkillPoints 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds" },
    };

    // refusal 是 null 的列可以載入；其餘的列被拒絕，訊息指出第 1 級與擋下它的規則
    [Theory]
    [MemberData(nameof(MageShieldParts))]
    public void Mage_shield_parts_are_checked_at_load(string skill, string row, string? refusal)
    {
        Assert.NotEmpty(row);
        if (refusal is null)
        {
            Assert.NotNull(LoadSkills(skill).GetSkill("mage").LevelAt(1));
        }
        else
        {
            AssertSkillsRejected(skill, "mage 第 1 級" + refusal);
        }
    }

    // 不認得的列舉名稱、寫在不認得它的效果種類上的欄位由內容檔的讀取擋下
    [Theory]
    [InlineData("""{ "kind": "ArmorSubstitution", "damageType": "Fire", "armor": "MagicArmor", "rounds": 4 }""", "mage 第 1 級的傷害類型無法辨識：Fire")]
    [InlineData("""{ "kind": "ArmorSubstitution", "damageType": "Physical", "armor": "Shield", "rounds": 4 }""", "mage 第 1 級的護甲無法辨識：Shield")]
    [InlineData("""{ "kind": "ArmorSubstitution", "damageType": "Physical", "armor": "MagicArmor", "percent": 50, "rounds": 4 }""", "的 ArmorSubstitution 不能有 percent")]
    [InlineData("""{ "kind": "DamageToSkillPoints", "percent": 50, "armor": "MagicArmor", "rounds": 4 }""", "的 DamageToSkillPoints 不能有 armor")]
    public void Mage_shield_parts_with_unknown_names_or_fields_are_refused_by_the_reader(string effect, string refusal) =>
        AssertSkillsRejected(ChanceSkill("mage", effect), refusal);

    // 攻擊技能的一級：冷卻 cooldown、一筆 400% 魔法出手（strikes 是 false 時沒有出手、效果是連打）、效果 effects；delay 有值時寫 strikeDelayRounds
    private static string MeteorLevel(int cooldown = 10, int? delay = null, string effects = "[]", bool strikes = true)
    {
        var json = AttackLevel(1, strikes || effects != "[]" ? effects : DoubleHit, cooldown);
        var extra = (strikes ? """, "strikes": [{ "source": "MagicDamage", "percent": 400, "damageType": "Magic" }]""" : "")
            + (delay is null ? "" : $$""", "strikeDelayRounds": {{delay}}""");
        return json[..json.LastIndexOf('}')] + extra + " }";
    }

    private static string Meteor(string level) => SkillJson("meteor", "Active", "BeforeAttack", "Attack", 1, level);

    // 規格 skill-strikes「A level's strikes can be delayed」的 Load checks 例表
    public static TheoryData<string, string, string?> DelayedStrikeLevels => new()
    {
        { Meteor(MeteorLevel(cooldown: 10, delay: 2)), "strikes, cooldown 10, strikeDelayRounds 2", null },
        { Meteor(MeteorLevel(cooldown: 2, delay: 2)), "strikes, cooldown 2, strikeDelayRounds 2", null },
        { Meteor(MeteorLevel(cooldown: 4, delay: 2, effects: "[" + ResetOnCritical + "]")), "strikes, cooldown 4, strikeDelayRounds 2 and ResetCooldown with when AnyStrikeCritical", null },
        { Meteor(MeteorLevel(cooldown: 1, delay: 2)), "strikes, cooldown 1, strikeDelayRounds 2", "的 strikeDelayRounds 不能大於冷卻" },
        { Meteor(MeteorLevel(delay: 0)), "strikes, strikeDelayRounds 0", "的 strikeDelayRounds 必須是 1～10" },
        { Meteor(MeteorLevel(delay: 11)), "strikes, strikeDelayRounds 11", "的 strikeDelayRounds 必須是 1～10" },
        { Meteor(MeteorLevel(delay: 2, strikes: false)), "no strikes, strikeDelayRounds 2", "沒有出手清單，不能有 strikeDelayRounds" },
        { FollowUpWithDelay(), "a skill with timing AfterNormalAttackHit, strikeDelayRounds 1", "的時機是普通攻擊命中後，不能有 strikeDelayRounds" },
    };

    // 普通攻擊命中後的常駐技能，那一級寫 strikeDelayRounds 1
    private static string FollowUpWithDelay()
    {
        var level = ComposedLevel(1, "[]", "[]", costs: "[]");
        return SkillJson("meteor", "Passive", "AfterNormalAttackHit", "Support", 1, level[..level.LastIndexOf('}')] + $$""", "strikes": {{NormalAttackStrike}}, "strikeDelayRounds": 1 }""");
    }

    [Theory]
    [MemberData(nameof(DelayedStrikeLevels))]
    public void Delayed_strike_levels_are_checked_at_load(string skill, string row, string? refusal)
    {
        Assert.NotEmpty(row);
        if (refusal is null)
        {
            Assert.NotNull(LoadSkills(skill).GetSkill("meteor").LevelAt(1).StrikeDelayRounds);
        }
        else
        {
            AssertSkillsRejected(skill, "meteor 第 1 級" + refusal);
        }
    }

    // 普通攻擊命中後的常駐技能，一筆來源普通攻擊 20%；flag 有值時那一筆寫 countsAsNormalAttack
    private static string FollowUpSkill(bool? flag)
    {
        var level = ComposedLevel(1, "[]", "[]", costs: "[]");
        var strike = flag is { } value ? $$"""[{ "source": "NormalAttack", "percent": 20, "countsAsNormalAttack": {{(value ? "true" : "false")}} }]""" : NormalAttackStrike;
        return SkillJson("echo", "Passive", "AfterNormalAttackHit", "Support", 1, level[..level.LastIndexOf('}')] + $$""", "strikes": {{strike}} }""");
    }

    // 攻擊技能一筆 400% 魔法出手寫 countsAsNormalAttack；delay 有值時那一級寫 strikeDelayRounds
    private static string FlaggedMeteor(string flag, int? delay = null) =>
        Meteor(MeteorLevel(delay: delay).Replace("\"damageType\": \"Magic\" }", $"\"damageType\": \"Magic\", \"countsAsNormalAttack\": {flag} }}"));

    // 規格 skill-strikes「Where the flag is accepted」的例表：拒絕時訊息指出技能與等級
    public static TheoryData<string, string, string, string?> FlaggedStrikeEntries => new()
    {
        { FlaggedMeteor("true"), "meteor", "an entry of an attack skill with countsAsNormalAttack true", null },
        { FlaggedMeteor("false"), "meteor", "an entry of an attack skill with countsAsNormalAttack false", null },
        { FollowUpSkill(true), "echo", "an entry of a skill of timing AfterNormalAttackHit with countsAsNormalAttack true", "的時機是普通攻擊命中後，不能有 countsAsNormalAttack" },
        { FollowUpSkill(false), "echo", "an entry of a skill of timing AfterNormalAttackHit with countsAsNormalAttack false", null },
        { FlaggedMeteor("true", delay: 2), "meteor", "an entry of a level with strikeDelayRounds 2 with countsAsNormalAttack true", "的 countsAsNormalAttack 不能和 strikeDelayRounds 一起用" },
        { FlaggedMeteor("false", delay: 2), "meteor", "an entry of a level with strikeDelayRounds 2 with countsAsNormalAttack false", null },
        { FlaggedMeteor("1"), "meteor", "an entry with countsAsNormalAttack 1", "的 countsAsNormalAttack 必須是 true 或 false" },
        // null 不是沒寫（規格寫「neither true nor false」），和 stacking 的 resetOnMiss: null 一樣拒絕
        { FlaggedMeteor("null"), "meteor", "an entry with countsAsNormalAttack null", "的 countsAsNormalAttack 必須是 true 或 false" },
    };

    [Theory]
    [MemberData(nameof(FlaggedStrikeEntries))]
    public void Strike_flag_is_accepted_only_where_it_can_count(string skill, string id, string row, string? refusal)
    {
        Assert.NotEmpty(row);
        if (refusal is null)
        {
            Assert.NotEmpty(LoadSkills(skill).GetSkill(id).LevelAt(1).Strikes);
        }
        else
        {
            AssertSkillsRejected(skill, $"{id} 第 1 級的出手設定（strikes）{refusal}");
        }
    }

    // false 和沒寫一樣
    [Fact]
    public void Strike_flag_false_is_the_same_as_absent()
    {
        Assert.False(Assert.Single(LoadSkills(FlaggedMeteor("false")).GetSkill("meteor").LevelAt(1).Strikes).CountsAsNormalAttack);
        Assert.False(Assert.Single(LoadSkills(FollowUpSkill(false)).GetSkill("echo").LevelAt(1).Strikes).CountsAsNormalAttack);
    }

    private const string ShortenOnCritical = """{ "kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical" }""";

    // 規格 skill-strikes「An effect can shorten the skill's cooldown」的 Load checks 例表
    public static TheoryData<string, string, string?> ShortenCooldowns => new()
    {
        { Meteor(MeteorLevel(effects: "[" + ShortenOnCritical + "]")), "ShortenCooldown 50 with when AnyStrikeCritical in a level with strikes and cooldown 10", null },
        { Meteor(MeteorLevel(delay: 2, effects: "[" + ShortenOnCritical + "]")), "the same with strikeDelayRounds 2", null },
        { Meteor(MeteorLevel(effects: """[{ "kind": "ShortenCooldown", "percent": 50 }]""")), "ShortenCooldown 50 without when", "的 ShortenCooldown 必須有 when" },
        { Meteor(MeteorLevel(effects: """[{ "kind": "ShortenCooldown", "percent": 0, "when": "AnyStrikeHit" }]""")), "ShortenCooldown 0 with when AnyStrikeHit", "的 ShortenCooldown 的 percent 必須是 1～99 的整數" },
        { Meteor(MeteorLevel(effects: """[{ "kind": "ShortenCooldown", "percent": 100, "when": "AnyStrikeHit" }]""")), "ShortenCooldown 100 with when AnyStrikeHit", "的 ShortenCooldown 的 percent 必須是 1～99 的整數" },
        { StrikeWithOnHit("meteor", """{ "kind": "ShortenCooldown", "percent": 50 }"""), "ShortenCooldown 50 in an onHit list", "的 onHit 效果不能是 ShortenCooldown" },
        { Meteor(MeteorLevel(strikes: false, effects: "[" + ShortenOnCritical + "]")), "ShortenCooldown 50 with when in a level without strikes", "的 ShortenCooldown 只能放在有出手設定的一級" },
        { Meteor(MeteorLevel(effects: """[{ "kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical", "rounds": 2 }]""")), "ShortenCooldown 50 with when and rounds 2",
            "的 ShortenCooldown 不能有 rounds" },
        { Meteor(MeteorLevel(effects: "[" + ShortenOnCritical + ", " + ResetOnCritical + "]")), "ShortenCooldown 50 with when in a level that also has ResetCooldown",
            "的 ShortenCooldown 不能和 ResetCooldown 放在同一級" },
        { Meteor(MeteorLevel(cooldown: 0, effects: "[" + ShortenOnCritical + "]")), "ShortenCooldown 50 with when in a level with cooldown 0", "的 ShortenCooldown 只能放在冷卻至少 1 的一級" },
        { Meteor(MeteorLevel(effects: """[{ "kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical", "trigger": "Evaded" }]""")), "ShortenCooldown 50 with when and trigger Evaded",
            "的 ShortenCooldown 不能有 trigger、whileHitPointsBelow、extension、openingRounds" },
        { Meteor(MeteorLevel(effects: """[{ "kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical", "chance": 50 }]""")), "ShortenCooldown 50 with when and chance 50",
            "的 ShortenCooldown 不能有 chance" },
    };

    [Theory]
    [MemberData(nameof(ShortenCooldowns))]
    public void Shorten_cooldowns_are_checked_at_load(string skill, string row, string? refusal)
    {
        Assert.NotEmpty(row);
        if (refusal is null)
        {
            Assert.IsType<ShortenCooldownEffect>(LoadSkills(skill).GetSkill("meteor").LevelAt(1).Effects.Single());
        }
        else
        {
            AssertSkillsRejected(skill, "meteor 第 1 級" + refusal);
        }
    }

    // 有增益時才回復與施放時放大讀成對應的欄位
    [Fact]
    public void A_restore_waiting_for_a_buff_and_a_cast_amplify_are_read()
    {
        var skill = AlwaysOnSkill("harmony", """[{ "kind": "RestoreOverTime", "resource": "HitPoints", "percentOfMaximum": 1.5, "rounds": 0, "whileBuffed": true }, { "kind": "CastAmplify", "chance": 25, "percent": 100, "rounds": 0 }]""");

        var effects = LoadSkills(skill).GetSkill("harmony").LevelAt(1).Effects;

        Assert.Equal((true, new CastAmplifyEffect(25, 100)), (((RestoreOverTimeEffect)effects[0]).WhileBuffed, (CastAmplifyEffect)effects[1]));
    }

    private const string OwnSideSong = """{ "kind": "StatChange", "target": "OwnSide", "stat": "MagicDamage", "percent": 15, "rounds": 3 }""";

    private const string BardSilence = """{ "kind": "Silence", "chance": 30, "rounds": 2, "chanceBonus": { "opponentHitPointsAbove": 50, "amount": 15 } }""";

    private const string Harmony = """{ "kind": "RestoreOverTime", "resource": "HitPoints", "percentOfMaximum": 1, "rounds": 0, "whileBuffed": true }""";

    private const string Encore = """{ "kind": "CastAmplify", "chance": 25, "percent": 100, "rounds": 0 }""";

    private const string NotWithOwnSide = "的 StatChange 對象 OwnSide 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds";

    private const string NotWithCastAmplify = "的 CastAmplify 不能有 when、trigger、whileHitPointsBelow、openingRounds";

    // 規格 skill-effects「The bard parts are refused where they are not supported」：例表的每一列，再加上需求文字列出的其他限制；
    // 拒絕的列寫出該擋下它的規則的訊息，確認不是被別的規則先擋下
    public static TheoryData<string, string, string?> BardParts => new()
    {
        { ChanceSkill("bard", OwnSideSong.Replace("\"percent\": 15", SpiritScaling)), "a StatChange on OwnSide with scaling", "的 StatChange 對象 OwnSide 不能有 scaling" },
        { StrikeWithOnHit("bard", OwnSideSong), "a strike whose onHit holds a StatChange on OwnSide", "的 onHit 效果不能是對象 OwnSide 的 StatChange" },
        { ChanceSkill("bard", OwnSideSong.Replace(" }", ", \"trigger\": \"Evaded\" }")), "a StatChange on OwnSide with trigger Evaded", NotWithOwnSide },
        { ChanceSkill("bard", OwnSideSong.Replace(" }", ", \"whileHitPointsBelow\": 30 }")), "a StatChange on OwnSide with whileHitPointsBelow 30", NotWithOwnSide },
        { ChanceSkill("bard", OwnSideSong.Replace(" }", ", \"openingRounds\": 3 }")), "a StatChange on OwnSide with openingRounds 3", NotWithOwnSide },
        { ChanceSkill("bard", OwnSideSong.Replace(" }", Extension)), "a StatChange on OwnSide with extension", NotWithOwnSide },
        { FollowUpSkillWith("bard", OwnSideSong.Replace("\"rounds\": 3", "\"rounds\": 0").Replace(" }", ", \"when\": \"AnyStrikeHit\" }")), "a StatChange on OwnSide with when", NotWithOwnSide },
        { SkillJson("bard", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, """[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical" }]""", "[" + OwnSideSong + "]")),
            "an attack skill whose level holds a StatChange on OwnSide", "的攻擊技能不能有對象 OwnSide 的 StatChange" },
        { AlwaysOnEffect("bard", OwnSideSong.Replace("\"rounds\": 3", "\"rounds\": 0").Replace(" }", ", \"chance\": 30 }")), "an always-on StatChange on OwnSide with chance 30",
            "的常駐 StatChange 對象 OwnSide 不能有 chance" },
        { ChanceSkill("bard", """{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 10, "rounds": 2, "target": "OwnSide" }"""), "a DamageReduction with target OwnSide",
            "的 DamageReduction 不能有 target" },
        { ChanceSkill("bard", Harmony.Replace("\"rounds\": 0", "\"rounds\": 2")), "a RestoreOverTime with whileBuffed true in a level with a Chance condition",
            "的 RestoreOverTime 的 whileBuffed 只能放在沒有發動條件（常駐）的一級" },
        { ChanceSkill("bard", """{ "kind": "Restore", "resource": "HitPoints", "percentOfMaximum": 10, "rounds": 0, "whileBuffed": true }"""), "a Restore with whileBuffed true", "的 Restore 不能有 whileBuffed" },
        { ChanceSkill("bard", """{ "kind": "Stun", "chance": 30, "rounds": 1, "chanceBonus": { "opponentHitPointsAbove": 50, "amount": 15 } }"""), "a Stun with chanceBonus", "的 Stun 不能有 chanceBonus" },
        { ChanceSkill("bard", BardSilence.Replace("\"opponentHitPointsAbove\": 50", "\"opponentHitPointsAbove\": 0")), "a Silence with chanceBonus above 0, amount 15",
            "的 Silence 的 chanceBonus 的 opponentHitPointsAbove 必須是 1～99" },
        { ChanceSkill("bard", BardSilence.Replace("\"opponentHitPointsAbove\": 50", "\"opponentHitPointsAbove\": 100")), "a Silence with chanceBonus above 100, amount 15",
            "的 Silence 的 chanceBonus 的 opponentHitPointsAbove 必須是 1～99" },
        { ChanceSkill("bard", BardSilence.Replace("\"amount\": 15", "\"amount\": 0")), "a Silence with chanceBonus above 50, amount 0", "的 Silence 的 chanceBonus 的 amount 必須是 1～100" },
        { ChanceSkill("bard", BardSilence.Replace(", \"amount\": 15", "")), "a Silence with chanceBonus above 50 and no amount", "缺少 amount" },
        { AlwaysOnEffect("bard", Encore.Replace("\"chance\": 25", "\"chance\": 0")), "a CastAmplify with chance 0", "的 CastAmplify 的 chance 必須是 1～100" },
        { AlwaysOnEffect("bard", Encore.Replace("\"chance\": 25", "\"chance\": 101")), "a CastAmplify with chance 101", "的 CastAmplify 的 chance 必須是 1～100" },
        { AlwaysOnEffect("bard", Encore.Replace("\"percent\": 100", "\"percent\": 0")), "a CastAmplify with percent 0", "的 CastAmplify 的 percent 必須大於 0" },
        { ChanceSkill("bard", Encore), "a CastAmplify in a level with a Chance condition", "的 CastAmplify 只能放在沒有發動條件（常駐）的一級" },
        { AlwaysOnEffect("bard", Encore.Replace("\"rounds\": 0", "\"rounds\": 2")), "a CastAmplify with rounds 2", "的 CastAmplify 的 rounds 必須是 0" },
        { StrikeWithOnHit("bard", Encore), "a strike whose onHit holds a CastAmplify", "的 onHit 效果不能是 CastAmplify" },
        // 需求文字列出的其他限制
        { ChanceSkill("bard", """{ "kind": "Silence", "chance": 30, "rounds": 2, "chanceBonus": { "amount": 15 } }"""), "a Silence with chanceBonus amount 15 and no above", "缺少 opponentHitPointsAbove" },
        { ChanceSkill("bard", BardSilence.Replace("\"amount\": 15", "\"amount\": 101")), "a Silence with chanceBonus above 50, amount 101", "的 Silence 的 chanceBonus 的 amount 必須是 1～100" },
        { AlwaysOnEffect("bard", Encore.Replace("\"percent\": 100", "\"percent\": -5")), "a CastAmplify with percent -5", "的 CastAmplify 的 percent 必須大於 0" },
        { FollowUpSkillWith("bard", Encore.Replace(" }", ", \"when\": \"AnyStrikeHit\" }")), "a CastAmplify with when", NotWithCastAmplify },
        { AlwaysOnEffect("bard", Encore.Replace(" }", ", \"trigger\": \"Evaded\" }")), "a CastAmplify with trigger", NotWithCastAmplify },
        { AlwaysOnEffect("bard", Encore.Replace(" }", ", \"whileHitPointsBelow\": 30 }")), "a CastAmplify with whileHitPointsBelow", NotWithCastAmplify },
        { AlwaysOnEffect("bard", Encore.Replace(" }", ", \"openingRounds\": 3 }")), "a CastAmplify with openingRounds", NotWithCastAmplify },
        { ChanceSkill("bard", """{ "kind": "Stun", "chance": 30, "rounds": 1, "whileBuffed": true }"""), "a Stun with whileBuffed true", "的 Stun 不能有 whileBuffed" },
        { ChanceSkill("bard", OwnSideSong), "a StatChange on OwnSide with percent 15 for 3 rounds in a support skill's level with a Chance condition", null },
        { AlwaysOnEffect("bard", """{ "kind": "StatChange", "target": "OwnSide", "stat": "PhysicalDamage", "amount": 10, "rounds": 0 }"""), "an always-on StatChange on OwnSide with amount 10", null },
        { ChanceSkill("bard", OwnSideSong.Replace(" }", ", \"chance\": 30 }")), "a StatChange on OwnSide with percent 15 for 3 rounds and chance 30 in a support skill's level with a Chance condition", null },
        { StrikeWithOnHit("bard", BardSilence), "a strike whose onHit holds a Silence with chanceBonus above 50, amount 15", null },
        { ChanceSkill("bard", BardSilence), "a level with conditions holding a Silence with chanceBonus above 50, amount 15", null },
        { AlwaysOnEffect("bard", Harmony), "an always-on RestoreOverTime with percentOfMaximum 1 and whileBuffed true", null },
        { AlwaysOnEffect("bard", Encore), "an always-on CastAmplify with chance 25 and percent 100", null },
    };

    // refusal 是 null 的列可以載入；其餘的列被拒絕，訊息指出第 1 級與擋下它的規則（缺欄位的訊息只比對欄位名）
    [Theory]
    [MemberData(nameof(BardParts))]
    public void Bard_parts_are_checked_at_load(string skill, string row, string? refusal)
    {
        Assert.NotEmpty(row);
        if (refusal is null)
        {
            Assert.NotNull(LoadSkills(skill).GetSkill("bard").LevelAt(1));
        }
        else
        {
            AssertSkillsRejected(skill, refusal.StartsWith("缺少", StringComparison.Ordinal) ? refusal : "bard 第 1 級" + refusal);
        }
    }

    // 「常駐效果不能有機率」的規則看 SkillPartRules.EffectChance：常駐的施放時放大帶 chance 可以載入，其他帶機率的常駐效果仍被擋下
    [Theory]
    [InlineData(Encore, null)]
    [InlineData("""{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 10, "rounds": 0, "chance": 30 }""", "沒有發動條件（常駐），效果不能有機率")]
    public void The_always_on_chance_rule_leaves_a_cast_amplify_alone(string effect, string? refusal)
    {
        if (refusal is null)
        {
            Assert.NotNull(LoadSkills(AlwaysOnEffect("bard", effect)).GetSkill("bard").LevelAt(1));
        }
        else
        {
            AssertSkillsRejected(AlwaysOnEffect("bard", effect), "bard 第 1 級" + refusal);
        }
    }

    // 規格 skill-effects「Restoring once when HP falls low」：Rescue 讀成門檻、回復比例與次數
    [Fact]
    public void A_rescue_is_read()
    {
        var skill = AlwaysOnEffect("prayer", """{ "kind": "Rescue", "hitPointsBelow": 25, "percentOfMaximumHitPoints": 40, "uses": 1, "rounds": 0 }""");

        Assert.Equal(new RescueEffect(25, 40, 1), LoadSkills(skill).GetSkill("prayer").LevelAt(1).Effects.Single());
    }

    // 規格 skill-effects「Removing harmful effects from the caster」：Cleanse 讀成要解除的個數
    [Fact]
    public void A_cleanse_is_read()
    {
        var skill = SkillJson("cleanse", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, ChanceForty, """[{ "kind": "Cleanse", "count": 2, "rounds": 0 }]"""));

        Assert.Equal(new CleanseEffect(2), LoadSkills(skill).GetSkill("cleanse").LevelAt(1).Effects.Single());
    }

    // 機率 40 的輔助技能，唯一的效果是每回合回復；restore 是 kind 之外的欄位
    private static string BlessingSkill(string restore) =>
        SkillJson("blessing", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, ChanceForty, "[{ \"kind\": \"RestoreOverTime\", " + restore + " }]"));

    private const string SpiritScaling = """ "scaling": [{ "basis": "Spirit", "ratio": 0.3 }] """;

    // 規格 skill-effects「Restoring over rounds」的載入檢查：前兩列可以載入，其餘各違反一項
    public static TheoryData<string, bool> RestoresOverRounds => new()
    {
        { BlessingSkill($$""" "resource": "HitPoints", {{SpiritScaling}}, "rounds": 3 """), true },
        { BlessingSkill($$""" "resource": "SkillPoints", {{SpiritScaling}}, "rounds": 1 """), true },
        { BlessingSkill($$""" "resource": "HitPoints", {{SpiritScaling}}, "rounds": 0 """), false },
        { BlessingSkill($$""" "resource": "HitPoints", {{SpiritScaling}} """), false },
        { BlessingSkill(""" "resource": "HitPoints", "rounds": 3 """), false },
        { BlessingSkill(""" "resource": "HitPoints", "scaling": [], "rounds": 3 """), false },
        { BlessingSkill($$""" "resource": "Money", {{SpiritScaling}}, "rounds": 3 """), false },
        { BlessingSkill($$""" {{SpiritScaling}}, "rounds": 3 """), false },
        { BlessingSkill($$""" "resource": "HitPoints", {{SpiritScaling}}, "rounds": 3, "when": "AnyStrikeHit" """), false },
        { BlessingSkill($$""" "resource": "HitPoints", {{SpiritScaling}}, "rounds": 3, "trigger": "Evaded" """), false },
        { BlessingSkill($$""" "resource": "HitPoints", {{SpiritScaling}}, "rounds": 3, "whileHitPointsBelow": 30 """), false },
        { BlessingSkill($$""" "resource": "HitPoints", {{SpiritScaling}}, "rounds": 3, "amount": 30 """), false },
    };

    [Theory]
    [MemberData(nameof(RestoresOverRounds))]
    public void Restores_over_rounds_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            var restore = Assert.IsType<RestoreOverTimeEffect>(LoadSkills(skill).GetSkill("blessing").LevelAt(1).Effects.Single());
            Assert.Equal([new SkillScaling(SkillScalingBasis.Spirit, 0.3)], restore.Scaling);
            Assert.True(restore.Rounds >= 1);
        }
        else
        {
            AssertSkillsRejected(skill, "blessing 第 1 級");
        }
    }

    // 規格 skill-effects「Restoring over rounds」：percentOfMaximum 讀成最大值的比例；常駐一級 rounds 0、有條件的一級至少 1 回合
    [Fact]
    public void A_restore_over_rounds_can_use_a_share_of_the_maximum()
    {
        var alwaysOn = LoadSkills(AlwaysOnEffect("meditation", """{ "kind": "RestoreOverTime", "resource": "SkillPoints", "percentOfMaximum": 2, "rounds": 0 }"""))
            .GetSkill("meditation").LevelAt(1).Effects.Single();
        var activated = LoadSkills(BlessingSkill(""" "resource": "HitPoints", "percentOfMaximum": 5, "rounds": 2 """)).GetSkill("blessing").LevelAt(1).Effects.Single();

        Assert.Equal(new RestoreOverTimeEffect(SkillResource.SkillPoints, null, 0) { PercentOfMaximum = 2 }, alwaysOn);
        Assert.Equal(new RestoreOverTimeEffect(SkillResource.HitPoints, null, 2) { PercentOfMaximum = 5 }, activated);
    }

    // 規格 skill-effects「Restoring over rounds」：每回合回復不能放在 onHit
    [Fact]
    public void A_restore_over_rounds_cannot_be_an_on_hit_effect() =>
        AssertSkillsRejected(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1,
            StrikeLevel(1, $$"""[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical", "onHit": [{ "kind": "RestoreOverTime", "resource": "HitPoints", {{SpiritScaling}}, "rounds": 3 }] }]""")),
            "pierce 第 1 級");

    // 缺陷：每回合回復放在有出手的一級（那一級才能用 when）時，帶 when 也要載入失敗
    [Fact]
    public void A_restore_over_rounds_with_when_is_refused_in_a_level_with_strikes() =>
        AssertSkillsRejected(SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1,
            StrikeLevel(1, """[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical" }]""",
                $$"""[{ "kind": "RestoreOverTime", "resource": "HitPoints", {{SpiritScaling}}, "rounds": 3, "when": "AnyStrikeHit" }]""")),
            "pierce 第 1 級");

    // 攻擊技能一級、一筆出手
    private static string PierceWithStrike(string strike) => SkillJson("pierce", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $"[{strike}]"));

    // 規格 skill-strikes「Strike settings are checked at load」：來源 NormalAttack 不能有 damageType、judgedAs；第一列可以載入
    public static TheoryData<string, bool> NormalAttackStrikes => new()
    {
        { PierceWithStrike("""{ "source": "NormalAttack", "percent": 20 }"""), true },
        { PierceWithStrike("""{ "source": "NormalAttack", "percent": 20, "damageType": "Physical" }"""), false },
        { PierceWithStrike("""{ "source": "NormalAttack", "percent": 20, "judgedAs": "Physical" }"""), false },
        { PierceWithStrike("""{ "source": "PhysicalDamage", "percent": 20 }"""), false },
    };

    [Theory]
    [MemberData(nameof(NormalAttackStrikes))]
    public void Normal_attack_strikes_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            var strike = Assert.Single(LoadSkills(skill).GetSkill("pierce").LevelAt(1).Strikes);
            Assert.Equal(new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null), strike);
        }
        else
        {
            AssertSkillsRejected(skill, "pierce 第 1 級");
        }
    }

    // 規格 skill-strikes「A level's strikes can be delayed」：一級可以寫 strikeDelayRounds，沒寫是 null
    [Fact]
    public void A_level_carries_its_strike_delay()
    {
        var level = StrikeLevel(1, """[{ "source": "MagicDamage", "percent": 400, "damageType": "Magic" }]""");
        var delayed = level[..level.LastIndexOf('}')] + """, "strikeDelayRounds": 2 }""";

        Assert.Equal(2, LoadSkills(SkillJson("meteor", "Active", "BeforeAttack", "Attack", 1, delayed)).GetSkill("meteor").LevelAt(1).StrikeDelayRounds);
        Assert.Null(LoadSkills(SkillJson("meteor", "Active", "BeforeAttack", "Attack", 1, level)).GetSkill("meteor").LevelAt(1).StrikeDelayRounds);
    }

    // 常駐的一級；strikes 是 null 時不寫出手清單，改放一個常駐效果（一級至少要有一個效果）
    private static string AlwaysOnLevel(int level, string? strikes)
    {
        if (strikes is null)
        {
            return ComposedLevel(level, "[]", """[{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 3, "rounds": 0 }]""", costs: "[]");
        }

        var json = ComposedLevel(level, "[]", "[]", costs: "[]");
        return json[..json.LastIndexOf('}')] + $$""", "strikes": {{strikes}} }""";
    }

    private const string NormalAttackStrike = """[{ "source": "NormalAttack", "percent": 20 }]""";

    // 規格 skill-strikes「Strike settings are checked at load」的例子表：普通攻擊命中後的輔助技能每一級都要有出手清單；
    // 其他時機的輔助技能不能有。第一列可以載入
    public static TheoryData<string, bool> FollowUpStrikes => new()
    {
        { SkillJson("echo", "Passive", "AfterNormalAttackHit", "Support", 2, AlwaysOnLevel(1, NormalAttackStrike), AlwaysOnLevel(2, NormalAttackStrike)), true },
        { SkillJson("echo", "Passive", "AfterNormalAttackHit", "Support", 2, AlwaysOnLevel(1, NormalAttackStrike), AlwaysOnLevel(2, null)), false },
        { SkillJson("echo", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, null)), false },
        { SkillJson("echo", "Passive", "BeforeAttack", "Support", 1, AlwaysOnLevel(1, NormalAttackStrike)), false },
        { SkillJson("echo", "Active", "AfterNormalAttackHit", "Attack", 1, StrikeLevel(1, NormalAttackStrike)), false },
    };

    [Theory]
    [MemberData(nameof(FollowUpStrikes))]
    public void Follow_up_strikes_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            var echo = LoadSkills(skill).GetSkill("echo");
            Assert.Equal((SkillTiming.AfterNormalAttackHit, SkillRole.Support), (echo.Timing, echo.Role));
            Assert.All(echo.Levels, level => Assert.Equal(StrikeSource.NormalAttack, Assert.Single(level.Strikes).Source));
        }
        else
        {
            AssertSkillsRejected(skill, "echo");
        }
    }

    // 常駐（沒有條件、消耗）的輔助技能，唯一的效果是 effect
    private static string AlwaysOnEffect(string id, string effect) => AlwaysOnSkill(id, "[" + effect + "]");

    // 普通攻擊命中後的常駐技能，出手之外再帶 effect（用來放 when：有出手清單才不會先被「沒有出手清單」擋下）
    private static string FollowUpSkillWith(string id, string effect)
    {
        var level = ComposedLevel(1, "[]", "[" + effect + "]", costs: "[]");
        return SkillJson(id, "Passive", "AfterNormalAttackHit", "Support", 1, level[..level.LastIndexOf('}')] + $$""", "strikes": {{NormalAttackStrike}} }""");
    }

    // 規格 skill-effects「Enduring a lethal blow」的載入檢查：第一列可以載入，其餘各違反一項
    public static TheoryData<string, bool> Endures => new()
    {
        { AlwaysOnEffect("unyielding", """{ "kind": "Endure", "uses": 1, "rounds": 0 }"""), true },
        { AlwaysOnEffect("unyielding", """{ "kind": "Endure", "uses": 0, "rounds": 0 }"""), false },
        { AlwaysOnEffect("unyielding", """{ "kind": "Endure", "rounds": 0 }"""), false },
        { AlwaysOnEffect("unyielding", """{ "kind": "Endure", "uses": 1, "rounds": 2 }"""), false },
        { SkillJson("unyielding", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, ChanceForty, """[{ "kind": "Endure", "uses": 1, "rounds": 0 }]""")), false },
        { FollowUpSkillWith("unyielding", """{ "kind": "Endure", "uses": 1, "rounds": 0, "when": "AnyStrikeHit" }"""), false },
        { AlwaysOnEffect("unyielding", """{ "kind": "Endure", "uses": 1, "rounds": 0, "trigger": "Evaded" }"""), false },
        { AlwaysOnEffect("unyielding", """{ "kind": "Endure", "uses": 1, "rounds": 0, "whileHitPointsBelow": 30 }"""), false },
        { AlwaysOnEffect("unyielding", """{ "kind": "Endure", "uses": 1, "rounds": 0, "chance": 50 }"""), false },
        { SkillJson("unyielding", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, """[{ "source": "NormalAttack", "percent": 20, "onHit": [{ "kind": "Endure", "uses": 1, "rounds": 0 }] }]""")), false },
    };

    [Theory]
    [MemberData(nameof(Endures))]
    public void Endures_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.Equal(new EndureEffect(1), LoadSkills(skill).GetSkill("unyielding").LevelAt(1).Effects.Single());
        }
        else
        {
            AssertSkillsRejected(skill, "unyielding 第 1 級");
        }
    }

    // 機率 40 的輔助技能，唯一的效果是 effect
    private static string ChanceSkill(string id, string effect) =>
        SkillJson(id, "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, ChanceForty, "[" + effect + "]"));

    // 規格 skill-effects「Free skill point costs」的載入檢查：第一列可以載入，其餘各違反一項
    public static TheoryData<string, bool> FreeSkillPointsEffects => new()
    {
        { ChanceSkill("flow", """{ "kind": "FreeSkillPoints", "rounds": 3 }"""), true },
        { ChanceSkill("flow", """{ "kind": "FreeSkillPoints", "rounds": 0 }"""), false },
        { ChanceSkill("flow", """{ "kind": "FreeSkillPoints" }"""), false },
        { ChanceSkill("flow", """{ "kind": "FreeSkillPoints", "rounds": 3, "trigger": "Evaded" }"""), false },
        { ChanceSkill("flow", """{ "kind": "FreeSkillPoints", "rounds": 3, "whileHitPointsBelow": 30 }"""), false },
        { ChanceSkill("flow", """{ "kind": "FreeSkillPoints", "rounds": 3, "percent": 10 }"""), false },
        { SkillJson("flow", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, """[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical", "onHit": [{ "kind": "FreeSkillPoints", "rounds": 3 }] }]""")), false },
    };

    [Theory]
    [MemberData(nameof(FreeSkillPointsEffects))]
    public void Free_skill_points_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.Equal(new FreeSkillPointsEffect(3), LoadSkills(skill).GetSkill("flow").LevelAt(1).Effects.Single());
        }
        else
        {
            AssertSkillsRejected(skill, "flow 第 1 級");
        }
    }

    // 規格 skill-effects「Acting first」的載入檢查：第一列可以載入，其餘各違反一項
    public static TheoryData<string, bool> ActsFirstEffects => new()
    {
        { AlwaysOnEffect("initiative", """{ "kind": "ActsFirst", "rounds": 0 }"""), true },
        { AlwaysOnEffect("initiative", """{ "kind": "ActsFirst", "rounds": 2 }"""), false },
        { ChanceSkill("initiative", """{ "kind": "ActsFirst", "rounds": 0 }"""), false },
        { FollowUpSkillWith("initiative", """{ "kind": "ActsFirst", "rounds": 0, "when": "AnyStrikeHit" }"""), false },
        { AlwaysOnEffect("initiative", """{ "kind": "ActsFirst", "rounds": 0, "trigger": "Evaded" }"""), false },
        { AlwaysOnEffect("initiative", """{ "kind": "ActsFirst", "rounds": 0, "whileHitPointsBelow": 30 }"""), false },
        { AlwaysOnEffect("initiative", """{ "kind": "ActsFirst", "rounds": 0, "percent": 10 }"""), false },
        { SkillJson("initiative", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, """[{ "source": "NormalAttack", "percent": 20, "onHit": [{ "kind": "ActsFirst", "rounds": 0 }] }]""")), false },
    };

    [Theory]
    [MemberData(nameof(ActsFirstEffects))]
    public void Acting_first_is_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.Equal(new ActsFirstEffect(), LoadSkills(skill).GetSkill("initiative").LevelAt(1).Effects.Single());
        }
        else
        {
            AssertSkillsRejected(skill, "initiative 第 1 級");
        }
    }

    // 規格 skill-effects「Amplifying buffs」的載入檢查：第一列可以載入，其餘各違反一項
    public static TheoryData<string, bool> BuffAmplifyEffects => new()
    {
        { AlwaysOnEffect("ensemble", """{ "kind": "BuffAmplify", "percent": 10, "rounds": 0 }"""), true },
        { AlwaysOnEffect("ensemble", """{ "kind": "BuffAmplify", "percent": 0, "rounds": 0 }"""), false },
        { AlwaysOnEffect("ensemble", """{ "kind": "BuffAmplify", "rounds": 0 }"""), false },
        { AlwaysOnEffect("ensemble", """{ "kind": "BuffAmplify", "percent": 10, "rounds": 2 }"""), false },
        { ChanceSkill("ensemble", """{ "kind": "BuffAmplify", "percent": 10, "rounds": 0 }"""), false },
        { FollowUpSkillWith("ensemble", """{ "kind": "BuffAmplify", "percent": 10, "rounds": 0, "when": "AnyStrikeHit" }"""), false },
        { AlwaysOnEffect("ensemble", """{ "kind": "BuffAmplify", "percent": 10, "rounds": 0, "trigger": "Evaded" }"""), false },
        { AlwaysOnEffect("ensemble", """{ "kind": "BuffAmplify", "percent": 10, "rounds": 0, "whileHitPointsBelow": 30 }"""), false },
        { SkillJson("ensemble", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, """[{ "source": "NormalAttack", "percent": 20, "onHit": [{ "kind": "BuffAmplify", "percent": 10, "rounds": 0 }] }]""")), false },
    };

    [Theory]
    [MemberData(nameof(BuffAmplifyEffects))]
    public void Buff_amplify_is_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.Equal(new BuffAmplifyEffect(10), LoadSkills(skill).GetSkill("ensemble").LevelAt(1).Effects.Single());
        }
        else
        {
            AssertSkillsRejected(skill, "ensemble 第 1 級");
        }
    }

    // 規格 skill-effects「Ignoring armor as a standing effect」的載入檢查：可以載入的標 true，其餘各違反一項
    public static TheoryData<string, bool> ArmorIgnoreEffects => new()
    {
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 25 }"""), true },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 2, "stacking": { "trigger": "AttackHit", "maximum": 5 } }"""), true },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 0 }"""), false },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 101 }"""), false },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore" }"""), false },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 2, "stacking": { "trigger": "AttackHit", "maximum": 0 } }"""), false },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 30, "stacking": { "trigger": "AttackHit", "maximum": 4 } }"""), false },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 2, "stacking": { "trigger": "Evaded", "maximum": 5 } }"""), false },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 2, "stacking": { "trigger": "AttackHit", "maximum": 5, "rounds": 1, "resetOnMiss": true } }"""), true },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 2, "stacking": { "trigger": "AttackHit", "maximum": 5, "duration": 1 } }"""), false },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 25, "rounds": 2 }"""), false },
        { AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 25, "rounds": 0 }"""), false },
        { ChanceSkill("cleave", """{ "kind": "ArmorIgnore", "percent": 25 }"""), false },
        { FollowUpSkillWith("cleave", """{ "kind": "ArmorIgnore", "percent": 25, "when": "AnyStrikeHit" }"""), false },
        { SkillJson("cleave", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, """[{ "source": "NormalAttack", "percent": 20, "onHit": [{ "kind": "ArmorIgnore", "percent": 25 }] }]""")), false },
    };

    [Theory]
    [MemberData(nameof(ArmorIgnoreEffects))]
    public void Armor_ignore_is_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.IsType<ArmorIgnoreEffect>(LoadSkills(skill).GetSkill("cleave").LevelAt(1).Effects.Single());
        }
        else
        {
            AssertSkillsRejected(skill, "cleave 第 1 級");
        }
    }

    // 規格 skill-effects「Stacking a stat change on attack hits」：自己的能力增減可以帶 stacking
    [Fact]
    public void Stat_change_reads_its_stacking()
    {
        var skill = AlwaysOnEffect("momentum", """{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": { "trigger": "AttackHit", "maximum": 10 } }""");

        var change = Assert.IsType<StatChangeEffect>(LoadSkills(skill).GetSkill("momentum").LevelAt(1).Effects.Single());

        Assert.Equal(new EffectStacking(EffectStackingTrigger.AttackHit, 10), change.Stacking);
    }

    // stacking 的 rounds 與 resetOnMiss（規格 skill-effects「Stacking a stat change on attack hits」）；沒寫 resetOnMiss 是 false
    [Theory]
    [InlineData(""", "rounds": 5, "resetOnMiss": true""", 5, true)]
    [InlineData(""", "resetOnMiss": false""", null, false)]
    [InlineData("", null, false)]
    public void Stacking_reads_its_rounds_and_reset(string fields, int? rounds, bool resetOnMiss)
    {
        var skill = AlwaysOnEffect("momentum", $$"""{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": { "trigger": "AttackHit", "maximum": 10{{fields}} } }""");

        var change = Assert.IsType<StatChangeEffect>(LoadSkills(skill).GetSkill("momentum").LevelAt(1).Effects.Single());

        Assert.Equal(new EffectStacking(EffectStackingTrigger.AttackHit, 10) { Rounds = rounds, ResetOnMiss = resetOnMiss }, change.Stacking);
    }

    [Fact]
    public void Stacking_reset_must_be_true_or_false()
    {
        var skill = AlwaysOnEffect("momentum", """{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": { "trigger": "AttackHit", "maximum": 10, "resetOnMiss": 1 } }""");

        AssertSkillsRejected(skill, "的 resetOnMiss 必須是 true 或 false");
    }

    // 累加的能力增減：自己的物理傷害 +5%、最多 10 層；extra 接在效果的最後（逗號開頭）
    private static string Stacked(string stat = "PhysicalDamage", string value = "\"percent\": 5", string target = "Caster", string rounds = "0", string extra = "", string stacking = "\"maximum\": 10") =>
        $$"""{ "kind": "StatChange", "target": "{{target}}", "stat": "{{stat}}", {{value}}, "rounds": {{rounds}}, "stacking": { "trigger": "AttackHit", {{stacking}} }{{extra}} }""";

    // 規格 skill-effects「The fighter parts are refused where they are not supported」：對手的能力增減不能帶 stacking
    [Fact]
    public void StackingOnOpponentStatChange_IsRefused()
    {
        AssertSkillsRejected(AlwaysOnEffect("momentum", Stacked("PhysicalArmor", "\"percent\": -5", target: "Opponent")), "momentum 第 1 級");
    }

    // 同一條規格的例表：可以載入的訊息是 null，其餘各違反一項、訊息接在「技能 momentum 第 1 級」之後。
    // extension 那一列先被 extension 的規則擋下（rounds 0 不能有 extension），到不了累加的檢查
    public static TheoryData<string, string?> FighterStackingEffects => new()
    {
        { AlwaysOnEffect("momentum", """{ "kind": "DamageReduction", "attackKind": "Physical", "percent": 8, "stacking": { "trigger": "AttackHit", "maximum": 10 } }"""), "的 DamageReduction 不能有 stacking" },
        { AlwaysOnEffect("momentum", Stacked("PhysicalArmor", "\"percent\": -5", target: "Opponent")), "的效果 StatChange 帶 stacking 時只能作用在自己（Caster）" },
        { AlwaysOnEffect("momentum", Stacked("PhysicalCriticalDamage", "\"amount\": 5")), "的效果 StatChange 帶 stacking 時只能用 percent" },
        { AlwaysOnEffect("momentum", Stacked(target: "OwnSide")), "的效果 StatChange 帶 stacking 時只能作用在自己（Caster）" },
        { AlwaysOnEffect("momentum", Stacked(value: "\"scaling\": [{ \"basis\": \"Strength\", \"ratio\": 1 }]")), "的效果 StatChange 帶 stacking 時只能用 percent" },
        { AlwaysOnEffect("momentum", Stacked(value: "\"percent\": -5")), "的效果 StatChange 帶 stacking 時 percent 要大於 0" },
        { AlwaysOnEffect("momentum", Stacked(value: "\"percent\": 0")), "的效果 StatChange 帶 stacking 時 percent 要大於 0" },
        { AlwaysOnEffect("momentum", Stacked(rounds: "3")), "的效果 StatChange 帶 stacking 時 rounds 必須是 0" },
        { SkillJson("momentum", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, """[{ "kind": "Chance", "percent": 100 }]""", "[" + Stacked() + "]")), "的效果 StatChange 帶 stacking 時只能放在沒有發動條件（常駐）的一級" },
        { SkillJson("momentum", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, $$"""[{ "source": "NormalAttack", "percent": 20, "onHit": [{{Stacked()}}] }]""")), "的 onHit 效果 StatChange 不能有 stacking" },
        { AlwaysOnEffect("momentum", Stacked(extra: ", \"trigger\": \"Evaded\"")), "的效果 StatChange 帶 stacking 時不能有 trigger" },
        { AlwaysOnEffect("momentum", Stacked(extra: ", \"openingRounds\": 3")), "的效果 StatChange 帶 stacking 時不能有 openingRounds" },
        { AlwaysOnEffect("momentum", Stacked(extra: ", \"chance\": 50")), "的效果 StatChange 帶 stacking 時不能有 chance" },
        { AlwaysOnEffect("momentum", Stacked(extra: ", \"when\": \"AnyStrikeHit\"")), "的效果 StatChange 帶 stacking 時不能有 when" },
        { AlwaysOnEffect("momentum", Stacked(extra: ", \"whileHitPointsBelow\": 50")), "的效果 StatChange 帶 stacking 時不能有 whileHitPointsBelow" },
        { AlwaysOnEffect("momentum", Stacked(extra: ", \"extension\": { \"trigger\": \"AttackSkillHit\", \"rounds\": 1, \"maximum\": 2 }")), "的效果 extension 只能放在持續至少 1 回合的效果" },
        { AlwaysOnEffect("momentum", Stacked(stacking: "\"maximum\": 0")), "的效果 StatChange 的 stacking.maximum 至少要 1" },
        { AlwaysOnEffect("momentum", Stacked(stacking: "\"maximum\": 10, \"rounds\": 0")), "的效果 StatChange 的 stacking.rounds 至少要 1" },
        { AlwaysOnEffect("momentum", Stacked(stacking: "\"maximum\": 10, \"resetOnMiss\": 1")), "的 resetOnMiss 必須是 true 或 false" },
        { AlwaysOnEffect("momentum", Stacked("HitRating", "\"percent\": 2", stacking: "\"maximum\": 5")), null },
        { AlwaysOnEffect("momentum", Stacked(stacking: "\"maximum\": 10, \"rounds\": 5, \"resetOnMiss\": true")), null },
    };

    [Theory]
    [MemberData(nameof(FighterStackingEffects))]
    public void Stacked_stat_change_is_checked_at_load(string skill, string? refusal)
    {
        if (refusal is null)
        {
            Assert.NotNull(Assert.IsType<StatChangeEffect>(LoadSkills(skill).GetSkill("momentum").LevelAt(1).Effects.Single()).Stacking);
        }
        else
        {
            AssertSkillsRejected(skill, "momentum 第 1 級" + refusal);
        }
    }

    // 無視護甲的 stacking.rounds 也至少要 1
    [Fact]
    public void Armor_ignore_stacking_rounds_must_be_at_least_one()
    {
        AssertSkillsRejected(AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 2, "stacking": { "trigger": "AttackHit", "maximum": 5, "rounds": 0 } }"""), "cleave 第 1 級的效果 ArmorIgnore 的 stacking.rounds 至少要 1");
    }

    // 無視護甲和減少冷卻一樣沒有 rounds 欄位（後台紀錄也沒有），寫了就擋下，回合數是 0 也一樣
    [Theory]
    [InlineData(0)]
    [InlineData(2)]
    public void Armor_ignore_has_no_rounds(int rounds) =>
        AssertSkillsRejected(AlwaysOnEffect("cleave", $$"""{ "kind": "ArmorIgnore", "percent": 25, "rounds": {{rounds}} }"""), "的 ArmorIgnore 不能有 rounds");

    [Fact]
    public void Armor_ignore_reads_its_layers()
    {
        var skill = AlwaysOnEffect("cleave", """{ "kind": "ArmorIgnore", "percent": 2, "stacking": { "trigger": "AttackHit", "maximum": 5 } }""");

        Assert.Equal(new ArmorIgnoreEffect(2) { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 5) }, LoadSkills(skill).GetSkill("cleave").LevelAt(1).Effects.Single());
    }

    // 規格 skill-effects「Reflecting damage back」：反射讀出百分比、回合與每次反射的回復；沒寫 restore 時沒有回復
    [Fact]
    public void Reflect_reads_its_share_and_restore()
    {
        var withRestore = ChanceSkill("reflect", """{ "kind": "Reflect", "percent": 60, "rounds": 4, "restore": { "percentOfMaximumHitPoints": 3 } }""");
        var plain = ChanceSkill("reflect", """{ "kind": "Reflect", "percent": 30, "rounds": 2 }""");

        Assert.Equal(new ReflectEffect(60, 4) { RestorePercentOfMaximumHitPoints = 3 }, LoadSkills(withRestore).GetSkill("reflect").LevelAt(1).Effects.Single());
        Assert.Equal(new ReflectEffect(30, 2), LoadSkills(plain).GetSkill("reflect").LevelAt(1).Effects.Single());
    }

    // 規格 skill-effects「Capping the damage of a single blow」：常駐的單次傷害上限讀出最大 HP 的百分比
    [Fact]
    public void Damage_cap_reads_its_share_of_maximum_health_points()
    {
        var skill = AlwaysOnEffect("aegis", """{ "kind": "DamageCap", "percentOfMaximumHitPoints": 25 }""");

        Assert.Equal(new DamageCapEffect(25), LoadSkills(skill).GetSkill("aegis").LevelAt(1).Effects.Single());
    }

    private const string ReflectThirty = """{ "kind": "Reflect", "percent": 30, "rounds": 2 }""";

    private const string AegisEffect = """{ "kind": "DamageCap", "percentOfMaximumHitPoints": 25 }""";

    // 攻擊技能的一筆出手，命中後效果是 effect
    private static string StrikeWithOnHit(string id, string effect) =>
        SkillJson(id, "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $$"""[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical", "onHit": [{{effect}}] }]"""));

    // 規格 skill-effects「The knight parts are refused where they are not supported」：例表的每一列，再加上需求文字列出的其他限制
    public static TheoryData<string, string, bool> KnightParts => new()
    {
        { ChanceSkill("knight", ReflectThirty.Replace("\"rounds\": 2", "\"rounds\": 0")), "Reflect 30 with rounds 0", false },
        { ChanceSkill("knight", ReflectThirty.Replace("30", "0")), "Reflect 0 for 2 rounds", false },
        { ChanceSkill("knight", ReflectThirty.Replace("30", "301")), "Reflect 301 for 2 rounds", false },
        { ChanceSkill("knight", ReflectThirty.Replace("30", "160")), "Reflect 160 for 2 rounds", true },
        { ChanceSkill("knight", ReflectThirty.Replace("30", "300")), "Reflect 300 for 2 rounds", true },
        { ChanceSkill("knight", ReflectThirty.Replace("}", ", \"restore\": { \"percentOfMaximumHitPoints\": 0 } }")), "Reflect with restore 0", false },
        { ChanceSkill("knight", ReflectThirty.Replace("}", ", \"restore\": { \"percentOfMaximumHitPoints\": 101 } }")), "Reflect with restore above 100", false },
        { StrikeWithOnHit("knight", ReflectThirty), "a strike whose onHit holds a Reflect", false },
        { ChanceSkill("knight", ReflectThirty.Replace("}", ", \"extension\": { \"trigger\": \"AttackSkillHit\", \"rounds\": 1, \"maximum\": 2 } }")), "Reflect with extension", false },
        { FollowUpSkillWith("knight", ReflectThirty.Replace("}", ", \"when\": \"AnyStrikeHit\" }")), "Reflect with when", false },
        { ChanceSkill("knight", ReflectThirty.Replace("}", ", \"trigger\": \"Evaded\" }")), "Reflect with trigger", false },
        { ChanceSkill("knight", AegisEffect), "DamageCap in a level with a Chance condition", false },
        { AlwaysOnEffect("knight", AegisEffect.Replace("}", ", \"rounds\": 3 }")), "DamageCap with rounds 3", false },
        { AlwaysOnEffect("knight", AegisEffect.Replace("}", ", \"rounds\": 0 }")), "DamageCap with rounds 0 (後台紀錄沒有這個欄位)", false },
        { AlwaysOnEffect("knight", AegisEffect.Replace("25", "0")), "DamageCap 0", false },
        { AlwaysOnEffect("knight", AegisEffect.Replace("25", "101")), "DamageCap above 100", false },
        { StrikeWithOnHit("knight", AegisEffect), "a strike whose onHit holds a DamageCap", false },
        { FollowUpSkillWith("knight", AegisEffect.Replace("}", ", \"when\": \"AnyStrikeHit\" }")), "DamageCap with when", false },
        { AlwaysOnEffect("knight", AegisEffect.Replace("}", ", \"trigger\": \"Evaded\" }")), "DamageCap with trigger", false },
        { ChanceSkill("knight", ReflectThirty), "Reflect 30 for 2 rounds in a support skill's level", true },
        { AlwaysOnEffect("knight", AegisEffect), "DamageCap 25 in an always-on level", true },
    };

    [Theory]
    [MemberData(nameof(KnightParts))]
    public void Knight_parts_are_checked_at_load(string skill, string row, bool loads)
    {
        Assert.NotEmpty(row);
        if (loads)
        {
            Assert.Single(LoadSkills(skill).GetSkill("knight").LevelAt(1).Effects);
        }
        else
        {
            AssertSkillsRejected(skill, "knight 第 1 級");
        }
    }

    private const string OpeningHitDown = """{ "kind": "StatChange", "target": "Opponent", "stat": "HitRating", "percent": -15, "rounds": 0, "openingRounds": 3 }""";

    private const string GuaranteedBoth = """{ "kind": "GuaranteedStrike", "alwaysHit": true, "alwaysCritical": true, "rounds": 0, "trigger": "Evaded" }""";

    private const string SmokeEvasion = """{ "kind": "StatChange", "target": "Caster", "stat": "EvasionRating", "percent": 20, "rounds": 3 }""";

    private const string ExecuteFifteen = """{ "kind": "Execute", "opponentHitPointsBelow": 15, "rounds": 0, "trigger": "CriticalHit" }""";

    private const string OpeningStun = """{ "kind": "Stun", "chance": 100, "rounds": 0, "openingRounds": 1 }""";

    private const string OpeningCasterHitDown = """{ "kind": "StatChange", "target": "Caster", "stat": "HitRating", "percent": -15, "rounds": 0, "openingRounds": 3 }""";

    // 規格 skill-effects「The assassin parts are refused where they are not supported」：例表的每一列；
    // 拒絕的列寫出該擋下它的規則的訊息，確認不是被別的規則先擋下
    public static TheoryData<string, string, string?> AssassinParts => new()
    {
        { AlwaysOnEffect("assassin", """{ "kind": "DamageReduction", "attackKind": "Any", "percent": 10, "rounds": 0, "openingRounds": 3 }"""), "a DamageReduction with openingRounds 3",
            "的效果 openingRounds 只能放在能力增減與 Stun" },
        { ChanceSkill("assassin", OpeningHitDown), "a StatChange with openingRounds 3 in a level with a Chance condition",
            "的效果 openingRounds 只能放在沒有發動條件（常駐）的一級" },
        { AlwaysOnEffect("assassin", OpeningHitDown.Replace("\"openingRounds\": 3", "\"openingRounds\": 0")), "a StatChange with openingRounds 0",
            "的效果 openingRounds 至少要 1" },
        { AlwaysOnEffect("assassin", OpeningCasterHitDown.Replace("}", ", \"trigger\": \"Evaded\" }")), "a StatChange on the caster with openingRounds 3 and trigger Evaded",
            "的效果 openingRounds 不能和 trigger 一起用" },
        { StrikeWithOnHit("assassin", OpeningStun), "a strike whose onHit holds a Stun with openingRounds 1",
            "的 onHit 效果不能有 openingRounds" },
        { AlwaysOnEffect("assassin", """{ "kind": "Stun", "chance": 100, "rounds": 0 }"""), "an always-on Stun without openingRounds",
            "的常駐 Stun 必須有 openingRounds" },
        { AlwaysOnEffect("assassin", GuaranteedBoth.Replace("true", "false")), "a GuaranteedStrike with both values false",
            "的 GuaranteedStrike 的 alwaysHit、alwaysCritical 至少要有一個是 true" },
        { AlwaysOnEffect("assassin", GuaranteedBoth.Replace("\"alwaysHit\": true, ", "")), "a GuaranteedStrike with alwaysCritical true and no alwaysHit key",
            "的效果 GuaranteedStrike 必須有 alwaysHit" },
        { AlwaysOnEffect("assassin", GuaranteedBoth.Replace(", \"trigger\": \"Evaded\"", "")), "a GuaranteedStrike without trigger",
            "的 GuaranteedStrike 必須有 trigger Evaded" },
        { SkillJson("assassin", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $$"""[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical" }]""", "[" + GuaranteedBoth + "]")),
            "a GuaranteedStrike with trigger Evaded in an attack skill's level", GuaranteedStrikeNeedsLasting },
        { SkillJson("assassin", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $$"""[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical" }]""", "[" + SmokeEvasion + ", " + GuaranteedBoth + "]")),
            "a GuaranteedStrike with trigger Evaded in an attack skill's level beside a StatChange on the caster for 3 rounds", GuaranteedStrikeNeedsLasting },
        { ChanceSkill("assassin", GuaranteedBoth), "a GuaranteedStrike with trigger Evaded in a support skill's level that has no other lasting effect", GuaranteedStrikeNeedsLasting },
        { AlwaysOnEffect("assassin", ExecuteFifteen.Replace("15", "0")), "an Execute with opponentHitPointsBelow 0",
            "的 Execute 的 opponentHitPointsBelow 必須是 1～99" },
        { AlwaysOnEffect("assassin", ExecuteFifteen.Replace("15", "100")), "an Execute with opponentHitPointsBelow 100",
            "的 Execute 的 opponentHitPointsBelow 必須是 1～99" },
        { AlwaysOnEffect("assassin", ExecuteFifteen.Replace(", \"trigger\": \"CriticalHit\"", "")), "an Execute without trigger",
            "的 Execute 必須有 trigger CriticalHit" },
        { ChanceSkill("assassin", ExecuteFifteen), "an Execute in a level with a Chance condition",
            "的效果 trigger 只能放在沒有發動條件（常駐）的一級" },
        { AlwaysOnEffect("assassin", """{ "kind": "StatChange", "target": "Caster", "stat": "HitRate", "amount": 20, "rounds": 0, "trigger": "CriticalHit" }"""), "a StatChange with trigger CriticalHit",
            "的效果 trigger CriticalHit 只能放在 Execute" },
        // 需求文字列出的其他限制
        { FollowUpSkillWith("assassin", GuaranteedBoth.Replace("}", ", \"when\": \"AnyStrikeHit\" }")), "a GuaranteedStrike with when",
            "的效果 trigger 不能和 when 一起用" },
        { StrikeWithOnHit("assassin", GuaranteedBoth.Replace(", \"trigger\": \"Evaded\"", "")), "a strike whose onHit holds a GuaranteedStrike",
            "的 onHit 效果不能是 GuaranteedStrike" },
        { StrikeWithOnHit("assassin", ExecuteFifteen.Replace(", \"trigger\": \"CriticalHit\"", "")), "a strike whose onHit holds an Execute",
            "的 onHit 效果不能是 Execute" },
        { AlwaysOnEffect("assassin", ExecuteFifteen.Replace("\"rounds\": 0", "\"rounds\": 2")), "an Execute with rounds 2",
            "的效果 trigger 的 rounds 必須是 0" },
        { AlwaysOnEffect("assassin", OpeningCasterHitDown.Replace("}", ", \"whileHitPointsBelow\": 30 }")), "a StatChange on the caster with openingRounds and whileHitPointsBelow",
            "的效果 openingRounds 不能和 whileHitPointsBelow 一起用" },
        { AlwaysOnEffect("assassin", OpeningHitDown), "an always-on StatChange with openingRounds 3", null },
        { AlwaysOnEffect("assassin", OpeningStun), "an always-on Stun of chance 100 with openingRounds 1", null },
        { AlwaysOnEffect("assassin", GuaranteedBoth), "a GuaranteedStrike with trigger Evaded in an always-on level", null },
        { ChanceSkill("assassin", SmokeEvasion + ", " + GuaranteedBoth), "a GuaranteedStrike with trigger Evaded in a support skill's level beside a StatChange for 3 rounds", null },
        { AlwaysOnEffect("assassin", ExecuteFifteen), "an always-on Execute 15 with trigger CriticalHit", null },
    };

    private const string PriestRestore = """{ "kind": "Restore", "resource": "HitPoints", "percentOfMaximum": 10, "rounds": 0, "lowHitPoints": { "below": 50, "multiplier": 2 } }""";

    private const string PriestCleanse = """{ "kind": "Cleanse", "count": 1, "rounds": 0 }""";

    private const string PriestMeditation = """{ "kind": "RestoreOverTime", "resource": "SkillPoints", "percentOfMaximum": 2, "rounds": 0 }""";

    private const string PriestRescue = """{ "kind": "Rescue", "hitPointsBelow": 25, "percentOfMaximumHitPoints": 40, "uses": 1, "rounds": 0 }""";

    private const string NotWithCleanse = "的 Cleanse 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds";

    private const string NotWithRescue = "的 Rescue 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds";

    private const string Extension = """, "extension": { "trigger": "AttackSkillHit", "rounds": 1, "maximum": 2 } }""";

    // 攻擊技能一級（機率 40）的效果清單放 effect，有一筆出手（when 才有出手結果可等）
    private static string PriestStrikeSkill(string effect) =>
        SkillJson("priest", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, """[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical" }]""", "[" + effect + "]"));

    private static string PriestOnHit(string effect) =>
        SkillJson("priest", "Active", "BeforeAttack", "Attack", 1, StrikeLevel(1, $$"""[{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical", "onHit": [{{effect}}] }]"""));

    // 規格 skill-effects「The priest parts are refused where they are not supported」：例表的每一列；
    // 拒絕的列寫出該擋下它的規則的訊息，確認不是被別的規則先擋下
    public static TheoryData<string, string, string?> PriestParts => new()
    {
        { ChanceSkill("priest", PriestRestore.Replace("\"below\": 50", "\"below\": 0")), "a Restore with lowHitPoints below 0, multiplier 2", "的 lowHitPoints 的 below 必須是 1～99" },
        { ChanceSkill("priest", PriestRestore.Replace("\"below\": 50", "\"below\": 100")), "a Restore with lowHitPoints below 100, multiplier 2", "的 lowHitPoints 的 below 必須是 1～99" },
        { ChanceSkill("priest", PriestRestore.Replace("\"multiplier\": 2", "\"multiplier\": 1")), "a Restore with lowHitPoints below 50, multiplier 1", "的 lowHitPoints 的 multiplier 必須大於 1、最多 10" },
        { ChanceSkill("priest", PriestRestore.Replace("\"multiplier\": 2", "\"multiplier\": 11")), "a Restore with lowHitPoints below 50, multiplier 11", "的 lowHitPoints 的 multiplier 必須大於 1、最多 10" },
        { ChanceSkill("priest", PriestRestore.Replace(", \"multiplier\": 2", "")), "a Restore with lowHitPoints below 50 and no multiplier", "缺少 multiplier" },
        { ChanceSkill("priest", PriestRestore.Replace("\"below\": 50, ", "")), "a Restore with lowHitPoints multiplier 2 and no below", "缺少 below" },
        { ChanceSkill("priest", """{ "kind": "RestoreOverTime", "resource": "HitPoints", "percentOfMaximum": 5, "rounds": 2, "lowHitPoints": { "below": 50, "multiplier": 2 } }"""),
            "a RestoreOverTime with lowHitPoints below 50, multiplier 2", "的 RestoreOverTime 不能有 lowHitPoints" },
        { ChanceSkill("priest", PriestCleanse.Replace("\"count\": 1", "\"count\": 0")), "a Cleanse with count 0", "的 Cleanse 的 count 必須是 1～10" },
        { ChanceSkill("priest", PriestCleanse.Replace("\"count\": 1", "\"count\": 11")), "a Cleanse with count 11", "的 Cleanse 的 count 必須是 1～10" },
        { PriestStrikeSkill(PriestCleanse.Replace(" }", ", \"when\": \"AnyStrikeHit\" }")), "a Cleanse with a when", NotWithCleanse },
        { ChanceSkill("priest", PriestCleanse.Replace(" }", ", \"trigger\": \"Evaded\" }")), "a Cleanse with a trigger", NotWithCleanse },
        { ChanceSkill("priest", PriestCleanse.Replace(" }", ", \"whileHitPointsBelow\": 30 }")), "a Cleanse with a whileHitPointsBelow", NotWithCleanse },
        { ChanceSkill("priest", PriestCleanse.Replace(" }", Extension)), "a Cleanse with an extension", NotWithCleanse },
        { ChanceSkill("priest", PriestCleanse.Replace(" }", ", \"openingRounds\": 3 }")), "a Cleanse with an openingRounds", NotWithCleanse },
        { AlwaysOnEffect("priest", PriestCleanse), "a Cleanse in a level without conditions", "的 Cleanse 只能放在有發動條件的一級" },
        { PriestOnHit(PriestCleanse), "a strike whose onHit holds a Cleanse", "的 onHit 效果不能是 Cleanse" },
        { ChanceSkill("priest", PriestCleanse.Replace("\"rounds\": 0", "\"rounds\": 2")), "a Cleanse with rounds 2", "的 Cleanse 的 rounds 必須是 0" },
        { AlwaysOnEffect("priest", PriestMeditation.Replace("\"rounds\": 0", "\"rounds\": 3")), "an always-on RestoreOverTime with rounds 3", "的常駐 RestoreOverTime 的 rounds 必須是 0" },
        { ChanceSkill("priest", PriestMeditation), "a RestoreOverTime with rounds 0 in a level with a Chance condition", "的 RestoreOverTime 至少要持續 1 回合" },
        { ChanceSkill("priest", PriestMeditation.Replace(" }", $", {SpiritScaling} }}").Replace("\"rounds\": 0", "\"rounds\": 2")), "a RestoreOverTime with both scaling and percentOfMaximum",
            "的效果 RestoreOverTime 必須恰好有 scaling、percentOfMaximum 其中一項" },
        { ChanceSkill("priest", """{ "kind": "RestoreOverTime", "resource": "SkillPoints", "rounds": 2 }"""), "a RestoreOverTime with neither scaling nor percentOfMaximum",
            "的效果 RestoreOverTime 必須恰好有 scaling、percentOfMaximum 其中一項" },
        { AlwaysOnEffect("priest", PriestMeditation.Replace("\"percentOfMaximum\": 2", "\"percentOfMaximum\": 0")), "a RestoreOverTime with percentOfMaximum 0",
            "的 RestoreOverTime 的 percentOfMaximum 必須大於 0、最多 100" },
        { AlwaysOnEffect("priest", PriestMeditation.Replace("\"percentOfMaximum\": 2", "\"percentOfMaximum\": 101")), "a RestoreOverTime with percentOfMaximum 101",
            "的 RestoreOverTime 的 percentOfMaximum 必須大於 0、最多 100" },
        { AlwaysOnEffect("priest", PriestRescue.Replace("\"hitPointsBelow\": 25", "\"hitPointsBelow\": 0")), "a Rescue with hitPointsBelow 0", "的 Rescue 的 hitPointsBelow 必須是 1～99" },
        { AlwaysOnEffect("priest", PriestRescue.Replace("\"hitPointsBelow\": 25", "\"hitPointsBelow\": 100")), "a Rescue with hitPointsBelow 100", "的 Rescue 的 hitPointsBelow 必須是 1～99" },
        { AlwaysOnEffect("priest", PriestRescue.Replace("\"percentOfMaximumHitPoints\": 40", "\"percentOfMaximumHitPoints\": 0")), "a Rescue with percentOfMaximumHitPoints 0",
            "的 Rescue 的 percentOfMaximumHitPoints 必須大於 0、最多 100" },
        { AlwaysOnEffect("priest", PriestRescue.Replace("\"percentOfMaximumHitPoints\": 40", "\"percentOfMaximumHitPoints\": 101")), "a Rescue with percentOfMaximumHitPoints 101",
            "的 Rescue 的 percentOfMaximumHitPoints 必須大於 0、最多 100" },
        { AlwaysOnEffect("priest", PriestRescue.Replace("\"uses\": 1", "\"uses\": 0")), "a Rescue with uses 0", "的 Rescue 的 uses 至少要 1" },
        { AlwaysOnEffect("priest", PriestRescue.Replace("\"rounds\": 0", "\"rounds\": 2")), "a Rescue with rounds 2", "的 Rescue 的 rounds 必須是 0" },
        { FollowUpSkillWith("priest", PriestRescue.Replace(" }", ", \"when\": \"AnyStrikeHit\" }")), "a Rescue with a when", NotWithRescue },
        { AlwaysOnEffect("priest", PriestRescue.Replace(" }", ", \"trigger\": \"Evaded\" }")), "a Rescue with a trigger", NotWithRescue },
        { AlwaysOnEffect("priest", PriestRescue.Replace(" }", ", \"whileHitPointsBelow\": 30 }")), "a Rescue with a whileHitPointsBelow", NotWithRescue },
        { AlwaysOnEffect("priest", PriestRescue.Replace(" }", Extension)), "a Rescue with an extension", NotWithRescue },
        { AlwaysOnEffect("priest", PriestRescue.Replace(" }", ", \"openingRounds\": 3 }")), "a Rescue with an openingRounds", NotWithRescue },
        { ChanceSkill("priest", PriestRescue), "a Rescue in a level with a Chance condition", "的 Rescue 只能放在沒有發動條件（常駐）的一級" },
        { PriestOnHit(PriestRescue), "a strike whose onHit holds a Rescue", "的 onHit 效果不能是 Rescue" },
        { PriestOnHit(PriestRestore), "a Restore with lowHitPoints below 50, multiplier 2 in a strike's onHit", null },
        { SkillJson("priest", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, """[{ "kind": "HitPointsBelow", "percent": 50 }]""", "[" + PriestCleanse + "]")),
            "a Cleanse with count 1 in a support skill's level with a HitPointsBelow condition", null },
        { AlwaysOnEffect("priest", PriestMeditation), "an always-on RestoreOverTime of SkillPoints with percentOfMaximum 2 and rounds 0", null },
        { AlwaysOnEffect("priest", PriestRescue), "an always-on Rescue 25, 40, uses 1", null },
    };

    // refusal 是 null 的列可以載入；其餘的列被拒絕，訊息指出第 1 級與擋下它的規則
    [Theory]
    [MemberData(nameof(PriestParts))]
    public void Priest_parts_are_checked_at_load(string skill, string row, string? refusal)
    {
        Assert.NotEmpty(row);
        if (refusal is null)
        {
            Assert.NotNull(LoadSkills(skill).GetSkill("priest").LevelAt(1));
        }
        else
        {
            AssertSkillsRejected(skill, "priest 第 1 級" + refusal);
        }
    }

    private const string GuaranteedStrikeNeedsLasting = "的效果 trigger 的 GuaranteedStrike 只能放在常駐的一級，或有持續效果的輔助技能一級";

    // refusal 是 null 的列可以載入；其餘的列被拒絕，訊息指出第 1 級與擋下它的規則
    [Theory]
    [MemberData(nameof(AssassinParts))]
    public void Assassin_parts_are_checked_at_load(string skill, string row, string? refusal)
    {
        Assert.NotEmpty(row);
        if (refusal is null)
        {
            Assert.NotEmpty(LoadSkills(skill).GetSkill("assassin").LevelAt(1).Effects);
        }
        else
        {
            AssertSkillsRejected(skill, "assassin 第 1 級" + refusal);
        }
    }

    // 規格 skill-effects「Lowering the opponent's critical damage」與凜然的常駐、對手、百分比的戰鬥值：前三列可以載入，其餘各違反一項
    public static TheoryData<string, bool> OpponentCriticalEffects => new()
    {
        { AlwaysOnEffect("daunt", """{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalCriticalDamage", "amount": -15, "rounds": 0 }"""), true },
        { AlwaysOnEffect("daunt", """{ "kind": "StatChange", "target": "Opponent", "stat": "MagicCriticalDamage", "amount": -15, "rounds": 0 }"""), true },
        { AlwaysOnEffect("daunt", """{ "kind": "StatChange", "target": "Opponent", "stat": "HitRating", "percent": -20, "rounds": 0 }"""), true },
        // 奇襲用到的前提（tier-two-assassin 設計「奇襲：常駐效果加開場回合」）：對手的迴避值也能用百分比
        { AlwaysOnEffect("daunt", """{ "kind": "StatChange", "target": "Opponent", "stat": "EvasionRating", "percent": -15, "rounds": 0 }"""), true },
        { AlwaysOnEffect("daunt", """{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalCriticalDamage", "percent": -15, "rounds": 0 }"""), false },
        { AlwaysOnEffect("daunt", """{ "kind": "StatChange", "target": "Opponent", "stat": "MagicCriticalDamage", "scaling": [{ "basis": "Level", "ratio": 0.1 }], "rounds": 0 }"""), false },
    };

    [Theory]
    [MemberData(nameof(OpponentCriticalEffects))]
    public void Opponent_critical_effects_are_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.IsType<StatChangeEffect>(LoadSkills(skill).GetSkill("daunt").LevelAt(1).Effects.Single());
        }
        else
        {
            AssertSkillsRejected(skill, "daunt 第 1 級");
        }
    }

    private const string SwordIntentEffect = """{ "kind": "ReduceCooldown", "role": "Attack", "amount": 1, "trigger": "NormalAttackHit" }""";

    // 規格 skill-effects「Reducing cooldowns when a normal attack lands」的載入檢查：前兩列可以載入，其餘各違反一項
    public static TheoryData<string, bool> ReduceCooldownEffects => new()
    {
        { AlwaysOnEffect("intent", SwordIntentEffect), true },
        { AlwaysOnEffect("intent", SwordIntentEffect.Replace("\"Attack\"", "\"Support\"")), true },
        { AlwaysOnEffect("intent", SwordIntentEffect.Replace("\"amount\": 1", "\"amount\": 0")), false },
        { AlwaysOnEffect("intent", SwordIntentEffect.Replace(", \"amount\": 1", "")), false },
        { AlwaysOnEffect("intent", SwordIntentEffect.Replace("\"Attack\"", "\"Defense\"")), false },
        { AlwaysOnEffect("intent", SwordIntentEffect.Replace(", \"trigger\": \"NormalAttackHit\"", "")), false },
        { AlwaysOnEffect("intent", SwordIntentEffect.Replace("NormalAttackHit", "Evaded")), false },
        { AlwaysOnEffect("intent", SwordIntentEffect.Replace("}", ", \"rounds\": 1 }")), false },
        { ChanceSkill("intent", SwordIntentEffect), false },
        { AlwaysOnEffect("intent", """{ "kind": "StatChange", "target": "Caster", "stat": "HitRate", "amount": 20, "rounds": 0, "trigger": "NormalAttackHit" }"""), false },
        { SkillJson("intent", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, $$"""[{ "source": "NormalAttack", "percent": 20, "onHit": [{{SwordIntentEffect.Replace(", \"trigger\": \"NormalAttackHit\"", "")}}] }]""")), false },
    };

    [Theory]
    [MemberData(nameof(ReduceCooldownEffects))]
    public void Reduce_cooldown_is_checked_at_load(string skill, bool loads)
    {
        if (loads)
        {
            Assert.IsType<ReduceCooldownEffect>(LoadSkills(skill).GetSkill("intent").LevelAt(1).Effects.Single());
        }
        else
        {
            AssertSkillsRejected(skill, "intent 第 1 級");
        }
    }

    [Fact]
    public void Reduce_cooldown_reads_its_role_and_trigger() =>
        Assert.Equal(new ReduceCooldownEffect(SkillRole.Attack, 1) { Trigger = SkillEffectTrigger.NormalAttackHit },
            LoadSkills(AlwaysOnEffect("intent", SwordIntentEffect)).GetSkill("intent").LevelAt(1).Effects.Single());

    private const string ExtendedBuff = """{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 40, "rounds": 4, "extension": { "trigger": "AttackSkillHit", "rounds": 1, "maximum": 2 } }""";

    // 規格 skill-effects「Lasting effects can be extended by attack skill hits」的載入檢查：第一列可以載入，其餘各違反一項
    public static TheoryData<string, string?> ExtensionEffects => new()
    {
        { ChanceSkill("roar", ExtendedBuff), null },
        { ChanceSkill("roar", ExtendedBuff.Replace("\"rounds\": 4", "\"rounds\": 0")), "extension 只能放在持續至少 1 回合的效果" },
        { ChanceSkill("roar", ExtendedBuff.Replace("\"rounds\": 1", "\"rounds\": 0")), "extension 的 rounds 與 maximum 至少要 1" },
        { ChanceSkill("roar", ExtendedBuff.Replace("\"maximum\": 2", "\"maximum\": 0")), "extension 的 rounds 與 maximum 至少要 1" },
        { ChanceSkill("roar", ExtendedBuff.Replace(", \"maximum\": 2", "")), "缺少 maximum" },
        { ChanceSkill("roar", ExtendedBuff.Replace("AttackSkillHit", "NormalAttackHit")), "延長的 trigger 無法辨識" },
        { ChanceSkill("roar", ExtendedBuff.Replace("\"maximum\": 2", "\"maximum\": 2, \"chance\": 50")), "的 extension 不能有 chance" },
        { FollowUpSkillWith("roar", ExtendedBuff.Replace("\"rounds\": 4,", "\"rounds\": 4, \"when\": \"AnyStrikeHit\",")), "extension 不能和 when 一起用" },
        { SkillJson("roar", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, $$"""[{ "source": "NormalAttack", "percent": 20, "onHit": [{{ExtendedBuff}}] }]""")),
            "的 onHit 效果不能有 extension" },
    };

    [Theory]
    [MemberData(nameof(ExtensionEffects))]
    public void Extension_is_checked_at_load(string skill, string? rejection)
    {
        if (rejection is null)
        {
            Assert.Equal(new EffectExtension(EffectExtensionTrigger.AttackSkillHit, 1, 2), LoadSkills(skill).GetSkill("roar").LevelAt(1).Effects.Single().Extension);
        }
        else
        {
            AssertSkillsRejected(skill, "roar 第 1 級");
            AssertSkillsRejected(skill, rejection);
        }
    }

    // 規格 skill-effects「The swordsman parts are refused where they are not supported」的例表：前六列各違反一條，最後一列可以載入
    public static TheoryData<string, string?> UnsupportedSwordsmanPlacements => new()
    {
        { AlwaysOnEffect("part", SwordIntentEffect.Replace(", \"trigger\": \"NormalAttackHit\"", "")), "的 ReduceCooldown 必須有 trigger NormalAttackHit" },
        { AlwaysOnEffect("part", """{ "kind": "StatChange", "target": "Caster", "stat": "HitRate", "amount": 20, "rounds": 0, "trigger": "NormalAttackHit" }"""),
            "NormalAttackHit 只能放在 ReduceCooldown" },
        { SkillJson("part", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, $$"""[{ "source": "NormalAttack", "percent": 20, "onHit": [{{SwordIntentEffect.Replace(", \"trigger\": \"NormalAttackHit\"", "")}}] }]""")),
            "的 onHit 效果不能是 ReduceCooldown" },
        { SkillJson("part", "Passive", "AfterNormalAttackHit", "Support", 1, AlwaysOnLevel(1, $$"""[{ "source": "NormalAttack", "percent": 20, "onHit": [{{ExtendedBuff}}] }]""")),
            "的 onHit 效果不能有 extension" },
        { FollowUpSkillWith("part", ExtendedBuff.Replace("\"rounds\": 4,", "\"rounds\": 4, \"when\": \"AllStrikesHit\",")), "extension 不能和 when 一起用" },
        { AlwaysOnEffect("part", """{ "kind": "ArmorIgnore", "percent": 25, "rounds": 0 }"""), "的 ArmorIgnore 不能有 rounds" },
        { AlwaysOnEffect("part", SwordIntentEffect), null },
    };

    [Theory]
    [MemberData(nameof(UnsupportedSwordsmanPlacements))]
    public void Swordsman_parts_are_refused_where_they_are_not_supported(string skill, string? rejection)
    {
        if (rejection is null)
        {
            Assert.Single(LoadSkills(skill).GetSkill("part").LevelAt(1).Effects);
        }
        else
        {
            AssertSkillsRejected(skill, "part 第 1 級");
            AssertSkillsRejected(skill, rejection);
        }
    }

    // 規格 skill-effects「The elemental swordsman parts are refused where they are not supported」：內容檔才寫得出來的列、明寫 null 的布林，
    // 加上兩列經 SkillPartRules 擋下的（證明載入走同一套規則；其餘的列在 SkillPartRulesTests）。訊息點名技能與等級
    private const string LowSkillPointsNextHit = """[{ "kind": "NextHit", "damagePercent": 30 }]""";

    private static string ConditionedSkill(string conditions, string effects) =>
        ComposedSkillJson("blade", 1, ComposedLevel(1, conditions, effects, cooldown: 3));

    public static TheoryData<string, string> ElementalSwordsmanParts_RefusedAtLoad => new()
    {
        { ConditionedSkill("""[{ "kind": "SkillPointsBelow", "percent": 12.5 }]""", LowSkillPointsNextHit), "的 percent 必須是整數" },
        { ConditionedSkill("""[{ "kind": "SkillPointsBelow", "percent": 0 }]""", LowSkillPointsNextHit), "的條件 SkillPointsBelow 的 percent 必須是 1～100" },
        { ConditionedSkill(ChanceForty, """[{ "kind": "NextHit", "damagePercent": 30, "rounds": 1 }]"""), "的 NextHit 不能有 rounds" },
        { ConditionedSkill(ChanceForty, """[{ "kind": "NextHit", "damagePercent": 30, "chance": 50 }]"""), "的 NextHit 不能有 chance" },
        { ConditionedSkill(ChanceForty, """[{ "kind": "NextHit", "damagePercent": 30, "stacking": { "trigger": "AttackHit", "maximum": 3 } }]"""), "的 NextHit 不能有 stacking" },
        { ConditionedSkill(ChanceForty, """[{ "kind": "NextHit", "damagePercent": 30, "target": "Caster" }]"""), "的 NextHit 不能有 target" },
        { ConditionedSkill(ChanceForty, """[{ "kind": "NextHit", "alwaysCritical": null }]"""), "的 alwaysCritical 必須是 true 或 false" },
        { AlwaysOnSkill("blade", """[{ "kind": "DefenseElement", "element": "Earth", "excludeDisadvantaged": true }]"""), "的 DefenseElement 的 excludeDisadvantaged 只能和 element Random 一起寫" },
        { AlwaysOnSkill("blade", """[{ "kind": "DefenseElement", "element": "Earth", "excludeDisadvantaged": false }]"""), "的 DefenseElement 的 excludeDisadvantaged 只能和 element Random 一起寫" },
        { AlwaysOnSkill("blade", """[{ "kind": "DefenseElement", "element": "Light" }]"""), "的屬性無法辨識：Light" },
        { AlwaysOnSkill("blade", """[{ "kind": "AttackElement", "element": "Random", "excludeDisadvantaged": null }]"""), "的 excludeDisadvantaged 必須是 true 或 false" },
        { AlwaysOnSkill("blade", """[{ "kind": "AttackElement", "element": "Random", "rounds": 3 }]"""), "的 element Random 的 rounds 必須是 0" },
    };

    [Theory]
    [MemberData(nameof(ElementalSwordsmanParts_RefusedAtLoad))]
    public void Load_RefusedElementalSwordsmanPart_NamesTheSkillAndLevel(string skill, string problem)
    {
        var message = Assert.Throws<GameContentException>(() => LoadSkills(skill)).Message;

        Assert.Equal($"技能 blade 第 1 級{problem}", message);
    }

    // 接受的列讀成對應的零件
    [Fact]
    public void Load_ElementalSwordsmanParts()
    {
        var content = LoadSkills(string.Join(", ",
            SkillJson("low", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, """[{ "kind": "SkillPointsBelow", "percent": 100 }]""", LowSkillPointsNextHit, cooldown: 3)),
            SkillJson("focus", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, ChanceForty, """[{ "kind": "NextHit", "alwaysCritical": true }]""", cooldown: 3)),
            AlwaysOnSkill("guard", """[{ "kind": "DefenseElement", "element": "Random", "rounds": 0 }]"""),
            AlwaysOnSkill("blade", """[{ "kind": "AttackElement", "element": "Random", "excludeDisadvantaged": true, "rounds": 0 }]""")));

        Assert.Equal(new SkillCondition(SkillConditionKind.SkillPointsBelow, 100), content.GetSkill("low").LevelAt(1).Conditions.Single());
        Assert.Equal(new NextHitEffect(30, AlwaysCritical: false), content.GetSkill("low").LevelAt(1).Effects.Single());
        Assert.Equal(new NextHitEffect(null, AlwaysCritical: true), content.GetSkill("focus").LevelAt(1).Effects.Single());
        Assert.Equal(new DefenseElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0), content.GetSkill("guard").LevelAt(1).Effects.Single());
        Assert.Equal(new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: true), 0), content.GetSkill("blade").LevelAt(1).Effects.Single());
    }

    // 規格 skill-effects「The hexer parts are refused where they are not supported」：內容檔才寫得出來的列（別的種類帶 layers、layers 缺鍵或多鍵、
    // 寫成 null、疊層的持續傷害帶 chance、critical 寫成 null），加上三列經 SkillPartRules 擋下的（證明載入走同一套規則；其餘的列在 SkillPartRulesTests）。訊息點名技能與等級
    private const string PoisonLayers = """{ "perApplication": 1, "maximum": 5 }""";

    private static string PoisonOnHit(string layers, string extra = "") =>
        $$"""{ "kind": "DamageOverTime", "scaling": [{ "basis": "MagicDamage", "ratio": 0.1 }], "rounds": 4, "layers": {{layers}}{{extra}} }""";

    private static string StrikeSkill(string onHit) =>
        SkillJson("hex", "Active", "BeforeAttack", "Attack", 1, ComposedLevel(1, """[{ "kind": "Chance", "percent": 100 }]""", "[]", cooldown: 1)[..^1]
            + $$""", "strikes": [{ "source": "MagicDamage", "percent": 70, "damageType": "Magic", "onHit": [{{onHit}}] }] }""");

    public static TheoryData<string, string> HexerParts_RefusedAtLoad => new()
    {
        { StrikeSkill("""{ "kind": "StatChange", "target": "Opponent", "stat": "PhysicalDamage", "percent": -10, "rounds": 3, "layers": { "perApplication": 1, "maximum": 5 } }"""),
            "的 StatChange 不能有 layers" },
        { StrikeSkill(PoisonOnHit("""{ "maximum": 5 }""")), "缺少 perApplication" },
        { StrikeSkill(PoisonOnHit("""{ "perApplication": 1 }""")), "缺少 maximum" },
        { StrikeSkill(PoisonOnHit("""{ "perApplication": 1, "maximum": 5, "rounds": 4 }""")), "的 layers 不能有 rounds" },
        { StrikeSkill(PoisonOnHit(PoisonLayers, """, "chance": 50""")), "的 DamageOverTime 不能有 chance" },
        { StrikeSkill(PoisonOnHit("null")), "的 layers 必須是物件" },
        { AlwaysOnEffect("hex", """{ "kind": "DamageOverTimeBoost", "critical": null, "rounds": 0 }"""), "的 critical 必須是 true 或 false" },
        { StrikeSkill(PoisonOnHit("""{ "perApplication": 1, "maximum": 100 }""")), "的 DamageOverTime 的 layers.maximum 最多 99" },
        { AlwaysOnEffect("hex", """{ "kind": "DamageOverTimeBoost", "percent": 1001, "rounds": 0 }"""), "的 DamageOverTimeBoost 的 percent 必須大於 0、最多 1000" },
        { AlwaysOnEffect("hex", """{ "kind": "StatChange", "target": "Opponent", "stat": "SkillActivationChance", "percent": -50, "rounds": 5 }"""),
            "的效果 StatChange 作用在對手的 SkillActivationChance 只能放在有發動條件的一級" },
    };

    [Theory]
    [MemberData(nameof(HexerParts_RefusedAtLoad))]
    public void Load_RefusedHexerPart_NamesTheSkillAndLevel(string skill, string problem)
    {
        var message = Assert.Throws<GameContentException>(() => LoadSkills(skill)).Message;

        Assert.Equal($"技能 hex 第 1 級{problem}", message);
    }

    // 接受的列讀成對應的零件
    [Fact]
    public void Load_HexerParts()
    {
        var content = LoadSkills(string.Join(", ",
            StrikeSkill(PoisonOnHit(PoisonLayers)),
            AlwaysOnSkill("boost", """[{ "kind": "DamageOverTimeBoost", "percent": 15, "rounds": 0 }, { "kind": "DamageOverTimeBoost", "critical": true, "rounds": 0 }]"""),
            ComposedSkillJson("mark", 1, ComposedLevel(1, ChanceForty, """[{ "kind": "StatChange", "target": "Opponent", "stat": "SkillActivationChance", "percent": -50, "rounds": 5 }]""", cooldown: 3)),
            AlwaysOnEffect("raise", """{ "kind": "StatChange", "target": "Caster", "stat": "SkillActivationChance", "percent": 20, "rounds": 0 }""")));

        var poison = Assert.IsType<DamageOverTimeEffect>(content.GetSkill("hex").LevelAt(1).Strikes.Single().OnHit.Single());
        Assert.Equal((new DamageOverTimeLayers(1, 5), 4), (poison.Layers, poison.Rounds));
        Assert.Equal([new DamageOverTimeBoostEffect(15, Critical: false), new DamageOverTimeBoostEffect(null, Critical: true)], content.GetSkill("boost").LevelAt(1).Effects);
        Assert.Equal(new StatChangeEffect(SkillTarget.Opponent, SkillStat.SkillActivationChance, -50, null, null, 5), content.GetSkill("mark").LevelAt(1).Effects.Single());
        Assert.Equal(new StatChangeEffect(SkillTarget.Caster, SkillStat.SkillActivationChance, 20, null, null, 0), content.GetSkill("raise").LevelAt(1).Effects.Single());
    }

    // 規格 skill-effects「The tamer parts are refused where they are not supported」的例表：每一列走真正的載入，斷言自己那條規則的訊息，點名技能與等級
    private const string ChanceAll = """[{ "kind": "Chance", "percent": 100 }]""";

    private static string TameSupport(string effects, string conditions = ChanceAll) =>
        SkillJson("tame", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, conditions, $"[{effects}]", cooldown: 3));

    private static string TameAttack(string effects, string onHit = "") =>
        SkillJson("tame", "Active", "BeforeAttack", "Attack", 1, ComposedLevel(1, ChanceAll, $"[{effects}]", cooldown: 3)[..^1]
            + $$""", "strikes": [{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical"{{(onHit == "" ? "" : $", \"onHit\": [{onHit}]")}} }] }""");

    private static string TameAlwaysOn(string effects) => AlwaysOnSkill("tame", $"[{effects}]");

    // 對象是寵物的物理傷害 +10%，再加上 extra 的欄位
    private static string PetBoostWith(string extra, int rounds = 0) =>
        $$"""{ "kind": "StatChange", "target": "Pet", "stat": "PhysicalDamage", "percent": 10{{extra}}, "rounds": {{rounds}} }""";

    private const string PetBoost = """{ "kind": "StatChange", "target": "Pet", "stat": "PhysicalDamage", "percent": 10, "rounds": 0 }""";

    private static string Assist(string extra = "", int percent = 80) => $$"""{ "kind": "PetAssist", "percent": {{percent}}, "rounds": 0{{extra}} }""";

    private static string PetRestore(string percent, string rounds = "0") => $$"""{ "kind": "PetRestore", "percentOfMaximumHitPoints": {{percent}}, "rounds": {{rounds}} }""";

    private static string PetRevive(int uses, string percent, string rounds = """, "rounds": 0""") =>
        $$"""{ "kind": "PetRevive", "uses": {{uses}}, "percentOfMaximumHitPoints": {{percent}}{{rounds}} }""";

    private static string PetCondition(int percent) => $$"""[{ "kind": "PetAbsentOrHitPointsBelow", "percent": {{percent}} }]""";

    private const string Nothing = """{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 1, "rounds": 1 }""";

    public static TheoryData<string, string> TamerParts_RefusedAtLoad => new()
    {
        { TameAlwaysOn("""{ "kind": "StatChange", "target": "Pet", "stat": "HitRate", "percent": 10, "rounds": 0 }"""), "的效果 StatChange 對象是寵物時不能改 HitRate" },
        { TameAlwaysOn("""{ "kind": "StatChange", "target": "Pet", "stat": "PhysicalDamage", "scaling": [{ "basis": "Strength", "ratio": 0.1 }], "rounds": 0 }"""),
            "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking" },
        { TameAttack("", PetBoost.Replace("\"rounds\": 0", "\"rounds\": 2")), "的 onHit 效果不能是對象是寵物的 StatChange" },
        { TameAttack(PetBoost), "的效果 StatChange 對象是寵物時不能放在攻擊技能" },
        { TameAlwaysOn("""{ "kind": "StatChange", "target": "Caster", "stat": "EntryRate", "amount": 10, "rounds": 0 }"""), "的效果 StatChange 的 EntryRate 只能作用在寵物" },
        { TameAlwaysOn("""{ "kind": "StatChange", "target": "Pet", "stat": "EntryRate", "percent": 10, "rounds": 0 }"""), "的效果 StatChange 的 EntryRate 只能用 amount" },
        { TameAttack(Assist(percent: 0)), "的效果 PetAssist 的 percent 必須大於 0、最多 10000" },
        { TameAttack(Assist(percent: 10001)), "的效果 PetAssist 的 percent 必須大於 0、最多 10000" },
        { TameAttack(Assist(""", "alwaysHit": null""")), "的 alwaysHit 必須是 true 或 false" },
        { TameAttack(Assist(""", "bonus": null""")), "的 bonus 必須是物件" },
        { TameAttack(Assist(""", "bonus": { "petHitPointsAbove": 100, "percent": 30 }""")), "的效果 PetAssist 的 bonus.petHitPointsAbove 必須在 1～99" },
        { TameSupport(Assist()), "的效果 PetAssist 只能放在有出手的攻擊技能一級" },
        { TameAttack(Assist() + ", " + Assist()), "一級最多一個 PetAssist" },
        { TameSupport("""{ "kind": "PetEntry", "rounds": 0 }"""), "缺少 rolled" },
        { TameAlwaysOn("""{ "kind": "PetEntry", "rolled": false, "rounds": 0 }"""), "的效果 PetEntry 只能放在有發動條件的一級" },
        { TameAttack("""{ "kind": "PetEntry", "rolled": true, "rounds": 0 }"""), "的效果 PetEntry 放在攻擊技能時必須有 when" },
        { TameSupport(PetRestore("0")), "的效果 PetRestore 的 percentOfMaximumHitPoints 必須大於 0、最多 100" },
        { TameSupport(PetRestore("101")), "的效果 PetRestore 的 percentOfMaximumHitPoints 必須大於 0、最多 100" },
        { TameAttack(PetRestore("15")), "的效果 PetRestore 不能放在攻擊技能" },
        { TameSupport("""{ "kind": "PetAlwaysActs", "rounds": 0 }"""), "的效果 PetAlwaysActs 的 rounds 至少要 1" },
        { TameAlwaysOn(PetRevive(0, "30")), "的效果 PetRevive 的 uses 至少要 1" },
        { TameAlwaysOn(PetRevive(1, "101")), "的效果 PetRevive 的 percentOfMaximumHitPoints 必須大於 0、最多 100" },
        { TameSupport(PetRevive(1, "30")), "的效果 PetRevive 只能放在沒有發動條件（常駐）的一級" },
        { TameAlwaysOn(PetRevive(1, "30", """, "rounds": 3""")), "的效果 PetRevive 的 rounds 必須是 0" },
        { TameSupport(PetRestore("15", rounds: "2")), "的效果 PetRestore 的 rounds 必須是 0" },
        { TameSupport(Nothing, PetCondition(0)), "的條件 PetAbsentOrHitPointsBelow 的 percent 必須在 1～100" },
        { TameSupport(Nothing, PetCondition(101)), "的條件 PetAbsentOrHitPointsBelow 的 percent 必須在 1～100" },
        { TameAlwaysOn(PetBoostWith(""", "chance": 50""")), "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking" },
        { TameAttack(PetBoostWith("""", "when": "AnyStrikeHit" """")), "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking" },
        { TameAlwaysOn(PetBoostWith("""", "trigger": "Evaded" """")), "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking" },
        { TameAlwaysOn(PetBoostWith(""", "whileHitPointsBelow": 50""")), "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking" },
        { TameAlwaysOn(PetBoostWith(""", "openingRounds": 2""")), "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking" },
        { TameSupport(PetBoostWith(""", "extension": { "trigger": "AttackSkillHit", "rounds": 1, "maximum": 2 }""", rounds: 3)), "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking" },
        { TameAlwaysOn(PetBoostWith(""", "stacking": { "trigger": "AttackHit", "maximum": 3 }""")), "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking" },
        { TameAlwaysOn("""{ "kind": "StatChange", "target": "OwnSide", "stat": "EntryRate", "amount": 10, "rounds": 0 }"""), "的效果 StatChange 的 EntryRate 只能作用在寵物" },
        { TameSupport("""{ "kind": "StatChange", "target": "Opponent", "stat": "EntryRate", "amount": -10, "rounds": 2 }"""), "的效果 StatChange 的 EntryRate 只能作用在寵物" },
        { TameAttack(Assist(""", "bonus": { "petHitPointsAbove": 0, "percent": 30 }""")), "的效果 PetAssist 的 bonus.petHitPointsAbove 必須在 1～99" },
        { TameAttack(Assist(""", "bonus": { "petHitPointsAbove": 50, "percent": 0 }""")), "的效果 PetAssist 的 bonus.percent 要大於 0" },
        { TameAttack(Assist().Replace("\"rounds\": 0", "\"rounds\": 2")), "的效果 PetAssist 的 rounds 必須是 0" },
        { TameAttack(Assist("""", "when": "AnyStrikeHit" """")), "的效果 PetAssist 不能有 when、trigger" },
        { TameAttack(Assist("""", "trigger": "Evaded" """")), "的效果 PetAssist 不能有 when、trigger" },
        { TameAttack("", Assist()), "的 onHit 效果不能是 PetAssist" },
        { TameSupport("""{ "kind": "PetEntry", "rolled": false, "rounds": 1 }"""), "的效果 PetEntry 的 rounds 必須是 0" },
        { TameSupport("""{ "kind": "PetEntry", "rolled": false, "trigger": "Evaded", "rounds": 0 }"""), "的效果 PetEntry 不能有 trigger" },
        { TameSupport("""{ "kind": "PetEntry", "rolled": false, "when": "AnyStrikeHit", "rounds": 0 }"""), "的效果 PetEntry 放在輔助技能時不能有 when" },
        { TameAttack("", """{ "kind": "PetEntry", "rolled": true, "rounds": 0 }"""), "的 onHit 效果不能是 PetEntry" },
        { TameAttack(PetRestore("15")[..^1] + ", \"when\": \"AnyStrikeHit\" }"), "的效果 PetRestore 不能有 when、trigger" },
        { TameSupport(PetRestore("15")[..^1] + ", \"trigger\": \"Evaded\" }"), "的效果 PetRestore 不能有 when、trigger" },
        { TameAlwaysOn(PetRestore("15")), "的效果 PetRestore 只能放在有發動條件的一級" },
        { TameAttack("", PetRestore("15")), "的 onHit 效果不能是 PetRestore" },
        { TameSupport("""{ "kind": "PetAlwaysActs", "trigger": "Evaded", "rounds": 2 }"""), "的效果 PetAlwaysActs 不能有 when、trigger、extension" },
        { TameAttack("""{ "kind": "PetAlwaysActs", "when": "AnyStrikeHit", "rounds": 2 }"""), "的效果 PetAlwaysActs 不能有 when、trigger、extension" },
        { TameSupport("""{ "kind": "PetAlwaysActs", "extension": { "trigger": "AttackSkillHit", "rounds": 1, "maximum": 2 }, "rounds": 2 }"""),
            "的效果 PetAlwaysActs 不能有 when、trigger、extension" },
        { TameAttack("""{ "kind": "PetAlwaysActs", "rounds": 2 }"""), "的效果 PetAlwaysActs 不能放在攻擊技能" },
        { TameAlwaysOn("""{ "kind": "PetAlwaysActs", "rounds": 2 }"""), "的效果 PetAlwaysActs 只能放在有發動條件的一級" },
        { TameAttack("", """{ "kind": "PetAlwaysActs", "rounds": 2 }"""), "的 onHit 效果不能是 PetAlwaysActs" },
        { TameAlwaysOn(PetRevive(1, "30", """, "trigger": "Evaded", "rounds": 0""")), "的效果 PetRevive 不能有 when、trigger" },
        { TameAttack(PetRevive(1, "30", """, "when": "AnyStrikeHit", "rounds": 0""")), "的效果 PetRevive 不能有 when、trigger" },
        { TameAttack("", PetRevive(1, "30")), "的 onHit 效果不能是 PetRevive" },
    };

    [Theory]
    [MemberData(nameof(TamerParts_RefusedAtLoad))]
    public void Load_RefusedTamerPart_NamesTheSkillAndLevel(string skill, string problem)
    {
        var message = Assert.Throws<GameContentException>(() => LoadSkills(skill)).Message;

        Assert.Equal($"技能 tame 第 1 級{problem}", message);
    }

    // 規格 skill-effects「The ally parts are refused where they are not supported」的例表：每一列走真正的載入，斷言自己那條規則的訊息，點名技能與等級
    private static string MendSupport(string effects, string conditions = ChanceAll) =>
        SkillJson("mend", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, conditions, $"[{effects}]", cooldown: 3));

    private static string MendAttack(string effects, string onHit = "") =>
        SkillJson("mend", "Active", "BeforeAttack", "Attack", 1, ComposedLevel(1, ChanceAll, $"[{effects}]", cooldown: 3)[..^1]
            + $$""", "strikes": [{ "source": "PhysicalDamage", "percent": 100, "damageType": "Physical"{{(onHit == "" ? "" : $", \"onHit\": [{onHit}]")}} }] }""");

    private static string AllyRestore(string resource = "HitPoints", string target = "\"Ally\"", string amount = "\"scaling\": [{ \"basis\": \"Intelligence\", \"ratio\": 3 }]", string extra = "") =>
        $$"""{ "kind": "Restore", "resource": "{{resource}}", {{amount}}, "rounds": 0, "target": {{target}}{{extra}} }""";

    private static string AllyRestoreOverTime(string resource = "HitPoints", string extra = "") =>
        $$"""{ "kind": "RestoreOverTime", "resource": "{{resource}}", "scaling": [{ "basis": "Spirit", "ratio": 0.3 }], "rounds": 3, "target": "Ally"{{extra}} }""";

    private const string AllyCleanse = """{ "kind": "Cleanse", "count": 1, "rounds": 0, "target": "Ally" }""";

    private static string AllyCondition(int percent) => $$"""[{ "kind": "AllyHitPointsBelow", "percent": {{percent}} }]""";

    public static TheoryData<string, string> AllyParts_RefusedAtLoad => new()
    {
        { MendSupport(AllyRestore(target: "\"Pet\"")), "的效果 Restore 的 target 只能是 Ally" },
        { MendSupport(AllyRestore(target: "null")), "的效果 Restore 的 target 只能是 Ally" },
        { MendSupport(AllyRestore(resource: "SkillPoints")), "的效果 Restore 的 target Ally 只能回復 HitPoints" },
        { MendSupport(AllyRestore(amount: "\"percentOfDamage\": 20")), "的效果 Restore 的 target Ally 不能有 percentOfDamage" },
        { MendSupport(AllyRestoreOverTime(resource: "SkillPoints")), "的效果 RestoreOverTime 的 target Ally 只能回復 HitPoints" },
        { MendSupport(AllyRestoreOverTime(extra: ", \"whileBuffed\": true")), "的效果 RestoreOverTime 的 target Ally 不能有 whileBuffed" },
        { AlwaysOnSkill("mend", $"[{AllyRestore()}]"), "的效果 Restore 的 target Ally 只能放在有發動條件的一級" },
        { MendAttack(AllyRestore()), "的效果 Restore 的 target Ally 只能放在輔助技能" },
        { MendAttack("", AllyRestore()), "的 onHit 效果不能有 target Ally" },
        { MendSupport(AllyRestore(extra: ", \"when\": \"AnyStrikeHit\"")), "的效果 Restore 的 target Ally 不能有 when、trigger" },
        { MendSupport(AllyRestore(extra: ", \"trigger\": \"Evaded\"")), "的效果 Restore 的 target Ally 不能有 when、trigger" },
        { MendSupport(AllyCleanse.Replace("\"Ally\"", "null")), "的效果 Cleanse 的 target 只能是 Ally" },
        { MendSupport(AllyRestoreOverTime().Replace("\"Ally\"", "\"Caster\"")), "的效果 RestoreOverTime 的 target 只能是 Ally" },
        { MendSupport(AllyRestore(), AllyCondition(0)), "的條件 AllyHitPointsBelow 的 percent 必須在 1～100" },
        { MendSupport(AllyRestore(), AllyCondition(101)), "的條件 AllyHitPointsBelow 的 percent 必須在 1～100" },
        { MendSupport(AllyRestore(), """[{ "kind": "AllyHitPointsBelow", "percent": 60 }, { "kind": "AllyHitPointsBelow", "percent": 30 }]"""),
            "一級最多一個 AllyHitPointsBelow 條件" },
    };

    [Theory]
    [MemberData(nameof(AllyParts_RefusedAtLoad))]
    public void Load_RefusedAllyPart_NamesTheSkillAndLevel(string skill, string problem)
    {
        var message = Assert.Throws<GameContentException>(() => LoadSkills(skill)).Message;

        Assert.Equal($"技能 mend 第 1 級{problem}", message);
    }

    // 例表裡 loaded 的列讀成對應的零件
    [Fact]
    public void Load_AllyParts()
    {
        var content = LoadSkills(string.Join(", ",
            MendSupport($"{AllyRestore()}, {AllyCleanse}, {AllyRestoreOverTime()}", AllyCondition(100)),
            SkillJson("plain", "Active", "BeforeAttack", "Support", 1, ComposedLevel(1, ChanceAll,
                """[{ "kind": "Restore", "resource": "HitPoints", "scaling": [{ "basis": "Intelligence", "ratio": 3 }], "rounds": 0 }, { "kind": "Cleanse", "count": 1, "rounds": 0 }]""", cooldown: 3))));

        var level = content.GetSkill("mend").LevelAt(1);
        Assert.Equal(new SkillCondition(SkillConditionKind.AllyHitPointsBelow, 100), level.Conditions.Single());
        Assert.Equal(
            [AllyTarget.Ally, AllyTarget.Ally, AllyTarget.Ally],
            [Assert.IsType<RestoreEffect>(level.Effects[0]).Target, Assert.IsType<CleanseEffect>(level.Effects[1]).Target, Assert.IsType<RestoreOverTimeEffect>(level.Effects[2]).Target]);
        var plain = content.GetSkill("plain").LevelAt(1).Effects;
        Assert.Equal((null, null), (Assert.IsType<RestoreEffect>(plain[0]).Target, Assert.IsType<CleanseEffect>(plain[1]).Target));
    }

    // 例表裡 loads 的列讀成對應的零件
    public static TheoryData<string, SkillEffect?, SkillCondition?> TamerParts_Loaded => new()
    {
        { TameAttack(Assist(percent: 10000)), new PetAssistEffect(10000), null },
        { TameSupport(PetRestore("100"), PetCondition(50)), new PetRestoreEffect(100), new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 50) },
        { TameSupport(Nothing, PetCondition(100)), null, new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 100) },
        { TameAlwaysOn(PetBoost), new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 10, null, null, 0), null },
        { TameAttack(Assist()), new PetAssistEffect(80), null },
        { TameAttack(Assist(""", "alwaysHit": true, "bonus": { "petHitPointsAbove": 50, "percent": 30 }""", 120)), new PetAssistEffect(120, true, new PetAssistBonus(50, 30)), null },
        { TameAttack("""{ "kind": "PetEntry", "rolled": true, "when": "AnyStrikeHit", "rounds": 0 }"""), new PetEntryEffect(true) { When = SkillEffectWhen.AnyStrikeHit }, null },
        { TameSupport("""{ "kind": "PetEntry", "rolled": false, "rounds": 0 }""", PetCondition(50)), new PetEntryEffect(false), new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 50) },
        { TameSupport("""{ "kind": "PetAlwaysActs", "rounds": 3 }""", PetCondition(50)), new PetAlwaysActsEffect(3), new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, 50) },
        { TameAlwaysOn("""{ "kind": "StatChange", "target": "Pet", "stat": "EntryRate", "amount": 10, "rounds": 0 }"""), new StatChangeEffect(SkillTarget.Pet, SkillStat.EntryRate, null, 10, null, 0), null },
        { TameAlwaysOn(PetRevive(1, "30")), new PetReviveEffect(1, 30), null },
        { TameAlwaysOn(PetRevive(1, "30", "")), new PetReviveEffect(1, 30), null },
    };

    [Theory]
    [MemberData(nameof(TamerParts_Loaded))]
    public void Load_TamerParts(string skill, SkillEffect? effect, SkillCondition? condition)
    {
        var level = LoadSkills(skill).GetSkill("tame").LevelAt(1);

        if (effect is not null)
        {
            Assert.Equal(effect, level.Effects.Single());
        }

        if (condition is not null)
        {
            Assert.Equal(condition, level.Conditions.Single());
        }
    }
}
