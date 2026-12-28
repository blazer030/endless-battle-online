using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Battle;

// 出手一方的「下一擊」套在這次出手的每一下上：傷害 ×（1＋DamagePercent÷100）、AlwaysCritical 時每一份打中就暴擊（規格 skill-effects「Strengthening the next hit」）
public sealed record NextHitBoost(double DamagePercent, bool AlwaysCritical)
{
    public double Factor => 1 + DamagePercent / 100;
}

// 一次出手裡的一份：Kind 是判定面；沒命中時 Damage 是 0；Resisted 表示被魔法抵抗減半（只有魔法類型）
public sealed record StrikePart(AttackKind Kind, bool Hit, bool Critical, bool Resisted, int Damage)
{
    // 造成的類型；普通攻擊等於判定面，技能的一擊是出手設定的類型
    public DamageType DamageType { get; init; } = DamageTypeOf(Kind);

    // Damage 裡不過護甲的部分（規格 skill-strikes「Part of a hit can be true damage」）；沒切分的一份是 0，類型就是 True 的也是 0
    public int TrueDamage { get; init; }

    // 普通攻擊的每一份，造成的類型就是判定面
    public static DamageType DamageTypeOf(AttackKind kind) => kind == AttackKind.Physical ? DamageType.Physical : DamageType.Magic;
}

// ElementMultiplier：有任一份命中時是這一下的屬性倍率，全部沒中時是 1
public sealed record StrikeResult(IReadOnlyList<StrikePart> Parts, double ElementMultiplier)
{
    public int Damage => Parts.Sum(part => part.Damage);

    // 各份護甲前的傷害（含屬性與追加傷害），順序同 Parts；沒中的一份是 0。給反射用（規格 skill-effects「Reflecting damage back」）
    public IReadOnlyList<int> BeforeArmor { get; init; } = [];

    // 從各份的傷害扣掉 amount：先扣魔法類型的那一份，再扣其他的，每一份最低 0；一份裡先扣過護甲的部分，剩 0 才扣真實傷害。護甲前的傷害不變
    public StrikeResult Lowered(int amount)
    {
        if (amount <= 0)
        {
            return this;
        }

        var parts = Parts.ToList();
        foreach (var index in Enumerable.Range(0, parts.Count).OrderBy(index => parts[index].DamageType == DamageType.Magic ? 0 : 1))
        {
            if (amount <= 0)
            {
                break;
            }

            var cut = Math.Min(amount, parts[index].Damage);
            var left = parts[index].Damage - cut;
            parts[index] = parts[index] with { Damage = left, TrueDamage = Math.Min(parts[index].TrueDamage, left) };
            amount -= cut;
        }

        return this with { Parts = parts };
    }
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
    // 每一份依序：物理擲命中（魔法必中）→ 中了擲暴擊 → 擲傷害（暴擊再乘暴擊傷害）→ 乘屬性 → 加追加傷害 → 護甲減傷 → 魔法判魔法抵抗 → 減傷技能
    public static StrikeResult Strike(
        CombatantState attacker,
        CombatantState defender,
        IReadOnlyList<AttackKind> kinds,
        IRandomSource random,
        BattleModifiers? attackerModifiers = null,
        BattleModifiers? defenderModifiers = null,
        IReadOnlyList<AttackKind>? anyBonusKinds = null,
        NextHitBoost? nextHit = null)
    {
        var attackerSkills = attackerModifiers ?? new BattleModifiers();
        var defenderSkills = defenderModifiers ?? new BattleModifiers();
        var elementMultiplier = ElementMultiplier(attacker, defender, attackerSkills);
        var parts = new List<(StrikePart, int)>(kinds.Count);
        foreach (var kind in kinds)
        {
            var bonusDamage = attackerSkills.PartBonusDamage(kind) + AnyKindShare(attacker, anyBonusKinds ?? kinds, kind, attackerSkills.BonusDamage);
            var range = (kind == AttackKind.Physical ? attacker.PhysicalDamage : attacker.MagicDamage) ?? new DamageRange(0, 0);
            // 下一擊：上下限乘倍率、四捨五入後再擲；追加傷害不乘
            if (nextHit is { Factor: not 1 } boost)
            {
                range = new DamageRange(ScaledRound(range.Minimum * boost.Factor), ScaledRound(range.Maximum * boost.Factor));
            }

            parts.Add(Part(attacker, defender, kind, StrikePart.DamageTypeOf(kind), range, random, attackerSkills, defenderSkills, elementMultiplier, bonusDamage,
                nextHit is { AlwaysCritical: true } ? HitAdjustments.None with { AlwaysCritical = true } : null));
        }

        return Result(parts, elementMultiplier, defender, defenderSkills);
    }

