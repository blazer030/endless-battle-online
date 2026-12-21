using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Domain.Pets;

// 登場率（規格 pet-combat「The pet's entry is rolled once a round until it enters」）：
// (20＋2×⌊親密度÷10⌋＋登場加成點數×0.1) × 強度係數；強度係數比六項「寵物÷主角」的平均，≤1 是 1、≥1.5 是 0，中間線性歸零。
// 登場加成是寵物自己的（果實＋個性，規格 pet-growth），跟親密度那一段一起打折；技能的登場率點數由戰鬥加在係數之後
public static class PetEntryChance
{
    private const double FullStrength = 1;
    private const double NoEntryStrength = 1.5;

    public static double Percent(int intimacy, CombatantState pet, CombatantState hero, int entryPoints = 0) =>
        (20 + 2 * (intimacy / 10) + entryPoints * 0.1) * StrengthFactor(AverageStrength(pet, hero));

    private static double StrengthFactor(double average) =>
        average <= FullStrength ? 1
        : average >= NoEntryStrength ? 0
        : (NoEntryStrength - average) / (NoEntryStrength - FullStrength);

    // 主角是 0 或負的項目不列入（不打魔法的職業、負護甲）；全部不列入時平均當 0
    private static double AverageStrength(CombatantState pet, CombatantState hero)
    {
        var ratios = Items(pet).Zip(Items(hero))
            .Where(item => item.Second > 0)
            .Select(item => (double)item.First / item.Second)
            .ToList();
        return ratios.Count == 0 ? 0 : ratios.Average();
    }

    // 物理傷害上限、魔法傷害上限、物理護甲、魔法護甲、敏捷、精神
    private static int[] Items(CombatantState combatant) =>
    [
        combatant.PhysicalDamage?.Maximum ?? 0,
        combatant.MagicDamage?.Maximum ?? 0,
        combatant.PhysicalArmor,
        combatant.MagicArmor,
        combatant.Agility,
        combatant.Spirit,
    ];
}
