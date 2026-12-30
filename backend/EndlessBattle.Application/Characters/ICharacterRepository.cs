using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Application.Characters;

public interface ICharacterRepository
{
    Task<Character?> FindByAccountAsync(long accountId, CancellationToken cancellationToken);

    // 已經開始冒險、結算點不晚於 settledAt 的角色，依編號排序（排程用）
    Task<IReadOnlyList<Character>> ListAdventuringAsync(DateTimeOffset settledAt, CancellationToken cancellationToken);

    // 帳號已有角色或名稱重複時丟 ConflictException，原因分別是 ACCOUNT_HAS_CHARACTER、CHARACTER_NAME_TAKEN
    Task<Character> AddAsync(Character character, CancellationToken cancellationToken);

    // 以 character.Version 作為預期版本更新，成功後回傳 Version + 1 的角色；版本不符丟 ConflictException。
    // 最後一次玩家請求的時刻只會往後移：讀取之後玩家又送了請求時，留著較晚的
    Task<Character> UpdateAsync(Character character, CancellationToken cancellationToken);

    // 只存最後一次玩家請求的時刻，不動版本：沒東西可結算的請求用，不會讓同時在改角色的請求衝突。
    // 只往後移：已存的時刻較晚時不動
    Task StoreLastSeenAsync(long characterId, DateTimeOffset lastSeenAt, CancellationToken cancellationToken);

    // 同上，但已存的時刻在 earliest～latest 之間才改；帳號沒有角色時什麼都不做
    Task StoreLastSeenByAccountAsync(
        long accountId, DateTimeOffset lastSeenAt, DateTimeOffset earliest, DateTimeOffset latest, CancellationToken cancellationToken);
}
