using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Pets;

// 活力（規格 pet-combat「A pet on the field acts only when its vigor roll passes」）：機率（%）＝目前 HP × 100 ÷ 最大 HP
public static class PetVigor
{
    public static double Percent(int healthPoints, int maxHealthPoints) => healthPoints * 100.0 / maxHealthPoints;

    public static bool Passes(int healthPoints, int maxHealthPoints, IRandomSource random) =>
        CombatFormulas.Roll(Percent(healthPoints, maxHealthPoints), random);
}
