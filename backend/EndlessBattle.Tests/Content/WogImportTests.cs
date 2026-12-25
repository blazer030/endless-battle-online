using System.Text.Json;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 釘住正式內容檔的抽樣紀錄：當初從 docs/research/wog45/data 匯入的紀錄要等於原版值
public class WogImportTests
{
    private static readonly string ContentDirectory = Path.Combine(BackendPaths.BackendDirectory, "content");

    private static readonly JsonGameContent Content = JsonGameContent.Load(ContentDirectory);

    private static readonly string Gaps = File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/gaps.md"));

    // 規格 wog-content-import「No import script」：內容檔是唯一來源，匯入腳本已移除
    [Fact]
    public void Import_script_is_gone() =>
        Assert.False(File.Exists(Path.Combine(BackendPaths.BackendDirectory, "..", "scripts", "import-wog45.py")));

    // 怪物必殺技是決定不搬，不是規則還不支援，所以不逐隻列；只有必殺技的白蛇龍也就不在清單上
    [Fact]
    public void Gaps_DoesNotListMonsterSpecialAttacks()
    {
        Assert.DoesNotContain("猛烈一擊", Gaps);
        Assert.DoesNotContain("| 13 | 白蛇龍 |", Gaps);
        Assert.Contains("- 必殺技名稱只是暴擊時顯示的文字，決定不搬；原始資料留在 `docs/research/wog45/data/monsters.json`。", Gaps);
    }

    // 舊的施毒（skill-434）移除，唯一用它的 monster-470 改帶 skill-801（變更 tier-two-hexer）
    private static readonly string[] RemovedSkills = ["skill-434"];

    // 各地點重做後移出的舊一般怪與全域怪不死小白；任務、任務怪、NPC 與帶任務前置的配方整類移出，不列編號（規格 magic-kingdom-monsters「The official content has no mission」）
    private static readonly string[] RemovedMonsters =
        [.. CentralContinentMonstersTests.RemovedOrdinaryMonsterIds, .. MagicKingdomMonstersTests.RemovedOrdinaryMonsterIds, "monster-192", .. WildFrontierRemovedMonsters, .. DoomKingdomRemovedMonsters];

    // 規格 wild-frontier-monsters：依地點分行
    private static IEnumerable<string> WildFrontierRemovedMonsters =>
        new[] {
            10, 28, 29, 33, 34, 35, 36, 37, 38, 39, 56, 57, 58, 59, 106, 107, 189, 236,
            149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 187, 188, 335, 337,
            299, 300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312,
            123, 129, 131, 132, 133, 134, 135, 136, 137, 184, 185, 186, 340 }.Select(number => $"monster-{number}");

    // 規格 doom-kingdom-monsters：依地點分行
    private static IEnumerable<string> DoomKingdomRemovedMonsters =>
        new[] {
            141, 142, 143, 144, 145, 146, 147, 148, 159, 165, 228, 290, 323, 327,
            13, 40, 41, 42, 43, 44, 45, 53, 55, 65, 66, 67, 190, 225,
            32, 46, 52, 54, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 80, 81, 108, 109, 110, 191, 270, 399, 402, 405,
            196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 235, 252,
            413, 414, 415, 416, 417, 418, 419, 420, 421, 422, 423, 424, 425, 426, 427, 428 }.Select(number => $"monster-{number}");

    private static List<JsonElement> SourceRecords(string fileName)
    {
        using var source = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data", fileName)));
        return [.. source.RootElement.EnumerateArray().Select(record => record.Clone())];
    }

    private static bool Has(JsonElement record, string field) => record.GetProperty(field).ValueKind != JsonValueKind.Null;