    // 攻擊技能自己的一擊（規格 skill-strikes）：只有一份，傷害照來源算；判定面的追加傷害與不分種類的追加傷害整份加進來。
    // skillPointsSpent 是這次發動算出的 SP 消耗量，給 DamagePerSkillPointSpent 用
    public static StrikeResult SkillHit(
        CombatantState attacker,
        CombatantState defender,
        SkillStrike strike,
        IRandomSource random,
        BattleModifiers? attackerModifiers = null,
        BattleModifiers? defenderModifiers = null,
        int skillPointsSpent = 0,
        IReadOnlyList<AttackKind>? normalAttackKinds = null,
        NextHitBoost? nextHit = null)
    {
        var attackerSkills = attackerModifiers ?? new BattleModifiers();
        var defenderSkills = defenderModifiers ?? new BattleModifiers();
        var elementMultiplier = ElementMultiplier(attacker, defender, attackerSkills);
        if (strike.Source == StrikeSource.NormalAttack)
        {
            return NormalAttackHit(attacker, defender, strike, normalAttackKinds ?? throw new ArgumentNullException(nameof(normalAttackKinds), "來源是普通攻擊的出手要給普通攻擊的面"),
                random, attackerSkills, defenderSkills, elementMultiplier, skillPointsSpent, nextHit);
        }

        if (strike.Source == StrikeSource.BothDamage)
        {
            return BothDamageHit(attacker, defender, strike, random, attackerSkills, defenderSkills, elementMultiplier, skillPointsSpent, nextHit);
        }

        var judged = strike.JudgedSide;
        var bonusDamage = attackerSkills.PartBonusDamage(judged) + attackerSkills.BonusDamage;
        // 有機率的調整照清單順序每一下各擲一次，擲在命中之前；沒有機率的一定有、不擲骰
        var modifiers = RollModifiers(strike, attacker, defender, random);
        var range = ScaledByModifiers(StrikeRange(attacker, strike), modifiers, skillPointsSpent, nextHit);
        var part = Part(attacker, defender, judged, strike.DamageType ?? throw new InvalidOperationException($"來源 {strike.Source} 的出手必須有 DamageType"), range, random, attackerSkills, defenderSkills, elementMultiplier, bonusDamage,
            HitAdjustments.Of(modifiers, nextHit));
        return Result([part], elementMultiplier, defender, defenderSkills);
    }

    // 來源是普通攻擊的一下（規格 skill-strikes「Skills can follow the caster's normal attack」）：照普通攻擊的每一面算，
    // 打之前的傷害（含追加傷害）乘 Percent%；傷害倍率與「每消耗 1 SP 加傷害」也乘在這裡
    private static StrikeResult NormalAttackHit(
        CombatantState attacker,
        CombatantState defender,
        SkillStrike strike,
        IReadOnlyList<AttackKind> kinds,
        IRandomSource random,
        BattleModifiers attackerSkills,
        BattleModifiers defenderSkills,
        double elementMultiplier,
        int skillPointsSpent,
        NextHitBoost? nextHit)
    {
        var modifiers = RollModifiers(strike, attacker, defender, random);
        var damagePercent = modifiers.FirstOrDefault(modifier => modifier.Kind == StrikeModifierKind.DamageMultiplier)?.Percent ?? 100;
        var perSkillPoint = modifiers.FirstOrDefault(modifier => modifier.Kind == StrikeModifierKind.DamagePerSkillPointSpent)?.Percent ?? 0;
        var share = strike.SinglePercent / 100 * damagePercent / 100 * (1 + skillPointsSpent * perSkillPoint / 100);
        if (nextHit is { Factor: not 1 } boost)
        {
            share *= boost.Factor;
        }

        var parts = kinds.Select(kind => Part(attacker, defender, kind, StrikePart.DamageTypeOf(kind),
            (kind == AttackKind.Physical ? attacker.PhysicalDamage : attacker.MagicDamage) ?? new DamageRange(0, 0), random, attackerSkills, defenderSkills, elementMultiplier,
            attackerSkills.PartBonusDamage(kind) + AnyKindShare(attacker, kinds, kind, attackerSkills.BonusDamage), HitAdjustments.Of(modifiers, nextHit), share)).ToList();
        return Result(parts, elementMultiplier, defender, defenderSkills);
    }

