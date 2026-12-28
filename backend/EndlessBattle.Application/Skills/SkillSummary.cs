using System.Globalization;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Skills;

// 數值列的種類；怎麼排、寫什麼名稱由前端決定
public enum SkillDetailKind { Trigger, Cost, Effect, Cooldown, Role, Timing }

public sealed record SkillDetailRow(SkillDetailKind Kind, string Text);

// 技能頁與戰鬥紀錄用的效果文字，由每級的條件、消耗、效果產生；description 是另外寫的技能說明，與效果無關
public static class SkillSummary
{
    // 技能一級的數值列：類型（常駐不列）、整招的時機（魔法命中後、普通攻擊命中後才列）、發動（沒條件寫常駐）、消耗（沒有就不列）、
    // 效果（一個效果一列）、冷卻（0 不列）；條件、消耗有多項時在同一列用「、」接
    public static IReadOnlyList<SkillDetailRow> RowsOf(SkillLevel level, SkillRole role, SkillTiming timing = SkillTiming.BeforeAttack)
    {
        var rows = new List<SkillDetailRow>();
        if (level.Conditions is not [])
        {
            rows.Add(new SkillDetailRow(SkillDetailKind.Role, role == SkillRole.Attack ? "攻擊" : "輔助"));
        }

        if (TimingText(timing) is { } timingText)
        {
            rows.Add(new SkillDetailRow(SkillDetailKind.Timing, timingText));
        }

        rows.Add(new SkillDetailRow(SkillDetailKind.Trigger, level.Conditions is [] ? "常駐" : string.Join("、", level.Conditions.Select(Condition))));
        if (level.Costs is not [])
        {
            rows.Add(new SkillDetailRow(SkillDetailKind.Cost, string.Join("、", level.Costs.Select(CostText))));
        }

        rows.AddRange(EffectTexts(level).Select(text => new SkillDetailRow(SkillDetailKind.Effect, text)));
        if (level.Cooldown > 0)
        {
            rows.Add(new SkillDetailRow(SkillDetailKind.Cooldown, $"{level.Cooldown} 回合"));
        }

        return rows;
    }

    public static string Of(SkillLevel level, SkillTiming timing = SkillTiming.BeforeAttack)
    {
        var parts = new List<string>();
        if (level.Conditions is [])
        {
            parts.Add("常駐");
        }

        parts.AddRange(level.Conditions.Select(Condition));
        parts.AddRange(level.Costs.Select(Cost));
        parts.Add(EffectsText(level, timing));
        if (level.Cooldown > 0)
        {
            parts.Add($"冷卻 {level.Cooldown} 回合");
        }

        return string.Join("｜", parts);
    }

    private static string Condition(SkillCondition condition) => condition.Kind switch
    {
        SkillConditionKind.Chance => $"機率 {condition.Percent}%",
        SkillConditionKind.HitPointsBelow => $"HP 低於 {condition.Percent}%",
        SkillConditionKind.SkillPointsBelow => $"SP 低於 {condition.Percent}%",
        SkillConditionKind.HitPointsBelowOpponent => "HP 比對手低",
        SkillConditionKind.StatAbove => $"{BasisName(condition.Stat!.Value)}比對手高",
        SkillConditionKind.PetAbsentOrHitPointsBelow => $"寵物不在場或寵物 HP 低於 {condition.Percent}%",
        SkillConditionKind.AllyHitPointsBelow => $"我方任一個 HP 低於 {condition.Percent}%",
        _ => throw new ArgumentOutOfRangeException(nameof(condition), condition.Kind, "未知的發動條件"),
    };

    private static string Cost(SkillCost cost) => cost.Kind switch
    {
        SkillCostKind.SkillPoints when cost.All => $"消耗{CostText(cost)}",
        SkillCostKind.Money => $"消耗{CostText(cost)}",
        _ => $"消耗 {CostText(cost)}",
    };

