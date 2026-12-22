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

    // 規格 missions「The official missions grant no skill for now」：給技能的六個修煉任務、要斯巴達 Lv2 的 318 與接在後面的 319、
    // 要壓制 Lv2 的 323 與接在後面的 324 暫時移除；319 的任務怪 monster-473、324 的任務怪 monster-475 一起移除；
    // 要求刺客舊技能的 320 與接在後面的 321、322 移除，322 的任務怪 monster-476 一起移除（變更 tier-two-assassin）；
    // 要求屬性迫害的 331 與接在後面的 332、333 移除，333 的任務怪 monster-483 一起移除（變更 tier-two-priest）；
    // 要求舊葬心（skill-384）的 334 與接在後面的 335、336 移除，336 的任務怪 monster-485 一起移除（變更 tier-two-bard）；
    // 時光之流，真理之鑰的 328、329、330 移除，329 的任務怪 monster-479、monster-480 與 330 的 monster-481 一起移除（變更 tier-two-mage）；
    // 要求氣波（skill-267）的 337 與接在後面的 338、339 移除，339 的任務怪 monster-490 一起移除（變更 tier-two-fighter）；
    // 中央大陸怪物重做移出的 42 個任務與 8 隻任務怪、各地點的舊一般怪（變更 central-continent-monsters，gaps.md「中央大陸怪物重做移出的紀錄」）
    private static readonly string[] RemovedMissions =
        ["mission-258", "mission-260", "mission-286", "mission-287", "mission-288", "mission-289", "mission-318", "mission-319", "mission-320", "mission-321", "mission-322", "mission-323", "mission-324",
            "mission-328", "mission-329", "mission-330", "mission-331", "mission-332", "mission-333", "mission-334", "mission-335", "mission-336",
            "mission-337", "mission-338", "mission-339", .. CentralContinentMonstersTests.RemovedMissionIds];

    // 舊的施毒（skill-434）移除，唯一用它的 monster-470 改帶 skill-801（變更 tier-two-hexer）
    private static readonly string[] RemovedSkills = ["skill-434"];

    private static readonly string[] RemovedMonsters =
        ["monster-473", "monster-475", "monster-476", "monster-479", "monster-480", "monster-481", "monster-483", "monster-485", "monster-490",
            .. CentralContinentMonstersTests.RemovedMissionMonsterIds, .. CentralContinentMonstersTests.RemovedOrdinaryMonsterIds];

    // 規格 wog-content-import「Capture records are absent」與「The first tutorial mission stays」：沒有捕捉器、舊寵物蛋與它們的兌換、
    // 也沒有任何紀錄指向它們；新人入門1 還在、沒有任務以 341 為前置；268 後面的 269 改接 267；223 改名。
    // 捕捉器、135、341、268、monster-435 在 gaps.md 列為沒有匯入的紀錄（變更 pet-region-eggs）
    [Fact]
    public void OfficialContent_LeavesOutTheCaptureRecords()
    {
        string[] items = ["item-258", "item-1837", "item-2236", "pet-egg"];
        string[] exchanges = ["honour-135", "honour-pet-egg"];

        Assert.DoesNotContain(Content.AllItems, item => items.Contains(item.Id));
        Assert.DoesNotContain(Content.HonourShop, exchange => exchanges.Contains(exchange.Id) || items.Contains(exchange.ItemId));
        Assert.DoesNotContain(Content.AllItems, item => item.Consumable == ConsumableKind.PetEgg && item.EggPlaceId is null);
        Assert.Equal("新人入門1", Content.GetMission("mission-340").Title);
        Assert.DoesNotContain(Content.AllMissions, mission => mission.Requirements.PrerequisiteId is "mission-341" or "mission-268");
        Assert.Equal("mission-267", Content.GetMission("mission-269").Requirements.PrerequisiteId);
        Assert.Equal("[每日]寵物徵集任務", Content.GetMission("mission-223").Title);
        Assert.DoesNotContain(Content.AllEncounters, row => row.MonsterId == "monster-435");
        foreach (var file in Directory.GetFiles(ContentDirectory, "*.json"))
        {
            var text = File.ReadAllText(file);
            Assert.All([.. items, .. exchanges, "mission-341", "mission-268", "monster-435"], id => Assert.DoesNotContain($"\"{id}\"", text));
        }
    }

    [Fact]
    public void OfficialContent_GrantsNoSkillAndLeavesOutTheRemovedMissions()
    {
        Assert.DoesNotContain(Content.AllMissions, mission => mission.Rewards.Skill is not null);
        Assert.DoesNotContain(Content.AllMissions, mission => RemovedMissions.Contains(mission.Id));
        Assert.DoesNotContain(Content.AllMonsters, monster => RemovedMonsters.Contains(monster.Id));
    }

    // 規格 wog-content-import：移除忙碌的一天時，同一組的 monster-482 與 recipe-179 留著；移除希望之歌．狂氣之舞時，
    // 334 要交的 monster-183、同一組的 monster-484、336 的獎勵 item-3267 與用它當材料的 recipe-180 留著；
    // 移除時光之流，真理之鑰時，328 要擊殺的 monster-163、330 的獎勵 item-3265 與用它當材料的 recipe-178 留著
    [Fact]
    public void OfficialContent_KeepsTheMonsterAndRecipeBesideTheRemovedMissions()
    {
        Assert.Equal("智慧女神雅典娜", Content.GetMonster("monster-163").Name);
        Assert.Contains(Content.GetRecipe("recipe-178").Materials, material => material.ItemId == "item-3265");
        Assert.Contains(Content.AllItems, item => item.Id == "item-3265");
        Assert.Equal("聖堂怨靈", Content.GetMonster("monster-482").Name);
        Assert.Equal("item-3273", Content.GetRecipe("recipe-179").ResultItemId);
        Assert.Equal(("熾天使米迦勒", "血之暗影刺客"), (Content.GetMonster("monster-183").Name, Content.GetMonster("monster-484").Name));
        Assert.Contains(Content.GetRecipe("recipe-180").Materials, material => material.ItemId == "item-3267");
        Assert.Contains(Content.AllItems, item => item.Id == "item-3267");
    }

    // 規格 wog-content-import「The 時光之流，真理之鑰 missions and their monsters are left out」：
    // 三個任務與三隻任務怪不在內容裡，遭遇與怪物技能沒有牠們的列；328 要擊殺的 monster-163 還在、不屬於任何任務
    [Fact]
    public void OfficialContent_LeavesOutTheTimeStreamMissions()
    {
        string[] missions = ["mission-328", "mission-329", "mission-330"];
        string[] monsters = ["monster-479", "monster-480", "monster-481"];

        Assert.DoesNotContain(Content.AllMissions, mission => missions.Contains(mission.Id));
        Assert.DoesNotContain(Content.AllMonsters, monster => monsters.Contains(monster.Id));
        Assert.DoesNotContain(Content.AllEncounters, row => monsters.Contains(row.MonsterId));
        var monsterSkills = File.ReadAllText(Path.Combine(ContentDirectory, "monster-skills.json"));
        Assert.All(monsters, id => Assert.DoesNotContain($"\"{id}\"", monsterSkills));
        Assert.Null(Content.GetMonster("monster-163").MissionId);
    }

    [Fact]
    public void Import_WritesEveryRegularMissionExceptTheExcluded()
    {
        var missionsInSource = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data/missions.json")))
            .RootElement.GetArrayLength();

        Assert.Equal(missionsInSource - ExcludedRows("任務") - RemovedMissions.Length, Content.AllMissions.Count);
        Assert.DoesNotContain(Content.AllMissions, mission => mission.Id == "mission-130");
        Assert.Contains("| 130 | 被盜走的清水精靈珠 | 擊殺目標是全域怪", Gaps);
    }

    [Fact]
    public void Import_WritesEveryMonsterExceptTheExcluded()
    {
        var excluded = new[] { "monster-261", "monster-287", "monster-324", "monster-435" };
        var monstersInSource = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data/monsters.json")))
            .RootElement.GetArrayLength();

        Assert.Equal(monstersInSource - excluded.Length - RemovedMonsters.Length, ImportedMonsters.Count());
        Assert.DoesNotContain(Content.AllMonsters, monster => excluded.Contains(monster.Id));
    }

    [Fact]
    public void Import_KeepsSeveralKillTargetsInOrder()
    {
        Assert.Equal(
            [new KillTarget("monster-124", 10), new KillTarget("monster-125", 10), new KillTarget("monster-120", 10)],
            Content.GetMission("mission-293").Kills);
    }

    [Fact]
    public void Import_WritesPetObjective()
    {
        Assert.Equal("monster-114", Content.GetMission("mission-73").DeliverPet);
    }

    // 規格 wog-content-import「No official mission has a skill condition for now」：可用的技能條件只在 328、331、334、337，四個都不在內容裡
    [Fact]
    public void OfficialContent_HasNoSkillConditionForNow()
    {
        Assert.All(Content.AllMissions, mission => Assert.Null(mission.RequiredSkill));
        Assert.DoesNotContain(Content.AllMissions, mission => mission.Id is "mission-328" or "mission-331" or "mission-334" or "mission-337");
    }

    // 規格 wog-content-import「The 輝煌都市傳說 missions and their monster are left out」：三個任務與任務怪 monster-490 不在內容裡，
    // 遭遇與怪物技能沒有牠的列；337、338 要擊殺的 monster-194、monster-484 還在、不屬於任何任務；251、252 留著
    [Fact]
    public void OfficialContent_LeavesOutTheGloriousCityMissions()
    {
        string[] missions = ["mission-337", "mission-338", "mission-339"];

        Assert.DoesNotContain(Content.AllMissions, mission => missions.Contains(mission.Id));
        Assert.DoesNotContain(Content.AllMonsters, monster => monster.Id == "monster-490");
        Assert.DoesNotContain(Content.AllEncounters, row => row.MonsterId == "monster-490");
        var monsterSkills = File.ReadAllText(Path.Combine(ContentDirectory, "monster-skills.json"));
        Assert.DoesNotContain("\"monster-490\"", monsterSkills);
        Assert.Null(Content.GetMonster("monster-194").MissionId);
        Assert.Null(Content.GetMonster("monster-484").MissionId);
        Assert.Equal(("武術家修煉(氣波)", "武術家修煉(犧牲)"), (Content.GetMission("mission-251").Title, Content.GetMission("mission-252").Title));
    }

    [Fact]
    public void Import_ListsSkillConditionThatCannotBeUsed()
    {
        Assert.Null(Content.GetMission("mission-325").RequiredSkill);
        Assert.Contains("| 325 | 背叛與憎恨(1) | needSkillId 324", Gaps);
    }

    [Fact]
    public void Import_WritesNpcWithCleanedMessage()
    {
        var npc = Content.GetMonster("monster-265");

        Assert.Equal((true, "mission-133"), (npc.Npc, npc.MissionId));
        Assert.Equal("我是倫魯 你想要前往熔炎火山打敗熔炎巨龍？ 那你一定會需要我的協助，但是你也必須拿到召喚 希瓦", npc.NpcMessage);
    }

    // 原版沒寫子地區的怪，地點的每個子地區各一列
    [Fact]
    public void Import_WritesMonsterWithoutSubPlaces()
    {
        var rows = Content.AllEncounters.Where(row => row.MonsterId == "monster-399").ToList();
        var place = Content.GetPlace(Assert.Single(rows.Select(row => row.PlaceId).Distinct()));

        Assert.Equal(place.SubPlaces.Select(subPlace => (int?)subPlace.Index), rows.Select(row => row.SubPlace));
    }

    [Fact]
    public void Import_WritesMissionMonsterThatIsNotTarget()
    {
        Assert.Equal("mission-267", Content.GetMonster("monster-434").MissionId);
    }

    [Fact]
    public void Import_ListsNpcThatIsNotTarget()
    {
        Assert.Contains("| 324 | 錫得里克 | NPC 必須是任務的擊殺目標", Gaps);
    }

    [Fact]
    public void Import_WritesRecipePrerequisite()
    {
        Assert.Equal("mission-317", Content.GetRecipe("recipe-174").RequiredMissionId);
        Assert.DoesNotContain("| 174 | 剛龍巨斧．極 |", Gaps);
    }

    // 規格 wog-content-import「A pet reward keeps its species and takes a pet level」：給寵物的任務保留原版物種、等級 1，
    // 原版的能力倍率不匯入、列在 gaps.md
    [Theory]
    [InlineData("mission-73", "monster-120", "| 73 | 寵物之夢 | 寵物獎勵的原版倍率 50 沒有匯入")]
    [InlineData("mission-312", "monster-417", "| 312 | 血之監視者 | 寵物獎勵的原版倍率 530 沒有匯入")]
    public void Import_WritesPetRewardWithPetLevel(string missionId, string monsterId, string gap)
    {
        Assert.Equal(new PetReward(monsterId, 1), Content.GetMission(missionId).Rewards.Pet);
        Assert.Contains(gap, Gaps);
    }

    [Fact]
    public void Import_ListsPrerequisiteOfMission131()
    {
        Assert.Null(Content.GetMission("mission-131").Requirements.PrerequisiteId);
        Assert.Contains("| 131 | 失去光芒的精靈珠 | requiresMissionId 130 沒有匯入", Gaps);
    }

    [Fact]
    public void Import_ListsSkillRewardAboveLevelOne()
    {
        Assert.Null(Content.GetMission("mission-240").Rewards.Skill);
        Assert.Contains("| 240 | 狂戰士修煉(無我) | 技能獎勵 356", Gaps);
    }

    // 規則不支援時才拿掉的前置條件，現在都還原了
    [Fact]
    public void Import_RestoresPrerequisitesOfMissionsNowImported()
    {
        Assert.Equal("mission-111", Content.GetMission("mission-112").Requirements.PrerequisiteId);
        Assert.Equal("mission-317", Content.GetMission("mission-325").Requirements.PrerequisiteId);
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
        var witch = Content.GetMonster("monster-7");

        Assert.Equal(("魔女", 257, 5), (witch.Name, witch.HealthPoints, witch.Element));
        Assert.Contains(new DropEntry("item-464", 585), witch.Drops);
        Assert.Equal(
            [new EncounterRow(2, 2, "monster-7", 1, 1), new EncounterRow(2, 4, "monster-7", 1, 1)],
            Content.AllEncounters.Where(row => row.MonsterId == "monster-7"));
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
        Assert.Equal(60, Content.GetMonster("monster-7").Spirit);
    }

    [Fact]
    public void Monsters_ZeroStatRecordsAreNpcs()
    {
        using var source = JsonDocument.Parse(
            File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data/monsters.json")));
        var zeroStats = source.RootElement.EnumerateArray()
            .Where(monster => monster.GetProperty("level").GetInt32() < 1 || monster.GetProperty("hp").GetInt32() < 1)
            .Select(monster => monster.GetProperty("id").GetInt32())
            .ToList();

        Assert.Equal(28, zeroStats.Count);
        Assert.All(zeroStats.Where(id => id != 324 && !RemovedMonsters.Contains($"monster-{id}")), id => Assert.True(Content.GetMonster($"monster-{id}").Npc));
        Assert.DoesNotContain(Content.AllMonsters, monster => !monster.Npc && monster.HealthPoints < 1);
    }

    private static (string SkillId, int Level, int Rate) Row(EquippedSkill skill) =>
        (skill.Skill.Id, skill.Level, skill.Skill.LevelAt(skill.Level).Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent);

    // 已匯入的怪物原版共 576 格，8 格是同一隻怪重複的技能
    [Fact]
    public void Import_MonsterSkills_MatchOriginal()
    {
        Assert.Equal(("skill-107", 3, 11), Row(Assert.Single(Content.GetMonster("monster-7").Skills)));
        // 魔盾-水 原版寫 Lv2，本作只有 1 級
        Assert.Equal(("skill-198", 1, 11), Row(Assert.Single(Content.GetMonster("monster-137").Skills)));
        Assert.Equal(("skill-235", 1, 7), Row(Assert.Single(Content.GetMonster("monster-114").Skills)));
        Assert.Equal(("skill-1", 3, 17), Row(Assert.Single(Content.GetMonster("monster-190").Skills, skill => skill.Skill.Name == "爆氣")));
        Assert.Contains("| 190 | 怒神像 | 技能 爆氣 Lv1 rate 12", Gaps);
        // 移除的 monster-473、monster-475、monster-476、monster-483、monster-485、monster-490 原本各有 3 招，monster-479、monster-480、monster-481 各有 3、3、2 招
        // 中央大陸怪物重做移出的任務怪共 1 招；移除的舊一般怪共 117 招
        Assert.Equal(664 - 3 - 3 - 3 - 3 - 3 - 3 - 3 - 3 - 2 - 1 - 117, ImportedMonsters.Sum(monster => monster.Skills.Count));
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
        Assert.Matches(@"\| 426 \| 魔王史萊姆 \| 掉落 2277", Gaps);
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

        Assert.Equal((ItemCategory.Key, 17, 86400), (caveKey.Category, caveKey.Key!.PlaceId, caveKey.Key.Seconds));
        Assert.DoesNotContain(Content.AllItems, item => item.Id == "abandoned-cave-key");
    }

    [Fact]
    public void Missions_KeepOriginalGoals()
    {
        var fishingNet = Content.GetMission("mission-1");
        var mile = Content.GetMission("mission-2");

        Assert.Equal(("漁人碼頭村長 周漁民", "製作漁網", 20), (fishingNet.Giver, fishingNet.Title, fishingNet.Level));
        Assert.Equal([new ItemQuantity("item-331", 1)], fishingNet.Deliver);
        Assert.Equal([new ItemQuantity("item-342", 1)], fishingNet.Rewards.Items);
        Assert.Equal((new KillTarget("monster-212", 1), "mission-1", 4), (mile.Kills[0], mile.Requirements.PrerequisiteId!, mile.PlaceId!.Value));
        Assert.Equal("mission-2", Content.GetMonster("monster-212").MissionId);
    }

    [Fact]
    public void Missions_DropReferencesToExcludedRecords()
    {
        var petCapture = Content.GetMission("mission-223");

        Assert.All(petCapture.DailyRewards, reward => Assert.DoesNotContain(reward.Items, item => item.ItemId == "item-1422"));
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

    // 每種內容匯入的筆數 = 原版筆數 − gaps.md 該節「沒有匯入的紀錄」的列數（技能以名稱分組，一個技能多列）
    [Theory]
    [InlineData("道具", "items.json")]
    [InlineData("怪物", "monsters.json")]
    [InlineData("技能", "skills.json")]
    [InlineData("任務", "missions.json")]
    [InlineData("配方", "recipes.json")]
    [InlineData("勳章所", "honour-shop.json")]
    public void Imported_CountsMatchSourceMinusGaps(string section, string sourceFile)
    {
        using var source = JsonDocument.Parse(
            File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data", sourceFile)));
        var records = source.RootElement.EnumerateArray().ToList();
        var sourceCount = section == "技能"
            ? records.Select(record => record.GetProperty("name").GetString()).Distinct().Count()
            : records.Count;
        var imported = section switch
        {
            "道具" => Content.AllItems.Count(item => !CustomContent.IsCustom(item.Id)),
            "怪物" => ImportedMonsters.Count() + RemovedMonsters.Length,
            "技能" => CustomContent.ImportedSkills(Content).Count() + RemovedSkills.Length,
            "任務" => Content.AllMissions.Count + RemovedMissions.Length,
            "配方" => Content.AllRecipes.Count,
            _ => Content.HonourShop.Count(exchange => !CustomContent.IsCustom(exchange.Id)),
        };

        Assert.Equal(sourceCount - ExcludedRows(section), imported);
    }

    // 從原版匯入的怪物；中央大陸重做的怪物沒有原版紀錄可以對照
    private static IEnumerable<MonsterDefinition> ImportedMonsters => Content.AllMonsters.Where(monster => !CustomContent.IsRedesignedMonster(monster.Id));

    private static int ExcludedRows(string section)
    {
        var start = Gaps.IndexOf($"\n## {section}\n", StringComparison.Ordinal);
        var end = Gaps.IndexOf("\n## ", start + 1, StringComparison.Ordinal);
        var body = Gaps[start..(end < 0 ? Gaps.Length : end)];
        var excluded = body.IndexOf("### 沒有匯入的紀錄", StringComparison.Ordinal);
        if (excluded < 0)
        {
            return 0;
        }

        var next = body.IndexOf("\n### ", excluded + 1, StringComparison.Ordinal);
        return body[excluded..(next < 0 ? body.Length : next)].Split('\n').Count(line => line.StartsWith("| ") && char.IsDigit(line[2]));
    }
}
