using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Battle;

public readonly record struct AttackResult(bool Hit, bool Critical, int Damage, double ElementMultiplier);

// 回合內的擲骰判定：攻擊方式、先攻、單次攻擊
public static class RoundResolver
{
    private const double BaseCriticalChance = 10;
    private const double BaseCriticalMultiplier = 1.2;
    private const double MaximumCriticalChance = 20;
    private const double MaximumCriticalMultiplier = 2;

    // WOG m_type：at ≥ mat 物理；否則 rand(1,10) ≤ 8 魔法、其餘物理
    public static AttackKind ChooseKind(int at, int mat, IRandomSource random)
    {
        if (at >= mat)
        {
            return AttackKind.Physical;
        }

        return PhpRandom.Between(random, 1, 10) <= 8 ? AttackKind.Magic : AttackKind.Physical;
    }

    public static bool PlayerStrikesFirst(int playerAgility, int monsterAgility, IRandomSource random) =>
        PhpRandom.Between(random, 1, 100) <= (playerAgility > monsterAgility ? 70 : 30);

    // rag、暴擊率加成（這次攻擊方式的）、附加傷害、暴擊倍率上限加成來自技能（BattleModifiers）
    public static AttackResult Strike(
        CombatantState attacker,
        CombatantState defender,
        AttackKind kind,
        IRandomSource random,
        int rag = 0,
        double criticalChanceBonus = 0,
        int bonusDamage = 0,
        double criticalCapPercent = 0,
        double elementAdvantagePercent = 0)
    {
        var physical = kind == AttackKind.Physical;

        // 魔法必中
        if (physical && !PhysicalHits(attacker.Agility, defender.Agility, rag, random))
        {
            return new AttackResult(Hit: false, Critical: false, Damage: 0, ElementMultiplier: 1.0);
        }

        var (criticalChance, criticalMultiplier) = physical
            ? CriticalOdds(attacker.Agility, defender.Agility, criticalCapPercent)
            : CriticalOdds(attacker.Spirit, defender.Spirit, criticalCapPercent);

        // 暴擊率技能加在 20% 上限之後、不再封頂
        var critical = PhpRandom.Between(random, 1, 100) < criticalChance + criticalChanceBonus;
        // 屬性迫害：剋制時倍率再提高
        var elementMultiplier = ElementTable.Multiplier(attacker.Element, defender.Element);
        if (elementMultiplier > ElementTable.Neutral)
        {
            elementMultiplier *= 1 + elementAdvantagePercent / 100;
        }
        var (attack, defense) = physical ? (attacker.PhysicalMaximum, defender.PhysicalArmor) : (attacker.MagicMaximum, defender.MagicArmor);
        var damage = WogDamage.Fight(critical ? attack * criticalMultiplier : attack, defense, elementMultiplier, random, bonusDamage: bonusDamage);
        return new AttackResult(Hit: true, critical, damage, elementMultiplier);
    }

    // 物理比敏捷、魔法比精神；攻方較高時依比值提高，怪物與玩家用同一套；criticalCapPercent 把倍率上限提高該百分比
    public static (double Chance, double Multiplier) CriticalOdds(int attackerStat, int defenderStat, double criticalCapPercent = 0)
    {
        if (attackerStat <= defenderStat)
        {
            return (BaseCriticalChance, BaseCriticalMultiplier);
        }

        var ratio = (double)attackerStat / defenderStat;
        return (Math.Min(MaximumCriticalChance, ratio * BaseCriticalChance), Math.Min(ratio * BaseCriticalMultiplier, MaximumCriticalMultiplier * (1 + criticalCapPercent / 100)));
    }

    // agi/(agi+敵agi)×100 + rag + 20 > rand(1,100)；rag 目前只有技能（戰神之怒）會改，裝備加成在計畫 7
    private static bool PhysicalHits(int attackerAgility, int defenderAgility, int rag, IRandomSource random) =>
        (double)attackerAgility / (attackerAgility + defenderAgility) * 100 + rag + 20 > PhpRandom.Between(random, 1, 100);
}
