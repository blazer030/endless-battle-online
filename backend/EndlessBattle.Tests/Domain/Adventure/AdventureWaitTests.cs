using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Tests.Domain.Adventure;

// 回應要回報的等待：這次事件收尾的間隔或住宿，沒有事件就用存下來的；沒有剩餘秒數時不回
public class AdventureWaitTests
{
    private static readonly SavedWait DefeatedRest = new("rest", 20, 0, false, true);

    [Fact]
    public void Reported_WithoutEvents_IsTheSavedWait()
    {
        Assert.Equal(new RestEvent(0, 0, false, 20, true), AdventureWait.Reported([], DefeatedRest, secondsLeft: 12));
    }

    [Fact]
    public void Reported_WithEvents_IsTheirClosingWait()
    {
        IReadOnlyList<BattleEvent> events = [new EncounterEvent(0, "m", "m", 1, 10, 10, 10, 10, 5, 5), new IntervalEvent(1.5, 5)];

        Assert.Equal(new IntervalEvent(1.5, 5), AdventureWait.Reported(events, DefeatedRest, secondsLeft: 4));
    }

    [Fact]
    public void Reported_NoSecondsLeft_IsNone()
    {
        Assert.Null(AdventureWait.Reported([], DefeatedRest, secondsLeft: 0));
    }

    [Fact]
    public void Reported_NothingSaved_IsNone()
    {
        Assert.Null(AdventureWait.Reported([], SavedWait.None, secondsLeft: 3));
    }
}
