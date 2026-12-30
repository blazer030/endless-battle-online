using EndlessBattle.Application.Adventure;

namespace EndlessBattle.Api.Settlement;

public sealed partial class SettlementLog(ILogger<SettlementLog> logger) : ISettlementLog
{
    public void Failed(long characterId, Exception exception) => LogFailed(logger, characterId, exception);

    [LoggerMessage(LogLevel.Warning, "排程結算角色 {CharacterId} 失敗，留到下一輪")]
    private static partial void LogFailed(ILogger logger, long characterId, Exception exception);
}
