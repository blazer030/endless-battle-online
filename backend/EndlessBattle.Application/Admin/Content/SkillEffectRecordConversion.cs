using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Admin.Content;

// 技能紀錄的效果與出手轉成 Domain 型別，給 SkillPartRules 檢查；欄位合不合規不在這裡判斷
public static class SkillEffectRecordConversion
{
    // 給 SkillPartRules.LevelPartsProblem 檢查用的一級；那些規則不看消耗，消耗留空
    public static SkillLevel ToLevel(SkillLevelRecord level) =>
        new(level.Level, level.LearningCost, level.Cooldown, [.. level.Conditions.Select(ToCondition)], [], [.. level.Effects.Select(ToEffect)])
        {
            Strikes = [.. (level.Strikes ?? []).Select(ToStrike)],
            StrikeDelayRounds = level.StrikeDelayRounds,
        };

    public static SkillCondition ToCondition(SkillConditionRecord condition) => condition switch
    {
        ChanceConditionRecord chance => new SkillCondition(SkillConditionKind.Chance, chance.Percent),
        HitPointsBelowConditionRecord below => new SkillCondition(SkillConditionKind.HitPointsBelow, below.Percent),
        HitPointsBelowOpponentConditionRecord => new SkillCondition(SkillConditionKind.HitPointsBelowOpponent, 0),
        StatAboveConditionRecord above => new SkillCondition(SkillConditionKind.StatAbove, 0) { Stat = above.Stat },
        SkillPointsBelowConditionRecord below => new SkillCondition(SkillConditionKind.SkillPointsBelow, below.Percent),
        PetAbsentOrHitPointsBelowConditionRecord pet => new SkillCondition(SkillConditionKind.PetAbsentOrHitPointsBelow, pet.Percent),
        AllyHitPointsBelowConditionRecord ally => new SkillCondition(SkillConditionKind.AllyHitPointsBelow, ally.Percent),
        _ => throw new ArgumentOutOfRangeException(nameof(condition), condition, "未知的條件紀錄"),
    };

    // 沒寫 hits 是 1
    public static SkillStrike ToStrike(SkillStrikeRecord strike) =>
        new(strike.Source, strike.Percent, strike.Hits ?? 1, strike.DamageType, strike.JudgedAs)
        {
            PhysicalPercent = strike.PhysicalPercent,
            MagicPercent = strike.MagicPercent,
            Modifiers = [.. (strike.Modifiers ?? []).Select(modifier => new StrikeModifier(modifier.Kind, modifier.Percent, modifier.Amount, modifier.Chance)
            {
                OpponentHitPointsBelow = modifier.OpponentHitPointsBelow,
                OpponentHitPointsShareAboveOwn = modifier.OpponentHitPointsShareAboveOwn,
            })],
            OnHit = [.. (strike.OnHit ?? []).Select(ToEffect)],
            When = strike.When,
            CountsAsNormalAttack = strike.CountsAsNormalAttack ?? false,
        };

    // resetOnMiss 沒寫是 false
    private static EffectStacking? ToStacking(EffectStackingRecord? stacking) =>
        stacking is null ? null : new EffectStacking(stacking.Trigger, stacking.Maximum) { Rounds = stacking.Rounds, ResetOnMiss = stacking.ResetOnMiss ?? false };

