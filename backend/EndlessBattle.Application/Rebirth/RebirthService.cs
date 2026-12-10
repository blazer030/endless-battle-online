using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Application.Rebirth;

// Abilities 是這次轉生的六項（含保留量），完成彈窗用它，不用畫面上舊的預覽
public sealed record RebirthOutcome(CharacterProfile Profile, int RetainPercent, IReadOnlyList<RebirthAbilityValue> Abilities);

public sealed class RebirthService(
    ICharacterRepository characters,
    IJobProficiencyRepository proficiencies,
    IEquipmentRepository equipment,
    IGameContent content,
    IUnitOfWork unitOfWork)
{
    // 預覽用存檔裡的角色：不結算、不改角色（規格 rebirth「Rebirth preview endpoint」）
    public async Task<RebirthPreview> PreviewAsync(long accountId, CancellationToken cancellationToken) =>
        RebirthRules.Preview(await FindCharacterAsync(accountId, cancellationToken));

    // 熟練度、技能、背包、裝備都不動；失效的裝備留在身上
    public Task<RebirthOutcome> RebirthAsync(long accountId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var rows = await proficiencies.ListAsync(character.Id, cancellationToken);
            var levelBonuses = ReachedLevelBonuses.Of(rows, content.GetJob);
            var loadout = await equipment.GetAsync(character.Id, cancellationToken);
            RebirthResult result;
            try
            {
                result = Domain.Progression.Rebirth.Apply(character, content.GetJob(character.JobId), levelBonuses, loadout, content.GetItem);
            }
            catch (RebirthException exception)
            {
                throw new ConflictException(exception.Message, [exception.Reason]);
            }

            var updated = await characters.UpdateAsync(result.Character, cancellationToken);
            var bonus = await equipment.LoadBonusAsync(updated, levelBonuses, content, cancellationToken);
            return new RebirthOutcome(new CharacterProfile(updated, rows, bonus), result.RetainPercent, result.Abilities);
        }, cancellationToken);

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