    // 規格 wog-content-import「Capture records are absent」與「No tutorial mission is left」：沒有捕捉器、舊寵物蛋與它們的兌換、
    // 也沒有任何紀錄指向它們；新人入門1（340）與 267、269 和其他任務一起移出。
    // 捕捉器、135、341、268、monster-435 在 gaps.md 列為沒有匯入的紀錄（變更 pet-region-eggs）
    [Fact]
    public void OfficialContent_LeavesOutTheCaptureRecords()
    {
        string[] items = ["item-258", "item-1837", "item-2236", "pet-egg"];
        string[] exchanges = ["honour-135", "honour-pet-egg"];

        Assert.DoesNotContain(Content.AllItems, item => items.Contains(item.Id));
        Assert.DoesNotContain(Content.HonourShop, exchange => exchanges.Contains(exchange.Id) || items.Contains(exchange.ItemId));
        Assert.DoesNotContain(Content.AllItems, item => item.Consumable == ConsumableKind.PetEgg && item.EggPlaceId is null);
        Assert.DoesNotContain(Content.AllEncounters, row => row.MonsterId == "monster-435");
        foreach (var file in Directory.GetFiles(ContentDirectory, "*.json"))
        {
            var text = File.ReadAllText(file);
            Assert.All([.. items, .. exchanges, "mission-341", "mission-268", "mission-340", "mission-267", "mission-269", "monster-435"], id => Assert.DoesNotContain($"\"{id}\"", text));
        }
    }

    // 規格 wog-content-import「No original mission is in the content」「The records of the original missions are not in the official content」
    // 「No official mission has a skill condition, a pet reward or a locked recipe」：原版的任務、屬於任務的怪物（含 NPC）與帶任務前置的配方都不在正式內容
    [Fact]
    public void OriginalMissionRecords_AreNotInTheOfficialContent()
    {
        var missions = SourceRecords("missions.json").Select(record => $"mission-{record.GetProperty("id").GetInt32()}").ToHashSet();
        var monsters = SourceRecords("monsters.json").Where(record => Has(record, "missionId") || Has(record, "npc"))
            .Select(record => $"monster-{record.GetProperty("id").GetInt32()}").ToHashSet();
        var recipes = SourceRecords("recipes.json").Where(record => Has(record, "requiresMissionId"))
            .Select(record => $"recipe-{record.GetProperty("id").GetInt32()}").ToHashSet();

        Assert.Superset(new HashSet<string> { "mission-1", "mission-222", "mission-202", "mission-85", "mission-135", "mission-267", "mission-317" }, missions);
        Assert.Superset(new HashSet<string> { "monster-268", "monster-434" }, monsters);
        Assert.Equal(Enumerable.Range(174, 23).Select(number => $"recipe-{number}"), recipes.Order(StringComparer.Ordinal));
        Assert.DoesNotContain(Content.AllMissions, mission => missions.Contains(mission.Id));
        Assert.DoesNotContain(Content.AllMonsters, monster => monsters.Contains(monster.Id));
        Assert.DoesNotContain(Content.AllEncounters, row => monsters.Contains(row.MonsterId));
        Assert.DoesNotContain(Content.AllRecipes, recipe => recipes.Contains(recipe.Id));
        Assert.DoesNotContain(Content.AllMissions, mission => mission.RequiredSkill is not null || mission.Rewards.Pet is not null);
        Assert.DoesNotContain(Content.AllRecipes, recipe => recipe.RequiredMissionId is not null);
    }

    // 規格 magic-kingdom-monsters「The official content has no mission」：只有移出的配方或任務給的道具仍留在道具表
    [Fact]
    public void ItemsThatOnlyTheRemovedRecordsGave_StayInTheContent()
    {
        var items = Content.AllItems.Select(item => item.Id).ToHashSet();
        var results = SourceRecords("recipes.json").Where(record => Has(record, "requiresMissionId"))
            .Select(record => $"item-{record.GetProperty("resultId").GetInt32()}").ToList();

        Assert.Equal(23, results.Count);
        Assert.Subset(items, results.ToHashSet());
        Assert.Subset(items, new HashSet<string> { "item-3265", "item-3267", "item-1304", "item-1305", "item-1306", "item-1307", "item-2222" });
    }

    // 不屬於任務的原版怪物，除了地圖上沒有地點的 287 與重做後移出的，都在正式內容
    [Fact]
    public void Import_WritesEveryMonsterExceptTheExcluded()
    {
        var ordinary = SourceRecords("monsters.json").Where(record => !Has(record, "missionId")).Select(record => $"monster-{record.GetProperty("id").GetInt32()}");

        Assert.Equal(ordinary.Except(RemovedMonsters).Except(["monster-287"]).Order(), ImportedMonsters.Select(monster => monster.Id).Order());
    }