    private static string CostText(SkillCost cost) => cost.Kind switch
    {
        SkillCostKind.SkillPoints when cost.All => "全部 SP",
        SkillCostKind.SkillPoints => $"SP {CostAmount(cost)}",
        SkillCostKind.HitPoints => $"HP {CostAmount(cost)}",
        SkillCostKind.Money => $"金錢 {cost.Amount}",
        _ => throw new ArgumentOutOfRangeException(nameof(cost), cost.Kind, "未知的消耗"),
    };

    private static string CostAmount(SkillCost cost) =>
        cost.PercentOfCurrent is { } share ? $"目前值×{Number(share)}%" + (cost.Maximum is { } maximum ? $"（最多 {maximum}）" : "")
        : cost.Percent is { } percent ? $"最大值×{Number(percent)}%" : $"{cost.Amount}";

    // 效果接成一段文字，時機寫在最前面（摘要與後台的效果預覽）
    public static string EffectsText(SkillLevel level, SkillTiming timing) =>
        (TimingText(timing) is { } text ? $"{text} " : "") + string.Join("、", EffectTexts(level));

    // 一級裡指定的幾個效果，一個效果一段，和技能的數值列同樣的文字、順序（模擬戰鬥的狀態清單用）；常駐技能的整級用 LinesOf
    public static IReadOnlyList<string> LinesOf(SkillLevel level, IReadOnlyList<SkillEffect> effects) =>
        [.. OnHitTexts(level.Strikes, effect => Contains(effects, effect)), .. level.Effects.Where(effect => Contains(effects, effect)).Select(LevelEffectText)];

    public static IReadOnlyList<string> LinesOf(SkillLevel level) => [.. EffectTexts(level)];

    // 同一級可以有兩個內容一樣的效果，所以比對是不是同一個
    private static bool Contains(IReadOnlyList<SkillEffect> effects, SkillEffect effect) => effects.Any(entry => ReferenceEquals(entry, effect));

    // 整招在命中後才發動的時機；其他時機不寫
    private static string? TimingText(SkillTiming timing) => timing switch
    {
        SkillTiming.AfterMagicHit => "魔法命中後",
        SkillTiming.AfterNormalAttackHit => "普通攻擊命中後",
        _ => null,
    };

    // 一級的效果，一個效果一段：有出手時整段出手排最前面，接著每一筆的命中後效果（規格 skill-strikes「Effect text describes the strike」
    //「Effect text describes adjustments and triggered effects」），再來是各個等級效果；有 when 的效果在原位加前綴
    private static IEnumerable<string> EffectTexts(SkillLevel level) =>
        (level.Strikes.Count > 0 ? [DelayPrefix(level.StrikeDelayRounds) + StrikesText(level.Strikes)] : Enumerable.Empty<string>())
            .Concat(OnHitTexts(level.Strikes, _ => true))
            .Concat(level.Effects.Select(LevelEffectText));

    private static string LevelEffectText(SkillEffect effect) =>
        OpeningPrefix(effect) + WhenPrefix(effect.When) + TriggerPrefix(effect.Trigger) + HealthPointsPrefix(effect) + Effect(effect);

    // 出手延後落下的一級（規格 skill-strikes「A level's strikes can be delayed」）：「2 回合後造成 400% 魔法傷害」
    private static string DelayPrefix(int? delay) => delay is { } rounds ? $"{rounds} 回合後" : "";

    // 多筆照順序寫，第二筆起加「再」，用「，」接；有調整時接在那一筆後面
    private static string StrikesText(IReadOnlyList<SkillStrike> strikes) =>
        string.Join("，", strikes.Select((strike, index) => WaitPrefix(strike.When, index) + StrikeText(strike) + ModifiersText(strike)));

    private static string WaitPrefix(StrikeWhen? when, int index) => when switch
    {
        null => index > 0 ? "再" : "",
        StrikeWhen.AllPreviousStrikesHit => "全部命中後再",
        StrikeWhen.AllPreviousStrikesCritical => "全部暴擊後再",
        _ => throw new ArgumentOutOfRangeException(nameof(when), when, "未知的出手條件"),
    };

