namespace EndlessBattle.Application.Adventure;

// 結算留下的紀錄。只寫角色編號，不寫帳號名稱、角色名稱與權杖
public interface ISettlementLog
{
    // 每存下一段沒在看的時間一筆；沒有東西可結算的不記
    void Settled(SettlementRecord record);

    // 排程結算這個角色時失敗，留到下一輪
    void Failed(long characterId, Exception exception);
}

// Scheduled 是排程要的，否則是玩家的請求；IdleSeconds 是這一段結算的沒在看的秒數，
// Milliseconds 從讀角色算到存下為止；CaughtUp 為 false 表示還有剩
public sealed record SettlementRecord(long CharacterId, bool Scheduled, long IdleSeconds, long Milliseconds, bool CaughtUp);
