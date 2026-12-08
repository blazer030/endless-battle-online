using EndlessBattle.Domain.Content;

namespace EndlessBattle.Application.Admin.Content;

// 補正與等級獎勵的規則與內容載入相同（補正：值不能是 0、百分比不低於 -100、target 不重複；等級獎勵：剛好五筆、值的規則同補正），
// 存檔前就拒絕，不寫草稿
public sealed class JobBonusCheck : IContentRecordCheck<JobRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(JobRecord record, CancellationToken cancellationToken) =>
        Task.FromResult(
            FindError("bonuses", "補正", record.Bonuses, JobBonus.FindProblem)
            ?? FindError("proficiencyLevelBonuses", "等級獎勵", record.ProficiencyLevelBonuses, JobBonus.FindLevelBonusProblem));

    private static ContentFieldError? FindError(
        string field, string label, IReadOnlyList<JobBonusRecord> records, Func<IReadOnlyList<JobBonus>, JobBonusProblem?> findProblem)
    {
        var problem = findProblem(records.Select(bonus => new JobBonus(bonus.Target, bonus.Kind, bonus.Value)).ToList());
        return problem switch
        {
            null => null,
            { Index: { } index } => new ContentFieldError($"{field}[{index}]", $"{label}第 {index + 1} 筆{problem.Message}"),
            _ => new ContentFieldError(field, $"{label}{problem.Message}"),
        };
    }
}
