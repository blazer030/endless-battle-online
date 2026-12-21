using System.Text.Json;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Infrastructure.Content;

// 讀技能新格式每一級的 conditions、costs、effects；種類與欄位不認得、缺必填欄位都直接拒絕，訊息帶技能 id 與等級
internal sealed class SkillPartsReader(string skillId, int level)
{
    private string Where => $"技能 {skillId} 第 {level} 級";

    public SkillCondition Condition(JsonElement element)
    {
        var kind = Enum<SkillConditionKind>(element, "kind", "條件");
        switch (kind)
        {
            case SkillConditionKind.StatAbove:
                Allow(element, kind.ToString(), "kind", "stat");
                return new SkillCondition(kind, 0) { Stat = Enum<SkillScalingBasis>(element, "stat", "能力") };
            case SkillConditionKind.HitPointsBelowOpponent:
                Allow(element, kind.ToString(), "kind");
                return new SkillCondition(kind, 0);
            default:
                Allow(element, kind.ToString(), "kind", "percent");
                return new SkillCondition(kind, Int(element, "percent"));
        }
    }

    // amount、percent（最大值的比例）、all（只有 SP）、percentOfCurrent（只有 SP，可加 maximum）四擇一；金錢只有 amount
    public SkillCost Cost(JsonElement element)
    {
        var kind = Enum<SkillCostKind>(element, "kind", "消耗");
        Allow(element, kind.ToString(), kind == SkillCostKind.Money ? ["kind", "amount"] : kind == SkillCostKind.SkillPoints
            ? ["kind", "amount", "percent", "all", "percentOfCurrent", "maximum"]
            : ["kind", "amount", "percent"]);
        var amount = OptionalInt(element, "amount");
        var percent = OptionalDouble(element, "percent");
        var all = element.TryGetProperty("all", out var value) && value.ValueKind == JsonValueKind.True;
        var percentOfCurrent = OptionalDouble(element, "percentOfCurrent");
        var maximum = OptionalInt(element, "maximum");
        if (new object?[] { amount, percent, all ? true : null, percentOfCurrent }.Count(entry => entry is not null) != 1)
        {
            throw Rejected($"的消耗 {kind} 必須恰好有 amount、percent、all、percentOfCurrent 其中一項");
        }

        if (maximum is not null && percentOfCurrent is null)
        {
            throw Rejected($"的消耗 {kind} 的 maximum 只能與 percentOfCurrent 一起使用");
        }

        return new SkillCost(kind, amount ?? 0) { Percent = percent, All = all, PercentOfCurrent = percentOfCurrent, Maximum = maximum };
    }

    // 每一種效果都可以有 when、trigger、whileHitPointsBelow、extension、openingRounds（能不能用由 SkillPartRules 檢查）
    public SkillEffect Effect(JsonElement element)
    {
        var effect = EffectOfKind(element);
        if (element.TryGetProperty("when", out var when))
        {
            effect = effect with { When = When(when) };
        }

        if (element.TryGetProperty("trigger", out _))
        {
            effect = effect with { Trigger = Enum<SkillEffectTrigger>(element, "trigger", "效果 trigger ") };
        }

        if (element.TryGetProperty("extension", out var extension))
        {
            effect = effect with { Extension = Extension(extension) };
        }

        if (OptionalInt(element, "openingRounds") is { } opening)
        {
            effect = effect with { OpeningRounds = opening };
        }

        return OptionalInt(element, "whileHitPointsBelow") is { } threshold ? effect with { WhileHitPointsBelow = threshold } : effect;
    }

    // 延長：{ trigger, rounds, maximum }，三項都要有（數值範圍由 SkillPartRules 檢查）
    private EffectExtension Extension(JsonElement extension)
    {
        if (extension.ValueKind != JsonValueKind.Object)
        {
            throw Rejected("的 extension 必須是物件");
        }

        Allow(extension, "extension", "trigger", "rounds", "maximum");
        return new EffectExtension(Enum<EffectExtensionTrigger>(extension, "trigger", "延長的 trigger "), Int(extension, "rounds"), Int(extension, "maximum"));
    }

