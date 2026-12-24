using EndlessBattle.Api.Endpoints;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 magic-kingdom-monsters：魔法王國四個地點重做的怪物與怪物專用技能（正式內容）
public class MagicKingdomMonstersTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly string Gaps = File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/gaps.md"));

    private static readonly IReadOnlyList<string> SkillIds = [.. Enumerable.Range(1012, 19).Select(number => $"skill-{number}")];

    // design「怪物專用技能：19 招新的，重用 2 招」：正式內容的怪物還沒用過的五種寫法，先確認載入檢查接受（戰鬥裡的行為在 MagicKingdomSkillsBattleTests）
    [Fact]
    public void SkillsWithNewPartCombinations_Load()
    {
        Assert.Equal(1, Content.GetSkill("skill-1015").LevelAt(1).StrikeDelayRounds);

        var poison = Assert.IsType<DamageOverTimeEffect>(Assert.Single(Assert.Single(Content.GetSkill("skill-1016").LevelAt(1).Strikes).OnHit));
        Assert.Equal((4, new DamageOverTimeLayers(1, 5)), (poison.Rounds, poison.Layers));

        Assert.Equal([new StrikeModifier(StrikeModifierKind.IgnoreArmor, 30, Amount: null, Chance: null)],
            Assert.Single(Content.GetSkill("skill-1026").LevelAt(1).Strikes).Modifiers);

        Assert.Equal([new StunEffect(25, Rounds: 1)], Assert.Single(Content.GetSkill("skill-1030").LevelAt(1).Strikes).OnHit);

        Assert.Equal([new ReduceSkillPointsEffect(15, PercentOfMaximum: null, Rounds: 0)], Content.GetSkill("skill-1023").LevelAt(1).Effects);
    }

    // 規格「the 19 skills」「parts of each skill」「descriptions」：每招 5 級、主動、出手前、金額 0、機率 100、消耗 SP，每一級只有零件的值不同
    [Fact]
    public void Skills_MatchTheSpecTables()
    {
        var rows = MagicKingdomTables.Skills.Split('\n').Select(line => line.Split(" | ")).ToList();

        Assert.Equal(SkillIds, rows.Select(row => row[0]));
        Assert.All(rows, row =>
        {
            var skill = Content.GetSkill(row[0]);
            var (role, cooldown, skillPoints, hitPointsBelow, delay) = (Enum.Parse<SkillRole>(row[2]), int.Parse(row[3]), int.Parse(row[4]), int.Parse(row[5]), int.Parse(row[6]));

            Assert.Equal((row[1], SkillType.Active, SkillTiming.BeforeAttack, role, 5, row[9], (SkillPrerequisite?)null),
                (skill.Name, skill.Type, skill.Timing, skill.Role, skill.MaxLevel, skill.Description, skill.Prerequisite));
            List<SkillCondition> conditions = hitPointsBelow == 0
                ? [new(SkillConditionKind.Chance, 100)]
                : [new(SkillConditionKind.HitPointsBelow, hitPointsBelow), new(SkillConditionKind.Chance, 100)];
            Assert.All(skill.Levels, level =>
            {
                Assert.Equal((0L, cooldown, delay == 0 ? null : (int?)delay), (level.Money, level.Cooldown, level.StrikeDelayRounds));
                Assert.Equal(conditions, level.Conditions);
                Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
                Assert.Equal(role == SkillRole.Attack ? (1, 0) : (0, 1), (level.Strikes.Count, level.Effects.Count));
            });
            Assert.Equal(row[8].Split(' ').Select(value => string.Format(row[7], value)), skill.Levels.Select(SkillPartText.Of));
        });
    }

    // 規格「No job teaches them」
    [Fact]
    public void Skills_AreTaughtByNoJob()
    {
        Assert.All(Content.AllJobs, job => Assert.DoesNotContain(Content.SkillsOf(job.Id), skill => SkillIds.Contains(skill.Id)));
        Assert.All(Content.AllJobs, job => Assert.DoesNotContain(job.MasterySkillId, SkillIds));
        Assert.All(SkillIds, skillId => Content.GetSkill(skillId));
    }

    // design「編號：怪物 monster-1044～1083、技能 skill-1012～1030」：編號像原版紀錄，所以逐一核對 gaps.md「保留的自訂內容」有列出來
    [Fact]
    public void Skills_AreListedAsKeptCustomContent()
    {
        var kept = Gaps[Gaps.IndexOf("## 保留的自訂內容", StringComparison.Ordinal)..];

        Assert.All(SkillIds, skillId => Assert.Contains($"`{skillId}`", kept));
    }

    // 規格「No mission is left」「records that are gone」：任務、任務怪、NPC、帶任務前置的配方都不在正式內容，另外抽查幾筆的編號
    [Fact]
    public void OfficialContent_HasNoMission()
    {
        Assert.Empty(Content.AllMissions);
        Assert.DoesNotContain(Content.AllMonsters, monster => monster.MissionId is not null || monster.Npc);
        Assert.DoesNotContain(Content.AllRecipes, recipe => recipe.RequiredMissionId is not null);
        Assert.Equal(193 - 23, Content.AllRecipes.Count);
        Assert.DoesNotContain(Content.AllMonsters, monster => monster.Id is "monster-253" or "monster-268");
        Assert.DoesNotContain(Content.AllRecipes, recipe => recipe.Id == "recipe-174");
    }

    // 規格「The mission board is empty」
    [Theory]
    [InlineData(1)]
    [InlineData(50)]
    [InlineData(6000)]
    public void MissionBoard_IsEmptyWithTheOfficialContent(int level)
    {
        var now = new DateTimeOffset(2026, 12, 24, 3, 0, 0, TimeSpan.Zero);
        var hero = TestCharacters.Default(1, "測試者", 1, 1, now) with { JobId = "job-6", Level = level };

        var response = MissionEndpoints.ToResponse(MissionBoard.Build(hero, Content.AllMissions, [], new Dictionary<string, int>(), now), Content);

        Assert.Empty(response.Available.Concat(response.Active).Concat(response.Completed));
        Assert.Null(response.FirstDailyLevel);
    }

    public static TheoryData<int> Places => [.. MagicKingdomTables.Places.Keys];

    private static string[] Lines(string table) => table.Split('\n');

    private static List<MonsterDefinition> RedesignedMonstersOf(int placeId)
    {
        var ids = Lines(MagicKingdomTables.Places[placeId].Values).Select(line => line.Split(' ')[0]).ToHashSet();
        return [.. Content.AllMonsters.Where(monster => ids.Contains(monster.Id))];
    }

    private static string Written(int? value) => value?.ToString() ?? "—";

    // 規格「the 40 monsters」「values」：沒寫的戰鬥值（含穩定度、穿甲、可否孵化）都由程式算；一般怪不寫稀有度
    [Theory]
    [MemberData(nameof(Places))]
    public void Monsters_HaveTheSpecValues(int placeId)
    {
        var monsters = RedesignedMonstersOf(placeId);

        Assert.Equal(Lines(MagicKingdomTables.Places[placeId].Values), monsters.Select(monster => string.Join(' ',
            monster.Id, monster.Name, monster.Element, monster.HealthPoints, monster.ManaPoints, monster.Attack, monster.MagicAttack,
            monster.Defense, monster.MagicDefense, monster.Strength, monster.Intelligence, monster.Agility, monster.Spirit,
            Written(monster.Hit), Written(monster.Evasion), Written(monster.PhysicalCritical), monster.Meet, monster.Experience, monster.Money)));
        Assert.All(monsters, monster =>
        {
            Assert.Equal((null, false, null), (monster.MissionId, monster.Npc, monster.StatedHatchable));
            Assert.All([
                monster.MagicCritical, monster.PhysicalCriticalResistance, monster.MagicCriticalResistance,
                monster.MagicResistance, monster.StatusResistance, monster.Stability, monster.ArmorPenetration], Assert.Null);
        });
    }

    // 規格「the 58 rows」：新怪物的遭遇列只有這些，別的地點沒有
    [Theory]
    [MemberData(nameof(Places))]
    public void EncounterRows_MatchTheSpecTable(int placeId)
    {
        var ids = RedesignedMonstersOf(placeId).Select(monster => monster.Id).ToHashSet();
        var rows = Content.AllEncounters.Where(row => ids.Contains(row.MonsterId)).ToList();

        Assert.All(rows, row => Assert.Equal(placeId, row.PlaceId));
        Assert.Equal(
            Lines(MagicKingdomTables.Places[placeId].Encounters),
            rows.OrderBy(row => row.SubPlace).ThenBy(row => row.MonsterId, StringComparer.Ordinal)
                .Select(row => $"{row.SubPlace} {row.MinimumLevel}-{row.MaximumLevel} {row.MonsterId}"));
    }

    // 規格「the 24 rows」：其他新怪物沒有技能
    [Theory]
    [MemberData(nameof(Places))]
    public void MonsterSkillRows_MatchTheSpecTable(int placeId) =>
        Assert.Equal(
            Lines(MagicKingdomTables.Places[placeId].Skills),
            RedesignedMonstersOf(placeId).SelectMany(monster => monster.Skills.Select(skill =>
                $"{monster.Id} {skill.Skill.Id} {skill.Level} {skill.Skill.LevelAt(skill.Level).Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent}")));

    // 規格「levels used」：內容寫第 1 級，怪物每 10 級用高一級，到技能的最高級為止
    [Theory]
    [InlineData("monster-1044", 21, "skill-1012", 3)]
    [InlineData("monster-1073", 35, "skill-1027", 4)]
    [InlineData("monster-1067", 32, "skill-1006", 3)]
    public void MonsterSkillLevel_FollowsTheMonsterLevel(string monsterId, int monsterLevel, string skillId, int skillLevel)
    {
        Assert.Contains(Content.AllEncounters, row => row.MonsterId == monsterId && row.MinimumLevel <= monsterLevel && monsterLevel <= row.MaximumLevel);
        var skill = Assert.Single(Content.GetMonster(monsterId).AtLevel(monsterLevel).Skills);

        Assert.Equal((skillId, skillLevel), (skill.Skill.Id, skill.Level));
    }

    // 規格「Rarity and hatching」「drops of the rare monsters」：稀有怪沿用同地點原本稀有怪的非裝備掉落，一般怪沒有自己的掉落
    [Theory]
    [MemberData(nameof(Places))]
    public void RareMonsters_CarryTheirDrops(int placeId)
    {
        var table = MagicKingdomTables.Places[placeId];
        var monsters = RedesignedMonstersOf(placeId);
        var rare = Assert.Single(monsters, monster => monster.StatedRarity is not null);

        Assert.Equal((table.RareMonster, MonsterRarity.Rare, 85, true), (rare.Id, rare.Rarity, rare.Meet, rare.Hatchable));
        Assert.Equal(Lines(table.Drops), rare.Drops.Select(drop => $"{drop.ItemId}:{drop.Topr}"));
        Assert.All(monsters.Where(monster => monster != rare), monster =>
        {
            Assert.Equal((MonsterRarity.Common, 0, true), (monster.Rarity, monster.Meet, monster.Hatchable));
            Assert.Empty(monster.Drops);
        });
    }

    // 規格「Recommended levels」
    [Theory]
    [MemberData(nameof(Places))]
    public void RecommendedLevels_MatchTheSpec(int placeId)
    {
        var recommended = Content.GetPlace(placeId).Recommended;

        Assert.Equal(MagicKingdomTables.Places[placeId].RecommendedLevels, $"{recommended.Minimum}-{recommended.Maximum}");
    }

    // 規格 wog-content-import「The magic kingdom monsters are listed as kept custom content」
    [Theory]
    [MemberData(nameof(Places))]
    public void RedesignedMonsters_AreListedAsKeptCustomContent(int placeId)
    {
        var kept = Gaps[Gaps.IndexOf("## 保留的自訂內容", StringComparison.Ordinal)..];

        Assert.All(RedesignedMonstersOf(placeId), monster => Assert.Contains($"`{monster.Id}`", kept));
    }

    // 規格「removed ordinary monsters」：依地點分行（試鍊洞窟、幻獸森林、天空之城、最果之島）
    public static readonly string[] RemovedOrdinaryMonsterIds =
        [.. new[] { 7, 8, 12, 18, 19, 20, 21, 63, 64, 101, 104, 140,
            113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 124, 125, 126, 127, 193, 255, 292, 332,
            160, 161, 162, 163, 164, 181, 182, 183, 194, 195, 470, 471, 472, 474, 482, 484,
            237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 269, 294, 333, 407, 409 }.Select(number => $"monster-{number}")];

    // 移除前（184f5f1a）的舊一般怪與掉落；MovedToRare 是掉落改由新稀有怪帶的那幾隻
    private static readonly Dictionary<int, OldPlace> OldPlaces = OldPlace.Load("MagicKingdomOldDrops.json");

    public static TheoryData<int> RedonePlaces => [.. OldPlaces.Keys];

    private static bool IsNotEquipment(string itemId) => !EquipmentDropsTests.IsEquipment(itemId);

    // 規格「Roster」：地點自己的遭遇列裡只有重做的這些怪
    [Theory]
    [MemberData(nameof(RedonePlaces))]
    public void OrdinaryMonstersOfThePlace_AreOnlyTheRedesignedOnes(int placeId)
    {
        var met = Content.AllEncounters.Where(row => row.PlaceId == placeId).Select(row => row.MonsterId).ToHashSet();

        Assert.Equal(10, met.Count);
        Assert.Equal(RedesignedMonstersOf(placeId).Select(monster => monster.Id), Content.AllMonsters.Select(monster => monster.Id).Where(met.Contains));
    }

    // 規格「Place drop tables of the magic kingdom carry the old drops that are not equipment」：
    // 地區蛋之後整串和公式算出的相同（道具照首次出現的順序，掉落改由稀有怪帶的那幾隻不算）
    [Theory]
    [InlineData(2, 11)]
    [InlineData(8, 17)]
    [InlineData(12, 14)]
    [InlineData(15, 19)]
    public void PlaceDrops_FollowTheMergeFormula(int placeId, int monsterCount)
    {
        Assert.Equal(monsterCount, OldPlaces[placeId].Merged.Length);
        Assert.Equal(OldPlaces[placeId].MergedDrops(IsNotEquipment), Content.GetPlace(placeId).Drops.Skip(1));
    }

    // 規格「place drop tables」：地區蛋仍在第一項，後面是併進來的舊掉落
    [Theory]
    [InlineData(2, 12, "item-464:6435", "item-1913:4620", "item-184:891", 0.00411)]
    [InlineData(8, 18, "item-1223:3230", "item-1195:3230", "item-1913:7140", 0.00434)]
    [InlineData(12, 11, "item-1903:5880", "item-1913:5880", "item-3306:420", 0.00418)]
    [InlineData(15, 31, "item-1254:24700", "item-475:3040", "bag-expansion-ticket:7030", 0.00581)]
    public void PlaceDrops_CarryTheOldDrops(int placeId, int entries, string first, string second, string last, double chance)
    {
        var drops = Content.GetPlace(placeId).Drops;
        var merged = drops.Skip(1).Select(drop => $"{drop.ItemId}:{drop.Topr}").ToList();

        Assert.Equal(new DropEntry($"region-egg-{placeId}", 112), drops[0]);
        Assert.Equal((entries, first, second, last), (merged.Count, merged[0], merged[1], merged[^1]));
        Assert.Equal(drops.Count, drops.Select(drop => drop.ItemId).Distinct().Count());
        Assert.Equal(chance, Math.Round(drops.Skip(1).Sum(drop => 1.0 / drop.Topr), 5));
    }

    // 規格「Every old drop that is not equipment still has a source in its place」：移除的怪在各地點掉過的非裝備道具都還有來源
    [Fact]
    public void EveryOldNonEquipmentDrop_StillHasASourceInItsPlace()
    {
        Assert.Equal(RemovedOrdinaryMonsterIds.Order(), OldPlaces.Values.SelectMany(place => place.All).Select(monster => monster.Id).Order());
        Assert.All(OldPlaces, entry =>
        {
            var rare = Content.GetMonster(MagicKingdomTables.Places[entry.Key].RareMonster);
            var sources = Content.GetPlace(entry.Key).Drops.Concat(rare.Drops).Select(drop => drop.ItemId).ToHashSet();
            Assert.Empty(entry.Value.All.SelectMany(monster => monster.DropsWhere(IsNotEquipment)).Select(drop => drop.ItemId).Except(sources));
        });
    }

    // 規格「The old ordinary monsters are gone」：任何一個內容檔（怪物、遭遇列、技能列、掉落、解放任務）都沒有它們的編號
    [Fact]
    public void OldOrdinaryMonsters_AreGoneEverywhere()
    {
        Assert.Equal(66, RemovedOrdinaryMonsterIds.Distinct().Count());
        foreach (var file in Directory.GetFiles(Path.Combine(BackendPaths.BackendDirectory, "content"), "*.json"))
        {
            var text = File.ReadAllText(file);
            Assert.All(RemovedOrdinaryMonsterIds, id => Assert.DoesNotContain($"\"{id}\"", text, StringComparison.Ordinal));
        }
    }

    // 規格「Rows by sub-place」：58 列都在自己的地點，每一隻都遇得到
    [Fact]
    public void RedesignedMonsters_AreMetOnlyInTheirPlace()
    {
        var places = MagicKingdomTables.Places.Keys
            .SelectMany(placeId => RedesignedMonstersOf(placeId).Select(monster => (monster.Id, PlaceId: placeId))).ToDictionary(entry => entry.Id, entry => entry.PlaceId);
        var rows = Content.AllEncounters.Where(row => places.ContainsKey(row.MonsterId)).ToList();

        Assert.Equal(58, rows.Count);
        Assert.All(rows, row => Assert.Equal(places[row.MonsterId], row.PlaceId));
        Assert.Equal(places.Keys.Order(StringComparer.Ordinal), rows.Select(row => row.MonsterId).Distinct().Order(StringComparer.Ordinal));
    }

    // 規格「No global row」：不死小白連同唯一的全域列移除；地點 0 的規則由測試內容的測試守著
    [Fact]
    public void OfficialContent_HasNoGlobalMonster()
    {
        Assert.DoesNotContain(Content.AllMonsters, monster => monster.Id == "monster-192");
        Assert.DoesNotContain(Content.AllEncounters, row => row.PlaceId == MonsterPool.GlobalPlaceId);
    }

    // 規格「Only the place's own monsters are met」：中央平原香茅綠地、沒有進行中的任務
    [Fact]
    public void OnlyThePlacesOwnMonstersAreMet()
    {
        var now = new DateTimeOffset(2026, 12, 24, 0, 0, 0, TimeSpan.Zero);
        var strong = new EquipmentBonus(StatBonus.Zero with { Attack = 100_000, Defense = 100_000 });
        var character = TestCharacters.Default(accountId: 1, "勇者", 1, null, now) with { PlaceId = 1, SubPlace = 1, NextLevelExperience = 1_000_000_000 };

        var random = new SeededRandom(1);

        var met = Enumerable.Range(0, 200).SelectMany(_ => AdventureSimulator.Encounter(
                character, TestJobs.Warrior, [], Content.EncountersOf(1), Content.GetItem, [], now, random, proficiency: 0, masterySkillName: null, strong).Events)
            .OfType<EncounterEvent>().Select(encounter => encounter.MonsterId).ToList();

        Assert.Equal(200, met.Count);
        Assert.Equal(["monster-1001", "monster-1002", "monster-1003", "monster-1004"], met.Distinct().Order(StringComparer.Ordinal));
    }

    // 規格 magic-kingdom-monsters：和 2026-12-23 動工前的數字相差多少
    [Fact]
    public void Totals_ChangeByTheExpectedDifferences()
    {
        // 任務、怪物、遭遇列、怪物技能列、配方、技能
        Assert.Equal(
            (275 - 275, 402 - 88 + 40 - 67, 706 - 140 + 58 - 148, 532 - 132 + 24 - 114, 193 - 23, 138 + 19),
            (Content.AllMissions.Count, Content.AllMonsters.Count, Content.AllEncounters.Count,
                Content.AllMonsters.Sum(monster => monster.Skills.Count), Content.AllRecipes.Count, Content.AllSkills.Count));
    }
}
