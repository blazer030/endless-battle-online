using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Domain.Adventure;

// 結算了、還沒交付給玩家的收穫（規格 adventure-catch-up「Gains settled between reports are kept for the next report」）。
// StartedAt、LevelBefore 是第一段結算前的結算點與等級；MissionIds 是擊殺進度增加過的任務，含解放任務
public sealed record AwayReport(
    DateTimeOffset StartedAt,
    int LevelBefore,
    AdvanceSummary Summary,
    IReadOnlyList<AwayItem> Items,
    int DiscardedItems,
    IReadOnlyList<string> MissionIds,
    LevelUpTotals? LevelUps,
    MercenaryReport? Mercenary)
{
    // 其中有一段捨棄了離開上限之後的時間
    public bool Capped { get; init; }

    // 接上後面一段的收穫
    public AwayReport Add(AwayReport next) => this with
    {
        Summary = Summary.Add(next.Summary),
        Items = Items.Concat(next.Items)
            .GroupBy(item => item.ItemId)
            .Select(group => new AwayItem(group.Key, group.Sum(item => item.Quantity)))
            .ToList(),
        DiscardedItems = DiscardedItems + next.DiscardedItems,
        Capped = Capped || next.Capped,
        MissionIds = MissionIds.Union(next.MissionIds).ToList(),
        LevelUps = LevelUps is null ? next.LevelUps : next.LevelUps is null ? LevelUps : LevelUps.Add(next.LevelUps),
        Mercenary = Mercenary is null ? next.Mercenary : next.Mercenary is null ? Mercenary : Mercenary.Add(next.Mercenary),
    };
}

// 進了背包的道具
public sealed record AwayItem(string ItemId, int Quantity);
