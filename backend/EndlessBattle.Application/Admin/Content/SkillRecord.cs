using System.Text.Json.Serialization;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Admin.Content;

public enum ContentSkillSlotType
{
    Active,
    Passive,
}

public sealed record SkillRecord : IContentRecord
{
    public required string Id { get; init; }

    public required string Name { get; init; }

    public required ContentSkillSlotType SlotType { get; init; }

    public required SkillTiming Timing { get; init; }

    // 內容檔還沒寫 role 時是 null
    public SkillRole? Role { get; init; }

    public required string Description { get; init; }

    public required int MaxLevel { get; init; }

    public required SkillPrerequisiteRecord? Prerequisite { get; init; }

    public required IReadOnlyList<string> JobIds { get; init; }

    public required IReadOnlyList<SkillLevelRecord> Levels { get; init; }

    [JsonIgnore]
    public string RecordId => Id;
}

public sealed record SkillPrerequisiteRecord
{
    public required string SkillId { get; init; }

    public required int Level { get; init; }
}

public sealed record SkillLevelRecord
{
    public required int Level { get; init; }

    public required long LearningCost { get; init; }

    public required int Cooldown { get; init; }

    public required IReadOnlyList<SkillConditionRecord> Conditions { get; init; }

    public required IReadOnlyList<SkillCostRecord> Costs { get; init; }

    public required IReadOnlyList<SkillEffectRecord> Effects { get; init; }

    // 出手清單，照順序打；沒有時不寫這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<SkillStrikeRecord>? Strikes { get; init; }

    // 出手延後幾回合落下；沒有時不寫這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? StrikeDelayRounds { get; init; }
}

