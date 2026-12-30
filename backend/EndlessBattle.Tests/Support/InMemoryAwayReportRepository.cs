using EndlessBattle.Application.Adventure;
using EndlessBattle.Domain.Adventure;

namespace EndlessBattle.Tests.Support;

// 應用層測試用：與 AwayReportRepository 一致，每個角色最多一份
public sealed class InMemoryAwayReportRepository : IAwayReportRepository, IRestorableRepository
{
    private readonly Dictionary<long, AwayReport> reports = [];

    public Task<AwayReport?> FindAsync(long characterId, CancellationToken cancellationToken) =>
        Task.FromResult(reports.GetValueOrDefault(characterId));

    public Task SaveAsync(long characterId, AwayReport report, CancellationToken cancellationToken)
    {
        reports[characterId] = report;
        return Task.CompletedTask;
    }

    public Task<AwayReport?> TakeAsync(long characterId, CancellationToken cancellationToken)
    {
        reports.Remove(characterId, out var taken);
        return Task.FromResult(taken);
    }

    public Action Snapshot()
    {
        var saved = new Dictionary<long, AwayReport>(reports);
        return () =>
        {
            reports.Clear();
            foreach (var (characterId, report) in saved)
            {
                reports[characterId] = report;
            }
        };
    }
}
