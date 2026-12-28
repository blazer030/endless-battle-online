using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Adventure;

// 冒險開打的一場：主角照存檔、裝備與開打時刻有效的密藥、房型組成，怪物照遇到的等級，帶著的寵物從場外開始
public sealed record AdventureFight(CombatantState Player, CombatantState Monster, BattlePet? Pet, BattleOutcome Outcome)
{
    // monster 是 level 那一級的怪物；simulated 是模擬戰鬥：主角的 HP、SP 從滿的開始，並記下每個事件之後雙方的樣子
    public static AdventureFight Run(
        Character character,
        JobDefinition job,
        IReadOnlyList<JobBonus> levelBonuses,
        EquipmentBonus equipment,
        IReadOnlyList<EquippedSkill> skills,
        ChosenPotions? potions,
        CarriedPet? carriedPet,
        IReadOnlyList<CharacterBuff> buffs,
        IReadOnlyList<CharacterBuff> lodgings,
        DateTimeOffset startsAt,
        MonsterDefinition monster,
        int level,
        IRandomSource random,
        bool simulated = false)
    {
        var player = Buffs.ApplyTo(CombatBridge.ToCombatant(character, job, levelBonuses, equipment), buffs, startsAt, lodgings);
        if (simulated)
        {
            player = player with { HealthPoints = player.MaxHealthPoints, ManaPoints = player.MaxManaPoints };
        }

        var opponent = CombatantState.From(monster, level);
        var pet = carriedPet?.ToBattlePet(player);
        var outcome = WogBattle.Run(player, opponent, skills, potions, random, pet, character.Settings.EscapeHealthPointsPercent, character.Money, monster.Skills,
            recordsSnapshots: simulated);
        return new AdventureFight(player, opponent, pet, outcome);
    }

    // 這一場的遭遇事件：雙方開打時的 HP、SP，帶著的寵物還在場外
    public EncounterEvent EncounterAt(double atSeconds, MonsterDefinition monster, int level, CarriedPet? carriedPet) =>
        new(atSeconds, monster.Id, monster.Name, level, Monster.MaxHealthPoints, Monster.MaxHealthPoints,
            Player.HealthPoints, Player.MaxHealthPoints, Player.ManaPoints, Player.MaxManaPoints, carriedPet?.Pet.Name, carriedPet?.Pet.MonsterId)
        {
            MonsterElement = monster.Element,
            PetElement = carriedPet?.Species.Element,
            PetLevel = carriedPet?.Pet.Level,
            PetMaxHealthPoints = Pet?.State.MaxHealthPoints,
            PetOnField = Pet is null ? null : false,
        };
}