    // 只有一筆時寫「命中後 」，兩筆以上寫「第 n 筆命中後 」
    private static IEnumerable<string> OnHitTexts(IReadOnlyList<SkillStrike> strikes, Func<SkillEffect, bool> includes) =>
        strikes.SelectMany((strike, index) => strike.OnHit.Where(includes).Select(effect => (strikes.Count > 1 ? $"第 {index + 1} 筆命中後 " : "命中後 ") + Effect(effect)));

    // 只在開場幾回合有效的效果（規格 skill-effects「Effect text describes the assassin parts」）
    private static string OpeningPrefix(SkillEffect effect) => effect.OpeningRounds is { } rounds ? $"開場 {rounds} 回合 " : "";

    // 只在 HP 低時生效的效果（規格 skill-effects「Effect text describes the new parts」）
    private static string HealthPointsPrefix(SkillEffect effect) => effect.WhileHitPointsBelow is { } threshold ? $"HP 低於 {threshold}% 時 " : "";

    // 延長接在回合數後面，用全形括號
    private static string ExtensionText(EffectExtension? extension) =>
        extension is null ? "" : $"（攻擊技能命中時 +{extension.Rounds} 回合，最多 +{extension.Maximum}）";

    private static string TriggerPrefix(SkillEffectTrigger? trigger) => trigger switch
    {
        null => "",
        SkillEffectTrigger.Evaded => "迴避後下一次出手 ",
        SkillEffectTrigger.NormalAttackHit => "普通攻擊命中後 ",
        // 斬殺的效果文字自己寫「暴擊後」
        SkillEffectTrigger.CriticalHit => "",
        _ => throw new ArgumentOutOfRangeException(nameof(trigger), trigger, "未知的生效事件"),
    };

    private static string WhenPrefix(SkillEffectWhen? when) => when switch
    {
        null => "",
        SkillEffectWhen.AnyStrikeHit => "任一下命中後 ",
        SkillEffectWhen.AllStrikesHit => "全部命中後 ",
        SkillEffectWhen.AnyStrikeCritical => "任一下暴擊後 ",
        _ => throw new ArgumentOutOfRangeException(nameof(when), when, "未知的生效時機"),
    };

    // 視為普通攻擊寫在括號的最前面（規格 skill-strikes「The strike line names the flag」），接著是各項調整
    private static string ModifiersText(SkillStrike strike)
    {
        var parts = (strike.CountsAsNormalAttack ? ["視為普通攻擊"] : Enumerable.Empty<string>())
            .Concat(strike.Modifiers.Select(modifier => ModifierText(modifier) + ChanceText(modifier.Chance)))
            .ToList();
        return parts.Count == 0 ? "" : $"（{string.Join("、", parts)}）";
    }

    private static string ModifierText(StrikeModifier modifier) => modifier.Kind switch
    {
        StrikeModifierKind.DamageMultiplier => (modifier.OpponentHitPointsBelow is { } below ? $"對手 HP 低於 {Number(below)}% 時"
            : modifier.OpponentHitPointsShareAboveOwn == true ? "對手 HP 比例高於自己時" : "") + $"傷害 ×{Number(modifier.Percent!.Value / 100)}",
        StrikeModifierKind.HitRate => $"命中率 {Signed(modifier.Amount!.Value)}%",
        StrikeModifierKind.CriticalChance => $"暴擊率 {Signed(modifier.Amount!.Value)}%",
        StrikeModifierKind.AlwaysHit => "必定命中",
        StrikeModifierKind.AlwaysCritical => "必定暴擊",
        StrikeModifierKind.IgnoreArmor => modifier.Percent == 100 ? "無視護甲" : $"無視 {Number(modifier.Percent!.Value)}% 護甲",
        StrikeModifierKind.DamagePerSkillPointSpent => $"每消耗 1 SP 傷害 +{Number(modifier.Percent!.Value)}%",
        StrikeModifierKind.TrueDamageShare => $"{Number(modifier.Percent!.Value)}% 轉為真實傷害",
        _ => throw new ArgumentOutOfRangeException(nameof(modifier), modifier.Kind, "未知的出手調整"),
    };