    // 傷害倍率與「每消耗 1 SP 加傷害」相乘（沒有消耗 SP 時照原本只乘傷害倍率），上下限各自四捨五入；追加傷害不乘
    // 下一擊的倍率和這兩個調整相乘，套在同一個地方
    private static DamageRange ScaledByModifiers(DamageRange range, IReadOnlyList<StrikeModifier> modifiers, int skillPointsSpent, NextHitBoost? nextHit = null)
    {
        var damagePercent = modifiers.FirstOrDefault(modifier => modifier.Kind == StrikeModifierKind.DamageMultiplier)?.Percent;
        var perSkillPoint = modifiers.FirstOrDefault(modifier => modifier.Kind == StrikeModifierKind.DamagePerSkillPointSpent)?.Percent;
        if (nextHit is { Factor: not 1 } boost)
        {
            var spentFactor = perSkillPoint is { } spentGrowth && skillPointsSpent > 0 ? 1 + skillPointsSpent * spentGrowth / 100 : 1;
            var boosted = (damagePercent ?? 100) / 100 * spentFactor * boost.Factor;
            return new DamageRange(ScaledRound(range.Minimum * boosted), ScaledRound(range.Maximum * boosted));
        }

        if (perSkillPoint is { } growth && skillPointsSpent > 0)
        {
            var multiplier = (damagePercent ?? 100) / 100 * (1 + skillPointsSpent * growth / 100);
            return new DamageRange(DerivedStatsRound(range.Minimum * multiplier), DerivedStatsRound(range.Maximum * multiplier));
        }

        return damagePercent is { } percent
            ? new DamageRange(DerivedStatsRound(range.Minimum * percent / 100), DerivedStatsRound(range.Maximum * percent / 100))
            : range;
    }

    // 來源是兩面的一下（規格 skill-strikes「A two-sided entry deals physical and magic damage in one hit」）：不看施放者的普通攻擊，
    // 物理、魔法各一份（物理在前），上下限是那一面的傷害乘自己的百分比；其餘照兩面普通攻擊的那一下
    private static StrikeResult BothDamageHit(
        CombatantState attacker,
        CombatantState defender,
        SkillStrike strike,
        IRandomSource random,
        BattleModifiers attackerSkills,
        BattleModifiers defenderSkills,
        double elementMultiplier,
        int skillPointsSpent,
        NextHitBoost? nextHit)
    {
        IReadOnlyList<AttackKind> kinds = [AttackKind.Physical, AttackKind.Magic];
        var modifiers = RollModifiers(strike, attacker, defender, random);
        var parts = kinds.Select(kind =>
        {
            var physical = kind == AttackKind.Physical;
            var percent = (physical ? strike.PhysicalPercent : strike.MagicPercent)
                ?? throw new InvalidOperationException($"來源 {strike.Source} 的出手必須有物理與魔法的百分比");
            var damage = (physical ? attacker.PhysicalDamage : attacker.MagicDamage) ?? new DamageRange(0, 0);
            var range = new DamageRange(DerivedStatsRound(damage.Minimum * percent / 100), DerivedStatsRound(damage.Maximum * percent / 100));
            return Part(attacker, defender, kind, StrikePart.DamageTypeOf(kind), ScaledByModifiers(range, modifiers, skillPointsSpent, nextHit), random, attackerSkills, defenderSkills,
                elementMultiplier, attackerSkills.PartBonusDamage(kind) + AnyKindShare(attacker, kinds, kind, attackerSkills.BonusDamage), HitAdjustments.Of(modifiers, nextHit));
        }).ToList();
        return Result(parts, elementMultiplier, defender, defenderSkills);
    }

    // 一下的各份與它們護甲前的傷害；有任一份命中時才帶屬性倍率。守方有單次傷害上限時，各份合計超過上限的部分先從魔法那一份扣
    //（規格 skill-effects「Capping the damage of a single blow」）
    private static StrikeResult Result(IReadOnlyList<(StrikePart Part, int BeforeArmor)> parts, double elementMultiplier, CombatantState defender, BattleModifiers defenderSkills)
    {
        var result = new StrikeResult([.. parts.Select(entry => entry.Part)], parts.Any(entry => entry.Part.Hit) ? elementMultiplier : ElementTable.Neutral)
        {
            BeforeArmor = [.. parts.Select(entry => entry.BeforeArmor)],
        };
        return result.Lowered(result.Damage - (defenderSkills.DamageCapOf(defender.MaxHealthPoints) ?? int.MaxValue));
    }

