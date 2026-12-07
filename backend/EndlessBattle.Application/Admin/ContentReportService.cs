using EndlessBattle.Application.Balance;
using EndlessBattle.Application.Common;

namespace EndlessBattle.Application.Admin;

public enum ReportSource
{
    Official,
    Draft,
}

public enum ReportOutcome
{
    Built,
    NoDraft,
    InvalidDraft,
}

public sealed record ReportResult(ReportOutcome Outcome, BalanceReport? Report = null, string? Error = null);

// 基準裡某一種技能等級的報告與存檔時間
public sealed record ReportBaseline(DateTimeOffset SavedAt, BalanceReport Report);

// 對正式內容或草稿產生平衡報告；正式內容讀檔案（不是執行中的遊戲已載入的那份），發布後重啟前也能看到新內容
public sealed class ContentReportService(IContentDraftStore store, BalanceReportService reports, IBalanceBaselineStore baselines, IClock clock)
{
    // 只能存正式內容：兩種技能等級各算一份，蓋掉原本的基準
    public async Task<DateTimeOffset> SaveBaselineAsync(CancellationToken cancellationToken)
    {
        var official = await store.LoadOfficialAsync(cancellationToken);
        var baseline = new BalanceBaseline(
            clock.UtcNow,
            Max: reports.Build(official, new BalanceReportOptions(BalanceSkillLevel.Max)),
            First: reports.Build(official, new BalanceReportOptions(BalanceSkillLevel.First)));
        await baselines.SaveAsync(baseline, cancellationToken);
        return baseline.SavedAt;
    }

    // 沒存過基準時為 null
    public async Task<ReportBaseline?> LoadBaselineAsync(BalanceSkillLevel skillLevel, CancellationToken cancellationToken) =>
        await baselines.LoadAsync(cancellationToken) is { } baseline ? new ReportBaseline(baseline.SavedAt, baseline.For(skillLevel)) : null;

    public async Task<ReportResult> BuildAsync(ReportSource source, BalanceReportOptions options, CancellationToken cancellationToken)
    {
        if (source == ReportSource.Official)
        {
            return new(ReportOutcome.Built, reports.Build(await store.LoadOfficialAsync(cancellationToken), options));
        }

        var draft = await store.CheckAsync(cancellationToken);
        if (!draft.Exists)
        {
            return new(ReportOutcome.NoDraft);
        }

        if (!draft.Valid)
        {
            return new(ReportOutcome.InvalidDraft, Error: draft.Error);
        }

        return new(ReportOutcome.Built, reports.Build(await store.LoadDraftAsync(cancellationToken), options));
    }
}
