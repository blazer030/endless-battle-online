using EndlessBattle.Domain.Adventure;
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
    int Element,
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
    BagExpansions BagExpansions,
    int Version)
{
    public AdventureSettings Settings { get; init; } = AdventureSettings.Default;

    // 只由結算寫入；舊角色是空的
    public SavedWait SavedWait { get; init; } = SavedWait.None;

    // 還沒送過冒險請求（offline 或 advance）；建角時為 true，現有角色為 false
    public bool AwaitingFirstEntry { get; init; }

    // 第一次送冒險請求：那一刻就是結算點、沒有存下的等待，之前的時間不結算
    public Character StartAdventure(DateTimeOffset now) =>
        this with { LastSettledAt = now, SavedWait = SavedWait.None, AwaitingFirstEntry = false };
}
