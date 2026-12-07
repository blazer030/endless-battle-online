using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Battle;

// 一份傷害的上下限（擲骰時含兩端）
public sealed record DamageRange(int Minimum, int Maximum);

// 基礎傷害與兩份的上下限；加乘是 0 的那一份是 null，代表不打那一種
public sealed record DamageProfile(double Base, DamageRange? Physical, DamageRange? Magic);

// 戰鬥公式：常數都集中在這裡
public static class CombatFormulas
{
    public const int PhysicalCriticalDamage = 150;
    public const int MagicCriticalDamage = 130;
    public const double ArmorCoefficient = 1;
    public const double MaximumArmorReduction = 0.9;

    public static DamageProfile Damage(BaseStats effectiveStats, JobDamage job, int physicalAttack, int magicAttack)
    {
        var weights = job.Weights;
        var baseDamage = effectiveStats.Strength * weights.Strength
            + effectiveStats.Intelligence * weights.Intelligence
            + effectiveStats.Agility * weights.Agility
            + effectiveStats.Spirit * weights.Spirit;
        return new DamageProfile(
            baseDamage,
            Part(baseDamage, job.PhysicalMultiplier, physicalAttack, job.Stability),
            Part(baseDamage, job.MagicMultiplier, magicAttack, job.Stability));
    }

    // 暴擊不擲骰，取上限×暴擊傷害（百分比，含技能加的百分點）
    public static int RollPart(DamageRange range, AttackKind kind, bool critical, int criticalDamageBonus, IRandomSource random)
    {
        if (!critical)
        {
            return PhpRandom.Between(random, range.Minimum, range.Maximum);
        }

        var criticalDamage = (kind == AttackKind.Physical ? PhysicalCriticalDamage : MagicCriticalDamage) + criticalDamageBonus;
        return Round(range.Maximum * criticalDamage / 100.0);
    }

    // 減傷＝護甲÷（護甲＋係數×傷害），上限 90%；穿甲先打折護甲；命中的一份至少 1
    public static int Mitigate(int damage, int armor, int armorPenetration)
    {
        var effectiveArmor = armor * (1 - armorPenetration / 100.0);
        var reduction = effectiveArmor <= 0
            ? 0
            : Math.Min(MaximumArmorReduction, effectiveArmor / (effectiveArmor + ArmorCoefficient * damage));
        return Math.Max(1, Round(damage * (1 - reduction)));
    }

    private static DamageRange? Part(double baseDamage, double multiplier, int equipmentAttack, int stability)
    {
        if (multiplier <= 0)
        {
            return null;
        }

        var maximum = Round(baseDamage * multiplier * (1 + equipmentAttack / 100.0));
        return new DamageRange(Round(maximum * stability / 100.0), maximum);
    }

    // 先收掉浮點誤差（例如 0.1×170＝17.000000000000004）再四捨五入
    private static int Round(double value) => DerivedStats.RoundLikePhp(Math.Round(value, 6));
}