    // 來源是傷害：「造成 150% 物理傷害」，類型不是來源那一面時接「的真實傷害」；來源是能力：「造成精神 200% 的魔法傷害」。
    // 來源是兩面：「造成 90% 物理傷害與 120% 魔法傷害」。
    // 多下時開頭改成「造成 3 次 」（來源是能力時「造成 2 次精神」）；判定面不寫
    private static string StrikeText(SkillStrike strike)
    {
        var percent = strike.Source == StrikeSource.BothDamage ? "" : $"{Number(strike.SinglePercent)}%";
        var typeName = strike.DamageType is { } damageType ? DamageTypeName(damageType) : "";
        var body = strike.Source switch
        {
            StrikeSource.PhysicalDamage => SourceText("物理傷害", DamageType.Physical),
            StrikeSource.MagicDamage => SourceText("魔法傷害", DamageType.Magic),
            StrikeSource.NormalAttack => $"{percent} 普通攻擊的傷害",
            StrikeSource.BothDamage => $"{Number(strike.PhysicalPercent!.Value)}% 物理傷害與 {Number(strike.MagicPercent!.Value)}% 魔法傷害",
            StrikeSource.Strength => $"力量 {percent} 的{typeName}",
            StrikeSource.Intelligence => $"智力 {percent} 的{typeName}",
            StrikeSource.Agility => $"敏捷 {percent} 的{typeName}",
            StrikeSource.Spirit => $"精神 {percent} 的{typeName}",
            _ => throw new ArgumentOutOfRangeException(nameof(strike), strike.Source, "未知的出手來源"),
        };
        var opening = (strike.Hits > 1 ? $"造成 {strike.Hits} 次" : "造成") + (strike.IsStatSource ? "" : " ");
        return opening + body;

        string SourceText(string sourceName, DamageType sourceType) =>
            strike.DamageType == sourceType ? $"{percent} {sourceName}" : $"{percent} {sourceName}的{typeName}";
    }

    private static string DamageTypeName(DamageType damageType) => damageType switch
    {
        DamageType.Physical => "物理傷害",
        DamageType.Magic => "魔法傷害",
        DamageType.True => "真實傷害",
        _ => throw new ArgumentOutOfRangeException(nameof(damageType), damageType, "未知的傷害類型"),
    };

