using System.Text.Json;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 restricted-zone-monsters：禁區的怪物與怪物專用技能在正式內容裡的結構。名單與數值不在這裡釘（以變更的 design 為準）
public class RestrictedZoneStructureTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly IReadOnlyList<string> SkillIds = [.. Enumerable.Range(1065, 23).Select(number => $"skill-{number}")];

    // 每回合必定先出手的「搶先」，唯一的被動技能
    private const string PassiveSkillId = "skill-1077";

    // HP 低於一半才放的「暴走」，唯一多一個條件的技能
    private const string LowHitPointsSkillId = "skill-1067";

    // 規格「The active skills are written the same way」
    [Fact]
    public void Active_skills_are_written_the_same_way()
    {
        Assert.All(SkillIds.Where(id => id != PassiveSkillId), id =>
        {
            var skill = Content.GetSkill(id);
            SkillCondition[] conditions = id == LowHitPointsSkillId
                ? [new(SkillConditionKind.HitPointsBelow, 50), new(SkillConditionKind.Chance, 100)]
                : [new(SkillConditionKind.Chance, 100)];

            Assert.Equal((SkillType.Active, SkillTiming.BeforeAttack, 8), (skill.Type, skill.Timing, skill.MaxLevel));
            Assert.Equal(Enumerable.Range(1, 8), skill.Levels.Select(level => level.Level));
            Assert.All(skill.Levels, level =>
            {
                Assert.Equal((0L, skill.LevelAt(1).Cooldown), (level.Money, level.Cooldown));
                Assert.Equal(conditions, level.Conditions);
                Assert.Equal(SkillCostKind.SkillPoints, Assert.Single(level.Costs).Kind);
                Assert.Equal(skill.LevelAt(1).Costs, level.Costs);
                Assert.Equal(skill.Role == SkillRole.Attack ? (true, false) : (false, true), (level.Strikes.Count > 0, level.Effects.Count > 0));
            });
        });
    }

    // 規格「The passive skill」
    [Fact]
    public void The_passive_skill()
    {
        var skill = Content.GetSkill(PassiveSkillId);
        var level = Assert.Single(skill.Levels);

        Assert.Equal((SkillType.Passive, 0L, 0), (skill.Type, level.Money, level.Cooldown));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
        Assert.Equal([new ActsFirstEffect()], level.Effects);
        Assert.All(
            Content.AllMonsters.SelectMany(monster => monster.Skills).Where(equipped => equipped.Skill.Id == PassiveSkillId),
            equipped => Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], equipped.Skill.LevelAt(1).Conditions));
    }

    // 規格「No job or weapon uses them」
    [Fact]
    public void No_job_or_weapon_uses_them()
    {
        Assert.All(SkillIds, id => Assert.NotNull(Content.GetSkill(id)));
        Assert.All(Content.AllJobs, job => Assert.DoesNotContain(Content.SkillsOf(job.Id), skill => SkillIds.Contains(skill.Id)));
        Assert.All(Content.AllJobs, job => Assert.DoesNotContain(job.MasterySkillId, SkillIds));
        Assert.DoesNotContain(Content.AllItems, item => item.WeaponSkill is { } weaponSkill && SkillIds.Contains(weaponSkill.SkillId));
    }

    // 已換成新怪的地點 → 第一隻的編號、隻數（連號，最後一隻是稀有怪）、最低的怪物等級與地點的建議等級（角色的等級，和怪物的等級無關）
    private static readonly Dictionary<int, (int FirstMonster, int Count, int BaseLevel, LevelRange Recommended)> Redesigned = new()
    {
        [17] = (1174, 10, 37, new(86, 90)),
        [18] = (1184, 10, 38, new(91, 95)),
        [19] = (1194, 10, 39, new(96, 100)),
        [20] = (1204, 8, 40, new(101, 105)),
    };

    public static TheoryData<int> Places => [.. Redesigned.Keys];

    private static IReadOnlyList<string> MonsterIdsOf(int placeId) =>
        [.. Enumerable.Range(Redesigned[placeId].FirstMonster, Redesigned[placeId].Count).Select(number => $"monster-{number}")];

    private static IEnumerable<EncounterRow> RowsOf(int placeId) => Content.AllEncounters.Where(row => row.PlaceId == placeId);

    // 規格「Monsters per place」
    [Theory]
    [MemberData(nameof(Places))]
    public void Monsters_per_place(int placeId)
    {
        var ids = MonsterIdsOf(placeId);

        Assert.Equal(ids, RowsOf(placeId).Select(row => row.MonsterId).Distinct().Order(StringComparer.Ordinal));
        Assert.All(Content.AllEncounters.Where(row => ids.Contains(row.MonsterId)), row => Assert.Equal(placeId, row.PlaceId));
        Assert.All(ids, id => Assert.Equal((null, null), (Content.GetMonster(id).MissionId, Content.GetMonster(id).StatedHatchable)));
    }

    // 規格「One rare monster per place」
    [Theory]
    [MemberData(nameof(Places))]
    public void One_rare_monster_per_place(int placeId)
    {
        var monsters = MonsterIdsOf(placeId).Select(Content.GetMonster).ToList();

        Assert.Equal(MonsterRarity.Rare, monsters[^1].StatedRarity);
        Assert.True(monsters[^1].Meet > 0);
        Assert.All(monsters.SkipLast(1), monster => Assert.Equal((null, 0), (monster.StatedRarity, monster.Meet)));
    }

    // 規格「Levels per sub-place」：分區 k 是基準＋k−1 到基準＋k，相鄰分區重疊一級；沒有分區的地點每隻一列、涵蓋五級
    [Theory]
    [MemberData(nameof(Places))]
    public void Levels_per_sub_place(int placeId)
    {
        var baseLevel = Redesigned[placeId].BaseLevel;
        var rows = RowsOf(placeId).ToList();

        Assert.Equal(Redesigned[placeId].Recommended, Content.GetPlace(placeId).Recommended);
        Assert.Equal(rows.Count, rows.Select(row => (row.SubPlace, row.MonsterId)).Distinct().Count());
        if (!Content.GetPlace(placeId).HasSubPlaces)
        {
            Assert.All(rows, row => Assert.Equal((null, baseLevel, baseLevel + 4), (row.SubPlace, row.MinimumLevel, row.MaximumLevel)));
            return;
        }

        Assert.All(rows, row => Assert.Equal((baseLevel + row.SubPlace!.Value - 1, baseLevel + row.SubPlace.Value), (row.MinimumLevel, row.MaximumLevel)));
        Assert.All(Enumerable.Range(1, 4), subPlace => Assert.True(rows.Count(row => row.SubPlace == subPlace) >= 3, $"分區 {subPlace} 不到三隻"));
    }

    // 規格「Rows of the restricted zone monsters」
    [Theory]
    [MemberData(nameof(Places))]
    public void Rows_of_the_restricted_zone_monsters(int placeId)
    {
        var taught = Content.AllJobs.SelectMany(job => Content.SkillsOf(job.Id)).Select(skill => skill.Id).ToHashSet();
        var skills = MonsterIdsOf(placeId).SelectMany(id => Content.GetMonster(id).Skills).ToList();

        Assert.NotEmpty(skills);
        Assert.All(skills, equipped =>
        {
            Assert.Equal(1, equipped.Level);
            Assert.InRange(equipped.Skill.LevelAt(1).Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent, 1, 100);
            Assert.True(int.Parse(equipped.Skill.Id["skill-".Length..]) >= 1001, equipped.Skill.Id);
            Assert.DoesNotContain(equipped.Skill.Id, taught);
        });
    }

    // 規格「Shape of the drop tables」
    [Theory]
    [MemberData(nameof(Places))]
    public void Shape_of_the_drop_tables(int placeId)
    {
        var drops = Content.GetPlace(placeId).Drops;
        var monsters = MonsterIdsOf(placeId).Select(Content.GetMonster).ToList();

        Assert.Equal(new DropEntry($"region-egg-{placeId}", 112), drops[0]);
        Assert.True(drops.Count > 1);
        Assert.Equal(drops.Count, drops.Select(drop => drop.ItemId).Distinct().Count());
        Assert.DoesNotContain(drops, drop => EquipmentDropsTests.IsEquipment(drop.ItemId));
        Assert.All(monsters.SkipLast(1), monster => Assert.Empty(monster.Drops));
        Assert.NotEmpty(monsters[^1].Drops);
    }

    // 規格「No original monster is left」
    [Fact]
    public void No_original_monster_is_left()
    {
        var monsters = Content.AllMonsters.Select(monster => monster.Id).ToHashSet();
        using var rows = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "monster-skills.json")));

        Assert.All(monsters, id => Assert.True(int.Parse(id["monster-".Length..]) >= 1001, id));
        Assert.Equal(monsters.Order(), Content.AllEncounters.Select(row => row.MonsterId).Distinct().Order());
        Assert.Subset(monsters, rows.RootElement.GetProperty("monsterSkills").EnumerateArray().Select(row => row.GetProperty("monsterId").GetString()!).ToHashSet());
    }

    // 規格 wog-content-import「The restricted zone monsters are listed as kept custom content」
    [Fact]
    public void Monsters_and_skills_are_listed_as_kept_custom_content()
    {
        var gaps = File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "..", "docs/research/wog45/gaps.md"));
        var kept = gaps[gaps.IndexOf("## 保留的自訂內容", StringComparison.Ordinal)..];

        Assert.All(Redesigned.Keys.SelectMany(MonsterIdsOf).Concat(SkillIds), id => Assert.Contains($"`{id}`", kept));
    }

    // 規格「Merged drop rarity」的例子：三隻怪，其中兩隻掉同一種道具（500、1000）→ 3 ÷ 0.003 = 1000
    [Fact]
    public void Merged_drop_rarity()
    {
        static JsonElement[][] Drops(string json) => JsonSerializer.Deserialize<JsonElement[][]>(json)!;
        var place = new OldPlace([new OldMonster("a", Drops("""[["item", 500]]""")), new OldMonster("b", Drops("""[["item", 1000]]""")), new OldMonster("c", [])], []);

        Assert.Equal([new DropEntry("item", 1000)], place.MergedDrops(_ => true));
    }
}