    // when 有寫就必須是認得的名稱；null、數字等也算值不對，不說缺少
    private SkillEffectWhen When(JsonElement value) =>
        value.ValueKind == JsonValueKind.String && System.Enum.TryParse<SkillEffectWhen>(value.GetString(), ignoreCase: false, out var parsed) && System.Enum.IsDefined(parsed)
            ? parsed
            : throw Rejected($"的效果 when 只能是 {string.Join("、", System.Enum.GetNames<SkillEffectWhen>())}：{value.GetRawText()}");

    private SkillEffect EffectOfKind(JsonElement element)
    {
        var kind = String(element, "kind", "效果");
        var rounds = OptionalInt(element, "rounds") ?? 0;
        switch (kind)
        {
            case "StatChange":
                AllowEffect(element, kind, "kind", "rounds", "target", "stat", "percent", "amount", "scaling", "chance", "stacking");
                var percent = OptionalDouble(element, "percent");
                var amount = OptionalDouble(element, "amount");
                var scaling = OptionalScaling(element);
                if (new object?[] { percent, amount, scaling }.Count(value => value is not null) != 1)
                {
                    throw Rejected($"的效果 StatChange 必須恰好有 percent、amount、scaling 其中一項");
                }

                if (String(element, "stat", "能力") is "Strength" or "Intelligence" or "Agility" or "Spirit")
                {
                    throw Rejected($"的效果 StatChange 不能改能力值 {element.GetProperty("stat").GetString()}，只能改戰鬥值（…Rating）");
                }

                return new StatChangeEffect(
                    Enum<SkillTarget>(element, "target", "對象"), Enum<SkillStat>(element, "stat", "能力"), percent, amount, scaling, rounds)
                {
                    Chance = OptionalInt(element, "chance"),
                    Stacking = OptionalStacking(element),
                };
            case "BonusDamage":
                AllowEffect(element, kind, "kind", "rounds", "attackKind", "scaling", "chance");
                return new BonusDamageEffect(
                    Enum<SkillAttackKind>(element, "attackKind", "攻擊方式"),
                    OptionalScaling(element) ?? throw Rejected("的效果 BonusDamage 必須有 scaling"),
                    rounds)
                {
                    Chance = OptionalInt(element, "chance"),
                };
            case "MultiHit":
                AllowEffect(element, kind, "kind", "rounds", "attackKind", "hits");
                return new MultiHitEffect(Enum<SkillAttackKind>(element, "attackKind", "攻擊方式"), Int(element, "hits"), rounds);
            case "DamageReduction":
                AllowEffect(element, kind, "kind", "rounds", "attackKind", "percent");
                return new DamageReductionEffect(Enum<SkillAttackKind>(element, "attackKind", "攻擊方式"), Double(element, "percent"), rounds);
            case "Restore":
                AllowEffect(element, kind, "kind", "rounds", "resource", "scaling", "percentOfDamage", "percentOfMaximum", "criticalMultiplier", "lowHitPoints", "target");
                var restoreScaling = OptionalScaling(element);
                var percentOfDamage = OptionalDouble(element, "percentOfDamage");
                var percentOfMaximum = OptionalDouble(element, "percentOfMaximum");
                if (new object?[] { restoreScaling, percentOfDamage, percentOfMaximum }.Count(value => value is not null) != 1)
                {
                    throw Rejected("的效果 Restore 必須恰好有 scaling、percentOfDamage、percentOfMaximum 其中一項");
                }

                return new RestoreEffect(Enum<SkillResource>(element, "resource", "資源"), restoreScaling, percentOfDamage, rounds)
                {
                    PercentOfMaximum = percentOfMaximum,
                    CriticalMultiplier = OptionalDouble(element, "criticalMultiplier"),
                    LowHitPoints = OptionalLowHitPoints(element),
                    Target = OptionalAllyTarget(element, kind),
                };
            case "RestoreOverTime":
                AllowEffect(element, kind, "kind", "rounds", "resource", "scaling", "percentOfMaximum", "whileBuffed", "target");
                var overTimeScaling = OptionalScaling(element);
                var overTimePercent = OptionalDouble(element, "percentOfMaximum");
                if ((overTimeScaling is null) == (overTimePercent is null))
                {
                    throw Rejected("的效果 RestoreOverTime 必須恰好有 scaling、percentOfMaximum 其中一項");
                }

                return new RestoreOverTimeEffect(Enum<SkillResource>(element, "resource", "資源"), overTimeScaling, rounds)
                {
                    PercentOfMaximum = overTimePercent,
                    WhileBuffed = OptionalBool(element, "whileBuffed") ?? false,
                    Target = OptionalAllyTarget(element, kind),
                };
            case "FreeSkillPoints":
                AllowEffect(element, kind, "kind", "rounds");
                return new FreeSkillPointsEffect(rounds);
            case "CastAmplify":
                AllowEffect(element, kind, "kind", "rounds", "chance", "percent");
                return new CastAmplifyEffect(Int(element, "chance"), Double(element, "percent"), rounds);
            case "BuffAmplify":
                AllowEffect(element, kind, "kind", "rounds", "percent");
                return new BuffAmplifyEffect(Double(element, "percent"), rounds);
            case "ActsFirst":
                AllowEffect(element, kind, "kind", "rounds");
                return new ActsFirstEffect(rounds);
            case "PetAssist":
                AllowEffect(element, kind, "kind", "rounds", "percent", "alwaysHit", "bonus");
                return new PetAssistEffect(Double(element, "percent"), OptionalBool(element, "alwaysHit"), OptionalPetAssistBonus(element), rounds);
            case "PetEntry":
                AllowEffect(element, kind, "kind", "rounds", "rolled");
                return new PetEntryEffect(OptionalBool(element, "rolled") ?? throw Rejected("缺少 rolled"), rounds);
            case "PetRestore":
                AllowEffect(element, kind, "kind", "rounds", "percentOfMaximumHitPoints");
                return new PetRestoreEffect(Double(element, "percentOfMaximumHitPoints"), rounds);
            case "PetAlwaysActs":
                AllowEffect(element, kind, "kind", "rounds");
                return new PetAlwaysActsEffect(rounds);
            case "PetRevive":
                AllowEffect(element, kind, "kind", "rounds", "uses", "percentOfMaximumHitPoints");
                return new PetReviveEffect(Int(element, "uses"), Double(element, "percentOfMaximumHitPoints"), rounds);
            case "Endure":
                AllowEffect(element, kind, "kind", "rounds", "uses");
                return new EndureEffect(Int(element, "uses"), rounds);
            case "Stun":
                AllowEffect(element, kind, "kind", "rounds", "chance");
                return new StunEffect(Int(element, "chance"), rounds);
            case "Silence":
                AllowEffect(element, kind, "kind", "rounds", "chance", "chanceBonus");
                return new SilenceEffect(Int(element, "chance"), rounds) { ChanceBonus = OptionalChanceBonus(element) };
            case "Rescue":
                AllowEffect(element, kind, "kind", "rounds", "hitPointsBelow", "percentOfMaximumHitPoints", "uses");
                return new RescueEffect(Int(element, "hitPointsBelow"), Double(element, "percentOfMaximumHitPoints"), Int(element, "uses"), rounds);
            case "Cleanse":
                AllowEffect(element, kind, "kind", "rounds", "count", "target");
                return new CleanseEffect(Int(element, "count"), rounds) { Target = OptionalAllyTarget(element, kind) };
            case "PercentDamage":
                AllowEffect(element, kind, "kind", "rounds", "percent");
                return new PercentDamageEffect(Double(element, "percent"), rounds);
            case "DamageOverTime":
                AllowEffect(element, kind, "kind", "rounds", "scaling", "layers");
                return new DamageOverTimeEffect(OptionalScaling(element) ?? throw Rejected("的效果 DamageOverTime 必須有 scaling"), rounds)
                {
                    Layers = OptionalLayers(element),
                };
            case "DamageOverTimeBoost":
                AllowEffect(element, kind, "kind", "rounds", "percent", "critical");
                return new DamageOverTimeBoostEffect(OptionalDouble(element, "percent"), OptionalBool(element, "critical") ?? false, rounds);
            case "ReduceSkillPoints":
                AllowEffect(element, kind, "kind", "rounds", "amount", "percentOfMaximum");
                var lossAmount = OptionalInt(element, "amount");
                var lossPercent = OptionalDouble(element, "percentOfMaximum");
                if ((lossAmount is null) == (lossPercent is null))
                {
                    throw Rejected("的效果 ReduceSkillPoints 必須恰好有 amount、percentOfMaximum 其中一項");
                }

                return new ReduceSkillPointsEffect(lossAmount, lossPercent, rounds);
            case "AttackElement":
                AllowEffect(element, kind, "kind", "rounds", "element", "excludeDisadvantaged");
                return new AttackElementEffect(EffectElement(element, kind), rounds);
            case "DefenseElement":
                AllowEffect(element, kind, "kind", "rounds", "element", "excludeDisadvantaged");
                return new DefenseElementEffect(EffectElement(element, kind), rounds);
            case "NextHit":
                AllowEffect(element, kind, "kind", "damagePercent", "alwaysCritical");
                return new NextHitEffect(OptionalDouble(element, "damagePercent"), OptionalBool(element, "alwaysCritical") ?? false);
            case "ElementAdvantage":
                AllowEffect(element, kind, "kind", "rounds", "percent");
                return new ElementAdvantageEffect(Double(element, "percent"), rounds);
            case "ReduceCooldown":
                AllowEffect(element, kind, "kind", "role", "amount");
                return new ReduceCooldownEffect(Enum<SkillRole>(element, "role", "角色"), Int(element, "amount"), rounds);
            case "ArmorIgnore":
                AllowEffect(element, kind, "kind", "percent", "stacking");
                return new ArmorIgnoreEffect(Double(element, "percent")) { Stacking = OptionalStacking(element) };
            case "ResetCooldown":
                AllowEffect(element, kind, "kind");
                return new ResetCooldownEffect();
            case "ShortenCooldown":
                AllowEffect(element, kind, "kind", "percent");
                return new ShortenCooldownEffect(Double(element, "percent"));
            case "ArmorSubstitution":
                AllowEffect(element, kind, "kind", "rounds", "damageType", "armor");
                return new ArmorSubstitutionEffect(Enum<DamageType>(element, "damageType", "傷害類型"), Enum<SkillArmor>(element, "armor", "護甲"), rounds);
            case "DamageToSkillPoints":
                AllowEffect(element, kind, "kind", "rounds", "percent");
                return new DamageToSkillPointsEffect(Double(element, "percent"), rounds);
            case "DamageCap":
                AllowEffect(element, kind, "kind", "percentOfMaximumHitPoints");
                return new DamageCapEffect(Double(element, "percentOfMaximumHitPoints"));
            case "Reflect":
                AllowEffect(element, kind, "kind", "rounds", "percent", "restore");
                return new ReflectEffect(Double(element, "percent"), rounds) { RestorePercentOfMaximumHitPoints = OptionalReflectRestore(element) };
            case "Execute":
                AllowEffect(element, kind, "kind", "rounds", "opponentHitPointsBelow");
                return new ExecuteEffect(Double(element, "opponentHitPointsBelow"), rounds);
            case "GuaranteedStrike":
                AllowEffect(element, kind, "kind", "rounds", "alwaysHit", "alwaysCritical");
                return new GuaranteedStrikeEffect(
                    OptionalBool(element, "alwaysHit") ?? throw Rejected("的效果 GuaranteedStrike 必須有 alwaysHit"),
                    OptionalBool(element, "alwaysCritical") ?? throw Rejected("的效果 GuaranteedStrike 必須有 alwaysCritical"),
                    rounds);
            default:
                throw Rejected($"的效果種類無法辨識：{kind}");
        }
    }

