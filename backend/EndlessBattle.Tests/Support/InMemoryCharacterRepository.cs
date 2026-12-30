using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Tests.Support;

// 應用層測試用：行為與 CharacterRepository 一致，包括版本檢查
public sealed class InMemoryCharacterRepository : ICharacterRepository, IRestorableRepository
{
    private readonly Dictionary<long, Character> charactersByAccount = [];
    private long nextId = 1;

    public Task<Character?> FindByAccountAsync(long accountId, CancellationToken cancellationToken) =>
        Task.FromResult(charactersByAccount.GetValueOrDefault(accountId));

    public Task<IReadOnlyList<Character>> ListAdventuringAsync(DateTimeOffset settledAt, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<Character>>(charactersByAccount.Values
            .Where(character => !character.AwaitingFirstEntry && character.LastSettledAt <= settledAt).OrderBy(character => character.Id).ToList());

    public Task<Character> AddAsync(Character character, CancellationToken cancellationToken)
    {
        if (charactersByAccount.ContainsKey(character.AccountId))
        {
            throw new ConflictException("此帳號已有角色", ["ACCOUNT_HAS_CHARACTER"]);
        }

        var stored = character with { Id = nextId++ };
        charactersByAccount[character.AccountId] = stored;
        return Task.FromResult(stored);
    }

    public Task<Character> UpdateAsync(Character character, CancellationToken cancellationToken)
    {
        var existing = charactersByAccount[character.AccountId];
        if (existing.Version != character.Version)
        {
            throw new ConflictException("版本不符", ["CONCURRENT_UPDATE"]);
        }

        var stored = character with
        {
            Version = character.Version + 1,
            LastSeenAt = existing.LastSeenAt > character.LastSeenAt ? existing.LastSeenAt : character.LastSeenAt,
        };
        charactersByAccount[character.AccountId] = stored;
        return Task.FromResult(stored);
    }

    public Task StoreLastSeenAsync(long characterId, DateTimeOffset lastSeenAt, CancellationToken cancellationToken)
    {
        var existing = charactersByAccount.Values.Single(character => character.Id == characterId);
        charactersByAccount[existing.AccountId] = existing with { LastSeenAt = lastSeenAt > existing.LastSeenAt ? lastSeenAt : existing.LastSeenAt };
        return Task.CompletedTask;
    }

    public Task StoreLastSeenByAccountAsync(
        long accountId, DateTimeOffset lastSeenAt, DateTimeOffset earliest, DateTimeOffset latest, CancellationToken cancellationToken) =>
        charactersByAccount.TryGetValue(accountId, out var existing) && existing.LastSeenAt >= earliest && existing.LastSeenAt <= latest
            ? StoreLastSeenAsync(existing.Id, lastSeenAt, cancellationToken)
            : Task.CompletedTask;

    public Action Snapshot()
    {
        var saved = new Dictionary<long, Character>(charactersByAccount);
        var savedNextId = nextId;
        return () =>
        {
            charactersByAccount.Clear();
            foreach (var (accountId, character) in saved)
            {
                charactersByAccount[accountId] = character;
            }

            nextId = savedNextId;
        };
    }
}
