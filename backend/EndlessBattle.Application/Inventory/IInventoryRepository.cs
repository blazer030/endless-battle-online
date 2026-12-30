using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Inventory;

// 所有方法都以 characterId 為範圍；道具不屬於該角色時丟 InvalidOperationException
public interface IInventoryRepository
{
    Task<IReadOnlyList<InventoryEntry>> ListAsync(long characterId, CancellationToken cancellationToken);

    Task<long> AddAsync(long characterId, InventoryEntry entry, CancellationToken cancellationToken);

    Task SetLockedAsync(long characterId, long id, bool locked, CancellationToken cancellationToken);

    Task UpdateQuantityAsync(long characterId, long id, int quantity, CancellationToken cancellationToken);

    // 一次寫入多格的新數量（背包編號 → 數量），數量 0 的那格移除
    Task SetQuantitiesAsync(long characterId, IReadOnlyDictionary<long, int> quantities, CancellationToken cancellationToken);

    Task UpdateEnhancementAsync(
        long characterId, long id, int refineLevel, StatBonus refineBonus, IReadOnlyList<SocketedStone> sockets, int holes,
        CancellationToken cancellationToken);

    Task RemoveAsync(long characterId, long id, CancellationToken cancellationToken);
}