    // 疊層：{ perApplication, maximum }，兩項都要有；寫成 null 也算不是物件（數值範圍由 SkillPartRules 檢查）
    private DamageOverTimeLayers? OptionalLayers(JsonElement element)
    {
        if (!element.TryGetProperty("layers", out var layers))
        {
            return null;
        }

        if (layers.ValueKind != JsonValueKind.Object)
        {
            throw Rejected("的 layers 必須是物件");
        }

        Allow(layers, "layers", "perApplication", "maximum");
        return new DamageOverTimeLayers(Int(layers, "perApplication"), Int(layers, "maximum"));
    }

    // 累加：{ trigger, maximum, rounds?, resetOnMiss? }，前兩項要有（數值範圍由 SkillPartRules 檢查）
    private EffectStacking? OptionalStacking(JsonElement element)
    {
        if (!element.TryGetProperty("stacking", out var stacking))
        {
            return null;
        }

        if (stacking.ValueKind != JsonValueKind.Object)
        {
            throw Rejected("的 stacking 必須是物件");
        }

        Allow(stacking, "stacking", "trigger", "maximum", "rounds", "resetOnMiss");
        return new EffectStacking(Enum<EffectStackingTrigger>(stacking, "trigger", "累加的 trigger "), Int(stacking, "maximum"))
        {
            Rounds = OptionalInt(stacking, "rounds"),
            ResetOnMiss = OptionalBool(stacking, "resetOnMiss") ?? false,
        };
    }

