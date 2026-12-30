using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Tests.Support;

// 某一次寫入（或列出角色）之前插進別的請求或失敗：各執行一次就清掉
public sealed class WriteInterruptions
{
    public Func<Task>? BeforeUpdate { get; set; }

    public Func<Task>? BeforeStoreLastSeen { get; set; }

    public Func<Task>? BeforeList { get; set; }
}

public sealed class InterruptedCharacterRepository(ICharacterRepository inner, WriteInterruptions interruptions) : ICharacterRepository
{
    public Task<Character?> FindByAccountAsync(long accountId, CancellationToken cancellationToken) => inner.FindByAccountAsync(accountId, cancellationToken);

    public async Task<IReadOnlyList<Character>> ListAdventuringAsync(DateTimeOffset settledAt, CancellationToken cancellationToken)
    {
        if (interruptions.BeforeList is { } interrupt)
        {
            interruptions.BeforeList = null;
            await interrupt();
        }

        return await inner.ListAdventuringAsync(settledAt, cancellationToken);
    }

    public Task<Character> AddAsync(Character character, CancellationToken cancellationToken) => inner.AddAsync(character, cancellationToken);

    public async Task<Character> UpdateAsync(Character character, CancellationToken cancellationToken)
    {
        if (interruptions.BeforeUpdate is { } interrupt)
        {
            interruptions.BeforeUpdate = null;
            await interrupt();
        }

        return await inner.UpdateAsync(character, cancellationToken);
    }

    public async Task StoreLastSeenAsync(long characterId, DateTimeOffset lastSeenAt, CancellationToken cancellationToken)
    {
        if (interruptions.BeforeStoreLastSeen is { } interrupt)
        {
            interruptions.BeforeStoreLastSeen = null;
            await interrupt();
        }

        await inner.StoreLastSeenAsync(characterId, lastSeenAt, cancellationToken);
    }

    public Task StoreLastSeenByAccountAsync(
        long accountId, DateTimeOffset lastSeenAt, DateTimeOffset earliest, DateTimeOffset latest, CancellationToken cancellationToken) =>
        inner.StoreLastSeenByAccountAsync(accountId, lastSeenAt, earliest, latest, cancellationToken);
}
