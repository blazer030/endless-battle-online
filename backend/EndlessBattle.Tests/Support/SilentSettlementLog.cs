using EndlessBattle.Application.Adventure;

namespace EndlessBattle.Tests.Support;

public sealed class SilentSettlementLog : ISettlementLog
{
    public void Settled(SettlementRecord record)
    {
    }

    public void Failed(long characterId, Exception exception)
    {
    }
}