    // 對手 HP 高時的封鎖機率加成：{ opponentHitPointsAbove, amount }，兩項都要有（數值範圍由 SkillPartRules 檢查）
    private SilenceChanceBonus? OptionalChanceBonus(JsonElement element)
    {
        if (!element.TryGetProperty("chanceBonus", out var bonus))
        {
            return null;
        }

        if (bonus.ValueKind != JsonValueKind.Object)
        {
            throw Rejected("的 chanceBonus 必須是物件");
        }

        Allow(bonus, "chanceBonus", "opponentHitPointsAbove", "amount");
        return new SilenceChanceBonus(Int(bonus, "opponentHitPointsAbove"), Int(bonus, "amount"));
    }

    // HP 低時的回復倍率：{ below, multiplier }，兩項都要有（數值範圍由 SkillPartRules 檢查）
    private LowHitPoints? OptionalLowHitPoints(JsonElement element)
    {
        if (!element.TryGetProperty("lowHitPoints", out var low))
        {
            return null;
        }

        if (low.ValueKind != JsonValueKind.Object)
        {
            throw Rejected("的 lowHitPoints 必須是物件");
        }

        Allow(low, "lowHitPoints", "below", "multiplier");
        return new LowHitPoints(Int(low, "below"), Double(low, "multiplier"));
    }

