using System.Collections.Concurrent;
using EndlessBattle.Application.Adventure;

namespace EndlessBattle.Infrastructure.Concurrency;

// 行程內的鎖，要註冊成單例。多台 API 時兩邊可能同時算，由角色的版本鎖擋下後寫的一方
public sealed class CharacterSettlementGate : ICharacterSettlementGate
{
    // 每個角色一個，用過就留著：數量不會超過角色數
    private readonly ConcurrentDictionary<long, SemaphoreSlim> semaphores = new();

    public async Task<IDisposable> EnterAsync(long characterId, CancellationToken cancellationToken)
    {
        var semaphore = SemaphoreOf(characterId);
        await semaphore.WaitAsync(cancellationToken);
        return new Turn(semaphore);
    }

    public IDisposable? TryEnter(long characterId)
    {
        var semaphore = SemaphoreOf(characterId);
        return semaphore.Wait(0) ? new Turn(semaphore) : null;
    }

    private SemaphoreSlim SemaphoreOf(long characterId) => semaphores.GetOrAdd(characterId, _ => new SemaphoreSlim(1, 1));

    private sealed class Turn(SemaphoreSlim semaphore) : IDisposable
    {
        private int released;

        public void Dispose()
        {
            if (Interlocked.Exchange(ref released, 1) == 0)
            {
                semaphore.Release();
            }
        }
    }
}
