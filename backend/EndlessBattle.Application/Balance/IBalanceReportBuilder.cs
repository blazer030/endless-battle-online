using EndlessBattle.Application.Content;

namespace EndlessBattle.Application.Balance;

// 報告的產生與後台選擇資料來源、儲存基準各自獨立。
public interface IBalanceReportBuilder
{
    BalanceReport Build(IGameContent content, BalanceReportOptions options);

    IReadOnlyList<BalanceReport> Build(IGameContent content, BalanceReportOptions options, IReadOnlyList<BalanceStatProfile> profiles);
}
