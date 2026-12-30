using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Application.Adventure;

// 排程的一輪：該結算的角色各補一段。一個角色失敗（含寫入衝突）記下來就換下一個，整輪不中斷
public sealed class IdleSettlementService(ICharacterRepository characters, AdventureService adventure, ISettlementLog log, IClock clock)
{
    public async Task SettleRoundAsync(CancellationToken cancellationToken)
    {
        var now = clock.UtcNow;
        var listed = await characters.ListAdventuringAsync(now.AddSeconds(-Character.ScheduledSettlementMinimumSeconds), cancellationToken);
        foreach (var character in listed.Where(character => character.IdleSettlementDue(now)))
        {
            try
            {
                await adventure.SettleIdleAsync(character, cancellationToken);
            }
            catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
            {
                log.Failed(character.Id, exception);
            }

            cancellationToken.ThrowIfCancellationRequested();
        }
    }
}