    public static SkillEffect ToEffect(SkillEffectRecord effect)
    {
        SkillEffect converted = effect switch
        {
            StatChangeEffectRecord change => new StatChangeEffect(change.Target, change.Stat, change.Percent, change.Amount, ToScaling(change.Scaling), change.Rounds)
            {
                Chance = change.Chance,
                Stacking = ToStacking(change.Stacking),
            },
            BonusDamageEffectRecord bonus => new BonusDamageEffect(bonus.AttackKind, ToScaling(bonus.Scaling)!, bonus.Rounds) { Chance = bonus.Chance },
            MultiHitEffectRecord multiHit => new MultiHitEffect(multiHit.AttackKind, multiHit.Hits, multiHit.Rounds),
            DamageReductionEffectRecord reduction => new DamageReductionEffect(reduction.AttackKind, reduction.Percent, reduction.Rounds),
            RestoreEffectRecord restore => new RestoreEffect(restore.Resource, ToScaling(restore.Scaling), restore.PercentOfDamage, restore.Rounds) {
                PercentOfMaximum = restore.PercentOfMaximum,
                CriticalMultiplier = restore.CriticalMultiplier,
                LowHitPoints = restore.LowHitPoints is { } low ? new LowHitPoints(low.Below, low.Multiplier) : null,
                Target = restore.Target,
            },
            StunEffectRecord stun => new StunEffect(stun.Chance, stun.Rounds),
            SilenceEffectRecord silence => new SilenceEffect(silence.Chance, silence.Rounds)
            {
                ChanceBonus = silence.ChanceBonus is { } bonus ? new SilenceChanceBonus(bonus.OpponentHitPointsAbove, bonus.Amount) : null,
            },
            PercentDamageEffectRecord damage => new PercentDamageEffect(damage.Percent, damage.Rounds),
            ElementAdvantageEffectRecord advantage => new ElementAdvantageEffect(advantage.Percent, advantage.Rounds),
            DamageOverTimeEffectRecord overTime => new DamageOverTimeEffect(ToScaling(overTime.Scaling)!, overTime.Rounds)
            {
                Layers = overTime.Layers is { } layers ? new DamageOverTimeLayers(layers.PerApplication, layers.Maximum) : null,
            },
            DamageOverTimeBoostEffectRecord boost => new DamageOverTimeBoostEffect(boost.Percent, boost.Critical ?? false, boost.Rounds),
            BuffAmplifyEffectRecord amplify => new BuffAmplifyEffect(amplify.Percent, amplify.Rounds),
            ActsFirstEffectRecord first => new ActsFirstEffect(first.Rounds),
            FreeSkillPointsEffectRecord free => new FreeSkillPointsEffect(free.Rounds),
            EndureEffectRecord endure => new EndureEffect(endure.Uses, endure.Rounds),
            RestoreOverTimeEffectRecord overTime => new RestoreOverTimeEffect(overTime.Resource, ToScaling(overTime.Scaling), overTime.Rounds)
            {
                PercentOfMaximum = overTime.PercentOfMaximum,
                WhileBuffed = overTime.WhileBuffed,
                Target = overTime.Target,
            },
            ReduceSkillPointsEffectRecord loss => new ReduceSkillPointsEffect(loss.Amount, loss.PercentOfMaximum, loss.Rounds),
            AttackElementEffectRecord element => new AttackElementEffect(ToElement(element.Element, element.ExcludeDisadvantaged), element.Rounds),
            DefenseElementEffectRecord element => new DefenseElementEffect(ToElement(element.Element, element.ExcludeDisadvantaged), element.Rounds),
            NextHitEffectRecord next => new NextHitEffect(next.DamagePercent, next.AlwaysCritical ?? false),
            ResetCooldownEffectRecord => new ResetCooldownEffect(),
            ArmorIgnoreEffectRecord ignore => new ArmorIgnoreEffect(ignore.Percent)
            {
                Stacking = ToStacking(ignore.Stacking),
            },
            ReduceCooldownEffectRecord reduction => new ReduceCooldownEffect(reduction.Role, reduction.Amount),
            ReflectEffectRecord reflect => new ReflectEffect(reflect.Percent, reflect.Rounds) { RestorePercentOfMaximumHitPoints = reflect.Restore?.PercentOfMaximumHitPoints },
            DamageCapEffectRecord cap => new DamageCapEffect(cap.PercentOfMaximumHitPoints),
            GuaranteedStrikeEffectRecord guaranteed => new GuaranteedStrikeEffect(guaranteed.AlwaysHit, guaranteed.AlwaysCritical, guaranteed.Rounds),
            ExecuteEffectRecord execute => new ExecuteEffect(execute.OpponentHitPointsBelow, execute.Rounds),
            CleanseEffectRecord cleanse => new CleanseEffect(cleanse.Count, cleanse.Rounds) { Target = cleanse.Target },
            RescueEffectRecord rescue => new RescueEffect(rescue.HitPointsBelow, rescue.PercentOfMaximumHitPoints, rescue.Uses, rescue.Rounds),
            CastAmplifyEffectRecord amplify => new CastAmplifyEffect(amplify.Chance, amplify.Percent, amplify.Rounds),
            ArmorSubstitutionEffectRecord substitution => new ArmorSubstitutionEffect(substitution.DamageType, substitution.Armor, substitution.Rounds),
            DamageToSkillPointsEffectRecord share => new DamageToSkillPointsEffect(share.Percent, share.Rounds),
            ShortenCooldownEffectRecord shorten => new ShortenCooldownEffect(shorten.Percent),
            PetAssistEffectRecord assist => new PetAssistEffect(assist.Percent, assist.AlwaysHit,
                assist.Bonus is { } bonus ? new PetAssistBonus(bonus.PetHitPointsAbove, bonus.Percent) : null, assist.Rounds ?? 0),
            PetEntryEffectRecord entry => new PetEntryEffect(entry.Rolled, entry.Rounds ?? 0),
            PetRestoreEffectRecord restore => new PetRestoreEffect(restore.PercentOfMaximumHitPoints, restore.Rounds ?? 0),
            PetAlwaysActsEffectRecord always => new PetAlwaysActsEffect(always.Rounds),
            PetReviveEffectRecord revive => new PetReviveEffect(revive.Uses, revive.PercentOfMaximumHitPoints, revive.Rounds ?? 0),
            _ => throw new ArgumentOutOfRangeException(nameof(effect), effect, "未知的效果紀錄"),
        };
        return converted with
        {
            When = effect.When,
            Trigger = effect.Trigger,
            WhileHitPointsBelow = effect.WhileHitPointsBelow,
            Extension = effect.Extension is { } extension ? new EffectExtension(extension.Trigger, extension.Rounds, extension.Maximum) : null,
            OpeningRounds = effect.OpeningRounds,
        };
    }

    // 固定屬性寫了 excludeDisadvantaged 由 SkillPartsCheck 在轉換前擋下，這裡不看
    private static EffectElement ToElement(SkillEffectElement element, bool? excludeDisadvantaged) =>
        element == SkillEffectElement.Random ? new RandomElement(excludeDisadvantaged ?? false) : new FixedElement((int)element);

    private static IReadOnlyList<SkillScaling>? ToScaling(IReadOnlyList<SkillScalingRecord>? scaling) =>
        scaling?.Select(term => new SkillScaling(term.Basis, term.Ratio)).ToList();
}
