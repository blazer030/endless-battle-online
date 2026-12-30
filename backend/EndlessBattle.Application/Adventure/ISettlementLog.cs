namespace EndlessBattle.Application.Adventure;

// 結算留下的紀錄。只寫角色編號，不寫帳號名稱、角色名稱與權杖
public interface ISettlementLog
{
    // 排程結算這個角色時失敗，留到下一輪
    void Failed(long characterId, Exception exception);
}
