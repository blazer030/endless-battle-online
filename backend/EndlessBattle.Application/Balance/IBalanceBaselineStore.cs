namespace EndlessBattle.Application.Balance;

// 平衡報告的基準：存檔時間（UTC）與正式內容在兩種技能等級下的報告
public sealed record BalanceBaseline(DateTimeOffset SavedAt, BalanceReport Max, BalanceReport First)
{
    public BalanceReport For(BalanceSkillLevel skillLevel) => skillLevel == BalanceSkillLevel.First ? First : Max;
}

// 基準最多一份；沒存過時讀到 null，檔案壞掉照常丟例外
public interface IBalanceBaselineStore
{
    Task<BalanceBaseline?> LoadAsync(CancellationToken cancellationToken);

    Task SaveAsync(BalanceBaseline baseline, CancellationToken cancellationToken);
}