    private static string Effect(SkillEffect effect)
    {
        var text = effect switch
        {
            StatChangeEffect { Stacking: { } stacking } change => $"每次攻擊命中 {TargetName(change.Target)}{StatName(change.Stat)} {StatValue(change)}{StackingText(stacking)}",
            StatChangeEffect change => $"{TargetName(change.Target)}{StatName(change.Stat)} {StatValue(change)}{ChanceText(change.Chance)}",
            BonusDamageEffect bonus => $"追加{AttackKindName(bonus.AttackKind)}傷害 {Scaling(bonus.Scaling)}{ChanceText(bonus.Chance)}",
            PercentDamageEffect damage => $"削減對手目前 HP {Number(damage.Percent)}%",
            DamageOverTimeEffect overTime => $"{(overTime.Layers is null ? "" : "每層")}每回合造成 {Scaling(overTime.Scaling)} 傷害",
            DamageOverTimeBoostEffect boost => string.Join("、", new[] { boost.Percent is { } percent ? $"持續傷害 +{Number(percent)}%" : null, boost.Critical ? "持續傷害可以暴擊" : null }.OfType<string>()),
            RestoreOverTimeEffect overTime => $"{(overTime.WhileBuffed ? "有增益時 " : "")}每回合回復{(overTime.Target == AllyTarget.Ally ? AllyLower : " ")}{(overTime.Resource == SkillResource.HitPoints ? "HP" : "SP")} {(overTime.Scaling is { } scaling ? Scaling(scaling) : $"最大值×{Number(overTime.PercentOfMaximum!.Value)}%")}",
            ReduceSkillPointsEffect loss => $"削減對手 SP {(loss.Amount is { } amount ? amount.ToString(CultureInfo.InvariantCulture) : $"最大值×{Number(loss.PercentOfMaximum!.Value)}%")}",
            SilenceEffect silence => $"封鎖對手技能 機率 {silence.Chance}%"
                + (silence.ChanceBonus is { } bonus ? $"（對手 HP 高於 {bonus.OpponentHitPointsAbove}% 時 +{bonus.Amount}）" : ""),
            AttackElementEffect { Element: RandomElement random } => $"每回合隨機附上一種攻擊屬性{ExcludedText(random)}",
            DefenseElementEffect { Element: RandomElement random } => $"每回合隨機換上一種防禦屬性{ExcludedText(random)}",
            AttackElementEffect element => $"攻擊屬性轉為{ElementName(element.Element)}",
            DefenseElementEffect element => $"防禦屬性轉為{ElementName(element.Element)}",
            NextHitEffect next => "下一擊" + string.Join("、", new[] { next.DamagePercent is { } percent ? $"傷害 +{Number(percent)}%" : null, next.AlwaysCritical ? "必定暴擊" : null }.OfType<string>()),
            ElementAdvantageEffect advantage => $"剋制時屬性傷害 +{Number(advantage.Percent)}%",
            ResetCooldownEffect => "不進入冷卻",
            ShortenCooldownEffect shorten => $"冷卻縮短 {Number(shorten.Percent)}%",
            ArmorSubstitutionEffect substitution =>
                $"受到的{SubstitutedDamageName(substitution.DamageType)}傷害改用{ArmorName(substitution.Armor)}計算",
            DamageToSkillPointsEffect toSkillPoints => $"受到的傷害 {Number(toSkillPoints.Percent)}% 改扣 SP",
            MultiHitEffect multiHit => $"{AttackKindName(multiHit.AttackKind)}連擊 {multiHit.Hits} 次",
            DamageReductionEffect reduction => $"受到的{AttackKindName(reduction.AttackKind)}傷害 -{Number(reduction.Percent)}%",
            RestoreEffect restore => $"回復{(restore.Target == AllyTarget.Ally ? AllyLower : " ")}{(restore.Resource == SkillResource.HitPoints ? "HP" : "SP")} {RestoreAmount(restore)}",
            StunEffect stun => $"對手無法行動 機率 {stun.Chance}%",
            FreeSkillPointsEffect => "技能不消耗 SP",
            ActsFirstEffect => "必定先手",
            ReduceCooldownEffect reduction => $"{(reduction.Role == SkillRole.Attack ? "攻擊" : "輔助")}技能冷卻 -{reduction.Amount}",
            ArmorIgnoreEffect { Stacking: { } stacking } ignore => $"每次攻擊命中 再無視 {Number(ignore.Percent)}% 護甲{StackingText(stacking)}",
            ArmorIgnoreEffect ignore => $"攻擊無視 {Number(ignore.Percent)}% 護甲",
            BuffAmplifyEffect amplify => $"每有一招發動中的輔助技能，增益效果 +{Number(amplify.Percent)}%",
            CastAmplifyEffect amplify => $"施放輔助技能時 {amplify.Chance}% 機率，這次的增益效果 +{Number(amplify.Percent)}%",
            EndureEffect endure => $"HP 歸零時以 1 HP 撐住（每場 {endure.Uses} 次）",
            ReflectEffect reflect => $"受到攻擊時反射減傷前傷害的 {Number(reflect.Percent)}%",
            DamageCapEffect cap => $"單次受到的傷害不超過最大 HP 的 {Number(cap.PercentOfMaximumHitPoints)}%",
            GuaranteedStrikeEffect guaranteed => string.Join("、", new[] { guaranteed.AlwaysHit ? "必定命中" : null, guaranteed.AlwaysCritical ? "必定暴擊" : null }.OfType<string>()),
            ExecuteEffect execute => $"暴擊後對手 HP 低於 {Number(execute.OpponentHitPointsBelow)}% 時直接擊倒",
            CleanseEffect cleanse => cleanse.Target == AllyTarget.Ally ? $"解除我方 {cleanse.Count} 個減益" : $"解除自己身上 {cleanse.Count} 個減益",
            RescueEffect rescue => $"HP 低於 {rescue.HitPointsBelow}% 時回復最大 HP 的 {Number(rescue.PercentOfMaximumHitPoints)}%（每場 {rescue.Uses} 次）",
            PetAssistEffect assist => $"寵物在場時追擊 {Number(assist.Percent)}% 普通攻擊的傷害{PetAssistNotes(assist)}",
            PetEntryEffect entry => entry.Rolled ? "擲一次寵物登場" : "寵物登場",
            PetRestoreEffect restore => $"回復寵物 HP 最大值×{Number(restore.PercentOfMaximumHitPoints)}%",
            PetAlwaysActsEffect => "寵物必定行動",
            PetReviveEffect revive => $"寵物倒下時以最大 HP 的 {Number(revive.PercentOfMaximumHitPoints)}% 回到場上（每場 {revive.Uses} 次）",
            _ => throw new ArgumentOutOfRangeException(nameof(effect), effect, "未知的效果"),
        };
        // 反射的回復與疊層寫在回合數之後
        var after = effect switch
        {
            ReflectEffect { RestorePercentOfMaximumHitPoints: { } share } => $"（每次反射回復最大 HP {Number(share)}%）",
            DamageOverTimeEffect { Layers: { } layers } => $"（每次 {layers.PerApplication} 層，最多 {layers.Maximum} 層）",
            _ => "",
        };
        return (effect.Rounds > 0 ? $"{text}，{effect.Rounds} 回合{ExtensionText(effect.Extension)}" : text) + after;
    }

