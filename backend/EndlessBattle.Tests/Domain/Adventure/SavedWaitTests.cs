using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Tests.Domain.Adventure;

// 存下來的等待只留畫牌子需要的資料，還原時事件的時刻一律 0
public class SavedWaitTests
{
    [Fact]
    public void From_RestAfterADefeat_RestoresTheSameRest()
    {
        var saved = SavedWait.From(new RestEvent(41, Cost: 35, ExperiencePenalty: true, WaitSeconds: 20, Defeated: true));

        Assert.Equal(new SavedWait("rest", 20, 35, true, true), saved);
        Assert.Equal(new RestEvent(0, Cost: 35, ExperiencePenalty: true, WaitSeconds: 20, Defeated: true), saved.ToEvent());
    }

    [Fact]
    public void From_Interval_RestoresTheSameInterval()
    {
        var saved = SavedWait.From(new IntervalEvent(1.5, 5));

        Assert.Equal(new SavedWait("interval", 5, null, null, null), saved);
        Assert.Equal(new IntervalEvent(0, 5), saved.ToEvent());
    }

    [Fact]
    public void From_NoWait_IsNone()
    {
        Assert.Equal(SavedWait.None, SavedWait.From(null));
    }

    // 舊角色是空的；不認得的種類、缺欄位都當成沒有
    [Theory]
    [MemberData(nameof(Unreadable))]
    public void ToEvent_UnreadableIsNone(SavedWait saved)
    {
        Assert.Null(saved.ToEvent());
    }

    public static TheoryData<SavedWait> Unreadable() =>
    [
        SavedWait.None,
        new SavedWait("sleep", 5, null, null, null),
        new SavedWait("interval", null, null, null, null),
        new SavedWait("rest", 20, null, false, true),
        new SavedWait("rest", 20, 0, null, true),
        new SavedWait("rest", 20, 0, false, null),
    ];
}
