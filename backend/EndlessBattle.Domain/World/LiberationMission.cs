using EndlessBattle.Domain.Missions;

namespace EndlessBattle.Domain.World;

// 解放任務的擊殺目標；MinimumMonsterLevel 是遇到時至少要幾級才算，null 不限
public sealed record LiberationKill(string MonsterId, int Count, int? MinimumMonsterLevel = null);

// 解放一顆星要完成的任務：打倒指定的怪、交出指定的道具（至少有一種）；沒有報酬、等級、接取條件與委託人
public sealed record LiberationMission(string Title, IReadOnlyList<LiberationKill> Kills, IReadOnlyList<ItemQuantity> Deliver)
{
    // 解放任務的編號開頭；missions.json 的任務不能用
    public const string IdPrefix = "liberation:";
}
