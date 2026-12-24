using EndlessBattle.Api.Endpoints;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Skills;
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

    // 規格 magic-kingdom-monsters：和 2026-12-23 動工前的數字相差多少
    [Fact]
    public void Totals_ChangeByTheExpectedDifferences()
    {
        // 任務、怪物、遭遇列、怪物技能列、配方、技能
        Assert.Equal(
            (275 - 275, 402 - 88, 706 - 140, 532 - 132, 193 - 23, 138 + 19),
            (Content.AllMissions.Count, Content.AllMonsters.Count, Content.AllEncounters.Count,
                Content.AllMonsters.Sum(monster => monster.Skills.Count), Content.AllRecipes.Count, Content.AllSkills.Count));
    }
}