    // 反射回去的傷害（規格 skill-effects「Reflecting damage back」）：打中的每一份照護甲前的傷害 × percent%（四捨五入），
    // 照那一份的類型過攻擊方的護甲（不無視、不穿甲）與減傷，真實傷害不過；各份加總後套攻擊方的單次傷害上限。不擲骰、不乘屬性。
    // TrueDamage：打中的每一份都是真實傷害
    public static (int Damage, bool TrueDamage) Reflected(StrikeResult hit, double percent, CombatantState attacker, BattleModifiers attackerModifiers)
    {
        var landed = hit.Parts.Select((part, index) => (part, beforeArmor: hit.BeforeArmor[index])).Where(entry => entry.part.Hit).ToList();
        var damage = landed.Sum(entry =>
        {
            var amount = DerivedStatsRound(entry.beforeArmor * percent / 100);
            if (amount <= 0 || entry.part.DamageType == DamageType.True)
            {
                return Math.Max(0, amount);
            }

            var defense = DefenseKindOf(entry.part.DamageType);
            var mitigated = CombatFormulas.Mitigate(amount, attackerModifiers.ArmorAgainst(entry.part.DamageType, attacker), armorPenetration: 0);
            return attackerModifiers.DamageTaken(defense, mitigated);
        });
        return (attackerModifiers.Capped(damage, attacker.MaxHealthPoints), landed.Count > 0 && landed.All(entry => entry.part.DamageType == DamageType.True));
    }

    // 這一下實際有的調整：看對手 HP 的照守方目前的 HP 判斷（規格 skill-strikes「A damage adjustment can depend on the opponent's HP」），
    // 比雙方 HP 比例的照攻守雙方目前的 HP 判斷、相等不算（規格 skill-strikes「A damage adjustment can depend on the two sides' HP shares」）；
    // 有機率的照清單順序擲
    private static List<StrikeModifier> RollModifiers(SkillStrike strike, CombatantState attacker, CombatantState defender, IRandomSource random) =>
        [.. strike.Modifiers.Where(modifier =>
            (modifier.OpponentHitPointsBelow is not { } below || defender.HealthPoints * 100.0 < below * defender.MaxHealthPoints)
            && (modifier.OpponentHitPointsShareAboveOwn != true
                || (long)defender.HealthPoints * attacker.MaxHealthPoints > (long)attacker.HealthPoints * defender.MaxHealthPoints)
            && (modifier.Chance is not { } chance || CombatFormulas.Roll(chance, random)))];

    // 來源是傷害：出手者當下那一面的上下限各乘倍率（沒有那一面時是 0）；來源是能力：上限＝能力×倍率、下限＝上限×穩定度
    private static DamageRange StrikeRange(CombatantState attacker, SkillStrike strike)
    {
        int Scale(int value) => DerivedStatsRound(value * strike.SinglePercent / 100);

        DamageRange FromDamage(DamageRange? range) => range is { } damage ? new DamageRange(Scale(damage.Minimum), Scale(damage.Maximum)) : new DamageRange(0, 0);

        return strike.Source switch
        {
            StrikeSource.PhysicalDamage => FromDamage(attacker.PhysicalDamage),
            StrikeSource.MagicDamage => FromDamage(attacker.MagicDamage),
            StrikeSource.Strength => CombatFormulas.Range(Scale(attacker.Strength), attacker.Stability),
            StrikeSource.Intelligence => CombatFormulas.Range(Scale(attacker.Intelligence), attacker.Stability),
            StrikeSource.Agility => CombatFormulas.Range(Scale(attacker.Agility), attacker.Stability),
            StrikeSource.Spirit => CombatFormulas.Range(Scale(attacker.Spirit), attacker.Stability),
            _ => throw new ArgumentOutOfRangeException(nameof(strike), strike.Source, "未知的出手來源"),
        };
    }

    // 物理或魔法類型要過的那一種防禦（真實不過防禦，在 Part 裡先處理掉）
    private static AttackKind DefenseKindOf(DamageType damageType) => damageType == DamageType.Physical ? AttackKind.Physical : AttackKind.Magic;

    // 屬性剋制時再乘技能的剋制加成
    private static double ElementMultiplier(CombatantState attacker, CombatantState defender, BattleModifiers attackerSkills)
    {
        var elementMultiplier = ElementTable.Multiplier(attacker.Element, defender.Element);
        if (elementMultiplier > ElementTable.Neutral)
        {
            elementMultiplier *= 1 + attackerSkills.ElementAdvantagePercent / 100;
        }

        return elementMultiplier;
    }