// 屬性的宣告順序就是內容檔的欄位順序；hits 沒寫是 1，judgedAs 只有來源是能力時才寫；
// 來源是兩面時只寫 physicalPercent、magicPercent，其他來源只寫 percent（缺哪個由 SkillPartRules 檢查）
public sealed record SkillStrikeRecord
{
    public required StrikeSource Source { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Percent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? PhysicalPercent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? MagicPercent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Hits { get; init; }

    // 來源是普通攻擊時沒有這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public DamageType? DamageType { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public AttackKind? JudgedAs { get; init; }

    // 對這一筆每一下的調整；沒有時不寫這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<StrikeModifierRecord>? Modifiers { get; init; }

    // 這一筆第一次打中時生效的效果；沒有時不寫這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<SkillEffectRecord>? OnHit { get; init; }

    // 前面每一筆都命中才打這一筆；沒有時不寫這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public StrikeWhen? When { get; init; }

    // 這一筆的每一下視為普通攻擊；沒有時不寫這個鍵，寫了 false 就照寫
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? CountsAsNormalAttack { get; init; }
}

// percent 或 amount 依種類，是否合規由 SkillPartRules 檢查
public sealed record StrikeModifierRecord
{
    public required StrikeModifierKind Kind { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Percent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Amount { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Chance { get; init; }

    // 只在對手 HP 低於這個百分比時才算（只有 DamageMultiplier）；沒有時不寫這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? OpponentHitPointsBelow { get; init; }

    // 對手 HP 比例高於自己時才算（只有 DamageMultiplier）；沒有時不寫這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? OpponentHitPointsShareAboveOwn { get; init; }
}

// 每個部分以 kind 區分種類，內容檔與 API 都一樣；屬性的宣告順序就是內容檔的欄位順序
[JsonPolymorphic(TypeDiscriminatorPropertyName = "kind")]
[JsonDerivedType(typeof(ChanceConditionRecord), "Chance")]
[JsonDerivedType(typeof(HitPointsBelowConditionRecord), "HitPointsBelow")]
[JsonDerivedType(typeof(HitPointsBelowOpponentConditionRecord), "HitPointsBelowOpponent")]
[JsonDerivedType(typeof(StatAboveConditionRecord), "StatAbove")]
[JsonDerivedType(typeof(SkillPointsBelowConditionRecord), "SkillPointsBelow")]
[JsonDerivedType(typeof(PetAbsentOrHitPointsBelowConditionRecord), "PetAbsentOrHitPointsBelow")]
[JsonDerivedType(typeof(AllyHitPointsBelowConditionRecord), "AllyHitPointsBelow")]
public abstract record SkillConditionRecord;

public sealed record ChanceConditionRecord : SkillConditionRecord
{
    public required int Percent { get; init; }
}

public sealed record HitPointsBelowConditionRecord : SkillConditionRecord
{
    public required int Percent { get; init; }
}

public sealed record HitPointsBelowOpponentConditionRecord : SkillConditionRecord;

public sealed record SkillPointsBelowConditionRecord : SkillConditionRecord
{
    public required int Percent { get; init; }
}

public sealed record StatAboveConditionRecord : SkillConditionRecord
{
    public required SkillScalingBasis Stat { get; init; }
}

public sealed record PetAbsentOrHitPointsBelowConditionRecord : SkillConditionRecord
{
    public required int Percent { get; init; }
}

// 施放者或在場的寵物任一個 HP 低於 percent%
public sealed record AllyHitPointsBelowConditionRecord : SkillConditionRecord
{
    public required int Percent { get; init; }
}

[JsonPolymorphic(TypeDiscriminatorPropertyName = "kind")]
[JsonDerivedType(typeof(HitPointsCostRecord), "HitPoints")]
[JsonDerivedType(typeof(SkillPointsCostRecord), "SkillPoints")]
[JsonDerivedType(typeof(MoneyCostRecord), "Money")]
public abstract record SkillCostRecord;

// amount、percent 擇一，是否恰好一項由內容載入程式檢查
public sealed record HitPointsCostRecord : SkillCostRecord
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Amount { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Percent { get; init; }
}

// amount、percent、all、percentOfCurrent 四擇一；maximum 只跟 percentOfCurrent 一起
public sealed record SkillPointsCostRecord : SkillCostRecord
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Amount { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Percent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? All { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? PercentOfCurrent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Maximum { get; init; }
}

public sealed record MoneyCostRecord : SkillCostRecord
{
    public required int Amount { get; init; }
}

public sealed record SkillScalingRecord
{
    public required SkillScalingBasis Basis { get; init; }

    public required double Ratio { get; init; }
}

[JsonPolymorphic(TypeDiscriminatorPropertyName = "kind")]
[JsonDerivedType(typeof(StatChangeEffectRecord), "StatChange")]
[JsonDerivedType(typeof(BonusDamageEffectRecord), "BonusDamage")]
[JsonDerivedType(typeof(MultiHitEffectRecord), "MultiHit")]
[JsonDerivedType(typeof(DamageReductionEffectRecord), "DamageReduction")]
[JsonDerivedType(typeof(RestoreEffectRecord), "Restore")]
[JsonDerivedType(typeof(StunEffectRecord), "Stun")]
[JsonDerivedType(typeof(SilenceEffectRecord), "Silence")]
[JsonDerivedType(typeof(PercentDamageEffectRecord), "PercentDamage")]
[JsonDerivedType(typeof(ElementAdvantageEffectRecord), "ElementAdvantage")]
[JsonDerivedType(typeof(DamageOverTimeEffectRecord), "DamageOverTime")]
[JsonDerivedType(typeof(RestoreOverTimeEffectRecord), "RestoreOverTime")]
[JsonDerivedType(typeof(ReduceSkillPointsEffectRecord), "ReduceSkillPoints")]
[JsonDerivedType(typeof(AttackElementEffectRecord), "AttackElement")]
[JsonDerivedType(typeof(DefenseElementEffectRecord), "DefenseElement")]
[JsonDerivedType(typeof(ResetCooldownEffectRecord), "ResetCooldown")]
[JsonDerivedType(typeof(EndureEffectRecord), "Endure")]
[JsonDerivedType(typeof(FreeSkillPointsEffectRecord), "FreeSkillPoints")]
[JsonDerivedType(typeof(ActsFirstEffectRecord), "ActsFirst")]
[JsonDerivedType(typeof(BuffAmplifyEffectRecord), "BuffAmplify")]
[JsonDerivedType(typeof(ArmorIgnoreEffectRecord), "ArmorIgnore")]
[JsonDerivedType(typeof(ReduceCooldownEffectRecord), "ReduceCooldown")]
[JsonDerivedType(typeof(ReflectEffectRecord), "Reflect")]
[JsonDerivedType(typeof(DamageCapEffectRecord), "DamageCap")]
[JsonDerivedType(typeof(GuaranteedStrikeEffectRecord), "GuaranteedStrike")]
[JsonDerivedType(typeof(ExecuteEffectRecord), "Execute")]
[JsonDerivedType(typeof(CleanseEffectRecord), "Cleanse")]
[JsonDerivedType(typeof(RescueEffectRecord), "Rescue")]
[JsonDerivedType(typeof(CastAmplifyEffectRecord), "CastAmplify")]
[JsonDerivedType(typeof(ArmorSubstitutionEffectRecord), "ArmorSubstitution")]
[JsonDerivedType(typeof(DamageToSkillPointsEffectRecord), "DamageToSkillPoints")]
[JsonDerivedType(typeof(ShortenCooldownEffectRecord), "ShortenCooldown")]
[JsonDerivedType(typeof(NextHitEffectRecord), "NextHit")]
[JsonDerivedType(typeof(DamageOverTimeBoostEffectRecord), "DamageOverTimeBoost")]
[JsonDerivedType(typeof(PetAssistEffectRecord), "PetAssist")]
[JsonDerivedType(typeof(PetEntryEffectRecord), "PetEntry")]
[JsonDerivedType(typeof(PetRestoreEffectRecord), "PetRestore")]
[JsonDerivedType(typeof(PetAlwaysActsEffectRecord), "PetAlwaysActs")]
[JsonDerivedType(typeof(PetReviveEffectRecord), "PetRevive")]
public abstract record SkillEffectRecord
{
    // 等出手打完才依命中結果生效；沒有時不寫這個鍵，寫在每種效果自己的欄位之後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    [JsonPropertyOrder(1)]
    public SkillEffectWhen? When { get; init; }

    // 戰鬥中的事件發生後才生效；沒有時不寫這個鍵，寫在 when 之後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    [JsonPropertyOrder(2)]
    public SkillEffectTrigger? Trigger { get; init; }

    // 施放者 HP 低於最大 HP 的這個百分比時才算；沒有時不寫這個鍵，寫在 trigger 之後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    [JsonPropertyOrder(3)]
    public int? WhileHitPointsBelow { get; init; }

    // 持續期間依攻擊技能命中延長；沒有時不寫這個鍵，寫在最後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    [JsonPropertyOrder(4)]
    public EffectExtensionRecord? Extension { get; init; }

    // 只在戰鬥的第 1～N 回合有效；沒有時不寫這個鍵，寫在最後（不會和 when、trigger、whileHitPointsBelow、extension 一起）
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    [JsonPropertyOrder(5)]
    public int? OpeningRounds { get; init; }
}

public sealed record EffectExtensionRecord
{
    public required EffectExtensionTrigger Trigger { get; init; }

    public required int Rounds { get; init; }

    public required int Maximum { get; init; }
}

// 常駐的無視護甲；stacking 沒有時不寫這個鍵
public sealed record ArmorIgnoreEffectRecord : SkillEffectRecord
{
    public required double Percent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public EffectStackingRecord? Stacking { get; init; }
}

// rounds、resetOnMiss 沒有時不寫這個鍵；resetOnMiss 寫了 false 就照寫
public sealed record EffectStackingRecord
{
    public required EffectStackingTrigger Trigger { get; init; }

    public required int Maximum { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Rounds { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? ResetOnMiss { get; init; }
}

// 反射；restore 沒有時不寫這個鍵
public sealed record ReflectEffectRecord : SkillEffectRecord
{
    public required double Percent { get; init; }

    public required int Rounds { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public ReflectRestoreRecord? Restore { get; init; }
}

public sealed record ReflectRestoreRecord
{
    public required double PercentOfMaximumHitPoints { get; init; }
}

// 常駐的單次傷害上限
public sealed record DamageCapEffectRecord : SkillEffectRecord
{
    public required double PercentOfMaximumHitPoints { get; init; }
}

// 迴避觸發的必定命中、必定暴擊：由 trigger Evaded 觸發
public sealed record GuaranteedStrikeEffectRecord : SkillEffectRecord
{
    public required bool AlwaysHit { get; init; }

    public required bool AlwaysCritical { get; init; }

    public required int Rounds { get; init; }
}

// 暴擊後的斬殺：由 trigger CriticalHit 觸發
public sealed record ExecuteEffectRecord : SkillEffectRecord
{
    public required double OpponentHitPointsBelow { get; init; }

    public required int Rounds { get; init; }
}

// 解除施放者身上的減益
public sealed record CleanseEffectRecord : SkillEffectRecord
{
    public required int Count { get; init; }

    public required int Rounds { get; init; }

    // 對象我方（回給 HP 比例較低的一個／解除有減益的一個）；沒有時不寫這個鍵，寫在最後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public AllyTarget? Target { get; init; }
}

// 常駐的低血回復：受到傷害後 HP 低於門檻時回復一次
// 寵物補一下；alwaysHit、bonus、rounds 沒有時不寫這個鍵（後台把 null 當沒寫）
public sealed record PetAssistEffectRecord : SkillEffectRecord
{
    public required double Percent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? AlwaysHit { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public PetAssistBonusRecord? Bonus { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Rounds { get; init; }
}

public sealed record PetAssistBonusRecord
{
    public required int PetHitPointsAbove { get; init; }

    public required double Percent { get; init; }
}

// 寵物登場；rounds 沒有時不寫這個鍵
public sealed record PetEntryEffectRecord : SkillEffectRecord
{
    public required bool Rolled { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Rounds { get; init; }
}

// 替寵物回血；rounds 沒有時不寫這個鍵
public sealed record PetRestoreEffectRecord : SkillEffectRecord
{
    public required double PercentOfMaximumHitPoints { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Rounds { get; init; }
}

public sealed record PetAlwaysActsEffectRecord : SkillEffectRecord
{
    public required int Rounds { get; init; }
}

// 寵物倒下後回場；rounds 沒有時不寫這個鍵
public sealed record PetReviveEffectRecord : SkillEffectRecord
{
    public required int Uses { get; init; }

    public required double PercentOfMaximumHitPoints { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Rounds { get; init; }
}

public sealed record RescueEffectRecord : SkillEffectRecord
{
    public required int HitPointsBelow { get; init; }

    public required double PercentOfMaximumHitPoints { get; init; }

    public required int Uses { get; init; }

    public required int Rounds { get; init; }
}

// 常駐的施放時放大：發動有條件的輔助技能時擲 chance，成功時那一次的增益 +percent%
public sealed record CastAmplifyEffectRecord : SkillEffectRecord
{
    public required int Chance { get; init; }

    public required double Percent { get; init; }

    public required int Rounds { get; init; }
}

// 持續期間，持有者受到 damageType 類型的傷害改用 armor 那一種護甲計算
public sealed record ArmorSubstitutionEffectRecord : SkillEffectRecord
{
    public required DamageType DamageType { get; init; }

    public required SkillArmor Armor { get; init; }

    public required int Rounds { get; init; }
}

// 持續期間，持有者受到的傷害 percent% 改扣 SP
public sealed record DamageToSkillPointsEffectRecord : SkillEffectRecord
{
    public required double Percent { get; init; }

    public required int Rounds { get; init; }
}

// 縮短冷卻：when 成立時，這招剩下的冷卻減去冷卻的 percent%
public sealed record ShortenCooldownEffectRecord : SkillEffectRecord
{
    public required double Percent { get; init; }
}

// 減少冷卻：由 trigger NormalAttackHit 觸發
public sealed record ReduceCooldownEffectRecord : SkillEffectRecord
{
    public required SkillRole Role { get; init; }

    public required int Amount { get; init; }
}

// percent、amount、scaling 三擇一
public sealed record StatChangeEffectRecord : SkillEffectRecord
{
    public required SkillTarget Target { get; init; }

    public required SkillStat Stat { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Percent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Amount { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<SkillScalingRecord>? Scaling { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Chance { get; init; }

    public required int Rounds { get; init; }

    // 累加；沒有時不寫這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public EffectStackingRecord? Stacking { get; init; }
}

public sealed record BonusDamageEffectRecord : SkillEffectRecord
{
    public required SkillAttackKind AttackKind { get; init; }

    public required IReadOnlyList<SkillScalingRecord> Scaling { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Chance { get; init; }

    public required int Rounds { get; init; }
}

public sealed record MultiHitEffectRecord : SkillEffectRecord
{
    public required SkillAttackKind AttackKind { get; init; }

    public required int Hits { get; init; }

    public required int Rounds { get; init; }
}

public sealed record DamageReductionEffectRecord : SkillEffectRecord
{
    public required SkillAttackKind AttackKind { get; init; }

    public required double Percent { get; init; }

    public required int Rounds { get; init; }
}

// scaling、percentOfDamage、percentOfMaximum 三擇一
public sealed record RestoreEffectRecord : SkillEffectRecord
{
    public required SkillResource Resource { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<SkillScalingRecord>? Scaling { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? PercentOfDamage { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? PercentOfMaximum { get; init; }

    // 暴擊時的倍數，只跟 percentOfDamage 一起
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? CriticalMultiplier { get; init; }

    public required int Rounds { get; init; }

    // 施放者 HP 低時回復量再乘倍數；沒有時不寫這個鍵，寫在 rounds 之後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public LowHitPointsRecord? LowHitPoints { get; init; }

    // 對象我方（回給 HP 比例較低的一個／解除有減益的一個）；沒有時不寫這個鍵，寫在最後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public AllyTarget? Target { get; init; }
}

public sealed record LowHitPointsRecord
{
    public required int Below { get; init; }

    public required double Multiplier { get; init; }
}

public sealed record StunEffectRecord : SkillEffectRecord
{
    public required int Chance { get; init; }

    public required int Rounds { get; init; }
}

public sealed record SilenceEffectRecord : SkillEffectRecord
{
    public required int Chance { get; init; }

    public required int Rounds { get; init; }

    // 對手 HP 高時機率加成；沒有時不寫這個鍵，寫在 rounds 之後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public SilenceChanceBonusRecord? ChanceBonus { get; init; }
}

public sealed record SilenceChanceBonusRecord
{
    public required int OpponentHitPointsAbove { get; init; }

    public required int Amount { get; init; }
}

public sealed record PercentDamageEffectRecord : SkillEffectRecord
{
    public required double Percent { get; init; }

    public required int Rounds { get; init; }
}

public sealed record ElementAdvantageEffectRecord : SkillEffectRecord
{
    public required double Percent { get; init; }

    public required int Rounds { get; init; }
}

// 只有 kind 與 when
public sealed record ResetCooldownEffectRecord : SkillEffectRecord;

public sealed record DamageOverTimeEffectRecord : SkillEffectRecord
{
    public required IReadOnlyList<SkillScalingRecord> Scaling { get; init; }

    public required int Rounds { get; init; }

    // 疊層（只放在出手的 onHit）；沒有時不寫這個鍵
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public DamageOverTimeLayersRecord? Layers { get; init; }
}

public sealed record DamageOverTimeLayersRecord
{
    public required int PerApplication { get; init; }

    public required int Maximum { get; init; }
}

// 強化持續傷害；percent、critical 沒寫時不寫這個鍵，至少要一項由 SkillPartRules 檢查
public sealed record DamageOverTimeBoostEffectRecord : SkillEffectRecord
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? Percent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? Critical { get; init; }

    public required int Rounds { get; init; }
}

// scaling、percentOfMaximum 擇一
public sealed record RestoreOverTimeEffectRecord : SkillEffectRecord
{
    public required SkillResource Resource { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<SkillScalingRecord>? Scaling { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? PercentOfMaximum { get; init; }

    public required int Rounds { get; init; }

    // 常駐一級才能用：身上有增益時才回復；不是真的時候不寫這個鍵，寫在 rounds 之後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
    public bool WhileBuffed { get; init; }

    // 對象我方（回給 HP 比例較低的一個／解除有減益的一個）；沒有時不寫這個鍵，寫在最後
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public AllyTarget? Target { get; init; }
}

public sealed record BuffAmplifyEffectRecord : SkillEffectRecord
{
    public required double Percent { get; init; }

    public required int Rounds { get; init; }
}

public sealed record ActsFirstEffectRecord : SkillEffectRecord
{
    public required int Rounds { get; init; }
}

public sealed record FreeSkillPointsEffectRecord : SkillEffectRecord
{
    public required int Rounds { get; init; }
}

public sealed record EndureEffectRecord : SkillEffectRecord
{
    public required int Uses { get; init; }

    public required int Rounds { get; init; }
}

// amount、percentOfMaximum 擇一
public sealed record ReduceSkillPointsEffectRecord : SkillEffectRecord
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Amount { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? PercentOfMaximum { get; init; }

    public required int Rounds { get; init; }
}

// 屬性效果的屬性：六個屬性與每回合隨機（Random）；沒有無屬性，怪物的屬性另用 ContentElement
public enum SkillEffectElement
{
    Earth = 1,
    Water = 2,
    Fire = 3,
    Wood = 4,
    Wind = 5,
    Poison = 6,
    Random = 7,
}

// excludeDisadvantaged 只和 Random 一起寫；沒寫時不寫這個鍵
public sealed record AttackElementEffectRecord : SkillEffectRecord
{
    public required SkillEffectElement Element { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? ExcludeDisadvantaged { get; init; }

    public required int Rounds { get; init; }
}

public sealed record DefenseElementEffectRecord : SkillEffectRecord
{
    public required SkillEffectElement Element { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? ExcludeDisadvantaged { get; init; }

    public required int Rounds { get; init; }
}

// 下一擊；damagePercent、alwaysCritical 沒寫時不寫這個鍵，至少要一項由 SkillPartRules 檢查
public sealed record NextHitEffectRecord : SkillEffectRecord
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public double? DamagePercent { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? AlwaysCritical { get; init; }
}
