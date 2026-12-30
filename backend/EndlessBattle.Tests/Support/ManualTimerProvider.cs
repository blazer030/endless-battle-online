namespace EndlessBattle.Tests.Support;

// 時刻照真實時間，計時器要測試叫了才會響
public sealed class ManualTimerProvider : TimeProvider
{
    private readonly List<ManualTimer> timers = [];

    public IReadOnlyList<TimeSpan> Periods
    {
        get
        {
            lock (timers)
            {
                return timers.Select(timer => timer.Period).ToList();
            }
        }
    }

    public override ITimer CreateTimer(TimerCallback callback, object? state, TimeSpan dueTime, TimeSpan period)
    {
        var timer = new ManualTimer(callback, state, period);
        lock (timers)
        {
            timers.Add(timer);
        }

        return timer;
    }

    public void Tick()
    {
        lock (timers)
        {
            timers.ForEach(timer => timer.Tick());
        }
    }

    private sealed class ManualTimer(TimerCallback callback, object? state, TimeSpan period) : ITimer
    {
        private bool disposed;

        public TimeSpan Period { get; } = period;

        public void Tick()
        {
            if (!disposed)
            {
                callback(state);
            }
        }

        public bool Change(TimeSpan dueTime, TimeSpan period) => !disposed;

        public void Dispose() => disposed = true;

        public ValueTask DisposeAsync()
        {
            Dispose();
            return ValueTask.CompletedTask;
        }
    }
}
