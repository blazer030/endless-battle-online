using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Battle;

// 逃跑：第 2 回合起、喝完補給後 HP 仍低於門檻時每回合擲一次，失敗沒有懲罰
public static class EscapeRules
{
    // 門檻 0 不逃
    public static bool ShouldTry(int healthPoints, int maxHealthPoints, int escapeHealthPointsPercent) =>
        escapeHealthPointsPercent > 0 && (long)healthPoints * 100 < (long)escapeHealthPointsPercent * maxHealthPoints;

    // 逃跑率看雙方敏捷；bonus 是技能加的逃跑率（百分點）
    public static bool Succeeds(IRandomSource random, int playerAgility, int monsterAgility, int bonus = 0) =>
        CombatFormulas.Roll(CombatFormulas.EscapeChance(playerAgility, monsterAgility, bonus), random);
}
