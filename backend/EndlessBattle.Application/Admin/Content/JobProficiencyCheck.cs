using EndlessBattle.Domain.Content;

namespace EndlessBattle.Application.Admin.Content;

// 等級門檻與轉職條件的規則與內容載入相同，存檔前就拒絕，不寫草稿；條件的職業要在目前的職業清單裡
public sealed class JobProficiencyCheck(IContentRecordStore<JobRecord> jobs) : IContentRecordCheck<JobRecord>
{
    public async Task<ContentFieldError?> FindErrorAsync(JobRecord record, CancellationToken cancellationToken)
    {
        var jobIds = (await jobs.ReadAsync(cancellationToken)).Select(job => job.Id).ToHashSet();
        var requirements = record.ProficiencyRequirements
            .Select(requirement => new ProficiencyRequirement(requirement.JobId, requirement.Level))
            .ToList();
        var problem = ProficiencyRequirement.FindProblem(record.Id, record.ProficiencyLevelCosts, requirements, jobIds.Contains);
        if (problem is null)
        {
            return null;
        }

        var subject = problem.Index is { } index ? $"轉職條件第 {index + 1} 筆" : "等級門檻";
        return new ContentFieldError(problem.Field, $"{subject}{problem.Message}");
    }
}
