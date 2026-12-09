using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Progression;

// 打怪的經驗與金錢；金錢沿用 WOG 的公式（wog_fight_m.php 的 get_money）
public static class RewardFormulas
{
    private const decimal TimeoutDamageDivisor = 1.5m;
    private const decimal TimeoutExperienceFactor = 0.36m;

    // 打倒的基礎經驗：內容的固定值，不看角色等級、不擲骰
    public static long Experience(MonsterDefinition monster) => monster.Experience;

    // 超限的部分經驗：round(經驗 × 0.36 × (傷害值 ÷ 怪物 HP)²)，傷害值＝round(min(造成的傷害, 怪物 HP) ÷ 1.5)
    public static long TimeoutExperience(MonsterDefinition monster, int damageDealt)
    {
        if (monster.HealthPoints <= 0)
        {
            return 0;
        }

        var damageValue = Math.Round(Math.Min(damageDealt, monster.HealthPoints) / TimeoutDamageDivisor, MidpointRounding.AwayFromZero);
        // 先乘後除，只除一次：.5 的邊界不被循環小數吃掉
        var healthPoints = (decimal)monster.HealthPoints;
        var experience = monster.Experience * TimeoutExperienceFactor * damageValue * damageValue / (healthPoints * healthPoints);
        return (long)Math.Round(experience, MidpointRounding.AwayFromZero);
    }

    public static long Money(MonsterDefinition m, IRandomSource random)
    {
        double attackSum = m.Attack + m.MagicAttack;
        // At + Mat 為 0 時 WOG 的 hp/(at+mat) 除以零得 false，rand(0, false) = 0，金錢為 0
        if (attackSum == 0)
        {
            return 0;
        }

        double monsterLevel = m.Level;
        var levelRoll = PhpRandom.Between(random, monsterLevel / 2.5, monsterLevel);
        var attackRoll = PhpRandom.Between(random, attackSum / monsterLevel, m.HealthPoints / attackSum * 0.4);
        return (long)Math.Round(levelRoll * (attackRoll * 0.4), MidpointRounding.AwayFromZero);
    }
}
