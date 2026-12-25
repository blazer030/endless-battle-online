using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-hexer-skills「job-19 is 咒術師 and requires 術士 and 盜賊」「蝕骨」
public class HexerJobTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    [Fact]
    public void Job19_IsTheHexer()
    {
        var job = Content.GetJob("job-19");

        Assert.Equal(("咒術師", 2, "job-7", BaseStat.Intelligence, (JobStartingValues?)null), (job.Name, job.Tier, job.ParentId, job.MainStat, job.Starting));
        Assert.Empty(job.StatRequirements);
        Assert.Equal([new ProficiencyRequirement("job-7", 3), new ProficiencyRequirement("job-8", 3)], job.ProficiencyRequirements);
        Assert.Equal("skill-614", job.MasterySkillId);
    }

    // 規格「蝕骨」：被動、輔助、1 級、金額 0、沒有條件與消耗、冷卻 0；一個效果：強化持續傷害、可以暴擊、常駐
    [Fact]
    public void Skill614_IsTheMasterySkill()
    {
        var skill = Content.GetSkill("skill-614");
        var level = Assert.Single(skill.Levels);

        Assert.Equal(("蝕骨", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 1), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal("毒滲進骨頭裡，每一次發作都可能正中要害。", skill.Description);
        Assert.Equal((1, 0L, 0), (level.Level, level.Money, level.Cooldown));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
        Assert.Equal([new DamageOverTimeBoostEffect(null, Critical: true, Rounds: 0)], level.Effects);
    }
}
