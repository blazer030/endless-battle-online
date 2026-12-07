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
}
