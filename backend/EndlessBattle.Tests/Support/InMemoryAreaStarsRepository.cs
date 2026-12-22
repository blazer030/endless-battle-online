using EndlessBattle.Application.World;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Support;

// 應用層測試用：與 AreaStarsRepository 一致，存的是原值。寫入記為 stars:{areaId}
public sealed class InMemoryAreaStarsRepository(List<string>? log = null) : IAreaStarsRepository, IRestorableRepository
{
    private readonly Dictionary<(long CharacterId, string AreaId), AreaStars> rows = [];
    private readonly List<string> writes = log ?? [];

    // 下一次讀完之後執行一次：用來在那個當下插進別的請求
    public Func<Task>? AfterNextList { get; set; }

    public async Task<IReadOnlyList<AreaStars>> ListAsync(long characterId, CancellationToken cancellationToken)
    {
        IReadOnlyList<AreaStars> listed = rows.Where(row => row.Key.CharacterId == characterId).Select(row => row.Value).ToList();
        if (AfterNextList is { } callback)
        {
            AfterNextList = null;
            await callback();
        }

        return listed;
    }

    public Task SaveAsync(long characterId, AreaStars stars, CancellationToken cancellationToken)
    {
        rows[(characterId, stars.AreaId)] = stars;
        writes.Add($"stars:{stars.AreaId}");
        return Task.CompletedTask;
    }

    public Action Snapshot()
    {
        var saved = new Dictionary<(long CharacterId, string AreaId), AreaStars>(rows);
        return () =>
        {
            rows.Clear();
            foreach (var (key, stars) in saved)
            {
                rows[key] = stars;
            }
        };
    }
}
