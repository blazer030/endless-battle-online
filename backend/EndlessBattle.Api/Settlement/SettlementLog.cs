using EndlessBattle.Application.Adventure;

namespace EndlessBattle.Api.Settlement;

public sealed partial class SettlementLog(ILogger<SettlementLog> logger) : ISettlementLog
{
    public void Settled(SettlementRecord record) => LogSettled(
        logger, record.CharacterId, record.Scheduled ? "排程" : "玩家", record.IdleSeconds, record.Milliseconds, record.CaughtUp ? "已補完" : "還有剩");

    public void Failed(long characterId, Exception exception) => LogFailed(logger, characterId, exception);

    [LoggerMessage(LogLevel.Information, "結算角色 {CharacterId}：來源 {Source}，{IdleSeconds} 秒，花 {Milliseconds} 毫秒，{Remaining}")]
    private static partial void LogSettled(ILogger logger, long characterId, string source, long idleSeconds, long milliseconds, string remaining);

    [LoggerMessage(LogLevel.Warning, "排程結算角色 {CharacterId} 失敗，留到下一輪")]
    private static partial void LogFailed(ILogger logger, long characterId, Exception exception);
}
