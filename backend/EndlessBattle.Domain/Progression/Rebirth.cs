using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Progression;

public sealed record RebirthResult(Character Character, int RetainPercent, IReadOnlyList<RebirthAbilityValue> Abilities);

public sealed class RebirthException(string reason) : Exception("無法轉生")
{
    public string Reason { get; } = reason;
}

public static class Rebirth
{
    // 未達 Lv 100 丟 LEVEL_TOO_LOW；六項照預覽的 After，本輪成長歸零、次數 +1；不碰地點。
    // settledAt 是轉生前那次結算的時刻：結算後還在住宿裡就結束住宿，其餘情況不碰結算時間
    public static RebirthResult Apply(
        Character character, DateTimeOffset settledAt, JobDefinition job, IReadOnlyList<JobBonus> levelBonuses, Loadout loadout, Func<string, ItemDefinition?> items)
    {
        if (!RebirthRules.Available(character.Level))
        {
            throw new RebirthException(ErrorCodes.LevelTooLow);
        }

        var preview = RebirthRules.Preview(character);
        var after = preview.Abilities.ToDictionary(ability => ability.Ability, ability => ability.After);
        var reborn = character with
        {
            Level = 1,
            Experience = 0,
            NextLevelExperience = CharacterFactory.StartingNextLevelExperience,
            Base = new BaseStats(
                after[RebirthAbility.Strength], after[RebirthAbility.Intelligence], after[RebirthAbility.Agility], after[RebirthAbility.Spirit]),
            BaseMaxHealthPoints = after[RebirthAbility.MaxHealthPoints],
            BaseMaxManaPoints = after[RebirthAbility.MaxManaPoints],
            RoundGrowth = RoundGrowth.Zero,
            RebirthCount = character.RebirthCount + 1,
        };
        // 住宿費與扣的經驗不退；場次間隔、已等完的住宿不動（規格 rebirth「Rebirth ends a rest in progress」）
        if (character.SavedWait.IsRest && character.LastSettledAt > settledAt)
        {
            reborn = reborn with { LastSettledAt = settledAt, SavedWait = SavedWait.None };
        }
        // HP 補到轉生後的上限（只算轉生後仍生效的裝備），SP 補到基礎上限
        var equipment = EquipmentBonusCalculator.Sum(reborn, job, levelBonuses, loadout, items);
        reborn = reborn with
        {
            HealthPoints = DerivedStats.MaxHealthPointsOf(reborn, equipment),
            ManaPoints = reborn.BaseMaxManaPoints,
        };
        return new RebirthResult(reborn, preview.RetainPercent, preview.Abilities);
    }
}