    // 不分種類的追加傷害：只分給一份時全給那一份；分給兩份時照物理、魔法權重合計的比例分，魔法拿剩下的
    private static int AnyKindShare(CombatantState attacker, IReadOnlyList<AttackKind> splitKinds, AttackKind kind, int bonusDamage)
    {
        if (splitKinds.Count < 2 || bonusDamage == 0)
        {
            return bonusDamage;
        }

        var physical = ScaledRound(bonusDamage * attacker.PhysicalWeightTotal / (attacker.PhysicalWeightTotal + attacker.MagicWeightTotal));
        return kind == AttackKind.Physical ? physical : bonusDamage - physical;
    }

    // 持續傷害一跳的暴擊（規格 skill-effects「Strengthening damage over time」）：照魔法判定的一下的暴擊率擲一次，暴擊傷害也照它（和 Part 相同的算法）；
    // 出手調整與迴避後的必定暴擊不算。暴擊時回傳暴擊傷害（%），沒有時 null
    public static double? TickCritical(CombatantState attacker, CombatantState defender, BattleModifiers attackerSkills, BattleModifiers defenderSkills, IRandomSource random)
    {
        var chance = CombatFormulas.CriticalChance(attacker.MagicCritical, defender.MagicCriticalResistance, attackerSkills.CriticalChanceFor(AttackKind.Magic));
        if (!CombatFormulas.Roll(chance, random))
        {
            return null;
        }

        return CriticalDamage(attacker, AttackKind.Magic, attackerSkills, defenderSkills);
    }

    // 攻方那一面的暴擊傷害（%）。守方的技能壓低時，結果不低於 100（規格 skill-effects「Lowering the opponent's critical damage」）
    public static double CriticalDamage(CombatantState attacker, AttackKind kind, BattleModifiers attackerSkills, BattleModifiers defenderSkills)
    {
        var criticalDamage = attacker.CriticalDamageOf(kind) + attackerSkills.CriticalDamageFor(kind);
        return defenderSkills.EnemyCriticalDamageFor(kind) is var lowered and not 0 ? Math.Max(100, criticalDamage + lowered) : criticalDamage;
    }

    // judged 決定命中與暴擊照哪一面；damageType 決定過哪一種防禦（真實：不過護甲、魔法抵抗與減傷）；range 是這一份的傷害上下限。命中的一下至少 1
    private static (StrikePart Part, int BeforeArmor) Part(
        CombatantState attacker,
        CombatantState defender,
        AttackKind judged,
        DamageType damageType,
        DamageRange range,
        IRandomSource random,
        BattleModifiers attackerSkills,
        BattleModifiers defenderSkills,
        double elementMultiplier,
        int bonusDamage,
        HitAdjustments? adjustments = null,
        double damageShare = 1)
    {
        var adjusted = adjustments ?? HitAdjustments.None;
        var physical = judged == AttackKind.Physical;
        if (physical && !adjusted.AlwaysHit && !attackerSkills.GuaranteedHit)
        {
            var hitChance = CombatFormulas.HitChance(attacker.Hit, defender.Evasion, attackerSkills.HitRate + defenderSkills.EnemyHitRate + adjusted.HitPoints);
            if (!CombatFormulas.Roll(hitChance, random))
            {
                return (new StrikePart(judged, Hit: false, Critical: false, Resisted: false, Damage: 0) { DamageType = damageType }, 0);
            }
        }

        var criticalChance = physical
            ? CombatFormulas.CriticalChance(attacker.PhysicalCritical, defender.PhysicalCriticalResistance, attackerSkills.CriticalChanceFor(judged) + adjusted.CriticalPoints)
            : CombatFormulas.CriticalChance(attacker.MagicCritical, defender.MagicCriticalResistance, attackerSkills.CriticalChanceFor(judged) + adjusted.CriticalPoints);
        // 必定暴擊不擲骰，也不受上限與對手的暴擊抵抗影響
        var critical = adjusted.AlwaysCritical || attackerSkills.GuaranteedCritical || CombatFormulas.Roll(criticalChance, random);
        var criticalDamage = CriticalDamage(attacker, judged, attackerSkills, defenderSkills);
        var rolled = CombatFormulas.RollPart(range, critical, criticalDamage, random);
        var beforeArmor = DerivedStatsRound(rolled * elementMultiplier) + bonusDamage;
        if (damageShare != 1)
        {
            beforeArmor = ScaledRound(beforeArmor * damageShare);
        }

        if (damageType == DamageType.True)
        {
            return (new StrikePart(judged, Hit: true, critical, Resisted: false, Math.Max(1, beforeArmor)) { DamageType = damageType }, beforeArmor);
        }

        // 一部分轉成真實傷害：那一部分不過護甲、魔法抵抗與減傷；其餘是 0 時整份就是真實的那部分，不過護甲也不擲魔法抵抗。
        // 護甲前 ≤ 0 的一份不切分，和沒有這個調整一樣
        var trueShare = adjusted.TrueDamageSharePercent > 0 && beforeArmor > 0 ? DerivedStatsRound(beforeArmor * adjusted.TrueDamageSharePercent / 100) : 0;
        var rest = beforeArmor - trueShare;
        if (trueShare > 0 && rest <= 0)
        {
            return (new StrikePart(judged, Hit: true, critical, Resisted: false, trueShare) { DamageType = damageType, TrueDamage = trueShare }, beforeArmor);
        }

        var defense = DefenseKindOf(damageType);
        var physicalDefense = defense == AttackKind.Physical;
        var damage = CombatFormulas.Mitigate(rest, adjusted.ArmorAfterIgnoring(defenderSkills.ArmorAgainst(damageType, defender), attackerSkills.ArmorIgnorePercent), attacker.ArmorPenetration);

        var resisted = !physicalDefense && CombatFormulas.Roll(CombatFormulas.MagicResistanceChance(defender.MagicResistance, attacker.Intelligence), random);
        if (resisted)
        {
            damage = CombatFormulas.ResistMagic(damage);
        }

        return (new StrikePart(judged, Hit: true, critical, resisted, defenderSkills.DamageTaken(defense, damage) + trueShare) { DamageType = damageType, TrueDamage = trueShare }, beforeArmor);
    }

