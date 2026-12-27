using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Application.Inventory;

// 裝備變動（穿脫、拆魔石）之後算出新的 HP 上限，目前 HP 高於上限就降下來；上限回升時不跟著補
public static class HealthPointsCap
{
    public static Character After(Character character, IReadOnlyList<JobBonus> levelBonuses, Loadout after, IGameContent content) =>
        Vitals.CapHealthPoints(
            character,
            DerivedStats.MaxHealthPointsOf(character, EquipmentBonusCalculator.Sum(character, content.GetJob(character.JobId), levelBonuses, after, content.FindItem)));
}
