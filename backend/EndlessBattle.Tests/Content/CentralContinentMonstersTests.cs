using System.Text.Json;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 central-continent-monsters：中央大陸四個地點重做的怪物與怪物專用技能（正式內容）
public class CentralContinentMonstersTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    // 規格「removed ordinary monsters」：依地點分行（中央平原、黑暗沼澤）
    public static readonly string[] RemovedOrdinaryMonsterIds =
        [.. new[] { 1, 2, 3, 4, 5, 6, 9, 11, 14, 47, 48, 49, 50, 51, 100, 138, 226,
            15, 16, 17, 22, 23, 24, 25, 26, 27, 30, 31, 60, 61, 62, 102, 103, 105, 139,
            79, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 111, 112, 128, 286, 291, 400, 403, 406,
            166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 219, 254, 267, 339, 401, 404, 408 }.Select(number => $"monster-{number}")];

    private static readonly string Gaps = File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/gaps.md"));

    // design「Risks」：出手命中後附帶不疊層的持續傷害、照最大 HP 百分比回復 HP，正式內容原本沒有先例，先確認載入檢查接受
    [Fact]
    public void SkillsWithNewPartCombinations_Load()
    {
        var bite = Assert.Single(Content.GetSkill("skill-1001").LevelAt(1).Strikes);
        var poison = Assert.IsType<DamageOverTimeEffect>(Assert.Single(bite.OnHit));
        Assert.Equal([new SkillScaling(SkillScalingBasis.PhysicalDamage, 0.2)], poison.Scaling);
        Assert.Equal((3, (DamageOverTimeLayers?)null), (poison.Rounds, poison.Layers));

        var heal = Assert.IsType<RestoreEffect>(Assert.Single(Content.GetSkill("skill-1010").LevelAt(1).Effects));
        Assert.Equal((SkillResource.HitPoints, (double?)15, (double?)null), (heal.Resource, heal.PercentOfMaximum, heal.PercentOfDamage));
    }

    // 規格「attack skills by level」「support skills by level」「descriptions」：每招 3 級、主動、出手前、金額 0、機率 100、消耗 SP、冷卻每一級相同
    [Theory]
    [InlineData("skill-1001", "毒牙", SkillRole.Attack, 6, 4, 0, "帶毒的一咬，毒會在體內留上一陣子。",
        "PhysicalDamage Physical 100%×1 on hit DamageOverTime PhysicalDamage×0.2 3 rounds",
        "PhysicalDamage Physical 100%×1 on hit DamageOverTime PhysicalDamage×0.25 3 rounds",
        "PhysicalDamage Physical 100%×1 on hit DamageOverTime PhysicalDamage×0.3 3 rounds")]
    [InlineData("skill-1002", "毒沫", SkillRole.Attack, 6, 4, 0, "吐出一口毒沫，沾上的地方隱隱作痛。",
        "MagicDamage Magic 100%×1 on hit DamageOverTime MagicDamage×0.2 3 rounds",
        "MagicDamage Magic 100%×1 on hit DamageOverTime MagicDamage×0.25 3 rounds",
        "MagicDamage Magic 100%×1 on hit DamageOverTime MagicDamage×0.3 3 rounds")]
    [InlineData("skill-1003", "迷霧低語", SkillRole.Support, 8, 6, 0, "霧裡傳來低語，讓人分不清方向。",
        "Opponent HitRating -20% 3 rounds", "Opponent HitRating -25% 3 rounds", "Opponent HitRating -30% 3 rounds")]
    [InlineData("skill-1004", "腐藤再生", SkillRole.Support, 5, 5, 80, "斷掉的藤蔓又慢慢長了回來。",
        "RestoreOverTime HitPoints Spirit×0.4 3 rounds", "RestoreOverTime HitPoints Spirit×0.5 3 rounds", "RestoreOverTime HitPoints Spirit×0.6 3 rounds")]
    [InlineData("skill-1005", "祭火之舞", SkillRole.Support, 10, 6, 0, "繞著祭火起舞，火勢越燒越旺。",
        "Caster MagicDamage 20% 3 rounds", "Caster MagicDamage 25% 3 rounds", "Caster MagicDamage 30% 3 rounds")]
    [InlineData("skill-1006", "雙連斬", SkillRole.Attack, 8, 4, 0, "照著教本揮出的連續兩劍。",
        "PhysicalDamage Physical 65%×2", "PhysicalDamage Physical 70%×2", "PhysicalDamage Physical 75%×2")]
    [InlineData("skill-1007", "怨嘆", SkillRole.Support, 10, 6, 0, "一聲長嘆，讓人提不起勁。",
        "Opponent PhysicalDamage -15% 3 rounds, Opponent MagicDamage -15% 3 rounds",
        "Opponent PhysicalDamage -20% 3 rounds, Opponent MagicDamage -20% 3 rounds",
        "Opponent PhysicalDamage -25% 3 rounds, Opponent MagicDamage -25% 3 rounds")]
    [InlineData("skill-1008", "灼熱黏液", SkillRole.Attack, 8, 4, 0, "滾燙的黏液黏在身上，持續灼燒。",
        "MagicDamage Magic 100%×1 on hit DamageOverTime MagicDamage×0.2 3 rounds",
        "MagicDamage Magic 100%×1 on hit DamageOverTime MagicDamage×0.25 3 rounds",
        "MagicDamage Magic 100%×1 on hit DamageOverTime MagicDamage×0.3 3 rounds")]
    [InlineData("skill-1009", "熔岩吐息", SkillRole.Attack, 15, 5, 0, "深吸一口氣，吐出熔岩般的火焰。",
        "MagicDamage Magic 160%×1", "MagicDamage Magic 175%×1", "MagicDamage Magic 190%×1")]
    [InlineData("skill-1010", "晶泉癒合", SkillRole.Support, 12, 5, 60, "泉水流過裂痕，晶體重新癒合。",
        "Restore HitPoints 15% of maximum", "Restore HitPoints 18% of maximum", "Restore HitPoints 21% of maximum")]
    [InlineData("skill-1011", "晶刺", SkillRole.Attack, 15, 4, 0, "地面竄出兩道尖銳的晶柱。",
        "MagicDamage Magic 80%×2", "MagicDamage Magic 85%×2", "MagicDamage Magic 90%×2")]
    public void Skills_MatchTheSpecTables(
        string skillId, string name, SkillRole role, int skillPoints, int cooldown, int hitPointsBelow, string description,
        string levelOne, string levelTwo, string levelThree)
    {
        var skill = Content.GetSkill(skillId);

        Assert.Equal((name, SkillType.Active, SkillTiming.BeforeAttack, role, 3, description, (SkillPrerequisite?)null),
            (skill.Name, skill.Type, skill.Timing, skill.Role, skill.MaxLevel, skill.Description, skill.Prerequisite));
        List<SkillCondition> conditions = hitPointsBelow == 0
            ? [new(SkillConditionKind.Chance, 100)]
            : [new(SkillConditionKind.HitPointsBelow, hitPointsBelow), new(SkillConditionKind.Chance, 100)];
        Assert.All(skill.Levels, level =>
        {
            Assert.Equal((0L, cooldown, (int?)null), (level.Money, level.Cooldown, level.StrikeDelayRounds));
            Assert.Equal(conditions, level.Conditions);
            Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
            Assert.Equal(role == SkillRole.Attack, level.Strikes.Count == 1);
            Assert.All(level.Strikes, strike => Assert.Empty(strike.Modifiers));
        });
        Assert.Equal([levelOne, levelTwo, levelThree], skill.Levels.Select(SkillPartText.Of));
    }

    // 規格「No job teaches them」
    [Fact]
    public void Skills_AreTaughtByNoJob()
    {
        var skillIds = Enumerable.Range(1001, 11).Select(number => $"skill-{number}").ToList();

        Assert.All(Content.AllJobs, job => Assert.DoesNotContain(Content.SkillsOf(job.Id), skill => skillIds.Contains(skill.Id)));
        Assert.All(Content.AllJobs, job => Assert.DoesNotContain(job.MasterySkillId, skillIds));
        Assert.All(skillIds, skillId => Content.GetSkill(skillId));
    }

    // design「編號：怪物 monster-1001～1043、技能 skill-1001～1011」：編號像原版紀錄，所以逐一核對 gaps.md「保留的自訂內容」有列出來
    [Fact]
    public void RedesignedMonstersAndSkills_AreListedAsKeptCustomContent()
    {
        var kept = Gaps[Gaps.IndexOf("## 保留的自訂內容", StringComparison.Ordinal)..];

        Assert.All(Enumerable.Range(1001, 11), number => Assert.Contains($"`skill-{number}`", kept));
        var redesigned = Content.AllMonsters.Where(monster => CustomContent.IsRedesignedMonster(monster.Id)).ToList();
        Assert.Equal(43, redesigned.Count);
        Assert.All(redesigned, monster => Assert.Contains($"`{monster.Id}`", kept));
    }

    public static TheoryData<int> Places => [.. CentralContinentTables.Places.Keys];

    private static string[] Lines(string table) => table.Split('\n');

    private static List<MonsterDefinition> RedesignedMonstersOf(int placeId)
    {
        var ids = Lines(CentralContinentTables.Places[placeId].Values).Select(line => line.Split(' ')[0]).ToHashSet();
        return [.. Content.AllMonsters.Where(monster => ids.Contains(monster.Id))];
    }

    private static string Written(int? value) => value?.ToString() ?? "—";

    // 規格「the 43 monsters」「values」：沒寫的戰鬥值（含穩定度、穿甲、可否孵化）都由程式算；一般怪不寫稀有度
    [Theory]
    [MemberData(nameof(Places))]
    public void Monsters_HaveTheSpecValues(int placeId)
    {
        var monsters = RedesignedMonstersOf(placeId);

        Assert.Equal(Lines(CentralContinentTables.Places[placeId].Values), monsters.Select(monster => string.Join(' ',
            monster.Id, monster.Name, monster.Element, monster.HealthPoints, monster.ManaPoints, monster.Attack, monster.MagicAttack,
            monster.Defense, monster.MagicDefense, monster.Strength, monster.Intelligence, monster.Agility, monster.Spirit,
            Written(monster.Evasion), Written(monster.PhysicalCritical), monster.Meet, monster.Experience, monster.Money)));
        Assert.All(monsters, monster =>
        {
            Assert.Equal((null, false, null), (monster.MissionId, monster.Npc, monster.StatedHatchable));
            Assert.All([
                monster.Hit, monster.MagicCritical, monster.PhysicalCriticalResistance, monster.MagicCriticalResistance,
                monster.MagicResistance, monster.StatusResistance, monster.Stability, monster.ArmorPenetration], Assert.Null);
        });
    }

    // 規格「the 62 rows」：新怪物的遭遇列只有這些，別的地點沒有
    [Theory]
    [MemberData(nameof(Places))]
    public void EncounterRows_MatchTheSpecTable(int placeId)
    {
        var ids = RedesignedMonstersOf(placeId).Select(monster => monster.Id).ToHashSet();
        var rows = Content.AllEncounters.Where(row => ids.Contains(row.MonsterId)).ToList();

        Assert.All(rows, row => Assert.Equal(placeId, row.PlaceId));
        Assert.Equal(
            Lines(CentralContinentTables.Places[placeId].Encounters),
            rows.OrderBy(row => row.SubPlace).ThenBy(row => row.MonsterId, StringComparer.Ordinal)
                .Select(row => $"{row.SubPlace} {row.MinimumLevel}-{row.MaximumLevel} {row.MonsterId}"));
    }

    // 規格「the 12 rows」：其他新怪物沒有技能
    [Theory]
    [MemberData(nameof(Places))]
    public void MonsterSkillRows_MatchTheSpecTable(int placeId) =>
        Assert.Equal(
            Lines(CentralContinentTables.Places[placeId].Skills),
            RedesignedMonstersOf(placeId).SelectMany(monster => monster.Skills.Select(skill =>
                $"{monster.Id} {skill.Skill.Id} {skill.Level} {skill.Skill.LevelAt(skill.Level).Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent}")));

    // 規格「levels used」：內容寫第 1 級，怪物 Lv 11 起用第 2 級
    [Theory]
    [InlineData("monster-1012", 7, "skill-1001", 1)]
    [InlineData("monster-1023", 11, "skill-1006", 2)]
    [InlineData("monster-1043", 20, "skill-1011", 2)]
    public void MonsterSkillLevel_FollowsTheMonsterLevel(string monsterId, int monsterLevel, string skillId, int skillLevel)
    {
        Assert.Contains(Content.AllEncounters, row => row.MonsterId == monsterId && row.MinimumLevel <= monsterLevel && monsterLevel <= row.MaximumLevel);
        var skill = Assert.Single(Content.GetMonster(monsterId).AtLevel(monsterLevel).Skills);

        Assert.Equal((skillId, skillLevel), (skill.Skill.Id, skill.Level));
    }

    // 規格「Rarity and hatching」「drops of the rare monsters」：稀有怪沿用同地點原本那隻稀有怪的掉落，一般怪沒有自己的掉落
    [Theory]
    [MemberData(nameof(Places))]
    public void RareMonsters_CarryTheirDrops(int placeId)
    {
        var table = CentralContinentTables.Places[placeId];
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

        Assert.Equal(CentralContinentTables.Places[placeId].RecommendedLevels, $"{recommended.Minimum}-{recommended.Maximum}");
    }

    // 規格「Roster」：地點自己的遭遇列裡只有重做的這些怪；
    // 全域怪不死小白的紀錄與那一列都還在
    [Theory]
    [InlineData(1)]
    [InlineData(3)]
    [InlineData(7)]
    [InlineData(13)]
    public void OrdinaryMonstersOfThePlace_AreOnlyTheRedesignedOnes(int placeId)
    {
        var ordinary = Content.AllEncounters.Where(row => row.PlaceId == placeId).Select(row => row.MonsterId).ToHashSet();

        Assert.Equal(RedesignedMonstersOf(placeId).Select(monster => monster.Id), Content.AllMonsters.Select(monster => monster.Id).Where(ordinary.Contains));
        Assert.Equal("不死小白", Content.GetMonster("monster-192").Name);
        Assert.Equal([new EncounterRow(0, null, "monster-192", 1, 1)], Content.AllEncounters.Where(row => row.MonsterId == "monster-192"));
    }

    // 移除前（7116dc33）的舊一般怪與掉落；MovedToRare 是掉落改由新稀有怪帶的那一隻
    private static readonly Dictionary<int, OldPlace> OldPlaces = OldPlace.Load("CentralContinentOldDrops.json");

    private static bool IsNotEquipment(string itemId) => !EquipmentDropsTests.IsEquipment(itemId);

    // 規格「Place drop tables carry the old drops」：地區蛋之後整串和公式算出的相同（只算非裝備；道具照首次出現的順序，稀有怪帶走的那隻不算）
    [Theory]
    [InlineData(1, 16)]
    [InlineData(3, 17)]
    [InlineData(7, 26)]
    [InlineData(13, 21)]
    public void PlaceDrops_FollowTheMergeFormula(int placeId, int monsterCount)
    {
        Assert.Equal(monsterCount, OldPlaces[placeId].Merged.Length);
        Assert.Equal(OldPlaces[placeId].MergedDrops(IsNotEquipment), Content.GetPlace(placeId).Drops.Skip(1));
    }

    // 規格「place drop tables」：地區蛋仍在第一項，後面是併進來的舊掉落
    [Theory]
    [InlineData(1, 19, "item-204:1440", "item-1893:6720", "item-1883:6720", 0.00569)]
    [InlineData(3, 18, "item-478:10625", "item-468:10251", "item-1863:7140", 0.00373)]
    [InlineData(7, 24, "item-562:12740", "item-1863:3640", "item-1298:5980", 0.00314)]
    [InlineData(13, 34, "item-332:9513", "item-394:18900", "item-1855:17850", 0.00381)]
    public void PlaceDrops_CarryTheOldDrops(int placeId, int entries, string first, string second, string last, double chance)
    {
        var drops = Content.GetPlace(placeId).Drops;
        var merged = drops.Skip(1).Select(drop => $"{drop.ItemId}:{drop.Topr}").ToList();

        Assert.Equal(new DropEntry($"region-egg-{placeId}", 112), drops[0]);
        Assert.Equal((entries, first, second, last), (merged.Count, merged[0], merged[1], merged[^1]));
        Assert.Equal(drops.Count, drops.Select(drop => drop.ItemId).Distinct().Count());
        Assert.Equal(chance, Math.Round(drops.Skip(1).Sum(drop => 1.0 / drop.Topr), 5));
    }

    // 規格「The old ordinary monsters are gone」：任何一個內容檔（怪物、遭遇列、技能列、任務、掉落）都沒有它們的編號
    [Fact]
    public void OldOrdinaryMonsters_AreGoneEverywhere()
    {
        Assert.Equal(84, RemovedOrdinaryMonsterIds.Distinct().Count());
        foreach (var file in Directory.GetFiles(Path.Combine(BackendPaths.BackendDirectory, "content"), "*.json"))
        {
            var text = File.ReadAllText(file);
            Assert.All(RemovedOrdinaryMonsterIds, id => Assert.DoesNotContain($"\"{id}\"", text, StringComparison.Ordinal));
        }
    }

    // 規格「Rows by sub-place」：62 列都在自己的地點，每一隻都遇得到
    [Fact]
    public void RedesignedMonsters_AreMetOnlyInTheirPlace()
    {
        var places = CentralContinentTables.Places.Keys
            .SelectMany(placeId => RedesignedMonstersOf(placeId).Select(monster => (monster.Id, PlaceId: placeId))).ToDictionary(entry => entry.Id, entry => entry.PlaceId);
        var rows = Content.AllEncounters.Where(row => CustomContent.IsRedesignedMonster(row.MonsterId)).ToList();

        Assert.Equal(62, rows.Count);
        Assert.All(rows, row => Assert.Equal(places[row.MonsterId], row.PlaceId));
        Assert.Equal(places.Keys.Order(StringComparer.Ordinal), rows.Select(row => row.MonsterId).Distinct().Order(StringComparer.Ordinal));
    }

    // 規格「Every old drop that is not equipment still has a source in its place」：移除的怪在各地點掉過的非裝備道具（OldPlaces，含掉落改由稀有怪帶的那一隻）
    [Fact]
    public void EveryOldDrop_StillHasASourceInItsPlace()
    {
        var oldMonsters = OldPlaces.ToDictionary(entry => entry.Key, entry => entry.Value.All.ToList());
        var oldDrops = oldMonsters.ToDictionary(entry => entry.Key, entry => entry.Value.SelectMany(monster => monster.DropsWhere(IsNotEquipment)).Select(drop => drop.ItemId).ToHashSet());

        Assert.Equal([1, 3, 7, 13], oldDrops.Keys.Order());
        Assert.Equal(RemovedOrdinaryMonsterIds.Order(), oldMonsters.Values.SelectMany(monsters => monsters).Select(monster => monster.Id).Order());
        Assert.Equal(82, oldDrops.Values.SelectMany(items => items).Distinct().Count());
        Assert.All(oldDrops, entry =>
        {
            var rare = Content.GetMonster(CentralContinentTables.Places[entry.Key].RareMonster);
            var sources = Content.GetPlace(entry.Key).Drops.Concat(rare.Drops).Select(drop => drop.ItemId).ToHashSet();
            Assert.Empty(entry.Value.Except(sources));
        });
    }
}
