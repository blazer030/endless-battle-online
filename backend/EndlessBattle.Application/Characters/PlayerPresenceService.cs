using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Application.Characters;

// 玩家送了請求就算在線：把角色最後一次玩家請求的時刻移到現在，離開上限跟著往後移
public sealed class PlayerPresenceService(ICharacterRepository characters, IClock clock)
{
    // 沒有角色、不到一分鐘前才記過、或已經超過離開上限（要等捨棄上限之後時間的那次結算）都不改
    public Task SeenAsync(long accountId, CancellationToken cancellationToken)
    {
        var now = clock.UtcNow;
        return characters.StoreLastSeenByAccountAsync(
            accountId, now, now.AddSeconds(-AdventureSimulator.MaxSimulatedSeconds), now.AddSeconds(-Character.LastSeenPrecisionSeconds), cancellationToken);
    }
}
