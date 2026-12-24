using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Domain.Progression;

// 打怪的經驗與金錢：都由內容的基本值（Lv 1）照遇到時的等級放大，不擲骰
public static class RewardFormulas
{
    private const decimal TimeoutDamageDivisor = 1.5m;
    private const decimal TimeoutExperienceFactor = 0.36m;

    // 打倒的基本經驗：內容的經驗 × 等級倍率 × 大區倍率（含所選星數的），最後四捨五入一次；不看角色等級
    public static long Experience(MonsterDefinition monster, int level, double areaMultiplier = 1) =>
        (long)Math.Round(monster.Experience * (decimal)MonsterLevel.Multiplier(level) * (decimal)areaMultiplier, MidpointRounding.AwayFromZero);

    // 超限的部分經驗：round(基本經驗 × 0.36 × (傷害值 ÷ 怪物 HP)²)，傷害值＝round(min(造成的傷害, 怪物 HP) ÷ 1.5)；
    // 基本經驗與 HP 都是放大後的
    public static long TimeoutExperience(long baseExperience, int healthPoints, int damageDealt)
    {
        if (healthPoints <= 0)
        {
            return 0;
        }

        var damageValue = Math.Round(Math.Min(damageDealt, healthPoints) / TimeoutDamageDivisor, MidpointRounding.AwayFromZero);
        // 先乘後除，只除一次：.5 的邊界不被循環小數吃掉
        var health = (decimal)healthPoints;
        var experience = baseExperience * TimeoutExperienceFactor * damageValue * damageValue / (health * health);
        return (long)Math.Round(experience, MidpointRounding.AwayFromZero);
    }

    // 打贏的金錢：內容的 money 照等級放大
    public static long Money(MonsterDefinition monster, int level) => MonsterLevel.Scale(monster.Money, level);
}