    [Fact]
    public void Import_ListsSkillConditionThatCannotBeUsed()
    {
        Assert.DoesNotContain(Content.AllMissions, mission => mission.Id == "mission-325");
        Assert.Contains("| 325 | 背叛與憎恨(1) | needSkillId 324", Gaps);
    }

    // 原版沒寫子地區的怪：地點本身沒有子地區時是一列、不寫分區
    [Fact]
    public void Import_WritesMonsterWithoutSubPlaces() =>
        Assert.Equal(
            [new EncounterRow(20, null, "monster-384", 1, 1)],
            Content.AllEncounters.Where(row => row.MonsterId == "monster-384"));

    [Fact]
    public void Import_ListsNpcThatIsNotTarget()
    {
        Assert.Contains("| 324 | 錫得里克 | NPC 必須是任務的擊殺目標", Gaps);
    }

    // 規格 wog-content-import「gaps.md keeps its notes on the original missions」：原版寵物獎勵的能力倍率沒有匯入
    [Theory]
    [InlineData("| 73 | 寵物之夢 | 寵物獎勵的原版倍率 50 沒有匯入")]
    [InlineData("| 312 | 血之監視者 | 寵物獎勵的原版倍率 530 沒有匯入")]
    public void Gaps_ListsPetRewardMultipliers(string gap) => Assert.Contains(gap, Gaps);

    [Fact]
    public void Import_ListsPrerequisiteOfMission131()
    {
        Assert.DoesNotContain(Content.AllMissions, mission => mission.Id == "mission-131" || mission.Requirements.PrerequisiteId == "mission-130");
        Assert.Contains("| 130 | 被盜走的清水精靈珠 | 擊殺目標是全域怪", Gaps);
        Assert.Contains("| 131 | 失去光芒的精靈珠 | requiresMissionId 130 沒有匯入", Gaps);
    }

    [Fact]
    public void Import_ListsSkillRewardAboveLevelOne()
    {
        Assert.DoesNotContain(Content.AllMissions, mission => mission.Id == "mission-240");
        Assert.Contains("| 240 | 狂戰士修煉(無我) | 技能獎勵 356", Gaps);
    }

    [Fact]
    public void OfficialContent_Loads()
    {
        var content = JsonGameContent.Load(ContentDirectory);

        Assert.NotEmpty(content.AllItems);
    }

    [Fact]
    public void Items_KeepOriginalValues()
    {
        var cloth = Content.GetItem("item-1");

        Assert.Equal(
            ("布衣", ItemCategory.Body, 3, 1, 6L, 1, 3),
            (cloth.Name, cloth.Category, cloth.Bonus.Defense, cloth.Bonus.MagicDefense, cloth.Price, cloth.Holes, cloth.RefineMax));
    }

    [Fact]
    public void Items_KeepVariantsSeparate()
    {
        var swords = new[] { Content.GetItem("item-660"), Content.GetItem("item-928") };

        Assert.All(swords, sword => Assert.Equal(("木刀", ItemCategory.Weapon), (sword.Name, sword.Category)));
    }

    // 能力成長改用 design 的表（OfficialJobStatsTests 逐職業比對），這裡只抽查戰士
    [Fact]
    public void Jobs_KeepOriginalGrowth()
    {
        var warrior = Content.GetJob("job-6");

        Assert.Equal(("戰士", 1, (string?)null), (warrior.Name, warrior.Tier, warrior.ParentId));
        Assert.Equal(new StatRange(2, 3), warrior.Growth.Strength);
        Assert.Equal("job-6", Content.GetJob("job-10").ParentId);
    }

