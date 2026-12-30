using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;

namespace EndlessBattle.Domain.Adventure;

public sealed record AdvanceSummary(int Fights, int Wins, int Losses, int Timeouts, long Experience, long Money, long Proficiency, int LevelsGained, int SkillsCast, int Drops = 0, int PotionsUsed = 0, int MissionKills = 0, int Escapes = 0, int Rests = 0, long RestCost = 0, int RestPenalties = 0)
{
    public static AdvanceSummary Empty { get; } = new(0, 0, 0, 0, 0, 0, 0, 0, 0);

    public AdvanceSummary Add(AdvanceSummary next) => new(
        Fights + next.Fights,
        Wins + next.Wins,
        Losses + next.Losses,
        Timeouts + next.Timeouts,
        Experience + next.Experience,
        Money + next.Money,
        Proficiency + next.Proficiency,
        LevelsGained + next.LevelsGained,
        SkillsCast + next.SkillsCast,
        Drops + next.Drops,
        PotionsUsed + next.PotionsUsed,
        MissionKills + next.MissionKills,
        Escapes + next.Escapes,
        Rests + next.Rests,
        RestCost + next.RestCost,
        RestPenalties + next.RestPenalties);
}

// Drops 是進了背包的件數（被丟棄的不算）；模擬器不知道背包，固定為 0，由 AdventureService 依背包結果填入
// MissionKills 是整段推進中任務進度增加的總次數（含沒有輸出事件的場次）；Escapes 是逃跑成功的場數（已計入 Losses）
// Rests、RestCost、RestPenalties 是整段推進的自動住宿次數、收費合計、付不起而扣經驗的次數（含沒有輸出事件的住宿）
// Proficiency 是整段推進升級實際加到現職的熟練度（含沒有輸出事件的升級）
// 熟練度的增量，由呼叫端寫入熟練度帳
public sealed record JobGain(string JobId, long Proficiency);

// Events 只含要輸出事件的場次（看著的玩家開的那一次遭遇）；EventsCoverAll 表示沒有任何戰鬥被略去（略去的住宿不算）。
// DroppedItemIds 是所有勝場（含沒有輸出事件的）擲到的道具，依順序，尚未套用到背包。
// ConsumedSeconds 是實際用掉的時間，最後一場會打完，所以可能超過可用時間
// Potions 是推進結束時選好的藥水與背包裡剩下的數量；Missions 是推進結束時各擊殺任務的狀態
public sealed record AdventureRun(
    IReadOnlyList<BattleEvent> Events,
    AdvanceSummary Summary,
    Character Character,
    IReadOnlyList<JobGain> JobGains,
    double ConsumedSeconds,
    bool EventsCoverAll,
    IReadOnlyList<string> DroppedItemIds,
    ChosenPotions Potions,
    IReadOnlyList<ActiveMission>? Missions = null)
{
    public IReadOnlyList<ActiveMission> Missions { get; init; } = Missions ?? [];

    // 攜帶中的寵物算進這段的勝場之後的樣子（親密度與累計勝場）；沒帶寵物時 null
    public Pet? CarriedPet { get; init; }

    // 整段結算最後的間隔或住宿（沒有輸出事件的也算）；沒有可用時間時為 null
    public BattleEvent? ClosingWait { get; init; }

    // 秒數的起點：最後一段結算開始的時刻（開了遭遇時是開遭遇的時刻）
    public required DateTimeOffset Origin { get; init; }

    // 看著時最早能開下一場的時刻；沒有等待時 null
    public DateTimeOffset? ReadyAt => WatchedReadySeconds is { } seconds ? Origin.AddSeconds(seconds) : null;

    // 看著時最早能開下一場的時刻（從 Origin 起算）：最後一段等待開始＋基本秒數；沒有等待時 null
    public double? WatchedReadySeconds => ClosingWait switch
    {
        IntervalEvent interval => interval.AtSeconds + interval.WaitSeconds,
        RestEvent rest => rest.AtSeconds + rest.WaitSeconds,
        _ => null,
    };

    // 整段結算的每一級（沒有輸出事件的也算），依升級順序；升級回報用
    public IReadOnlyList<LevelUpEvent> LevelUps { get; init; } = [];
}
