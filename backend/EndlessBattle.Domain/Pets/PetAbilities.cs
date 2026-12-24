using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Domain.Pets;

// 寵物的能力現算不存：物種在寵物等級的樣子，再把「量」乘親密度比例，最後 HP、物理傷害、魔法傷害各乘加成
//（規格 pet-combat「A pet's abilities come from its species, level and intimacy」）
public static class PetAbilities
{
    public static MonsterDefinition Of(Pet pet, MonsterDefinition species) => WithBonuses(Of(species, pet.Level, pet.Intimacy), PetBonuses.Total(pet));

    // 加成一點 0.1%：乘 (1000＋總點數)÷1000、四捨五入；其他欄位不變。
    // 用 decimal 算（不溢位、中點精確），超過 int 上限停在上限（規格 pet-combat「Large values keep their bonus」）
    private static MonsterDefinition WithBonuses(MonsterDefinition abilities, PetBonusPoints bonuses)
    {
        static int Raised(decimal value, int points) =>
            (int)Math.Min(Math.Round(value * (1000 + points) / 1000m, MidpointRounding.AwayFromZero), int.MaxValue);
        return abilities with
        {
            HealthPoints = Raised(abilities.HealthPoints, bonuses.HealthPoints),
            Attack = Raised(abilities.Attack, bonuses.PhysicalDamage),
            MagicAttack = Raised(abilities.MagicAttack, bonuses.MagicDamage),
        };
    }

    public static MonsterDefinition Of(MonsterDefinition species, int level, int intimacy)
    {
        var atLevel = species.AtLevel(level);
        var ratio = (50 + intimacy * 0.5) / 100;
        int Multiplied(decimal value) => (int)Math.Round((double)value * ratio, MidpointRounding.AwayFromZero);
        int? MultipliedOptional(decimal? value) => value is { } given ? Multiplied(given) : null;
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
