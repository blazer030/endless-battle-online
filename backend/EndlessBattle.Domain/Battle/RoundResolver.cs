using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Battle;

// 一次出手裡的一份：沒命中時 Damage 是 0；Resisted 表示魔法那一份被魔法抵抗減半
public sealed record StrikePart(AttackKind Kind, bool Hit, bool Critical, bool Resisted, int Damage);

// ElementMultiplier：有任一份命中時是這一下的屬性倍率，全部沒中時是 1
public sealed record StrikeResult(IReadOnlyList<StrikePart> Parts, double ElementMultiplier)
{
    public int Damage => Parts.Sum(part => part.Damage);
}

// 回合內的擲骰判定：先攻、單次出手
public static class RoundResolver
{
    public const double MonsterMagicChance = 80;

    // 玩家的普通攻擊照職業指定的面（規格 combat-formulas「A normal attack strikes with the sides the job names」）；
    // 沒有指定的狀態（直接建立的）打有傷害數字的面
    public static IReadOnlyList<AttackKind> PlayerKinds(CombatantState player) => player.NormalAttack switch
    {
        NormalAttack.Physical => [AttackKind.Physical],
        NormalAttack.Magic => [AttackKind.Magic],
        NormalAttack.Both => [AttackKind.Physical, AttackKind.Magic],
        _ => [.. player.PhysicalDamage is null ? [] : new[] { AttackKind.Physical }, .. player.MagicDamage is null ? [] : new[] { AttackKind.Magic }],
    };

    // 怪物每次出手只打一份：物理上限 ≥ 魔法上限打物理（不擲骰）；否則 80% 魔法、20% 物理
    public static AttackKind MonsterKind(CombatantState monster, IRandomSource random)
    {
        if (monster.PhysicalMaximum >= monster.MagicMaximum)
        {
            return AttackKind.Physical;
        }

        return CombatFormulas.Roll(MonsterMagicChance, random) ? AttackKind.Magic : AttackKind.Physical;
    }

    public static bool PlayerStrikesFirst(int playerAgility, int monsterAgility, IRandomSource random) =>
        CombatFormulas.Roll(CombatFormulas.InitiativeChance(playerAgility, monsterAgility), random);

    // attacker／defender 已套用技能修正與屬性轉換；modifiers 是雙方這一回合的技能修正（命中、暴擊、追加傷害、減傷）。
    // anyBonusKinds：不分種類的追加傷害要分給哪幾份；玩家傳職業的全部份數（連打時沒出手的那一份不給），省略時用這一下出手的份數。
    // 每一份依序：物理擲命中（魔法必中）→ 中了擲暴擊 → 擲傷害（暴擊不擲）→ 乘屬性 → 加追加傷害 → 護甲減傷 → 魔法判魔法抵抗 → 減傷技能
    public static StrikeResult Strike(
        CombatantState attacker,
        CombatantState defender,
        IReadOnlyList<AttackKind> kinds,
        IRandomSource random,
        BattleModifiers? attackerModifiers = null,
        BattleModifiers? defenderModifiers = null,
        IReadOnlyList<AttackKind>? anyBonusKinds = null)
    {
        var attackerSkills = attackerModifiers ?? new BattleModifiers();
        var defenderSkills = defenderModifiers ?? new BattleModifiers();
        var elementMultiplier = ElementTable.Multiplier(attacker.Element, defender.Element);
        if (elementMultiplier > ElementTable.Neutral)
        {
            elementMultiplier *= 1 + attackerSkills.ElementAdvantagePercent / 100;
        }

        var parts = new List<StrikePart>(kinds.Count);
        foreach (var kind in kinds)
        {
            var bonusDamage = attackerSkills.PartBonusDamage(kind) + AnyKindShare(attacker, anyBonusKinds ?? kinds, kind, attackerSkills.BonusDamage);
            parts.Add(Part(attacker, defender, kind, random, attackerSkills, defenderSkills, elementMultiplier, bonusDamage));
        }

        return new StrikeResult(parts, parts.Any(part => part.Hit) ? elementMultiplier : ElementTable.Neutral);
    }

    // 不分種類的追加傷害：只分給一份時全給那一份；分給兩份時照物理、魔法加乘的比例分，魔法拿剩下的
    private static int AnyKindShare(CombatantState attacker, IReadOnlyList<AttackKind> splitKinds, AttackKind kind, int bonusDamage)
    {
        if (splitKinds.Count < 2 || bonusDamage == 0)
        {
            return bonusDamage;
        }

        var physical = DerivedStatsRound(bonusDamage * attacker.PhysicalMultiplier / (attacker.PhysicalMultiplier + attacker.MagicMultiplier));
        return kind == AttackKind.Physical ? physical : bonusDamage - physical;
    }

    private static StrikePart Part(
        CombatantState attacker,
        CombatantState defender,
        AttackKind kind,
        IRandomSource random,
        BattleModifiers attackerSkills,
        BattleModifiers defenderSkills,
        double elementMultiplier,
        int bonusDamage)
    {
        var physical = kind == AttackKind.Physical;
        if (physical)
        {
            var hitChance = CombatFormulas.HitChance(attacker.Hit, defender.Evasion, attackerSkills.HitRate + defenderSkills.EnemyHitRate);
            if (!CombatFormulas.Roll(hitChance, random))
            {
                return new StrikePart(kind, Hit: false, Critical: false, Resisted: false, Damage: 0);
            }
        }

        var criticalChance = physical
            ? CombatFormulas.CriticalChance(attacker.PhysicalCritical, defender.PhysicalCriticalResistance, attackerSkills.CriticalChanceFor(kind))
            : CombatFormulas.CriticalChance(attacker.MagicCritical, defender.MagicCriticalResistance, attackerSkills.CriticalChanceFor(kind));
        var critical = CombatFormulas.Roll(criticalChance, random);
        var range = (physical ? attacker.PhysicalDamage : attacker.MagicDamage) ?? new DamageRange(0, 0);
        var rolled = CombatFormulas.RollPart(range, critical, attacker.CriticalDamageOf(kind) + attackerSkills.CriticalDamageFor(kind), random);
        var beforeArmor = DerivedStatsRound(rolled * elementMultiplier) + bonusDamage;
        var damage = CombatFormulas.Mitigate(beforeArmor, physical ? defender.PhysicalArmor : defender.MagicArmor, attacker.ArmorPenetration);

        var resisted = !physical && CombatFormulas.Roll(CombatFormulas.MagicResistanceChance(defender.MagicResistance, attacker.Intelligence), random);
        if (resisted)
        {
            damage = CombatFormulas.ResistMagic(damage);
        }

        return new StrikePart(kind, Hit: true, critical, resisted, defenderSkills.DamageTaken(kind, damage));
    }

    private static int DerivedStatsRound(double value) => Characters.DerivedStats.RoundLikePhp(value);
}