    [Fact]
    public void Monsters_KeepOriginalValues()
    {
        var snail = Content.GetMonster("monster-349");

        Assert.Equal(("蝸牛巨獸", 5), (snail.Name, snail.Element));
        Assert.Equal(
            (4410, 1699, 290, 510, 320, 420, 360, 0),
            (snail.HealthPoints, snail.ManaPoints, snail.Attack, snail.MagicAttack, snail.Defense, snail.MagicDefense, snail.Agility, snail.Meet));
        Assert.Equal([new DropEntry("item-645", 200)], snail.Drops);
        Assert.Equal(
            [new EncounterRow(17, 2, "monster-349", 1, 1)],
            Content.AllEncounters.Where(row => row.MonsterId == "monster-349"));
    }

    // 規格「The wild frontier's ordinary monsters are not original records」：59 隻都不在內容裡，迷霧森林第 1 分區只遇得到重做的怪
    [Fact]
    public void WildFrontierOrdinaryMonsters_AreNotOriginalRecords()
    {
        Assert.DoesNotContain(Content.AllMonsters, monster => WildFrontierRemovedMonsters.Contains(monster.Id));
        Assert.All(
            Content.AllEncounters.Where(row => row is { PlaceId: 4, SubPlace: 1 }),
            row => Assert.InRange(int.Parse(row.MonsterId["monster-".Length..]), 1084, 1093));
    }

    // 規格「The doom kingdom's ordinary monsters are not original records」：87 隻都不在內容裡，灼熱荒漠第 1 分區只遇得到重做的怪
    [Fact]
    public void DoomKingdomOrdinaryMonsters_AreNotOriginalRecords()
    {
        Assert.DoesNotContain(Content.AllMonsters, monster => DoomKingdomRemovedMonsters.Contains(monster.Id));
        Assert.All(
            Content.AllEncounters.Where(row => row is { PlaceId: 10, SubPlace: 1 }),
            row => Assert.InRange(int.Parse(row.MonsterId["monster-".Length..]), 1124, 1133));
    }

    // 規格 Scenario「Official monsters carry spirit」：內容檔沒有 au 鍵，精神等於原版的 au
    [Fact]
    public void OfficialMonsters_CarrySpirit()
    {
        using var source = JsonDocument.Parse(
            File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data/monsters.json")));
        var originalAu = source.RootElement.EnumerateArray()
            .ToDictionary(monster => $"monster-{monster.GetProperty("id").GetInt32()}", monster => monster.GetProperty("au").GetInt32());
        using var content = JsonDocument.Parse(
            File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "monsters.json")));

