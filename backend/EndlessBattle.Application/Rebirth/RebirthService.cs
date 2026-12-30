using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Application.Rebirth;

// Abilities 是這次轉生的六項（含保留量），完成彈窗用它，不用畫面上舊的預覽；Settled 是轉生前先結算的那次推進
public sealed record RebirthOutcome(CharacterProfile Profile, int RetainPercent, IReadOnlyList<RebirthAbilityValue> Abilities, AdvanceResult Settled);

public sealed class RebirthService(
    ICharacterRepository characters,
    IEquipmentRepository equipment,
    IGameContent content,
    IUnitOfWork unitOfWork,
    AdventureService adventure)
{
    // 預覽用存檔裡的角色：不結算、不改角色（規格 rebirth「Rebirth preview endpoint」）
    public async Task<RebirthPreview> PreviewAsync(long accountId, CancellationToken cancellationToken) =>
        RebirthRules.Preview(await FindCharacterAsync(accountId, cancellationToken));

    // 先用轉生前的角色結算冒險（自己一筆交易，等級不夠被拒時結算照樣存下），再對結算後的角色判定等級並轉生；
    // 熟練度、技能、背包、裝備都不動，失效的裝備留在身上（規格 rebirth「Rebirth settles the adventure first」）
    public async Task<RebirthOutcome> RebirthAsync(long accountId, CancellationToken cancellationToken)
    {
        var settled = await adventure.SettleAsync(accountId, cancellationToken);
        return await unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = settled.Character;
            var levelBonuses = ReachedLevelBonuses.Of(settled.JobProficiency, content.GetJob);
            var loadout = await equipment.GetAsync(character.Id, cancellationToken);
            RebirthResult result;
            try
            {
                result = Domain.Progression.Rebirth.Apply(
                    character, settled.SettledAt, content.GetJob(character.JobId), levelBonuses, loadout, content.FindItem);
            }
            catch (RebirthException exception)
            {
                throw new ConflictException(exception.Message, [exception.Reason]);
            }

            // 角色的版本更新是交易裡第一個寫入；結算後若有並行變更，由版本鎖擋下
            var updated = await characters.UpdateAsync(result.Character, cancellationToken);
            var delivered = await adventure.DeliverAsync(settled, cancellationToken);
            var bonus = await equipment.LoadBonusAsync(updated, levelBonuses, content, cancellationToken);
            return new RebirthOutcome(
                new CharacterProfile(updated, settled.JobProficiency, bonus), result.RetainPercent, result.Abilities, WithWaitOf(delivered, updated));
        }, cancellationToken);
    }

    // 回報的等待照轉生後的角色（轉生結束住宿時就沒有等待）；事件、離開期間報告與回報的角色照結算原樣
    // （規格 rebirth「Rebirth endpoint」）
    private static AdvanceResult WithWaitOf(AdvanceResult settled, Character reborn) =>
        settled with { Character = settled.Character with { LastSettledAt = reborn.LastSettledAt, SavedWait = reborn.SavedWait } };

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
