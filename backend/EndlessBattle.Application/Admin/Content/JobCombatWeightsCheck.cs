using EndlessBattle.Domain.Content;

namespace EndlessBattle.Application.Admin.Content;

// 戰鬥能力權重與暴擊傷害的規則與內容載入相同（CombatWeights.FindProblem、JobCriticalDamage.FindProblem），
// 存檔前就拒絕，不寫草稿；欄位指到鍵與能力，例如 combatWeights.physicalArmor.spirit
public sealed class JobCombatWeightsCheck : IContentRecordCheck<JobRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(JobRecord record, CancellationToken cancellationToken)
    {
        var weights = record.CombatWeights.ByKey().ToDictionary(pair => pair.Key, pair => pair.Weights.ToStatWeights());
        if (CombatWeights.FindProblem(weights) is { } problem)
        {
            var field = problem.Stat is null ? $"combatWeights.{problem.Key}" : $"combatWeights.{problem.Key}.{problem.Stat}";
            return Task.FromResult<ContentFieldError?>(new ContentFieldError(field, $"{problem.Key} {problem.Message}"));
        }

        var criticalDamage = JobCriticalDamage.FindProblem(new JobCriticalDamage(record.CriticalDamage.Physical, record.CriticalDamage.Magic));
        return Task.FromResult(criticalDamage is null
            ? null
            : new ContentFieldError($"criticalDamage.{criticalDamage.Field}", criticalDamage.Message));
    }
}