        Assert.All(content.RootElement.GetProperty("monsters").EnumerateArray(), monster => Assert.False(monster.TryGetProperty("au", out _)));
        Assert.All(ImportedMonsters, monster => Assert.Equal(originalAu[monster.Id], monster.Spirit));
        Assert.Equal(558, Content.GetMonster("monster-349").Spirit);
    }

    // 原版等級或 HP 是 0 的紀錄都是 NPC 或任務怪，和任務一起移出；留下的怪物都打得了
    [Fact]
    public void Monsters_ZeroStatRecordsAreNotInTheContent()
    {
        var zeroStats = SourceRecords("monsters.json")
            .Where(monster => monster.GetProperty("level").GetInt32() < 1 || monster.GetProperty("hp").GetInt32() < 1)
            .Select(monster => $"monster-{monster.GetProperty("id").GetInt32()}")
            .ToList();

        Assert.Equal(28, zeroStats.Count);
        Assert.DoesNotContain(Content.AllMonsters, monster => zeroStats.Contains(monster.Id) || monster.HealthPoints < 1);
    }

    private static (string SkillId, int Level, int Rate) Row(EquippedSkill skill) =>
        (skill.Skill.Id, skill.Level, skill.Skill.LevelAt(skill.Level).Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent);

    // 已匯入的怪物原版共 576 格，8 格是同一隻怪重複的技能
    [Fact]
    public void Import_MonsterSkills_MatchOriginal()
    {
        Assert.Equal(("skill-51", 2, 10), Row(Assert.Single(Content.GetMonster("monster-349").Skills)));
        // 魔劍-水 原版寫 Lv2，本作只有 1 級
        Assert.Contains(("skill-192", 1, 8), Content.GetMonster("monster-364").Skills.Select(Row));
        Assert.Equal(("skill-113", 3, 12), Row(Assert.Single(Content.GetMonster("monster-351").Skills, skill => skill.Skill.Name == "祝福之曲")));
        Assert.Contains("| 351 | 涅克羅曼薩 | 技能 祝福之曲 Lv1 rate 12", Gaps);
    }

    [Fact]
    public void Import_WeaponSkills_MatchOriginal()
    {
        Assert.Equal(new WeaponSkillSpec("skill-1", 2, 12) { SkillName = "爆氣" }, Content.GetItem("item-1823").WeaponSkill);
        // 鋒針陷阱第 2 級的 Chance 18 來自說明：12 × 18% = 2.16 → 2
        Assert.Equal(new WeaponSkillSpec("skill-314", 2, 2) { SkillName = "鋒針陷阱" }, Content.GetItem("item-1828").WeaponSkill);
        Assert.Matches(@"\| 1828 \| 神經系毒氣 \| [^\n]*發動率 12 × Chance 18 換算成 2", Gaps);
        Assert.Null(Content.GetItem("item-1834").WeaponSkill);
        Assert.Equal(33, Content.AllItems.Count(item => item.WeaponSkill is not null));
    }

    [Fact]
    public void Gaps_ListsOnlySkillsNotMoved()
    {
        Assert.DoesNotMatch(@"\| 1 \| 史萊姆 \|", Gaps);
        Assert.DoesNotMatch(@"\| 1823 \| 爆氣火斧 \|", Gaps);
        Assert.DoesNotContain("爆氣 Lv2 rate 10", Gaps);
        Assert.Matches(@"\| 1834 \| 翼龍獸矛 \| 附帶技能 skillId 323、發動率 10", Gaps);
        Assert.Matches(@"\| 398 \| 黑曜勇者 \| 掉落 2277", Gaps);
    }

    [Fact]
    public void Skills_FollowDescriptions()
    {
        var burst = Content.GetSkill("skill-1");

        Assert.Equal(("爆氣", SkillType.Active, SkillTiming.BeforeAttack, 10), (burst.Name, burst.Type, burst.Timing, burst.MaxLevel));
        Assert.All(Enumerable.Range(1, 10), level =>
        {
            var values = burst.LevelAt(level);
            Assert.Equal([new SkillCondition(SkillConditionKind.Chance, Math.Min(100, 30 + 10 * level))], values.Conditions);
            Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, 2 * level)], values.Costs);
            Assert.Equal([new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, level, null, null, 3)], values.Effects);
        });
    }

    [Fact]
    public void Skills_ActivationFollowsCurrentRules()
    {
        var stoneWall = Content.GetSkill("skill-550");

        Assert.Equal(("石人陣", SkillType.Passive, true), (stoneWall.Name, stoneWall.Type, stoneWall.IsAlwaysOn));
        Assert.Empty(stoneWall.LevelAt(1).Costs);
        Assert.Equal([new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalArmor, null, 150, null, 0)], stoneWall.LevelAt(1).Effects);
        Assert.Contains("| 550 | 石人陣 | 原版被動發動率 28%，本作常駐 |", Gaps);
    }

    [Fact]
    public void Skills_StunChanceIsEffectChance()
    {
        var stunStrike = Content.GetSkill("skill-142").LevelAt(1);

        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 40)], stunStrike.Conditions);
        Assert.Equal([new StunEffect(3, 1)], stunStrike.Effects);
    }

    [Fact]
    public void Skills_BonusDamageChanceIsEffectChance()
    {
        var hiddenWeapon = Content.GetSkill("skill-248").LevelAt(1);

        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 40)], hiddenWeapon.Conditions);
        Assert.Equal(3, hiddenWeapon.Effects.Count);
        Assert.Equal(new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalCriticalChance, null, 40, null, 1), hiddenWeapon.Effects[0]);
        var bonus = Assert.IsType<BonusDamageEffect>(hiddenWeapon.Effects[1]);
        Assert.Equal((SkillAttackKind.Physical, new SkillScaling(SkillScalingBasis.Agility, 0.15), 20), (bonus.AttackKind, Assert.Single(bonus.Scaling), bonus.Chance));
        Assert.Equal(new StatChangeEffect(SkillTarget.Caster, SkillStat.Evasion, null, -80, null, 1), hiddenWeapon.Effects[2]);
    }

    // 假死 7 級：預設 Chance 30 + 10·lv，Stun 機率 2·lv，持續 1 回合；沒有職業教、怪物照樣用。原版的智力比較已移除，改由精神抵抗
    [Fact]
    public void Import_ApparentDeath_MatchesOriginal()
    {
        var skill = Content.GetSkill("skill-235");

        Assert.Equal(("假死", 7), (skill.Name, skill.MaxLevel));
        var first = skill.LevelAt(1);
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 40)], first.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, 9)], first.Costs);
        Assert.Equal(new StunEffect(2, 1), Assert.Single(first.Effects));
        Assert.Equal(14, Assert.IsType<StunEffect>(Assert.Single(skill.LevelAt(7).Effects)).Chance);
        Assert.DoesNotContain(Content.AllJobs, job => Content.Teaches(job.Id, "skill-235"));
        Assert.Contains(Content.AllMonsters, monster => monster.Skills.Any(listed => listed.Skill.Id == "skill-235"));
        // 只剩「沒有搬的欄位」裡的說明，不在「沒有匯入的紀錄」
        Assert.DoesNotContain("智力比較會改變機率", Gaps);
    }

    [Fact]
    public void Skills_PetSkillsAreListed()
    {
        Assert.DoesNotContain(Content.AllSkills, skill => skill.Id == "skill-320");
        Assert.Contains("| 320 | 物攻命令 | 寵物技能：等寵物系統的調整確定後再做 |", Gaps);
    }

    [Fact]
    public void JobSkills_FollowOriginalJobs()
    {
        // 一階職業（job-6～9）與二階職業都改教新技能（規格 tier-one-job-skills 等，馴獸師是 tier-two-tamer-skills），原版的職業技能關聯沒有留下；
        // 原版的技能還在內容裡，前置技能照原版
        Assert.False(Content.Teaches("job-17", "skill-588"));
        Assert.Equal(new SkillPrerequisite("skill-21", 3), Content.GetSkill("skill-31").Prerequisite);
    }

    [Fact]
    public void Recipes_KeepOriginalMaterials()
    {
        var shield = Content.GetRecipe("recipe-1");

        Assert.Equal(("item-308", 1, 100), (shield.ResultItemId, shield.ResultQuantity, shield.SuccessRate));
        Assert.Equal([("item-125", 1), ("item-306", 1)], shield.Materials);
    }

    [Fact]
    public void HonourShop_UsesOriginalExchanges()
    {
        var exchange = Content.HonourShop.Single(entry => entry.Id == "honour-1");

        Assert.Equal(("mercenary-4", "C級傭兵", (long?)null), (exchange.MercenaryId!, Content.GetMercenary("mercenary-4").Name, Content.GetMercenary("mercenary-4").Price));
        Assert.Equal([new ItemQuantity("item-1304", 13), new ItemQuantity("item-1305", 13)], exchange.Cost);
    }

    [Fact]
    public void Keys_ReplaceCustomKeys()
    {
        var caveKey = Content.GetItem("item-1338");

        Assert.Equal((ItemCategory.Key, "洞窟鑰匙"), (caveKey.Category, caveKey.Name));
        Assert.DoesNotContain(Content.AllItems, item => item.Id == "abandoned-cave-key");
    }

    [Fact]
    public void Gaps_ListsRewardsOfExcludedRecords()
    {
        Assert.Contains("| 223 | [每日]寵物捕捉任務 | 報酬池的 item-1422 沒有匯入，不給 |", Gaps);
        Assert.Contains("| 182 | 變髮革命 | 寵物獎勵 monster-232 沒有匯入或是任務怪，不給 |", Gaps);
    }

    [Fact]
    public void CustomContent_WithoutCounterpartIsRemoved()
    {
        Assert.DoesNotContain(Content.AllMonsters, monster => monster.Id == "wandering-puff");
        Assert.DoesNotContain(Content.AllJobs, job => job.Id == "warrior");
        Assert.DoesNotContain(Content.AllSkills, skill => skill.Id == "burst");
        Assert.DoesNotContain(Content.AllItems, item => item.Id == "iron-sword");
    }

    [Fact]
    public void CustomContent_KeptRecordsAreListed()
    {
        var kept = Gaps[Gaps.IndexOf("## 保留的自訂內容", StringComparison.Ordinal)..];
        var customIds = Content.AllItems.Select(item => item.Id)
            .Concat(Content.AllMonsters.Select(monster => monster.Id))
            .Concat(Content.AllJobs.Select(job => job.Id))
            .Concat(Content.AllSkills.Select(skill => skill.Id))
            .Concat(Content.AllMissions.Select(mission => mission.Id))
            .Concat(Content.AllRecipes.Select(recipe => recipe.Id))
            .Concat(Content.AllMercenaries.Select(mercenary => mercenary.Id))
            .Concat(Content.HonourShop.Select(exchange => exchange.Id))
            .Where(CustomContent.IsCustom)
            .ToList();

        Assert.NotEmpty(customIds);
        Assert.All(customIds, id => Assert.Contains($"`{id}`", kept));
        Assert.Contains("`inn.json`", kept);
    }

    // 每種內容匯入的筆數 = 原版筆數 − gaps.md 該節「沒有匯入的紀錄」的列數（技能以名稱分組，一個技能多列）；
    // 怪物與配方只算不帶任務的，任務整類不在正式內容
    [Theory]
    [InlineData("道具", "items.json")]
    [InlineData("怪物", "monsters.json")]
    [InlineData("技能", "skills.json")]
    [InlineData("配方", "recipes.json")]
    [InlineData("勳章所", "honour-shop.json")]
    public void Imported_CountsMatchSourceMinusGaps(string section, string sourceFile)
    {
        var records = SourceRecords(sourceFile).Where(record => section switch
        {
            "怪物" => !Has(record, "missionId"),
            "配方" => !Has(record, "requiresMissionId"),
            _ => true,
        }).ToList();
        var sourceCount = section == "技能"
            ? records.Select(record => record.GetProperty("name").GetString()).Distinct().Count()
            : records.Count;
        var excluded = section == "技能" ? ExcludedIds(section).Count : ExcludedIds(section).Intersect(records.Select(record => record.GetProperty("id").GetInt32())).Count();
        var imported = section switch
        {
            "道具" => Content.AllItems.Count(item => !CustomContent.IsCustom(item.Id)),
            "怪物" => ImportedMonsters.Count() + RemovedMonsters.Length,
            "技能" => CustomContent.ImportedSkills(Content).Count() + RemovedSkills.Length,
            "配方" => Content.AllRecipes.Count,
            _ => Content.HonourShop.Count(exchange => !CustomContent.IsCustom(exchange.Id)),
        };

        Assert.Equal(sourceCount - excluded, imported);
    }

    // 從原版匯入的怪物；中央大陸重做的怪物沒有原版紀錄可以對照
    private static IEnumerable<MonsterDefinition> ImportedMonsters => Content.AllMonsters.Where(monster => !CustomContent.IsRedesignedMonster(monster.Id));

    private static List<int> ExcludedIds(string section)
    {
        var start = Gaps.IndexOf($"\n## {section}\n", StringComparison.Ordinal);
        var end = Gaps.IndexOf("\n## ", start + 1, StringComparison.Ordinal);
        var body = Gaps[start..(end < 0 ? Gaps.Length : end)];
        var excluded = body.IndexOf("### 沒有匯入的紀錄", StringComparison.Ordinal);
        if (excluded < 0)
        {
            return [];
        }

        var next = body.IndexOf("\n### ", excluded + 1, StringComparison.Ordinal);
        return [.. body[excluded..(next < 0 ? body.Length : next)].Split('\n').Where(line => line.StartsWith("| ") && char.IsDigit(line[2])).Select(line => int.Parse(line.Split('|')[1]))];
    }
}
