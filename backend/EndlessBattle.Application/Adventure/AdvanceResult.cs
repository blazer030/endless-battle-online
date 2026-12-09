using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Application.Adventure;

// SettledAt 是這次推進讀到、結算用的時刻（之後開打的場次從角色的 LastSettledAt 起，不早於它）；
// Mercenary 只在這次推進有傭兵戰鬥時才有值；AreaPassExpiresAt 只在目前地區是禁區且有通行證時有值；Offline 是這次結算的離開期間報告
public sealed record AdvanceResult(
    DateTimeOffset SettledAt,
    IReadOnlyList<BattleEvent> Events,
    AdvanceSummary Summary,
    bool EventsCoverAll,
    Character Character,
    IReadOnlyList<JobProficiency> JobProficiency,
    EquipmentBonus Equipment,
    OfflineReport Offline,
    MercenaryReport? Mercenary = null,
    DateTimeOffset? AreaPassExpiresAt = null)
{
    // 到下一場遭遇可以開始的秒數；沒有等待時 0
    public double WaitSecondsLeft => AdventureWait.SecondsLeft(Character.LastSettledAt, SettledAt);

    // 正在等的間隔或住宿：這次事件收尾的那一個，沒有就用存在角色上的；沒有剩餘秒數或讀不出來時 null
    public BattleEvent? WaitEvent => AdventureWait.Reported(Events, Character.SavedWait, WaitSecondsLeft);

    // 整段結算（含傭兵戰鬥）升的級；沒升級是 null
    public LevelUpReport? LevelUp { get; init; }
}

// Remaining 在解除僱用時為 0；Experience、Money 是打折後的合計
public sealed record MercenaryReport(
    string Name, IReadOnlyList<MercenaryFight> Fights, long Experience, long Money, int LevelsGained, int Remaining, bool Dismissed);
