using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Application.Inventory;

public static class EquipmentBonusLoader
{
    // 只算有效的裝備（看角色目前的職業與能力）
    public static async Task<EquipmentBonus> LoadBonusAsync(
        this IEquipmentRepository equipment, Character character, IGameContent content, CancellationToken cancellationToken) =>
        EquipmentBonusCalculator.Sum(character, content.GetJob(character.JobId), [], await equipment.GetAsync(character.Id, cancellationToken), content.GetItem);
}
