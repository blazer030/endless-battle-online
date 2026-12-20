using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Battle;

// 一份傷害的上下限（擲骰時含兩端）
public sealed record DamageRange(int Minimum, int Maximum)
{
    // 百分比的增減：上下限一起乘；倍率 1 時不變
    public DamageRange Scale(double multiplier) => multiplier == 1
        ? this
        : new DamageRange(DerivedStats.RoundLikePhp(Minimum * multiplier), DerivedStats.RoundLikePhp(Maximum * multiplier));

    // 固定值的增減：加在上限（不低於 0），下限＝新上限×穩定度
    public DamageRange AddToMaximum(int amount, int stability) => amount == 0
        ? this
        : CombatFormulas.Range(Math.Max(0, Maximum + amount), stability);
}

// 基礎傷害與兩份的上下限；加乘是 0 的那一份是 null，代表不打那一種
// Terms 是權重不是 0 的能力，照力量、智力、敏捷、精神；Base 是各項能力×權重的和（不捨入）
public sealed record DamageProfile(double Base, DamageRange? Physical, DamageRange? Magic)
{
    public IReadOnlyList<DamageTerm> Terms { get; init; } = [];
}

// Product 是能力×權重（不捨入），各項的和就是 DamageProfile.Base
public sealed record DamageTerm(BaseStat Stat, int Value, double Weight)
{
    public double Product => Value * Weight;
}

// 戰鬥公式：常數都集中在這裡
public static class CombatFormulas
{
    public const int PhysicalCriticalDamage = 150;
    public const int MagicCriticalDamage = 130;
    public const int MinimumCriticalDamage = 100;
    public const int DefaultMonsterStability = 70;
    public const double ArmorCoefficient = 1;
    public const double MaximumArmorReduction = 0.9;
    // 命中值與迴避值相同時 70%；命中值每高出 1 倍加 30%（2 倍時 100%），迴避值每高出 1 倍減 20%（4 倍時 10%）
    public const double EvenHitChance = 70;
    public const double HitChancePerRatioAbove = 30;
    public const double HitChancePerRatioBelow = 20;
    public const double MinimumHitChance = 10;
    public const double MaximumHitChance = 100;
    public const double EvenCriticalChance = 20;
    // 暴擊值比抵抗每高出 1 倍加 40%（3 倍時 100%）；抵抗比暴擊值每高出 1 倍減 10%（3 倍時 0%）
    public const double CriticalChancePerRatioAbove = 40;
    public const double CriticalChancePerRatioBelow = 10;
    public const double MinimumCriticalChance = 0;
    public const double MaximumCriticalChance = 100;
    public const double MinimumInitiativeChance = 5;
    public const double MaximumInitiativeChance = 95;
    public const double BaseEscapeChance = 10;
    public const double EscapeRatioScale = 80;
    public const double MaximumEscapeChance = 90;
    public const double StatusResistanceScale = 60;
    public const double MagicResistanceScale = 40;
    public const double ResistedMagicDamage = 0.5;

    public static DamageProfile Damage(BaseStats effectiveStats, JobDamage job, int physicalAttack, int magicAttack)
    {
        var weights = job.Weights;
        var baseDamage = effectiveStats.Strength * weights.Strength
            + effectiveStats.Intelligence * weights.Intelligence
            + effectiveStats.Agility * weights.Agility
            + effectiveStats.Spirit * weights.Spirit;
        DamageTerm[] terms =
        [
            new(BaseStat.Strength, effectiveStats.Strength, weights.Strength),
            new(BaseStat.Intelligence, effectiveStats.Intelligence, weights.Intelligence),
            new(BaseStat.Agility, effectiveStats.Agility, weights.Agility),
            new(BaseStat.Spirit, effectiveStats.Spirit, weights.Spirit),
        ];
        return new DamageProfile(
            baseDamage,
            Part(baseDamage, job.PhysicalMultiplier, physicalAttack, job.Stability),
            Part(baseDamage, job.MagicMultiplier, magicAttack, job.Stability))
        {
            Terms = terms.Where(term => term.Weight != 0).ToList(),
        };
    }