    // 低血加倍寫在回復量（含暴擊加倍）之後
    private static string RestoreAmount(RestoreEffect restore) =>
        (restore.Scaling is { } scaling ? Scaling(scaling)
        : restore.PercentOfMaximum is { } maximum ? $"最大值×{Number(maximum)}%"
        : $"傷害×{Number(restore.PercentOfDamage!.Value)}%" + (restore.CriticalMultiplier is { } multiplier ? $"（暴擊時 ×{Number(multiplier)}）" : ""))
        + (restore.LowHitPoints is { } low ? $"（{(restore.Target == AllyTarget.Ally ? "對象 " : "")}HP 低於 {low.Below}% 時 ×{Number(low.Multiplier)}）" : "");

    // 對象是我方的回復：回給 HP 比例較低的一個
    private const string AllyLower = "我方 HP 較低者的 ";

    private static string ChanceText(int? chance) => chance is { } percent ? $"（機率 {percent}%）" : "";

    private static string ExcludedText(RandomElement random) => random.ExcludeDisadvantaged ? "（不會是被對手剋制的屬性）" : "";

    private static string ElementName(EffectElement element) => element switch
    {
        FixedElement fixedElement => ElementTable.Name(fixedElement.Element),
        _ => throw new ArgumentOutOfRangeException(nameof(element), element, "沒有說明文字的屬性"),
    };

    // 累加的括號：最多幾層，有 rounds、resetOnMiss 時再接持續回合與落空歸零
    private static string StackingText(EffectStacking stacking)
    {
        List<string> parts = [$"最多 {stacking.Maximum} 層"];
        if (stacking.Rounds is { } rounds)
        {
            parts.Add($"持續 {rounds} 回合");
        }

        if (stacking.ResetOnMiss)
        {
            parts.Add("落空時歸零");
        }

        return $"（{string.Join("，", parts)}）";
    }

    // 寵物補一下的必定命中與 HP 加成，寫在全形括號裡
    private static string PetAssistNotes(PetAssistEffect assist)
    {
        var notes = new[] { assist.AlwaysHit == true ? "必定命中" : null, assist.Bonus is { } bonus ? $"寵物 HP 高於 {bonus.PetHitPointsAbove}% 時傷害 +{Number(bonus.Percent)}%" : null }
            .OfType<string>().ToList();
        return notes.Count == 0 ? "" : $"（{string.Join("、", notes)}）";
    }

    // 登場率的 amount 是百分點
    private static string StatValue(StatChangeEffect change) =>
        change.Percent is { } percent ? $"{Signed(percent)}%"
        : change.Amount is { } amount ? $"{Signed(amount)}{(SkillPartRules.IsPercentagePoint(change.Stat) || change.Stat == SkillStat.EntryRate ? "%" : "")}"
        : $"+{Scaling(change.Scaling!)}";

