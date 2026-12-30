namespace EndlessBattle.Domain.Items;

// 背包的一筆道具；Id 在尚未寫入資料庫時為 0
public sealed record InventoryEntry(
    long Id,
    string ItemId,
    int Quantity,
    int RefineLevel,
    StatBonus RefineBonus,
    IReadOnlyList<SocketedStone> Sockets,
    int Holes)
{
    public bool Locked { get; init; }
}

public sealed record SocketedStone(int Hole, string StoneId, StatBonus Rolled);
