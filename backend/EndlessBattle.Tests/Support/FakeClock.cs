using EndlessBattle.Application.Common;

namespace EndlessBattle.Tests.Support;

// StepPerRead：每讀一次 UtcNow 之後時間自動前進的量（預設 0），用來測「同一個請求裡讀兩次時鐘」的差異
public sealed class FakeClock(DateTimeOffset start) : IClock
{
    private DateTimeOffset now = start;

    public TimeSpan StepPerRead { get; set; }

    public DateTimeOffset UtcNow
    {
        get
        {
            var value = now;
            now += StepPerRead;
            return value;
        }
    }

    public void Advance(TimeSpan duration) => now += duration;
}
