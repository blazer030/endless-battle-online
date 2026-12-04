namespace EndlessBattle.Application.Adventure;

// 離開期間報告（只有 offline 端點會輸出）。AwaySeconds 是上次結算到現在的整秒數，不受 24 小時上限影響；
// Capped 表示經過時間超過上限、最舊的時間被捨棄；LevelBefore 是這次結算前的等級；
// Items 是進背包的掉落（角色與傭兵一起），依道具彙總、照第一次掉落的順序；DiscardedItems 是背包滿丟掉的件數；
// Missions 只列這次擊殺進度有增加的任務；Captured 是捕到的寵物，依怪物彙總、照捕捉順序
public sealed record OfflineReport(
    long AwaySeconds,
    bool Capped,
    int LevelBefore,
    IReadOnlyList<OfflineItem> Items,
    int DiscardedItems,
    IReadOnlyList<OfflineMission> Missions,
    IReadOnlyList<OfflineCapture> Captured)
{
    // 什麼都沒有模擬（沒有經過時間、時鐘倒退、角色被送出已移除的地區）
    public static OfflineReport Nothing(long awaySeconds, int level) => new(awaySeconds, Capped: false, level, [], 0, [], []);
}

public sealed record OfflineItem(string ItemId, string Name, int Quantity);

// Progress、Required 是各目標的合計；TargetsMet 表示每個目標都滿了
public sealed record OfflineMission(string MissionId, string Title, int Progress, int Required, bool TargetsMet);

// 內容裡已經沒有的怪物，Name 用 MonsterId 代替
public sealed record OfflineCapture(string MonsterId, string Name, int Quantity);
