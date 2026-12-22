using System.Numerics;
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

    // 規格「removed records」：直接用到舊怪的 16 個、以它們為前置的 23 個、要交的道具失去來源的 3 個，與只為它們存在的 8 隻任務怪
    public static readonly string[] RemovedMissionIds =
        [.. new[] { 16, 29, 35, 39, 53, 94, 98, 102, 168, 182, 183, 192, 219, 227, 228, 230, 231, 233, 234, 235, 236, 237, 261, 262, 263, 264, 265,
            275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 342, 343, 344, 345 }.Select(number => $"mission-{number}")];

    public static readonly string[] RemovedMissionMonsterIds =
        [.. new[] { 410, 429, 430, 431, 432, 439, 440, 441 }.Select(number => $"monster-{number}")];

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

    private static string Scaled(IEnumerable<SkillScaling> scaling) => string.Join("+", scaling.Select(term => $"{term.Basis}×{term.Ratio}"));

    private static string Part(SkillEffect effect) => effect switch
    {
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds",
        DamageOverTimeEffect overTime => $"DamageOverTime {Scaled(overTime.Scaling)} {overTime.Rounds} rounds" + (overTime.Layers is null ? "" : " layers"),
        RestoreOverTimeEffect overTime => $"RestoreOverTime {overTime.Resource} {Scaled(overTime.Scaling ?? [])} {overTime.Rounds} rounds",
        RestoreEffect restore => $"Restore {restore.Resource} {restore.PercentOfMaximum}% of maximum",
        _ => effect.GetType().Name,
    };

    // 一級的出手與效果：出手寫「來源 傷害種類 百分比×下數」，命中後的效果接在「on hit」後面
    private static string Parts(SkillLevel level) => string.Join(", ",
        level.Strikes.Select(strike => $"{strike.Source} {strike.DamageType} {strike.Percent}%×{strike.Hits}"
            + (strike.OnHit.Count == 0 ? "" : " on hit " + string.Join(" and ", strike.OnHit.Select(Part))))
        .Concat(level.Effects.Select(Part)));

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
        Assert.Equal([levelOne, levelTwo, levelThree], skill.Levels.Select(Parts));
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

    // 規格「Removed missions and mission monsters」「Missions that could no longer be completed are removed too」「The main quest chain stays」
    [Fact]
    public void RemovedMissions_AndTheirMissionMonsters_AreGone()
    {
        Assert.Equal((42, 8), (RemovedMissionIds.Length, RemovedMissionMonsterIds.Length));
        Assert.DoesNotContain(Content.AllMissions, mission => RemovedMissionIds.Contains(mission.Id));
        Assert.DoesNotContain(Content.AllMonsters, monster => RemovedMissionMonsterIds.Contains(monster.Id));
        Assert.DoesNotContain(Content.AllEncounters, row => RemovedMissionMonsterIds.Contains(row.MonsterId));
        Assert.DoesNotContain(Content.AllMissions, mission =>
            RemovedMissionIds.Contains(mission.Requirements.PrerequisiteId) || RemovedMissionIds.Contains(mission.Requirements.ConflictsWith));
        Assert.DoesNotContain(Content.AllMissions, mission => mission.Deliver.Any(item => item.ItemId is "item-418" or "item-505" or "item-419"));
        Assert.Equal(8, Content.AllMissions.Count(mission => mission.Daily));
        Assert.Equal(
            [null, "mission-104", "mission-105", "mission-106", "mission-107", "mission-108", "mission-109", "mission-110"],
            new[] { 104, 105, 106, 107, 108, 109, 110, 201 }.Select(number => Content.GetMission($"mission-{number}").Requirements.PrerequisiteId));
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

    // 規格「Remaining mission monsters are untouched」：任務還在的風神獸，紀錄、遭遇列與技能列和動工前（7116dc33）相同
    [Fact]
    public void RemainingMissionMonster_IsUntouched()
    {
        var monster = Content.GetMonster("monster-283");

        Assert.Equal(("風神獸", "mission-152", 5, 35), (monster.Name, monster.MissionId, monster.Element, monster.Meet));
        Assert.Equal((148_803, 5_850, 5_200, 6_200, 1_800, 1_900),
            (monster.HealthPoints, monster.ManaPoints, monster.Attack, monster.MagicAttack, monster.Defense, monster.MagicDefense));
        Assert.Equal((1_450, 1_160, 4_200, 1_450, 610_218, 1_786),
            (monster.Strength, monster.Intelligence, monster.Agility, monster.Spirit, monster.Experience, monster.Money));
        Assert.Empty(monster.Drops);
        Assert.Equal(["skill-113 3 13", "skill-183 1 13"], monster.Skills.Select(skill =>
            $"{skill.Skill.Id} {skill.Level} {skill.Skill.LevelAt(skill.Level).Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent}"));
        Assert.Equal([new EncounterRow(1, 2, "monster-283", 1, 1)], Content.AllEncounters.Where(row => row.MonsterId == "monster-283"));
    }

    // 規格「Roster」：地點自己的遭遇列裡，不屬於任務的怪只有重做的這些；
    // 全域怪不死小白的紀錄與那一列都還在
    [Theory]
    [InlineData(1)]
    [InlineData(3)]
    [InlineData(7)]
    [InlineData(13)]
    public void OrdinaryMonstersOfThePlace_AreOnlyTheRedesignedOnes(int placeId)
    {
        var ordinary = Content.AllEncounters.Where(row => row.PlaceId == placeId && Content.GetMonster(row.MonsterId).MissionId is null)
            .Select(row => row.MonsterId).ToHashSet();

        Assert.Equal(RedesignedMonstersOf(placeId).Select(monster => monster.Id), Content.AllMonsters.Select(monster => monster.Id).Where(ordinary.Contains));
        Assert.Equal("不死小白", Content.GetMonster("monster-192").Name);
        Assert.Equal([new EncounterRow(0, null, "monster-192", 1, 1)], Content.AllEncounters.Where(row => row.MonsterId == "monster-192"));
    }

    // 移除前的舊一般怪與掉落 [道具, dropRarity]，照 7116dc33 的 monsters.json 順序凍結；MovedToRare 是掉落改由新稀有怪帶的那一隻
    private sealed record OldMonster(string Id, JsonElement[][] Drops);

    private sealed record OldPlace(OldMonster[] Merged, OldMonster MovedToRare);

    private static readonly Dictionary<int, OldPlace> OldPlaces = JsonSerializer.Deserialize<Dictionary<int, OldPlace>>(
        File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "EndlessBattle.Tests/Content/CentralContinentOldDrops.json")),
        JsonSerializerOptions.Web)!;

    private static IEnumerable<(string ItemId, int Rarity)> DropsOf(OldMonster monster) =>
        monster.Drops.Select(drop => (drop[0].GetString()!, drop[1].GetInt32()));

    // N ÷ Σ(1 ÷ dropRarity)，四捨五入（.5 進位）；用整數分數算，不受浮點誤差影響
    private static int MergedRarity(int monsterCount, IReadOnlyCollection<int> rarities)
    {
        var product = rarities.Aggregate(BigInteger.One, (total, rarity) => total * rarity);
        var numerator = monsterCount * product;
        var denominator = rarities.Aggregate(BigInteger.Zero, (total, rarity) => total + (product / rarity));
        return (int)(((2 * numerator) + denominator) / (2 * denominator));
    }

    // 規格「Place drop tables carry the old drops」：地區蛋之後整串和公式算出的相同（道具照首次出現的順序，稀有怪帶走的那隻不算）
    [Theory]
    [InlineData(1, 16)]
    [InlineData(3, 17)]
    [InlineData(7, 26)]
    [InlineData(13, 21)]
    public void PlaceDrops_FollowTheMergeFormula(int placeId, int monsterCount)
    {
        var merged = OldPlaces[placeId].Merged;
        var expected = merged.SelectMany(DropsOf).GroupBy(drop => drop.ItemId)
            .Select(group => new DropEntry(group.Key, MergedRarity(merged.Length, [.. group.Select(drop => drop.Rarity)])));

        Assert.Equal(monsterCount, merged.Length);
        Assert.Equal(expected, Content.GetPlace(placeId).Drops.Skip(1));
    }

    // 規格「place drop tables」：地區蛋仍在第一項，後面是併進來的舊掉落
    [Theory]
    [InlineData(1, 75, "item-204:1440", "item-660:2240", "item-1883:6720", 0.02359)]
    [InlineData(3, 107, "item-478:10625", "item-671:5440", "item-942:11900", 0.01570)]
    [InlineData(7, 100, "item-562:12740", "item-827:11700", "item-1298:5980", 0.00970)]
    [InlineData(13, 68, "item-332:9513", "item-964:5250", "item-1855:17850", 0.00812)]
    public void PlaceDrops_CarryTheOldDrops(int placeId, int entries, string first, string second, string last, double chance)
    {
        var drops = Content.GetPlace(placeId).Drops;
        var merged = drops.Skip(1).Select(drop => $"{drop.ItemId}:{drop.Topr}").ToList();

        Assert.Equal(new DropEntry($"region-egg-{placeId}", 112), drops[0]);
        Assert.Equal((entries, first, second, last), (merged.Count, merged[0], merged[1], merged[^1]));
        Assert.Equal(drops.Count, drops.Select(drop => drop.ItemId).Distinct().Count());
        Assert.Equal(chance, Math.Round(drops.Skip(1).Sum(drop => 1.0 / drop.Topr), 5));
    }

    // 規格「kill targets」：只換擊殺目標；標題、敘述、等級照原版紀錄，前置與報酬不變
    [Theory]
    [InlineData("mission-340", "monster-1001", 5, null, 1500, null)]
    [InlineData("mission-104", "monster-1006", 10, null, 0, "item-224:5")]
    [InlineData("mission-105", "monster-1008", 10, "mission-104", 1500, null)]
    [InlineData("mission-108", "monster-1016", 10, "mission-107", 0, "item-391:1")]
    public void RetargetedMissions_FightTheRedesignedMonsters(
        string missionId, string monsterId, int count, string? prerequisiteId, long money, string? item)
    {
        var mission = Content.GetMission(missionId);
        using var source = JsonDocument.Parse(
            File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/data/missions.json")));
        var original = source.RootElement.EnumerateArray().Single(record => $"mission-{record.GetProperty("id").GetInt32()}" == missionId);

        Assert.Equal([new KillTarget(monsterId, count)], mission.Kills);
        Assert.Equal(0, Content.GetMonster(monsterId).Meet);
        Assert.Equal(
            (original.GetProperty("subject").GetString(), original.GetProperty("body").GetString()!.Trim(), original.GetProperty("level").GetInt32()),
            (mission.Title, mission.Description.Trim(), mission.Level));
        Assert.Equal((prerequisiteId, money), (mission.Requirements.PrerequisiteId, mission.Rewards.Money));
        Assert.Equal(item is null ? [] : [item], mission.Rewards.Items.Select(reward => $"{reward.ItemId}:{reward.Quantity}"));
    }

    // 規格「Missions with a pet reward」
    [Fact]
    public void PetRewardMissions_AreExactlyTwo() =>
        Assert.Equal(["mission-73", "mission-312"], Content.AllMissions.Where(mission => mission.Rewards.Pet is not null).Select(mission => mission.Id));

    // 規格「The central continent has 43 redesigned monsters」「Removed missions and mission monsters」：和 2026-12-22 動工前的數字相差多少
    [Fact]
    public void Totals_ChangeByTheExpectedDifferences()
    {
        var missionMonsters = Content.AllMonsters.Count(monster => monster.MissionId is not null);

        // 任務、任務怪、怪物、一般怪、遭遇列、怪物技能列、技能
        Assert.Equal(
            (317 - 42, 96 - 8, 451 - 49, 355 - 41, 820 - 114, 638 - 106, 127 + 11),
            (Content.AllMissions.Count, missionMonsters, Content.AllMonsters.Count, Content.AllMonsters.Count - missionMonsters,
                Content.AllEncounters.Count, Content.AllMonsters.Sum(monster => monster.Skills.Count), Content.AllSkills.Count));
    }

    // 規格「The old ordinary monsters are gone」：任何一個內容檔（怪物、遭遇列、技能列、任務、掉落、每日池）都沒有它們的編號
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

    // 規格「Every old drop still has a source in its place」：移除的怪在各地點掉過的道具（OldPlaces，含掉落改由稀有怪帶的那一隻）
    [Fact]
    public void EveryOldDrop_StillHasASourceInItsPlace()
    {
        var oldMonsters = OldPlaces.ToDictionary(entry => entry.Key, entry => entry.Value.Merged.Append(entry.Value.MovedToRare).ToList());
        var oldDrops = oldMonsters.ToDictionary(entry => entry.Key, entry => entry.Value.SelectMany(DropsOf).Select(drop => drop.ItemId).ToHashSet());

        Assert.Equal([1, 3, 7, 13], oldDrops.Keys.Order());
        Assert.Equal(RemovedOrdinaryMonsterIds.Order(), oldMonsters.Values.SelectMany(monsters => monsters).Select(monster => monster.Id).Order());
        Assert.Equal(348, oldDrops.Values.SelectMany(items => items).Distinct().Count());
        Assert.All(oldDrops, entry =>
        {
            var rare = Content.GetMonster(CentralContinentTables.Places[entry.Key].RareMonster);
            var sources = Content.GetPlace(entry.Key).Drops.Concat(rare.Drops).Select(drop => drop.ItemId).ToHashSet();
            Assert.Empty(entry.Value.Except(sources));
        });
    }

    private static IEnumerable<string> DailyTargets(MissionDefinition mission) => [.. mission.DailyPets, .. mission.DailyKills.Select(kill => kill.MonsterId)];

    // 規格「central continent monsters in the pools」：重做的怪排在其他地點的怪後面
    [Theory]
    [InlineData("mission-223", 1001, 1010, 1012, 1021, 1)]
    [InlineData("mission-225", 1023, 1032, 0, -1, 1)]
    [InlineData("mission-271", 1012, 1021, 0, -1, 3)]
    [InlineData("mission-273", 1023, 1032, 1034, 1042, 3)]
    public void DailyPools_EndWithTheRedesignedMonsters(string missionId, int first, int last, int nextFirst, int nextLast, int entriesEach)
    {
        var targets = DailyTargets(Content.GetMission(missionId)).ToList();
        var expected = Enumerable.Range(first, last - first + 1).Concat(Enumerable.Range(nextFirst, nextLast - nextFirst + 1))
            .SelectMany(number => Enumerable.Repeat($"monster-{number}", entriesEach)).ToList();

        Assert.Equal(expected, targets.TakeLast(expected.Count));
        Assert.DoesNotContain(targets.SkipLast(expected.Count), CustomContent.IsRedesignedMonster);
    }

    // 規格「Rare monsters are not in the pools」
    [Fact]
    public void RareMonsters_AreNotInTheDailyPools()
    {
        var rare = CentralContinentTables.Places.Values.Select(table => table.RareMonster).ToHashSet();

        Assert.Equal(4, rare.Count);
        Assert.DoesNotContain(Content.AllMissions.Where(mission => mission.Daily).SelectMany(DailyTargets), rare.Contains);
    }
}