    private static int DerivedStatsRound(double value) => Characters.DerivedStats.RoundLikePhp(value);

    // 乘上下一擊之類的倍率、照權重分追加傷害時先取到小數第 6 位，免得 50 × 1.15 這種浮點誤差把 57.5 算成 57（同 CombatFormulas.Round）
    private static int ScaledRound(double value) => DerivedStatsRound(Math.Round(value, 6));

    // 出手一筆的調整這一下實際有的部分（規格 skill-strikes「Adjustments change the hits of their entry」）；普通攻擊沒有
    private sealed record HitAdjustments(double HitPoints, double CriticalPoints, bool AlwaysHit, bool AlwaysCritical, double IgnoreArmorPercent, double TrueDamageSharePercent)
    {
        public static HitAdjustments None { get; } = new(0, 0, false, false, 0, 0);

        // 無視護甲只減正的護甲，算在穿甲之前；負的護甲不動。standingPercent 是常駐的無視護甲，和這一下的調整相加、最多 100
        // 護甲×（100−百分比）÷100 再四捨五入；不寫成 ×(1−百分比÷100)，避免 1−0.9 的浮點誤差把剛好 .5 的結果捨掉
        public int ArmorAfterIgnoring(int armor, double standingPercent)
        {
            var percent = Math.Min(100, IgnoreArmorPercent + standingPercent);
            return armor > 0 && percent > 0 ? DerivedStatsRound(armor * (100 - percent) / 100) : armor;
        }

        public static HitAdjustments Of(IReadOnlyList<StrikeModifier> modifiers, NextHitBoost? nextHit = null)
        {
            double Amount(StrikeModifierKind kind) => modifiers.Where(modifier => modifier.Kind == kind).Sum(modifier => modifier.Amount ?? 0);

            bool Has(StrikeModifierKind kind) => modifiers.Any(modifier => modifier.Kind == kind);

            double Percent(StrikeModifierKind kind) => modifiers.Where(modifier => modifier.Kind == kind).Sum(modifier => modifier.Percent ?? 0);

            return new(Amount(StrikeModifierKind.HitRate), Amount(StrikeModifierKind.CriticalChance), Has(StrikeModifierKind.AlwaysHit),
                Has(StrikeModifierKind.AlwaysCritical) || nextHit is { AlwaysCritical: true },
                Percent(StrikeModifierKind.IgnoreArmor), Percent(StrikeModifierKind.TrueDamageShare));
        }
    }
}
