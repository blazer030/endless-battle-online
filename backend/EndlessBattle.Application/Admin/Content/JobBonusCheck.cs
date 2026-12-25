using EndlessBattle.Domain.Content;

namespace EndlessBattle.Application.Admin.Content;

// 補正與等級獎勵的規則與內容載入相同（JobBonus.FindProblem、JobLevelBonus.FindProblem），存檔前就拒絕，不寫草稿
public sealed class JobBonusCheck : IContentRecordCheck<JobRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(JobRecord record, CancellationToken cancellationToken) =>
        Task.FromResult(
            ToError("bonuses", "補正", JobBonus.FindProblem([.. record.Bonuses.Select(bonus => new JobBonus(bonus.Target, bonus.Kind, bonus.Value))]))
            ?? ToError(
                "proficiencyLevelBonuses",
                "等級獎勵",
                JobLevelBonus.FindProblem(
                    [.. record.ProficiencyLevelBonuses.Select(bonus => new JobLevelBonus(bonus.Level, new JobBonus(bonus.Target, bonus.Kind, bonus.Value)))])));

    private static ContentFieldError? ToError(string field, string label, JobBonusProblem? problem) => problem switch
    {
        null => null,
        { Index: { } index } => new ContentFieldError($"{field}[{index}]", $"{label}第 {index + 1} 筆{problem.Message}"),
        _ => new ContentFieldError(field, $"{label}{problem.Message}"),
    };
}
