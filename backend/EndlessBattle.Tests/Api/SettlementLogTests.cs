using EndlessBattle.Api.Settlement;
using EndlessBattle.Application.Adventure;
using Microsoft.Extensions.Logging;

namespace EndlessBattle.Tests.Api;

// 規格 scheduled-settlement「Every settlement pass is recorded」：正式環境的設定（Information 以上）看得到
public class SettlementLogTests
{
    private sealed class RecordingLogger : ILogger<SettlementLog>
    {
        public List<(LogLevel Level, string Message, Exception? Exception)> Entries { get; } = [];

        public IDisposable? BeginScope<TState>(TState state)
            where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) => true;

        public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter) =>
            Entries.Add((logLevel, formatter(state, exception), exception));
    }

    [Theory]
    [InlineData(true, true, "結算角色 7：來源 排程，600 秒，花 35 毫秒，已補完")]
    [InlineData(false, false, "結算角色 7：來源 玩家，600 秒，花 35 毫秒，還有剩")]
    public void A_pass_is_one_information_entry(bool scheduled, bool caughtUp, string expected)
    {
        var logger = new RecordingLogger();

        new SettlementLog(logger).Settled(new SettlementRecord(7, scheduled, 600, 35, caughtUp));

        Assert.Equal([(LogLevel.Information, expected, null)], logger.Entries);
    }

    [Fact]
    public void A_failure_is_a_warning_naming_the_character()
    {
        var logger = new RecordingLogger();
        var exception = new InvalidOperationException("壞了");

        new SettlementLog(logger).Failed(7, exception);

        Assert.Equal([(LogLevel.Warning, "排程結算角色 7 失敗，留到下一輪", exception)], logger.Entries);
    }

    // 正式環境把 Microsoft.AspNetCore 調到 Warning，結算紀錄不能落在那一類
    [Fact]
    public void The_category_is_our_own()
    {
        Assert.StartsWith("EndlessBattle.", typeof(SettlementLog).FullName);
    }
}
