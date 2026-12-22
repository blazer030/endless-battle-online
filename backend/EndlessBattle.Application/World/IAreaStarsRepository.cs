using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.World;

// 存的是原值，照內容收斂由 Domain 做；沒有列的大區是 1 星
public interface IAreaStarsRepository
{
    Task<IReadOnlyList<AreaStars>> ListAsync(long characterId, CancellationToken cancellationToken);

    // 有這個大區的列就更新，沒有就新增
    Task SaveAsync(long characterId, AreaStars stars, CancellationToken cancellationToken);
}
