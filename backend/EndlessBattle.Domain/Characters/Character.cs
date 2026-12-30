using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Characters;

// Version 用於樂觀鎖：更新時必須和資料庫中的版本一致
public sealed record Character(
    long Id,
    long AccountId,
    string Name,
    int Level,
    long Experience,
    long NextLevelExperience,
    long Money,
    int Sex,
    int Birth,
    string JobId,
    BaseStats Base,
    int HealthPoints,
    int ManaPoints,
    // 基礎 HP、SP 上限（不含裝備），升級時成長
    int BaseMaxHealthPoints,
    int BaseMaxManaPoints,
    int PlaceId,
    int? SubPlace,
    DateTimeOffset LastSettledAt,
    // 玩家最後一次送請求的時刻（任何遊戲請求都算，記到分鐘）；補算到離開上限之前與排程的結算都不改它
    DateTimeOffset LastSeenAt,
    BagExpansions BagExpansions,
    int Version)
{
    public AdventureSettings Settings { get; init; } = AdventureSettings.Default;

    // 只由結算寫入；舊角色是空的
    public SavedWait SavedWait { get; init; } = SavedWait.None;

    // 還沒送過冒險請求（offline 或 advance）；建角時為 true，現有角色為 false
    public bool AwaitingFirstEntry { get; init; }

    // 這一輪升級得到的成長；新角色與剛轉生的角色是 0
    public RoundGrowth RoundGrowth { get; init; } = RoundGrowth.Zero;

    public int RebirthCount { get; init; }

    // 最後一次玩家請求的時刻記到多細：不到這麼久以前才記過的不重寫
    public const double LastSeenPrecisionSeconds = 60;

    // 離開上限：沒在看的時間最多結算到這一刻
    public DateTimeOffset AwayLimit => LastSeenAt.AddSeconds(AdventureSimulator.MaxSimulatedSeconds);

    // 排程不碰這麼久以內結算過的角色，免得跟正在看的玩家互搶
    public const double ScheduledSettlementMinimumSeconds = 60;

    // 排程該不該結算：已經開始冒險、還沒結算到離開上限、距離上次結算夠久
    public bool IdleSettlementDue(DateTimeOffset now) =>
        !AwaitingFirstEntry && LastSettledAt < AwayLimit && (now - LastSettledAt).TotalSeconds >= ScheduledSettlementMinimumSeconds;

    // 第一次送冒險請求：那一刻就是結算點，之前的時間不結算。當成剛住完一次店（活著的住宿，看著 10 秒、剛好走完）：
    // 看著的請求現在就能開第一場；沒在看的要再過 0.5 × 10 = 5 秒才開打，接著的 advance 往返慢一點也還是看著的那一場
    public Character StartAdventure(DateTimeOffset now) =>
        this with
        {
            LastSettledAt = now,
            LastSeenAt = now,
            SavedWait = SavedWait.FreeRest(BattleTiming.RestWaitSeconds),
            AwaitingFirstEntry = false,
        };
}
