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

    private static StatWeights Weights(double strength = 0, double intelligence = 0, double agility = 0, double spirit = 0) =>
        new(strength, intelligence, agility, spirit);

    [Fact]
    public void Job19_HasTheValuesOfTheTable()
    {
        var job = Content.GetJob("job-19");

        Assert.Equal(("咒術師", 2, "job-7", BaseStat.Intelligence, (JobStartingValues?)null), (job.Name, job.Tier, job.ParentId, job.MainStat, job.Starting));
        Assert.Empty(job.StatRequirements);
        Assert.Equal([new ProficiencyRequirement("job-7", 3), new ProficiencyRequirement("job-8", 3)], job.ProficiencyRequirements);
        Assert.Equal(
            new JobGrowth(new StatRange(0, 1), new StatRange(3, 4), new StatRange(2, 3), new StatRange(1, 2), new StatRange(30, 50), new StatRange(8, 13)),
            job.Growth);
        Assert.Equal(new JobDamage(new DamageWeights(0, 1.2, 0.4, 0), 0.5, 1, 70) { NormalAttack = NormalAttack.Magic }, job.Damage);
        Assert.Equal(
            new CombatWeights(
                Hit: Weights(agility: 1),
                Evasion: Weights(agility: 1),
                PhysicalCritical: Weights(agility: 1),
                MagicCritical: Weights(intelligence: 1),
                PhysicalCriticalResistance: Weights(strength: 1),
                MagicCriticalResistance: Weights(spirit: 1),
                MagicResistance: Weights(spirit: 1),
                StatusResistance: Weights(spirit: 1),
                PhysicalArmor: Weights(agility: 0.1),
                MagicArmor: Weights(intelligence: 0.15, spirit: 0.1)),
            job.CombatWeights);
        Assert.Equal(new JobCriticalDamage(150, 140), job.CriticalDamage);
        Assert.Equal([new JobBonus(JobBonusTarget.Intelligence, JobBonusKind.Percent, 10), new JobBonus(JobBonusTarget.Agility, JobBonusKind.Percent, 5)], job.Bonuses);
        Assert.Equal([4000, 6000, 9000, 13000, 18000], job.ProficiencyLevelCosts);
        Assert.Equal(Enumerable.Repeat(new JobBonus(JobBonusTarget.Intelligence, JobBonusKind.Flat, 15), 5), job.ProficiencyLevelBonuses.Select(entry => entry.Bonus));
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
