namespace EndlessBattle.Domain.Pets;

// 同伴頁的舊出擊率估計，7.1 改成以主人目前能力算的登場率（PetEntryChance）後移除
public static class PetBattle
{
    public const double MaxActivation = 35;

    private const double MaxBondScore = 255;
    private const double BondWeight = 10;

    // 給畫面看的估計值：對精神與玩家相同的怪物（精神比 1）；個性不再加成
    public static double EstimatedActivation(Pet pet) =>
        Math.Min(MaxActivation, pet.Intimacy / MaxBondScore * BondWeight + pet.Spirit / MaxBondScore * BondWeight + 1);
}
