using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Domain.Jobs;

// 已達到的等級獎勵（規格 job-mastery-rewards）：每個職業取 level 不超過該職業熟練度等級的每一筆；不存檔，每次由點數算出來
public static class ReachedLevelBonuses
{
    public static IReadOnlyList<JobBonus> Of(IEnumerable<JobProficiency> proficiency, Func<string, JobDefinition> jobOf) =>
    [
        .. proficiency.SelectMany(row =>
        {
            var job = jobOf(row.JobId);
            var reached = ProficiencyLevel.Of(row.Proficiency, job.ProficiencyLevelCosts).Level;
            return job.ProficiencyLevelBonuses.Where(entry => entry.Level <= reached).Select(entry => entry.Bonus);
        }),
    ];
}