    // 反射的回復：{ percentOfMaximumHitPoints }（數值範圍由 SkillPartRules 檢查）
    private double? OptionalReflectRestore(JsonElement element)
    {
        if (!element.TryGetProperty("restore", out var restore))
        {
            return null;
        }

        if (restore.ValueKind != JsonValueKind.Object)
        {
            throw Rejected("的 restore 必須是物件");
        }

        Allow(restore, "restore", "percentOfMaximumHitPoints");
        return Double(restore, "percentOfMaximumHitPoints");
    }

    // 寵物補一下的加成：{ petHitPointsAbove, percent }；寫成 null 也拒絕（數值範圍由 SkillPartRules 檢查）
    private PetAssistBonus? OptionalPetAssistBonus(JsonElement element)
    {
        if (!element.TryGetProperty("bonus", out var bonus))
        {
            return null;
        }

        if (bonus.ValueKind != JsonValueKind.Object)
        {
            throw Rejected("的 bonus 必須是物件");
        }

        Allow(bonus, "bonus", "petHitPointsAbove", "percent");
        return new PetAssistBonus(Int(bonus, "petHitPointsAbove"), Double(bonus, "percent"));
    }

    // 內容檔寫屬性名稱，轉成 ElementTable 的 1～6
    private static readonly string[] ElementNames = ["Earth", "Water", "Fire", "Wood", "Wind", "Poison"];