    private static string Scaling(IReadOnlyList<SkillScaling> scaling) =>
        string.Join(" + ", scaling.Select(term => $"{BasisName(term.Basis)}×{Number(term.Ratio * 100)}%"));

    private static string Signed(double value) => value >= 0 ? $"+{Number(value)}" : $"-{Number(-value)}";

    private static string Number(double value) => Math.Round(value, 2).ToString("0.##", CultureInfo.InvariantCulture);

    private static string StatName(SkillStat stat) => stat switch
    {
        SkillStat.PhysicalDamage => "物理傷害",
        SkillStat.MagicDamage => "魔法傷害",
        SkillStat.PhysicalArmor => "物理護甲",
        SkillStat.MagicArmor => "魔法護甲",
        SkillStat.HitRate => "命中率",
        SkillStat.Evasion => "迴避率",
        SkillStat.PhysicalCriticalChance => "物理暴擊率",
        SkillStat.MagicCriticalChance => "魔法暴擊率",
        SkillStat.PhysicalCriticalDamage => "物理暴擊傷害",
        SkillStat.MagicCriticalDamage => "魔法暴擊傷害",
        SkillStat.EscapeRate => "逃跑率",
        SkillStat.HitRating => "命中",
        SkillStat.EvasionRating => "迴避",
        SkillStat.PhysicalCriticalRating => "物理暴擊",
        SkillStat.MagicCriticalRating => "魔法暴擊",
        SkillStat.PhysicalCriticalResistanceRating => "物理暴擊抵抗",
        SkillStat.MagicCriticalResistanceRating => "魔法暴擊抵抗",
        SkillStat.MagicResistanceRating => "魔法抵抗",
        SkillStat.StatusResistanceRating => "異常狀態抵抗",
        SkillStat.SkillActivationChance => "技能發動機率",
        SkillStat.EntryRate => "登場率",
        _ => throw new ArgumentOutOfRangeException(nameof(stat), stat, "未知的能力"),
    };

    private static string BasisName(SkillScalingBasis basis) => basis switch
    {
        SkillScalingBasis.Strength => "力量",
        SkillScalingBasis.Intelligence => "智力",
        SkillScalingBasis.Agility => "敏捷",
        SkillScalingBasis.Spirit => "精神",
        SkillScalingBasis.Level => "等級",
        SkillScalingBasis.PhysicalDamage => "物理傷害",
        SkillScalingBasis.MagicDamage => "魔法傷害",
        SkillScalingBasis.PhysicalArmor => "物理護甲",
        SkillScalingBasis.SkillPoints => "SP",
        _ => throw new ArgumentOutOfRangeException(nameof(basis), basis, "未知的能力基準"),
    };

    private static string SubstitutedDamageName(DamageType damageType) => damageType switch
    {
        DamageType.Physical => "物理",
        DamageType.Magic => "魔法",
        _ => throw new ArgumentOutOfRangeException(nameof(damageType), damageType, "改用另一種護甲只有物理與魔法"),
    };

    private static string ArmorName(SkillArmor armor) => armor switch
    {
        SkillArmor.PhysicalArmor => "物理護甲",
        SkillArmor.MagicArmor => "魔法護甲",
        _ => throw new ArgumentOutOfRangeException(nameof(armor), armor, "未知的護甲"),
    };

    private static string AttackKindName(SkillAttackKind kind) => kind switch
    {
        SkillAttackKind.Physical => "物理",
        SkillAttackKind.Magic => "魔法",
        _ => "",
    };

    // 我方寫成「自己與寵物」，誰帶這一招都一樣（規格 skill-effects「Effect text describes the bard parts」）
    private static string TargetName(SkillTarget target) => target switch
    {
        SkillTarget.Caster => "自己",
        SkillTarget.OwnSide => "自己與寵物",
        SkillTarget.Pet => "寵物",
        _ => "對手",
    };
}
