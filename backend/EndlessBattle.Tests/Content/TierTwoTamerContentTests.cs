using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-tamer-skills「job-17 is 馴獸師 and teaches three skills」
public class TierTwoTamerContentTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static StatWeights Weights(double strength = 0, double intelligence = 0, double agility = 0, double spirit = 0) =>
        new(strength, intelligence, agility, spirit);

    // 名稱改成馴獸師、轉職條件是樂手 Lv 3 再盜賊 Lv 3；其他照原本
    [Fact]
    public void Job17_IsTheTamerAndKeepsItsValues()
    {
        var job = Content.GetJob("job-17");

        Assert.Equal(("馴獸師", 2, "job-9", BaseStat.Spirit, (JobStartingValues?)null), (job.Name, job.Tier, job.ParentId, job.MainStat, job.Starting));
        Assert.Equal([new ProficiencyRequirement("job-9", 3), new ProficiencyRequirement("job-8", 3)], job.ProficiencyRequirements);
        Assert.Empty(job.StatRequirements);
        Assert.Equal(
            new JobGrowth(new StatRange(2, 2), new StatRange(1, 2), new StatRange(1, 1), new StatRange(3, 4), new StatRange(40, 60), new StatRange(6, 10)),
            job.Growth);
        Assert.Equal(new JobDamage(new DamageWeights(0.8, 0, 0, 0.9), 0.6, 0.4, 70) { NormalAttack = NormalAttack.Both }, job.Damage);
        Assert.Equal(
            new CombatWeights(
                Hit: Weights(spirit: 0.3, agility: 0.7),
                Evasion: Weights(agility: 1),
                PhysicalCritical: Weights(agility: 1),
                MagicCritical: Weights(intelligence: 1),
                PhysicalCriticalResistance: Weights(strength: 1),
                MagicCriticalResistance: Weights(spirit: 1),
                MagicResistance: Weights(spirit: 1),
                StatusResistance: Weights(spirit: 1.15),
                PhysicalArmor: Weights(strength: 0.2),
                MagicArmor: Weights(spirit: 0.25)),
            job.CombatWeights);
        Assert.Equal(new JobCriticalDamage(150, 130), job.CriticalDamage);
        Assert.Equal([new JobBonus(JobBonusTarget.Spirit, JobBonusKind.Percent, 10), new JobBonus(JobBonusTarget.Strength, JobBonusKind.Percent, 5)], job.Bonuses);
        Assert.Equal([4000, 6000, 9000, 13000, 18000], job.ProficiencyLevelCosts);
        Assert.Equal(Enumerable.Repeat(new JobBonus(JobBonusTarget.StatusResistance, JobBonusKind.Flat, 10), 5), job.ProficiencyLevelBonuses);
        Assert.Equal("skill-612", job.MasterySkillId);
    }
}
