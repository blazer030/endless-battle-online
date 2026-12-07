using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 character-stats 的職業表：主能力、每級 HP／SP 成長、初階職業的起始 HP／SP
public class OfficialJobStatsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    public static TheoryData<string, BaseStat, int, int, int, int, int?, int?> Jobs => new()
    {
        { "job-6", BaseStat.Strength, 40, 60, 2, 4, 350, 60 },
        { "job-7", BaseStat.Intelligence, 25, 40, 8, 12, 250, 120 },
        { "job-8", BaseStat.Agility, 30, 45, 3, 6, 300, 70 },
        { "job-9", BaseStat.Charisma, 30, 45, 6, 10, 300, 100 },
        { "job-10", BaseStat.Strength, 45, 70, 2, 4, null, null },
        { "job-11", BaseStat.Strength, 60, 90, 4, 6, null, null },
        { "job-12", BaseStat.Intelligence, 25, 45, 12, 18, null, null },
        { "job-13", BaseStat.Intelligence, 35, 55, 10, 14, null, null },
        { "job-14", BaseStat.Agility, 35, 55, 4, 8, null, null },
        { "job-15", BaseStat.Agility, 45, 65, 3, 6, null, null },
        { "job-16", BaseStat.Charisma, 30, 50, 8, 12, null, null },
        { "job-17", BaseStat.Charisma, 40, 60, 6, 10, null, null },
    };

    [Theory]
    [MemberData(nameof(Jobs))]
    public void OfficialJobs_HaveMainStatHealthAndManaGrowth(
        string jobId, BaseStat mainStat, int healthMinimum, int healthMaximum, int manaMinimum, int manaMaximum, int? startingHealth, int? startingMana)
    {
        var job = Content.GetJob(jobId);

        Assert.Equal(mainStat, job.MainStat);
        Assert.Equal(new StatRange(healthMinimum, healthMaximum), job.Growth.MaxHealthPoints);
        Assert.Equal(new StatRange(manaMinimum, manaMaximum), job.Growth.MaxManaPoints);
        Assert.Equal(startingHealth, job.Starting?.MaxHealthPoints);
        Assert.Equal(startingMana, job.Starting?.MaxManaPoints);
    }

    [Fact]
    public void OfficialJobs_EveryFirstTierJobHasStartingValues() =>
        Assert.All(Content.AllJobs, job => Assert.Equal(job.Tier == 1, job.Starting is not null));
}
