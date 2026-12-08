using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Application.Inventory;

public static class EquipmentBonusLoader
{
    // 只算有效的裝備（看角色目前的職業、已達到的等級獎勵與能力）
    public static async Task<EquipmentBonus> LoadBonusAsync(
        this IEquipmentRepository equipment, Character character, IReadOnlyList<JobBonus> levelBonuses, IGameContent content, CancellationToken cancellationToken) =>
        EquipmentBonusCalculator.Sum(character, content.GetJob(character.JobId), levelBonuses, await equipment.GetAsync(character.Id, cancellationToken), content.GetItem);
}
