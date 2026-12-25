using EndlessBattle.Application.Balance;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Application;

public class JobAbilitiesServiceTests
{
    private static readonly JobGrowth NoGrowth = new(new(0, 0), new(0, 0), new(0, 0), new(0, 0), new(0, 0), new(0, 0));

    private static JobDefinition Job(string id, JobDamage damage, StatWeights hit, StatWeights physicalArmor) =>
        new(id, id, 1, null, [], BaseStat.Strength, NoGrowth, null, damage)
        {
            CombatWeights = CombatWeights.Default with { Hit = hit, PhysicalArmor = physicalArmor },
        };

    // 規格 Scenario「The same base stats under two jobs」：四項能力都 300
    [Fact]
    public void SameStats_UnderTwoJobs()
    {
        var jobA = Job("a", new JobDamage(new StatWeights(1.2, 0, 0.4, 0), StatWeights.None, 75), new StatWeights(0.3, 0, 0.7, 0), new StatWeights(0.2, 0, 0, 0));
        var jobB = Job("b", new JobDamage(new StatWeights(0.6, 0, 1, 0), StatWeights.None, 65), new StatWeights(0, 0, 1, 0), new StatWeights(0, 0, 0.12, 0))
            with
            {
                Bonuses = [new JobBonus(JobBonusTarget.Agility, JobBonusKind.Percent, 10)],
            };

        var entries = new JobAbilitiesService().Compare([jobA, jobB], new BaseStats(300, 300, 300, 300));

        Assert.Equal(["a", "b"], entries.Select(entry => entry.JobId));
        var a = entries[0];
        Assert.Equal((480, 0, 75, 300, 60), (a.PhysicalDamage, a.MagicDamage, a.Stability, a.Ratings.Hit, a.PhysicalArmor));
        Assert.Equal((150, 130), (a.PhysicalCriticalDamage, a.MagicCriticalDamage));
        var hit = a.Breakdown.Values.Single(value => value.Target == JobBonusTarget.Hit);
        Assert.Equal(
            [(BaseStat.Strength, 300, 0.3), (BaseStat.Agility, 300, 0.7)],
            hit.Terms.Select(term => (term.Stat, term.Value, term.Weight)));
        var b = entries[1];
        Assert.Equal((510, 65, 330, 40), (b.PhysicalDamage, b.Stability, b.Ratings.Hit, b.PhysicalArmor));
    }
}
