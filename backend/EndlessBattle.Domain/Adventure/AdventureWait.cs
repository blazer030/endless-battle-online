using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Domain.Adventure;

// 結算後還要等多久才能開下一場：結算到的時刻可能在未來（最後一場的間隔或住宿還沒過完）
public static class AdventureWait
{
    // 沒在看時下一場開打的時刻：存下來的等待是看著的秒數，結算到的時刻是「等待開始＋看著的秒數」，
    // 所以再多等（倍率 − 1）× 那段秒數；沒有存等待時就是結算到的時刻
    public static DateTimeOffset IdleStart(DateTimeOffset settledAt, SavedWait saved) =>
        saved.WaitSeconds is { } seconds ? settledAt.AddSeconds((BattleTiming.IdleWaitMultiplier - 1) * seconds) : settledAt;

    public static double SecondsLeft(DateTimeOffset settledUntil, DateTimeOffset now) =>
        Math.Max(0, (settledUntil - now).TotalSeconds);

    // 一次結算的最後一個事件是間隔或住宿時，就是正在等的那一段
    public static BattleEvent? Closing(IReadOnlyList<BattleEvent> events) =>
        events.Count > 0 && events[^1] is IntervalEvent or RestEvent ? events[^1] : null;

    // 回應要回報的等待：這次事件收尾的間隔或住宿，沒有就用存下來的；沒有剩餘秒數時不回
    public static BattleEvent? Reported(IReadOnlyList<BattleEvent> events, SavedWait saved, double secondsLeft) =>
        secondsLeft <= 0 ? null : Closing(events) ?? saved.ToEvent();
}
