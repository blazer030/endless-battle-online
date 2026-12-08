using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Domain.Jobs;

// 已達到的等級獎勵（規格 job-mastery-rewards）：每個職業取前 n 筆，n 是該職業的熟練度等級；不存檔，每次由點數算出來
public static class ReachedLevelBonuses
{
    public static IReadOnlyList<JobBonus> Of(IEnumerable<JobProficiency> proficiency, Func<string, JobDefinition> jobOf) =>
    [
        .. proficiency.SelectMany(row =>
        {
            var job = jobOf(row.JobId);
            return job.ProficiencyLevelBonuses.Take(ProficiencyLevel.Of(row.Proficiency, job.ProficiencyLevelCosts).Level);
        }),
    ];
}
