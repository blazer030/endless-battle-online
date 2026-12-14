using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Domain.Pets;

// 寵物的能力現算不存：物種在寵物等級的樣子，再把「量」乘親密度比例（規格 pet-combat「A pet's abilities come from its species, level and intimacy」）
public static class PetAbilities
{
    public static MonsterDefinition Of(Pet pet, MonsterDefinition species) => Of(species, pet.Level, pet.Intimacy);

    public static MonsterDefinition Of(MonsterDefinition species, int level, int intimacy)
    {
        var atLevel = species.AtLevel(level);
        var ratio = (50 + intimacy * 0.5) / 100;
        int Multiplied(int value) => (int)Math.Round(value * ratio, MidpointRounding.AwayFromZero);
        int? MultipliedOptional(int? value) => value is { } given ? Multiplied(given) : null;
        return atLevel with
        {
            HealthPoints = Multiplied(atLevel.HealthPoints),
            ManaPoints = Multiplied(atLevel.ManaPoints),
            Attack = Multiplied(atLevel.Attack),
            MagicAttack = Multiplied(atLevel.MagicAttack),
            Defense = Multiplied(atLevel.Defense),
            MagicDefense = Multiplied(atLevel.MagicDefense),
            Strength = Multiplied(atLevel.Strength),
            Intelligence = Multiplied(atLevel.Intelligence),
            Agility = Multiplied(atLevel.Agility),
            Spirit = Multiplied(atLevel.Spirit),
            Hit = MultipliedOptional(atLevel.Hit),
            Evasion = MultipliedOptional(atLevel.Evasion),
            PhysicalCritical = MultipliedOptional(atLevel.PhysicalCritical),
            MagicCritical = MultipliedOptional(atLevel.MagicCritical),
            PhysicalCriticalResistance = MultipliedOptional(atLevel.PhysicalCriticalResistance),
            MagicCriticalResistance = MultipliedOptional(atLevel.MagicCriticalResistance),
            MagicResistance = MultipliedOptional(atLevel.MagicResistance),
            StatusResistance = MultipliedOptional(atLevel.StatusResistance),
        };
    }
}
