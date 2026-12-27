using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Application.Inventory;

public static class EquipmentBonusLoader
{
    // 只算有效的裝備（看角色目前的職業、已達到的等級獎勵與能力）
    public static async Task<EquipmentBonus> LoadBonusAsync(
        this IEquipmentRepository equipment, Character character, IReadOnlyList<JobBonus> levelBonuses, IGameContent content, CancellationToken cancellationToken) =>
        EquipmentBonusCalculator.Sum(character, content.GetJob(character.JobId), levelBonuses, await equipment.GetAsync(character.Id, cancellationToken), content.FindItem);

    // 升級當下用的：已達到的等級獎勵改用傳進來的現職熟練度算，其他職業照 proficiency
    public static Func<Character, long, EquipmentBonus> BonusAt(IReadOnlyList<JobProficiency> proficiency, Loadout loadout, IGameContent content) =>
        (character, currentProficiency) =>
            EquipmentBonusCalculator.Sum(
                character, content.GetJob(character.JobId), LevelBonusesAt(proficiency, character, currentProficiency, content), loadout, content.FindItem);

    public static IReadOnlyList<JobBonus> LevelBonusesAt(
        IReadOnlyList<JobProficiency> proficiency, Character character, long currentProficiency, IGameContent content) =>
        ReachedLevelBonuses.Of(
            [.. proficiency.Where(row => row.JobId != character.JobId), new JobProficiency(character.JobId, currentProficiency)], content.GetJob);
}