    // 暴擊不擲骰，取上限×暴擊傷害（百分比：攻方的暴擊傷害加上技能加的百分點，最低 100）
    public static int RollPart(DamageRange range, bool critical, double criticalDamage, IRandomSource random)
    {
        if (!critical)
        {
            return PhpRandom.Between(random, range.Minimum, range.Maximum);
        }

        return Round(range.Maximum * Math.Max(MinimumCriticalDamage, criticalDamage) / 100.0);
    }

    // 戰鬥值乘技能的百分比（同一個戰鬥值的百分比已相加），四捨五入
    public static int ScaleRating(int rating, double percent) => Round(rating * (1 + percent / 100));

    // 護甲乘倍率：原值＋|原值|×(倍率−1)，負護甲也是加成變高、減成變低。
    // 先修到小數 6 位去掉浮點誤差（−250×1.09＝−272.49999…），再 .5 遠離零進位
    public static int ScaleArmor(int armor, double multiplier) =>
        Round(armor >= 0 ? armor * multiplier : armor * (2 - multiplier));

    // 護甲為正：減傷＝護甲÷（護甲＋係數×傷害）；護甲為負：增傷＝|護甲|÷（|護甲|＋係數×傷害）；兩者上限 90%。
    // 穿甲直接減掉護甲值，可以減到負的；命中的一份至少 1
    public static int Mitigate(int damage, int armor, int armorPenetration)
    {
        var effectiveArmor = (double)armor - armorPenetration;
        var magnitude = Math.Abs(effectiveArmor);
        var share = magnitude == 0 ? 0 : Math.Min(MaximumArmorReduction, magnitude / (magnitude + ArmorCoefficient * damage));
        var factor = effectiveArmor < 0 ? 1 + share : 1 - share;
        return Math.Max(1, Round(damage * factor));
    }

    // 命中率（%）是兩段直線，只用在物理那一份：相同時 70%；命中值較高時 70＋30×(命中值÷迴避值−1)，較低時 70−20×(迴避值÷命中值−1)。
    // 命中值 0 時 10%、迴避值 0 時 100%、雙方都是 0 時 70%；基本機率先限制在 10～100，加技能百分點後再限制一次
    public static double HitChance(int hitRating, int evasionRating, double skillPoints)
    {
        double hit = hitRating, evasion = evasionRating;
        var line = hit <= 0 && evasion <= 0 ? EvenHitChance
            : hit <= 0 ? MinimumHitChance
            : evasion <= 0 ? MaximumHitChance
            : hit >= evasion ? EvenHitChance + HitChancePerRatioAbove * (hit / evasion - 1)
            : EvenHitChance - HitChancePerRatioBelow * (evasion / hit - 1);
        var baseChance = Math.Clamp(line, MinimumHitChance, MaximumHitChance);
        return Math.Clamp(baseChance + skillPoints, MinimumHitChance, MaximumHitChance);
    }

    // 機率是百分比的小數，不先取整
    public static bool Roll(double chance, IRandomSource random) => random.NextDouble() * 100 < chance;

    // 暴擊率（%）是兩段直線＋技能百分點，限制在 0～100；比的是攻方的暴擊值與守方同一種的暴擊抵抗（寵物比雙方的敏捷＋精神）。
    // 相同時 20%；暴擊值較高時 20＋40×(暴擊值÷抵抗−1)，較低時 20−10×(抵抗÷暴擊值−1)。
    // 暴擊值 0 時基本機率 0（雙方都是 0 也是），守方抵抗 0 而攻方大於 0 時 100%；基本機率先限制在 0～100，加技能百分點後再限制一次
    public static double CriticalChance(int criticalRating, int criticalResistanceRating, double skillPoints)
    {
        double rating = criticalRating, resistance = criticalResistanceRating;
        var line = rating <= 0 ? MinimumCriticalChance
            : resistance <= 0 ? MaximumCriticalChance
            : rating >= resistance ? EvenCriticalChance + CriticalChancePerRatioAbove * (rating / resistance - 1)
            : EvenCriticalChance - CriticalChancePerRatioBelow * (resistance / rating - 1);
        var baseChance = Math.Clamp(line, MinimumCriticalChance, MaximumCriticalChance);
        return Math.Clamp(baseChance + skillPoints, MinimumCriticalChance, MaximumCriticalChance);
    }

