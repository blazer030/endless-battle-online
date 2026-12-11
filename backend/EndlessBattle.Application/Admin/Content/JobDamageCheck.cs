using EndlessBattle.Domain.Content;

namespace EndlessBattle.Application.Admin.Content;

// 傷害設定的規則與內容載入相同，存檔前就拒絕，不寫草稿
public sealed class JobDamageCheck : IContentRecordCheck<JobRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(JobRecord record, CancellationToken cancellationToken)
    {
        var damage = record.Damage;
        var weights = new DamageWeights(damage.Weights.Strength, damage.Weights.Intelligence, damage.Weights.Agility, damage.Weights.Spirit);
        var problem = JobDamage.FindProblem(weights, damage.PhysicalMultiplier, damage.MagicMultiplier, damage.Stability)
            ?? (damage.NormalAttack is { } normalAttack
                ? JobDamage.FindNormalAttackProblem(normalAttack, damage.PhysicalMultiplier, damage.MagicMultiplier)
                : new JobDamageProblem("normalAttack", $"必須是 {string.Join("、", Enum.GetNames<NormalAttack>())}"));
        return Task.FromResult(problem is null ? null : new ContentFieldError($"damage.{problem.Field}", problem.Message));
    }
}