    // 屬性效果的 element：六個屬性名稱之一，或 Random（可以帶 excludeDisadvantaged，省略是 false）
    private EffectElement EffectElement(JsonElement element, string kind)
    {
        if (element.TryGetProperty("element", out var name) && name.ValueKind == JsonValueKind.String && name.GetString() == "Random")
        {
            return new RandomElement(OptionalBool(element, "excludeDisadvantaged") ?? false);
        }

        var fixedElement = Element(element);
        return element.TryGetProperty("excludeDisadvantaged", out _)
            ? throw Rejected($"的 {kind} 的 excludeDisadvantaged 只能和 element Random 一起寫")
            : new FixedElement(fixedElement);
    }

    private int Element(JsonElement element)
    {
        var name = String(element, "element", "屬性");
        var index = Array.FindIndex(ElementNames, candidate => candidate.Equals(name, StringComparison.OrdinalIgnoreCase));
        return index >= 0 ? index + 1 : throw Rejected($"的屬性無法辨識：{name}");
    }

    private IReadOnlyList<SkillScaling>? OptionalScaling(JsonElement element)
    {
        if (!element.TryGetProperty("scaling", out var scaling))
        {
            return null;
        }

        if (scaling.ValueKind != JsonValueKind.Array || scaling.GetArrayLength() == 0)
        {
            throw Rejected("的 scaling 必須是至少一項的陣列");
        }

        return [.. scaling.EnumerateArray().Select(term =>
        {
            Allow(term, "scaling", "basis", "ratio");
            return new SkillScaling(Enum<SkillScalingBasis>(term, "basis", "能力基準"), Double(term, "ratio"));
        })];
    }

    private void AllowEffect(JsonElement element, string kind, params string[] names) => Allow(element, kind, [.. names, "when", "trigger", "whileHitPointsBelow", "extension", "openingRounds"]);

    private void Allow(JsonElement element, string kind, params string[] names)
    {
        foreach (var property in element.EnumerateObject())
        {
            if (!names.Contains(property.Name))
            {
                throw Rejected($"的 {kind} 不能有 {property.Name}");
            }
        }
    }

    private T Enum<T>(JsonElement element, string name, string label) where T : struct, Enum
    {
        var value = String(element, name, label);
        return System.Enum.TryParse<T>(value, ignoreCase: false, out var parsed) && System.Enum.IsDefined(parsed)
            ? parsed
            : throw Rejected($"的{label}無法辨識：{value}");
    }

    private string String(JsonElement element, string name, string label) =>
        element.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()!
            : throw Rejected($"的{label}缺少 {name}");

    private int Int(JsonElement element, string name) =>
        OptionalInt(element, name) ?? throw Rejected($"缺少 {name}");

    private double Double(JsonElement element, string name) =>
        OptionalDouble(element, name) ?? throw Rejected($"缺少 {name}");

    private int? OptionalInt(JsonElement element, string name) =>
        !element.TryGetProperty(name, out var value) ? null
        : value.ValueKind == JsonValueKind.Number && value.TryGetInt32(out var number) ? number
        : throw Rejected($"的 {name} 必須是整數");

    private double? OptionalDouble(JsonElement element, string name) =>
        !element.TryGetProperty(name, out var value) ? null
        : value.ValueKind == JsonValueKind.Number ? value.GetDouble()
        : throw Rejected($"的 {name} 必須是數字");

    // 回復與淨化的 target：沒寫是 null（施放者自己），寫了只能是 Ally（寫 null 也拒絕）
    private AllyTarget? OptionalAllyTarget(JsonElement element, string kind) =>
        !element.TryGetProperty("target", out var value) ? null
        : value.ValueKind == JsonValueKind.String && value.GetString() == nameof(AllyTarget.Ally) ? AllyTarget.Ally
        : throw Rejected($"的效果 {kind} 的 target 只能是 Ally");

    private bool? OptionalBool(JsonElement element, string name) =>
        !element.TryGetProperty(name, out var value) ? null
        : value.ValueKind is JsonValueKind.True or JsonValueKind.False ? value.GetBoolean()
        : throw Rejected($"的 {name} 必須是 true 或 false");

    private GameContentException Rejected(string detail) => new($"{Where}{detail}");
}