    // 玩家先攻率（%）＝玩家敏捷²÷（玩家敏捷²＋怪物敏捷²），夾在 5～95
    public static double InitiativeChance(int playerAgility, int monsterAgility)
    {
        var (playerValue, monsterValue) = BothZeroAsOne(playerAgility, monsterAgility);
        var player = Math.Pow(playerValue, 2);
        var monster = Math.Pow(monsterValue, 2);
        return Math.Clamp(player / (player + monster) * 100, MinimumInitiativeChance, MaximumInitiativeChance);
    }

    // 逃跑率（%）＝10＋玩家敏捷÷（玩家＋怪物敏捷）×80＋技能百分點，上限 90
    public static double EscapeChance(int playerAgility, int monsterAgility, double skillPoints) =>
        Math.Min(MaximumEscapeChance, BaseEscapeChance + Ratio(playerAgility, monsterAgility) * EscapeRatioScale + skillPoints);

    // 異常狀態抵抗率（%）＝自己的異常狀態抵抗÷（自己的異常狀態抵抗＋對手的精神）×60
    public static double StatusResistance(int statusResistanceRating, int opponentSpirit) =>
        Ratio(statusResistanceRating, opponentSpirit) * StatusResistanceScale;

    // 暈眩、封技的機率乘（1−抵抗率）
    public static double Resist(double chance, double resistance) => chance * (1 - resistance / 100);

    // 疊層持續傷害的施加機率（%）＝100 ×（1−抵抗率）
    public static double LayeredApplicationChance(double resistance) => Resist(100, resistance);

    // 持續傷害乘（1−抵抗率），至少 1
    public static int ResistDamage(int damage, double resistance) => ResistDamage((double)damage, resistance);

    // 疊層的持續傷害：一層的量 × 層數不先捨入，乘完才四捨五入
    public static int ResistDamage(double damage, double resistance) =>
        Math.Max(1, Round(damage * (1 - resistance / 100)));

    // 魔法抵抗觸發率（%）＝守方的魔法抵抗÷（守方的魔法抵抗＋攻方的智力）×40；跟異常狀態抵抗分開算
    public static double MagicResistanceChance(int magicResistanceRating, int attackerIntelligence) =>
        Ratio(magicResistanceRating, attackerIntelligence) * MagicResistanceScale;

    // 觸發時，那一份魔法傷害在減傷之後再乘 50%，至少 1
    public static int ResistMagic(int damage) => Math.Max(1, Round(damage * ResistedMagicDamage));

    private static DamageRange? Part(double baseDamage, double multiplier, int equipmentAttack, int stability)
    {
        if (multiplier <= 0)
        {
            return null;
        }

        return Range(Round(baseDamage * multiplier * (1 + equipmentAttack / 100.0)), stability);
    }

    // 下限＝上限×穩定度
    public static DamageRange Range(int maximum, int stability) => new(Round(maximum * stability / 100.0), maximum);

    // 只防除以零：雙方都是 0 時當成雙方都是 1，其餘照原值比
    private static (double Own, double Opponent) BothZeroAsOne(int own, int opponent) =>
        own == 0 && opponent == 0 ? (1, 1) : (own, opponent);

    private static double Ratio(int own, int opponent)
    {
        var (ownValue, opponentValue) = BothZeroAsOne(own, opponent);
        return ownValue / (ownValue + opponentValue);
    }

    // 先收掉浮點誤差（例如 0.1×170＝17.000000000000004）再四捨五入
    private static int Round(double value) => DerivedStats.RoundLikePhp(Math.Round(value, 6));
}
