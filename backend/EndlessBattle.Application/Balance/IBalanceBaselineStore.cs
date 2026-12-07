namespace EndlessBattle.Application.Balance;

// 平衡報告的基準：存檔時間（UTC）與正式內容在「兩種技能等級 × 每一種分配方式」下的報告
public sealed record BalanceBaseline(DateTimeOffset SavedAt, IReadOnlyList<BalanceReport> Reports)
{
    // 以報告自己的假設找；基準存的是當時的分配方式清單，現在的清單裡有、基準裡沒有時為 null
    public BalanceReport? For(BalanceSkillLevel skillLevel, string statProfile) =>
        Reports.FirstOrDefault(report => report.Assumptions.SkillLevel == skillLevel && report.Assumptions.StatProfile == statProfile);
}

// 基準最多一份；沒存過時讀到 null，檔案壞掉照常丟例外
public interface IBalanceBaselineStore
{
    Task<BalanceBaseline?> LoadAsync(CancellationToken cancellationToken);

    Task SaveAsync(BalanceBaseline baseline, CancellationToken cancellationToken);
}
