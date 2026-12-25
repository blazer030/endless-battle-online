using EndlessBattle.Domain.Skills;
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
}
