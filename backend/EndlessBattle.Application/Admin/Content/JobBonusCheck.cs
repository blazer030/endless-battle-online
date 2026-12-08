using EndlessBattle.Domain.Content;

namespace EndlessBattle.Application.Admin.Content;

// 補正的規則與內容載入相同（值不能是 0、百分比不低於 -100、target 不重複），存檔前就拒絕，不寫草稿
public sealed class JobBonusCheck : IContentRecordCheck<JobRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(JobRecord record, CancellationToken cancellationToken)
    {
        var bonuses = record.Bonuses.Select(bonus => new JobBonus(bonus.Target, bonus.Kind, bonus.Value)).ToList();
        var problem = JobBonus.FindProblem(bonuses);
        return Task.FromResult(problem is null
            ? null
            : new ContentFieldError($"bonuses[{problem.Index}]", $"補正第 {problem.Index + 1} 筆{problem.Message}"));
    }
}
