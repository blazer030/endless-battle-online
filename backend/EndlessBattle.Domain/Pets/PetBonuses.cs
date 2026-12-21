namespace EndlessBattle.Domain.Pets;

// 一隻寵物四項加成的總點數（規格 pet-growth）：果實點數加上個性對應那一項的固定 100 點（不受果實 100 點的上限）；
// 能力與登場率都只從這裡取
public static class PetBonuses
{
    public const int PersonalityPoints = 100;

    public static PetBonusPoints Total(Pet pet)
    {
        var bonus = BonusOf(pet.Personality);
        return pet.FruitPoints.With(bonus, pet.FruitPoints.Of(bonus) + PersonalityPoints);
    }

    // 積極→物理傷害、冷酷→魔法傷害、鐵壁→最大 HP、危急→登場率
    public static PetBonus BonusOf(PetPersonality personality) => personality switch
    {
        PetPersonality.Aggressive => PetBonus.PhysicalDamage,
        PetPersonality.Cold => PetBonus.MagicDamage,
        PetPersonality.Ironwall => PetBonus.HealthPoints,
        _ => PetBonus.Entry,
    };
}
