using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Skills;

// 技能每一級由發動條件、消耗、效果組成；數值都寫在內容檔，戰鬥只依種類與數值計算

public enum SkillConditionKind { Chance, HitPointsBelow, HitPointsBelowOpponent, StatAbove, SkillPointsBelow, PetAbsentOrHitPointsBelow, AllyHitPointsBelow }

// Chance：Percent 是 1～100 的機率；HitPointsBelow：自己的 HP 低於最大 HP 的 Percent%；
// HitPointsBelowOpponent：自己的 HP 比對手低；StatAbove：自己的 Stat 比對手高
public sealed record SkillCondition(SkillConditionKind Kind, int Percent)
{
    public SkillScalingBasis? Stat { get; init; }
}

public enum SkillCostKind { HitPoints, SkillPoints, Money }

// Amount（固定值）、Percent（最大值的比例）、All（SP 全部）、PercentOfCurrent（SP 目前值的比例，Maximum 是上限）四擇一；金錢只有 Amount
public sealed record SkillCost(SkillCostKind Kind, int Amount)
{
    public double? Percent { get; init; }

    public bool All { get; init; }

    public double? PercentOfCurrent { get; init; }

    public int? Maximum { get; init; }
}

// OwnSide：自己與同一方的夥伴（主角與在場的寵物；規格 skill-effects「A stat change can reach the caster's whole side」），只用在 StatChange
// Pet：施放者帶的寵物（只有主角的技能有作用）
public enum SkillTarget { Caster, Opponent, OwnSide, Pet }

// HitRate、Evasion、CriticalChance、CriticalDamage、EscapeRate 是點數（百分點），只能用 amount
public enum SkillStat
{
    PhysicalDamage,
    MagicDamage,
    PhysicalArmor,
    MagicArmor,
    HitRate,
    Evasion,
    PhysicalCriticalChance,
    MagicCriticalChance,
    PhysicalCriticalDamage,
    MagicCriticalDamage,
    EscapeRate,
    HitRating,
    EvasionRating,
    PhysicalCriticalRating,
    MagicCriticalRating,
    PhysicalCriticalResistanceRating,
    MagicCriticalResistanceRating,
    MagicResistanceRating,
    StatusResistanceRating,

    // 技能發動機率（規格 skill-effects「Changing the activation chance of skills」）：只用 percent，乘在 Chance 條件上
    SkillActivationChance,

    // 寵物登場率（規格 pet-combat「The pet's entry is rolled once a round until it enters」）：只給對象 Pet、只用 amount（百分點）
    EntryRate,
}

// SkillPoints 用發動前（扣消耗前）的 SP
public enum SkillScalingBasis { Strength, Intelligence, Agility, Spirit, Level, PhysicalDamage, MagicDamage, PhysicalArmor, SkillPoints }

public sealed record SkillScaling(SkillScalingBasis Basis, double Ratio);

public enum SkillAttackKind { Physical, Magic, Any }

public enum SkillResource { HitPoints, SkillPoints }

// Rounds：0 是只在發動的那一回合生效，大於 0 是持續的回合數（含發動回合）。
// When：有出手的那一級的效果可以等出手打完、依命中結果才生效；null 是發動時就生效
public abstract record SkillEffect(int Rounds)
{
    public SkillEffectWhen? When { get; init; }

    // 戰鬥中的事件發生後才生效；null 是照技能的發動。只有常駐技能裡自己的能力增減可以有
    public SkillEffectTrigger? Trigger { get; init; }

    // 施放者的 HP×100 低於這個值×最大 HP 時才算（每一下各自判斷）；null 是不看 HP。只有自己的能力增減與減傷可以有
    public int? WhileHitPointsBelow { get; init; }

    // 持續期間依戰鬥中的事件延長回合；null 是不延長（規格 skill-effects「Lasting effects can be extended by attack skill hits」）
    public EffectExtension? Extension { get; init; }

    // 只在戰鬥的第 1～N 回合有效；null 是整場有效（規格 skill-effects「Effects limited to the opening rounds」）
    public int? OpeningRounds { get; init; }
}

// Trigger 每發生一次剩餘回合加 Rounds，同一次發動累計最多加 Maximum
public sealed record EffectExtension(EffectExtensionTrigger Trigger, int Rounds, int Maximum);

// AttackSkillHit：施放者攻擊技能出手的一下打中（普通攻擊、追加出手、寵物不算）
public enum EffectExtensionTrigger { AttackSkillHit }

// 效果在戰鬥中的事件發生後才生效：Evaded 是對手照物理判定的一下沒打中自己，生效到自己下一次出手結束
// NormalAttackHit 是施放者的普通攻擊打中（同時機 AfterNormalAttackHit 算的一次），當場生效；
// CriticalHit 是施放者的一下攻擊打中而且暴擊（只有斬殺可以用）
public enum SkillEffectTrigger { Evaded, NormalAttackHit, CriticalHit }

// 效果等出手打完後的生效條件：至少一下打中、每一下都打中、至少一下打中且暴擊
public enum SkillEffectWhen { AnyStrikeHit, AllStrikesHit, AnyStrikeCritical }

// Percent、Amount、Scaling 恰好一項有值；可為負。Chance：效果自己的機率，技能發動後才擲（只有對手的能力增減可以有）。
// 有 Stacking 時值是 Percent × 目前層數（規格 skill-effects「Stacking a stat change on attack hits」）
public sealed record StatChangeEffect(
    SkillTarget Target, SkillStat Stat, double? Percent, double? Amount, IReadOnlyList<SkillScaling>? Scaling, int Rounds) : SkillEffect(Rounds)
{
    public int? Chance { get; init; }

    public EffectStacking? Stacking { get; init; }
}

// Chance：效果自己的機率，技能發動後才擲
public sealed record BonusDamageEffect(SkillAttackKind AttackKind, IReadOnlyList<SkillScaling> Scaling, int Rounds) : SkillEffect(Rounds)
{
    public int? Chance { get; init; }
}

// 發動當下削減對手目前 HP 的 Percent%
public sealed record PercentDamageEffect(double Percent, int Rounds) : SkillEffect(Rounds);

// 持續期間每回合結束時對對手造成 Scaling 的傷害
public sealed record DamageOverTimeEffect(IReadOnlyList<SkillScaling> Scaling, int Rounds) : SkillEffect(Rounds)
{
    // 疊層（規格 skill-effects「Damage over time can build up in layers」）：只放在出手的 onHit；null 是不疊層
    public DamageOverTimeLayers? Layers { get; init; }
}

// 每次施加加幾層、最多幾層
public sealed record DamageOverTimeLayers(int PerApplication, int Maximum);

// 強化持續傷害（規格 skill-effects「Strengthening damage over time」）：只在常駐的一級；自己的技能造成的每一跳 × (1 + 百分比合計 ÷ 100)，
// Critical 時每一跳照魔法判定的一下擲暴擊
public sealed record DamageOverTimeBoostEffect(double? Percent, bool Critical, int Rounds = 0) : SkillEffect(Rounds);

// 發動時不回復；接下來 Rounds 回合的開頭（持續傷害之後）各回復施放者 Scaling 的 HP 或 SP，最多補滿
public sealed record RestoreOverTimeEffect(SkillResource Resource, IReadOnlyList<SkillScaling>? Scaling, int Rounds) : SkillEffect(Rounds)
{
    // 該資源最大值的比例；和 Scaling 恰好一項有值
    public double? PercentOfMaximum { get; init; }

    // 常駐一級才能用：持有者身上有增益時才回復（規格 skill-effects「A restore over rounds can wait for a buff」）
    public bool WhileBuffed { get; init; }

    // Ally：HP 回給發動時比例較低的我方，之後每跳都回那一個（規格 skill-effects「Restores and cleanses can go to an ally」）；null 是施放者自己
    public AllyTarget? Target { get; init; }
}

// 發動當下削減對手的 SP：Amount 或最大 SP 的 PercentOfMaximum% 二擇一
public sealed record ReduceSkillPointsEffect(int? Amount, double? PercentOfMaximum, int Rounds) : SkillEffect(Rounds);

public sealed record MultiHitEffect(SkillAttackKind AttackKind, int Hits, int Rounds) : SkillEffect(Rounds);

public sealed record DamageReductionEffect(SkillAttackKind AttackKind, double Percent, int Rounds) : SkillEffect(Rounds);

// Scaling、PercentOfDamage、PercentOfMaximum 恰好一項有值；PercentOfDamage 是這次造成的傷害的比例，PercentOfMaximum 是該資源的最大值
public sealed record RestoreEffect(
    SkillResource Resource, IReadOnlyList<SkillScaling>? Scaling, double? PercentOfDamage, int Rounds) : SkillEffect(Rounds)
{
    public double? PercentOfMaximum { get; init; }

    // 跟著的那一下暴擊時，回復量（PercentOfDamage）再乘這個倍數
    public double? CriticalMultiplier { get; init; }

    // 結算當下施放者 HP 低於最大 HP 的 Below% 時，回復量再乘 Multiplier（規格 skill-effects「A restore can be multiplied while the caster's HP is low」）
    public LowHitPoints? LowHitPoints { get; init; }

    // Ally：回復 HP 給我方 HP 比例較低的一個（規格 skill-effects「Restores and cleanses can go to an ally」）；null 是施放者自己
    public AllyTarget? Target { get; init; }
}

// 回復與淨化的對象：我方（帶著在場寵物的主角是主角與寵物，其他施放者只有自己）
public enum AllyTarget { Ally }

public sealed record LowHitPoints(int Below, double Multiplier);

// 任何傷害會讓這一方 HP 歸零時，以 1 HP 撐住；每場最多 Uses 次（規格 skill-effects「Enduring a lethal blow」）
public sealed record EndureEffect(int Uses, int Rounds = 0) : SkillEffect(Rounds);

// 持續期間，施放者的技能發動時不扣 SP、SP 夠不夠都能發動；發動它的那一次照付（規格 skill-effects「Free skill point costs」）
public sealed record FreeSkillPointsEffect(int Rounds) : SkillEffect(Rounds);

// 生效時施放者裝備中、角色是 Role 的主動技能剩餘冷卻各減 Amount，不低於 0；
// 由 trigger NormalAttackHit 觸發（規格 skill-effects「Reducing cooldowns when a normal attack lands」）
public sealed record ReduceCooldownEffect(SkillRole Role, int Amount, int Rounds = 0) : SkillEffect(Rounds);

// 常駐：施放者每一下攻擊無視對手該種護甲的 Percent%，和出手調整 IgnoreArmor 相加、最多 100，真實傷害不受影響；
// 有 Stacking 時值是 Percent × 目前層數（規格 skill-effects「Ignoring armor as a standing effect」）
public sealed record ArmorIgnoreEffect(double Percent, int Rounds = 0) : SkillEffect(Rounds)
{
    public EffectStacking? Stacking { get; init; }
}

// 層數從每場 0 起，Trigger 發生一次加一層，到 Maximum 為止，持續到戰鬥結束
// Rounds：層數在最後一次命中那一回合起算 Rounds 回合內有效，之後那一回合的倒數歸零（null 是不到期）；
// ResetOnMiss：施放者的一下沒有任何一份命中，層數馬上歸零（規格 skill-effects「Stacking a stat change on attack hits」）
public sealed record EffectStacking(EffectStackingTrigger Trigger, int Maximum)
{
    public int? Rounds { get; init; }

    public bool ResetOnMiss { get; init; }
}

// AttackHit：施放者的一下攻擊（普通攻擊或技能出手）打中，在那一下結算之後
public enum EffectStackingTrigger { AttackHit }

// 持續期間，對手的普通攻擊與技能出手每打中持有者一下，就把那一下護甲前的傷害 × Percent% 打回攻擊方（規格 skill-effects「Reflecting damage back」）；
// 有 RestorePercentOfMaximumHitPoints 時每次反射後回復最大 HP 的這個比例
public sealed record ReflectEffect(double Percent, int Rounds) : SkillEffect(Rounds)
{
    public double? RestorePercentOfMaximumHitPoints { get; init; }
}

// 常駐：這一方每一次受到的傷害（一下攻擊的各份合計、持續傷害的每一跳、削減目前 HP、反射）在護甲、魔法抵抗、減傷之後，
// 最多是最大 HP × PercentOfMaximumHitPoints%（規格 skill-effects「Capping the damage of a single blow」）
public sealed record DamageCapEffect(double PercentOfMaximumHitPoints, int Rounds = 0) : SkillEffect(Rounds);

// 改用另一種護甲的護甲種類
public enum SkillArmor { PhysicalArmor, MagicArmor }

// 持續期間，持有者受到 DamageType 類型、要過護甲的每一份傷害改用 Armor 那一種護甲值計算；其餘照原本的類型
//（規格 skill-effects「Taking damage on the other armor」）
public sealed record ArmorSubstitutionEffect(DamageType DamageType, SkillArmor Armor, int Rounds) : SkillEffect(Rounds);

// 持續期間，持有者受到的每一次傷害在護甲、魔法抵抗、減傷、單次傷害上限都算完之後，Percent% 改從 SP 扣（無條件捨去、最多到當下的 SP），
// 其餘扣 HP（規格 skill-effects「Taking a share of damage from SP」）
public sealed record DamageToSkillPointsEffect(double Percent, int Rounds) : SkillEffect(Rounds);

// 迴避觸發後，持有者下一次行動的每一下照出手調整 AlwaysHit、AlwaysCritical 處理；一定有 trigger Evaded、rounds 0
//（規格 skill-effects「Guaranteeing the hits of the next action」）
public sealed record GuaranteedStrikeEffect(bool AlwaysHit, bool AlwaysCritical, int Rounds = 0) : SkillEffect(Rounds);

// 常駐：持有者的一下攻擊打中而且暴擊、結算之後，守方還站著且 HP×100 低於 OpponentHitPointsBelow×最大 HP 時，剩下的 HP 全部扣掉；
// 一定有 trigger CriticalHit、rounds 0（規格 skill-effects「Executing a weakened opponent on a critical hit」）
public sealed record ExecuteEffect(double OpponentHitPointsBelow, int Rounds = 0) : SkillEffect(Rounds);

// 只有這一方有時，每回合必定先攻、不擲先攻（規格 skill-effects「Acting first」）
public sealed record ActsFirstEffect(int Rounds = 0) : SkillEffect(Rounds);

// 施放者每有一招發動中的輔助技能，那些技能的增益 ×（1 + 招數 × Percent ÷ 100）（規格 skill-effects「Amplifying buffs」）
public sealed record BuffAmplifyEffect(double Percent, int Rounds = 0) : SkillEffect(Rounds);

// 施放時放大（規格 skill-effects「Amplifying a support skill when it is cast」）：常駐一級才能用；持有者發動有條件的輔助技能時擲 Chance，
// 成功時那一次發動作用在自己身上（含我方）的正向數值 ×（1 + Percent ÷ 100）
public sealed record CastAmplifyEffect(int Chance, double Percent, int Rounds = 0) : SkillEffect(Rounds);

// 開始時擲一次 Chance ×（1−對手的抵抗率），擲中就在持續期間什麼都不能做（規格 skill-effects「Stun, silence and damage over time are applied once」）
public sealed record StunEffect(int Chance, int Rounds) : SkillEffect(Rounds);

// 發動後擲 Chance ×（1−對手的抵抗率），擲中時接下來 Rounds 回合（含目前回合，至少 1 回合）對手的技能不發動、不判斷條件；已經生效的技能不受影響
public sealed record SilenceEffect(int Chance, int Rounds) : SkillEffect(Rounds)
{
    // 擲封鎖時對手 HP 高於最大 HP 的 OpponentHitPointsAbove% 時，機率加 Amount 個百分點（規格 skill-effects「A silence can be likelier against a healthy opponent」）
    public SilenceChanceBonus? ChanceBonus { get; init; }
}

public sealed record SilenceChanceBonus(int OpponentHitPointsAbove, int Amount);

// 發動後自己的下一擊傷害 ×（1＋DamagePercent÷100）、可以必定暴擊；丟出那一下就結束，不算持續中的效果（規格 skill-effects「Strengthening the next hit」）
public sealed record NextHitEffect(double? DamagePercent, bool AlwaysCritical) : SkillEffect(Rounds: 0);

public sealed record AttackElementEffect(EffectElement Element, int Rounds) : SkillEffect(Rounds);

public sealed record DefenseElementEffect(EffectElement Element, int Rounds) : SkillEffect(Rounds);

// 屬性效果給的屬性
public abstract record EffectElement;

// 固定的一種，Element 1～6：地、水、火、木、風、毒
public sealed record FixedElement(int Element) : EffectElement;

// 每回合擲一次（規格 skill-effects「Element effects can roll a random element each round」）；ExcludeDisadvantaged 時候選拿掉劣勢的那一個
public sealed record RandomElement(bool ExcludeDisadvantaged) : EffectElement;

// 屬性剋制（倍率大於 1）時，倍率再提高 Percent%
public sealed record ElementAdvantageEffect(double Percent, int Rounds) : SkillEffect(Rounds);

// 等出手打完、條件成立時，這次發動開始的冷卻清掉，下一次出手就能再選（只放在有出手清單的一級，一定有 when）
public sealed record ResetCooldownEffect() : SkillEffect(0);

// 等出手打完、條件成立時，這一招剩下的冷卻再減「該級冷卻 − 縮短後的冷卻」、最低 0；縮短後的冷卻＝該級冷卻 ×（100 − Percent）÷ 100 四捨五入
//（規格 skill-strikes「An effect can shorten the skill's cooldown」；只放在有出手清單、冷卻至少 1 的一級，一定有 when）
public sealed record ShortenCooldownEffect(double Percent) : SkillEffect(0);

// 常駐：受到傷害、引起的事都結算完後還活著而且 HP×100 低於 HitPointsBelow×最大 HP 時，回復最大 HP 的 PercentOfMaximumHitPoints%；
// 每場最多 Uses 次（規格 skill-effects「Restoring once when HP falls low」）
public sealed record RescueEffect(int HitPointsBelow, double PercentOfMaximumHitPoints, int Uses, int Rounds = 0) : SkillEffect(Rounds);

// 發動時解除施放者身上最多 Count 個減益（規格 skill-effects「Removing harmful effects from the caster」）
public sealed record CleanseEffect(int Count, int Rounds = 0) : SkillEffect(Rounds)
{
    // Ally：解除我方有減益的一個身上的（主角優先，規格 skill-effects「Restores and cleanses can go to an ally」）；null 是施放者自己
    public AllyTarget? Target { get; init; }
}

// 寵物在主角的攻擊技能出手後補一下（規格 skill-effects「The pet strikes along with an attack skill」）：照來源是普通攻擊、倍率 Percent 的一下，由寵物打。
// AlwaysHit、Bonus 沒寫是 null（內容寫成 null 在載入時被拒絕）
public sealed record PetAssistEffect(double Percent, bool? AlwaysHit = null, PetAssistBonus? Bonus = null, int Rounds = 0) : SkillEffect(Rounds);

// 寵物 HP×100 高於 PetHitPointsAbove×最大 HP 時，那一下護甲前的傷害再乘 (1 + Percent ÷ 100)
public sealed record PetAssistBonus(int PetHitPointsAbove, double Percent);

// 持續期間主角帶的、在場的寵物每個寵物步驟都不擲活力就行動；延續的暈眩仍先擲（規格 skill-effects「Keeping the pet active」）
public sealed record PetAlwaysActsEffect(int Rounds) : SkillEffect(Rounds);

// 主角帶的寵物倒下時用掉一次，讓牠以最大 HP 的這個比例回到場上；次數每場重算（規格 skill-effects「Returning a fallen pet」）
public sealed record PetReviveEffect(int Uses, double PercentOfMaximumHitPoints, int Rounds = 0) : SkillEffect(Rounds);

// 主角帶的寵物登場（規格 skill-effects「Bringing the pet onto the field」）：Rolled 時擲一次登場率，否則登場率大於 0 就直接登場
public sealed record PetEntryEffect(bool Rolled, int Rounds = 0) : SkillEffect(Rounds);

// 回復主角帶的、在場的寵物最大 HP 的這個比例，最多補滿（規格 skill-effects「Restoring the pet」）
public sealed record PetRestoreEffect(double PercentOfMaximumHitPoints, int Rounds = 0) : SkillEffect(Rounds);

// 效果持續期間在誰身上：施放者、對手、主角的寵物；Ailment 是暈眩與沉默，記在被上的一方；None 是當下結算一次或另外計算（下一擊）的
public enum EffectPresence { None, Caster, Opponent, Pet, Ailment }

// 效果與能力的共通規則：內容驗證、戰鬥與效果文字共用，要開放新的種類只改這裡
public static class SkillPartRules
{
    // 效果自己的機率，技能發動後才擲；只有能力增減與追加傷害可以有
    public static int? EffectChance(SkillEffect effect) => effect switch
    {
        BonusDamageEffect bonus => bonus.Chance,
        StatChangeEffect change => change.Chance,
        _ => null,
    };

    // 效果自己的機率在 1～100（能力增減不分對象都可以帶）；回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    // 一級裡效果零件的規則，依序檢查、回傳第一個違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null；
    // 內容載入與後台存草稿共用。出手每一筆命中後的效果和這一級的效果用同一套檢查；role 是技能的類型
    public static string? LevelPartsProblem(SkillLevel level, SkillRole role, SkillTiming timing) =>
        AllyPartsProblem(level, role)
        ?? EffectChanceProblem(level.Effects.Concat(level.Strikes.SelectMany(strike => strike.OnHit)))
        ?? StatChangeAmountProblem(level.Effects.Concat(level.Strikes.SelectMany(strike => strike.OnHit)))
        ?? RestoreAmountProblem(level.Effects.Concat(level.Strikes.SelectMany(strike => strike.OnHit)))
        ?? TamerPartsProblem(level, role, timing)
        ?? HexerPartsProblem(level)
        ?? PriestPartsProblem(level)
        ?? BardPartsProblem(level, role)
        ?? MagePartsProblem(level, role)
        ?? ElementalSwordsmanPartsProblem(level, role, timing)
        ?? HealthPointThresholdProblem(level.Effects, level.Strikes.SelectMany(strike => strike.OnHit))
        ?? TriggerProblem(level, role)
        ?? ResetCooldownProblem(level)
        ?? ReduceCooldownProblem(level)
        ?? ExtensionProblem(level)
        ?? RestoreOverTimeProblem(level)
        ?? FreeSkillPointsProblem(level)
        ?? ReflectProblem(level)
        ?? AlwaysOnEffectProblem(level)
        ?? StackedStatChangeProblem(level)
        ?? OpeningRoundsProblem(level)
        ?? AssassinEffectProblem(level);

    // 能力增減的 percent、amount、scaling 恰好一項、scaling 不是空的（內容檔讀取時也檢查；後台的紀錄可以省略這些欄位）；
    // 回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? StatChangeAmountProblem(IEnumerable<SkillEffect> effects)
    {
        foreach (var change in effects.OfType<StatChangeEffect>())
        {
            if (new object?[] { change.Percent, change.Amount, change.Scaling }.Count(amount => amount is not null) != 1)
            {
                return "的效果 StatChange 必須恰好有 percent、amount、scaling 其中一項";
            }

            if (change.Scaling is { Count: 0 })
            {
                return "的效果 StatChange 的 scaling 必須至少一項";
            }
        }

        return null;
    }

    // 元素劍士的零件（規格 skill-effects「The elemental swordsman parts are refused where they are not supported」）：SP 低於的範圍；
    // 下一擊只放在輔助技能有發動條件的一級、隨機屬性只放在時機 BeforeAttack 的常駐一級、rounds 0，兩者都不在命中後效果裡、不帶 when、trigger、whileHitPointsBelow、extension、openingRounds。
    // 排在其他規則之前，訊息指出是哪一個零件；回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? ElementalSwordsmanPartsProblem(SkillLevel level, SkillRole role, SkillTiming timing)
    {
        if (level.Conditions.Any(condition => condition is { Kind: SkillConditionKind.SkillPointsBelow, Percent: < 1 or > 100 }))
        {
            return "的條件 SkillPointsBelow 的 percent 必須是 1～100";
        }

        static bool IsRandomElement(SkillEffect effect) => effect is AttackElementEffect { Element: RandomElement } or DefenseElementEffect { Element: RandomElement };

        if (level.Strikes.SelectMany(strike => strike.OnHit).FirstOrDefault(effect => effect is NextHitEffect || IsRandomElement(effect)) is { } onHit)
        {
            return $"的 onHit 效果不能是 {(onHit is NextHitEffect ? "NextHit" : "element Random")}";
        }

        static bool CarriesTiming(SkillEffect effect) =>
            effect.When is not null || effect.Trigger is not null || effect.WhileHitPointsBelow is not null || effect.Extension is not null || effect.OpeningRounds is not null;

        var alwaysOn = level.Conditions.Count == 0;
        return level.Effects.Select(effect => effect switch
        {
            NextHitEffect { DamagePercent: null, AlwaysCritical: false } => "的 NextHit 必須有 damagePercent 或 alwaysCritical true",
            NextHitEffect { DamagePercent: <= 0 or > 1000 } => "的 NextHit 的 damagePercent 必須大於 0、最多 1000",
            NextHitEffect next when CarriesTiming(next) => "的 NextHit 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds",
            NextHitEffect when role != SkillRole.Support => "的 NextHit 只能放在輔助技能",
            NextHitEffect when alwaysOn => "的 NextHit 只能放在有發動條件的一級",
            _ when !IsRandomElement(effect) => null,
            { Rounds: not 0 } => "的 element Random 的 rounds 必須是 0",
            _ when CarriesTiming(effect) => "的 element Random 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds",
            _ when !alwaysOn => "的 element Random 只能放在沒有發動條件（常駐）的一級",
            _ when timing != SkillTiming.BeforeAttack => "的 element Random 只能放在時機 BeforeAttack 的技能",
            _ => null,
        }).FirstOrDefault(problem => problem is not null);
    }

    // 回復與每回合回復的量恰好一種、scaling 不是空的（內容檔讀取時也檢查；後台的紀錄可以省略這些欄位）；
    // 回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? RestoreAmountProblem(IEnumerable<SkillEffect> effects)
    {
        foreach (var effect in effects)
        {
            var (kind, scaling, amounts, choices) = effect switch
            {
                RestoreEffect restore => ("Restore", restore.Scaling, new object?[] { restore.Scaling, restore.PercentOfDamage, restore.PercentOfMaximum }, "scaling、percentOfDamage、percentOfMaximum"),
                RestoreOverTimeEffect overTime => ("RestoreOverTime", overTime.Scaling, new object?[] { overTime.Scaling, overTime.PercentOfMaximum }, "scaling、percentOfMaximum"),
                _ => (null, null, [], ""),
            };
            if (kind is null)
            {
                continue;
            }

            if (amounts.Count(amount => amount is not null) != 1)
            {
                return $"的效果 {kind} 必須恰好有 {choices} 其中一項";
            }

            if (scaling is { Count: 0 })
            {
                return $"的效果 {kind} 的 scaling 必須至少一項";
            }
        }

        return null;
    }

    // 祈禱師的零件（規格 skill-effects「The priest parts are refused where they are not supported」）：低血加倍的範圍；
    // 解除減益只放在有發動條件的一級、低血回復只放在常駐的一級，都 rounds 0、不在命中後效果裡、不帶 when、trigger、whileHitPointsBelow、extension、openingRounds。
    // 排在其他規則之前，訊息指出是哪一個零件；回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? PriestPartsProblem(SkillLevel level)
    {
        var onHit = level.Strikes.SelectMany(strike => strike.OnHit).ToList();
        if (onHit.FirstOrDefault(effect => effect is CleanseEffect or RescueEffect) is { } misplaced)
        {
            return $"的 onHit 效果不能是 {(misplaced is CleanseEffect ? "Cleanse" : "Rescue")}";
        }

        static bool CarriesTiming(SkillEffect effect) =>
            effect.When is not null || effect.Trigger is not null || effect.WhileHitPointsBelow is not null || effect.Extension is not null || effect.OpeningRounds is not null;

        var alwaysOn = level.Conditions.Count == 0;
        return level.Effects.Concat(onHit).Select(effect => effect switch
        {
            RestoreEffect { LowHitPoints.Below: < 1 or > 99 } => "的 lowHitPoints 的 below 必須是 1～99",
            RestoreEffect { LowHitPoints.Multiplier: <= 1 or > 10 } => "的 lowHitPoints 的 multiplier 必須大於 1、最多 10",
            CleanseEffect { Count: < 1 or > 10 } => "的 Cleanse 的 count 必須是 1～10",
            CleanseEffect { Rounds: not 0 } => "的 Cleanse 的 rounds 必須是 0",
            CleanseEffect cleanse when CarriesTiming(cleanse) => "的 Cleanse 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds",
            CleanseEffect when alwaysOn => "的 Cleanse 只能放在有發動條件的一級",
            RescueEffect { HitPointsBelow: < 1 or > 99 } => "的 Rescue 的 hitPointsBelow 必須是 1～99",
            RescueEffect { PercentOfMaximumHitPoints: <= 0 or > 100 } => "的 Rescue 的 percentOfMaximumHitPoints 必須大於 0、最多 100",
            RescueEffect { Uses: < 1 } => "的 Rescue 的 uses 至少要 1",
            RescueEffect { Rounds: not 0 } => "的 Rescue 的 rounds 必須是 0",
            RescueEffect rescue when CarriesTiming(rescue) => "的 Rescue 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds",
            RescueEffect when !alwaysOn => "的 Rescue 只能放在沒有發動條件（常駐）的一級",
            _ => null,
        }).FirstOrDefault(problem => problem is not null);
    }

    // 吟遊詩人的零件（規格 skill-effects「The bard parts are refused where they are not supported」）：
    // 對象我方的能力增減只能是 percent 或 amount、不在攻擊技能與命中後效果裡、不帶時機類欄位、常駐時不帶 chance；
    // 有增益時才回復只在常駐的一級；封鎖機率加成的範圍；施放時放大的範圍、只在常駐的一級、rounds 0、不在命中後效果裡、不帶時機類欄位。
    // 回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? BardPartsProblem(SkillLevel level, SkillRole role)
    {
        var onHit = level.Strikes.SelectMany(strike => strike.OnHit).ToList();
        if (onHit.FirstOrDefault(effect => effect is StatChangeEffect { Target: SkillTarget.OwnSide } or CastAmplifyEffect) is { } misplaced)
        {
            return misplaced is CastAmplifyEffect ? "的 onHit 效果不能是 CastAmplify" : "的 onHit 效果不能是對象 OwnSide 的 StatChange";
        }

        var alwaysOn = level.Conditions.Count == 0;
        return level.Effects.Concat(onHit).Select(effect => effect switch
        {
            StatChangeEffect { Target: SkillTarget.OwnSide } when role == SkillRole.Attack => "的攻擊技能不能有對象 OwnSide 的 StatChange",
            StatChangeEffect { Target: SkillTarget.OwnSide, Scaling: not null } => "的 StatChange 對象 OwnSide 不能有 scaling",
            StatChangeEffect { Target: SkillTarget.OwnSide } change when CarriesTiming(change, extension: true) =>
                "的 StatChange 對象 OwnSide 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds",
            StatChangeEffect { Target: SkillTarget.OwnSide, Chance: not null } when alwaysOn => "的常駐 StatChange 對象 OwnSide 不能有 chance",
            RestoreOverTimeEffect { WhileBuffed: true } when !alwaysOn => "的 RestoreOverTime 的 whileBuffed 只能放在沒有發動條件（常駐）的一級",
            SilenceEffect { ChanceBonus.OpponentHitPointsAbove: < 1 or > 99 } => "的 Silence 的 chanceBonus 的 opponentHitPointsAbove 必須是 1～99",
            SilenceEffect { ChanceBonus.Amount: < 1 or > 100 } => "的 Silence 的 chanceBonus 的 amount 必須是 1～100",
            CastAmplifyEffect { Chance: < 1 or > 100 } => "的 CastAmplify 的 chance 必須是 1～100",
            CastAmplifyEffect { Percent: <= 0 } => "的 CastAmplify 的 percent 必須大於 0",
            CastAmplifyEffect { Rounds: not 0 } => "的 CastAmplify 的 rounds 必須是 0",
            CastAmplifyEffect amplify when CarriesTiming(amplify, extension: false) => "的 CastAmplify 不能有 when、trigger、whileHitPointsBelow、openingRounds",
            CastAmplifyEffect when !alwaysOn => "的 CastAmplify 只能放在沒有發動條件（常駐）的一級",
            _ => null,
        }).FirstOrDefault(problem => problem is not null);

        static bool CarriesTiming(SkillEffect effect, bool extension) =>
            effect.When is not null || effect.Trigger is not null || effect.WhileHitPointsBelow is not null || effect.OpeningRounds is not null
            || (extension && effect.Extension is not null);
    }

    // 魔導師的零件（規格 skill-effects「The mage parts are refused where they are not supported」、skill-strikes「An effect can shorten the skill's cooldown」）：
    // 改用另一種護甲與改扣 SP 只在有發動條件的輔助技能一級、rounds 至少 1、不在命中後效果裡、不帶時機類欄位；改用的護甲是另一種、類型不是真實傷害；改扣 SP 的比例 0～99（不含 0）。
    // 縮短冷卻 1～99 的整數、一定有 when、只在有出手設定且冷卻至少 1 的一級、不和不進入冷卻同一級。回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? MagePartsProblem(SkillLevel level, SkillRole role)
    {
        var onHit = level.Strikes.SelectMany(strike => strike.OnHit).ToList();
        if (onHit.FirstOrDefault(effect => effect is ArmorSubstitutionEffect or DamageToSkillPointsEffect or ShortenCooldownEffect) is { } misplaced)
        {
            return $"的 onHit 效果不能是 {KindOf(misplaced)}";
        }

        var alwaysOn = level.Conditions.Count == 0;
        return level.Effects.Select(effect => effect switch
        {
            ArmorSubstitutionEffect or DamageToSkillPointsEffect when role == SkillRole.Attack => $"的攻擊技能不能有 {KindOf(effect)}",
            ArmorSubstitutionEffect { DamageType: not (DamageType.Physical or DamageType.Magic) } substitution => $"的 ArmorSubstitution 的 damageType 不能是 {substitution.DamageType}",
            // 只有兩種組合：物理改用魔法護甲、魔法改用物理護甲
            ArmorSubstitutionEffect substitution when (substitution.DamageType, substitution.Armor) is not ((DamageType.Physical, SkillArmor.MagicArmor) or (DamageType.Magic, SkillArmor.PhysicalArmor))
                => "的 ArmorSubstitution 的 armor 必須是另一種護甲",
            DamageToSkillPointsEffect { Percent: <= 0 or > 99 } => "的 DamageToSkillPoints 的 percent 必須大於 0、最多 99",
            ArmorSubstitutionEffect or DamageToSkillPointsEffect when effect.Rounds < 1 => $"的 {KindOf(effect)} 的 rounds 至少要 1",
            ArmorSubstitutionEffect or DamageToSkillPointsEffect when effect.When is not null || CarriesTiming(effect)
                => $"的 {KindOf(effect)} 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds",
            ArmorSubstitutionEffect or DamageToSkillPointsEffect when alwaysOn => $"的 {KindOf(effect)} 只能放在有發動條件的一級",
            ShortenCooldownEffect shorten when shorten.Percent is < 1 or > 99 || shorten.Percent != Math.Floor(shorten.Percent)
                => "的 ShortenCooldown 的 percent 必須是 1～99 的整數",
            ShortenCooldownEffect { When: null } => "的 ShortenCooldown 必須有 when",
            ShortenCooldownEffect when CarriesTiming(effect) => "的 ShortenCooldown 不能有 trigger、whileHitPointsBelow、extension、openingRounds",
            ShortenCooldownEffect when level.Strikes.Count == 0 => "的 ShortenCooldown 只能放在有出手設定的一級",
            ShortenCooldownEffect when level.Cooldown < 1 => "的 ShortenCooldown 只能放在冷卻至少 1 的一級",
            ShortenCooldownEffect when level.Effects.Any(other => other is ResetCooldownEffect) => "的 ShortenCooldown 不能和 ResetCooldown 放在同一級",
            _ => null,
        }).FirstOrDefault(problem => problem is not null);

        static bool CarriesTiming(SkillEffect effect) =>
            effect.Trigger is not null || effect.WhileHitPointsBelow is not null || effect.Extension is not null || effect.OpeningRounds is not null;

        static string KindOf(SkillEffect effect) => effect switch
        {
            ArmorSubstitutionEffect => "ArmorSubstitution",
            DamageToSkillPointsEffect => "DamageToSkillPoints",
            ShortenCooldownEffect => "ShortenCooldown",
            _ => throw new ArgumentOutOfRangeException(nameof(effect), effect, "不是魔導師的零件"),
        };
    }

    // 咒術師的零件（規格 skill-effects「The hexer parts are refused where they are not supported」）：疊層只放在出手的 onHit、一級最多一個、
    // 不和不疊層的持續傷害同級；強化持續傷害只放在常駐一級的效果清單；技能發動機率只用 percent、不低於 −100、不疊層，落在對手身上時不放在常駐一級。
    // 排在其他規則之前，訊息指出是哪一個零件；回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    // 對象是寵物時可以改的能力：四項傷害與護甲、八項戰鬥值與寵物登場率
    private static readonly SkillStat[] PetStats =
    [
        SkillStat.PhysicalDamage, SkillStat.MagicDamage, SkillStat.PhysicalArmor, SkillStat.MagicArmor,
        SkillStat.HitRating, SkillStat.EvasionRating, SkillStat.PhysicalCriticalRating, SkillStat.MagicCriticalRating,
        SkillStat.PhysicalCriticalResistanceRating, SkillStat.MagicCriticalResistanceRating, SkillStat.MagicResistanceRating, SkillStat.StatusResistanceRating,
        SkillStat.EntryRate,
    ];

    // 對象是我方的回復與淨化（規格 skill-effects「The ally parts are refused where they are not supported」）：只收輔助技能有發動條件的一級、
    // 效果清單裡的 HP 回復與淨化；條件 AllyHitPointsBelow 的 percent 在 1～100、一級最多一個。排在其他規則之前；回傳違反的地方，沒有問題時 null
    public static string? AllyPartsProblem(SkillLevel level, SkillRole role)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(ToAlly))
        {
            return "的 onHit 效果不能有 target Ally";
        }

        var allyConditions = level.Conditions.Where(condition => condition.Kind == SkillConditionKind.AllyHitPointsBelow).ToList();
        if (allyConditions.Count > 1)
        {
            return "一級最多一個 AllyHitPointsBelow 條件";
        }

        if (allyConditions.Any(condition => condition.Percent is < 1 or > 100))
        {
            return "的條件 AllyHitPointsBelow 的 percent 必須在 1～100";
        }

        foreach (var effect in level.Effects.Where(ToAlly))
        {
            var kind = effect switch { RestoreEffect => "Restore", RestoreOverTimeEffect => "RestoreOverTime", _ => "Cleanse" };
            var problem = effect switch
            {
                RestoreEffect { Resource: SkillResource.SkillPoints } or RestoreOverTimeEffect { Resource: SkillResource.SkillPoints } => $"的效果 {kind} 的 target Ally 只能回復 HitPoints",
                RestoreEffect { PercentOfDamage: not null } => "的效果 Restore 的 target Ally 不能有 percentOfDamage",
                RestoreOverTimeEffect { WhileBuffed: true } => "的效果 RestoreOverTime 的 target Ally 不能有 whileBuffed",
                _ when effect.When is not null || effect.Trigger is not null => $"的效果 {kind} 的 target Ally 不能有 when、trigger",
                _ when level.Conditions is [] => $"的效果 {kind} 的 target Ally 只能放在有發動條件的一級",
                _ when role != SkillRole.Support => $"的效果 {kind} 的 target Ally 只能放在輔助技能",
                _ => null,
            };
            if (problem is not null)
            {
                return problem;
            }
        }

        return null;
    }

    private static bool ToAlly(SkillEffect effect) =>
        effect is RestoreEffect { Target: not null } or RestoreOverTimeEffect { Target: not null } or CleanseEffect { Target: not null };

    // 馴獸師的零件名稱；不是時 null
    private static string? TamerPartName(SkillEffect effect) => effect switch
    {
        StatChangeEffect { Target: SkillTarget.Pet } => "對象是寵物的 StatChange",
        PetAssistEffect => "PetAssist",
        PetEntryEffect => "PetEntry",
        PetRestoreEffect => "PetRestore",
        PetAlwaysActsEffect => "PetAlwaysActs",
        PetReviveEffect => "PetRevive",
        _ => null,
    };

    // 馴獸師的零件（規格 skill-effects「The tamer parts are refused where they are not supported」）；回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? TamerPartsProblem(SkillLevel level, SkillRole role, SkillTiming timing)
    {
        var onHit = level.Strikes.SelectMany(strike => strike.OnHit).ToList();
        if (onHit.Select(TamerPartName).FirstOrDefault(name => name is not null) is { } inOnHit)
        {
            return $"的 onHit 效果不能是{(inOnHit.StartsWith('對') ? "" : " ")}{inOnHit}";
        }

        if (level.Conditions.Any(condition => condition is { Kind: SkillConditionKind.PetAbsentOrHitPointsBelow, Percent: < 1 or > 100 }))
        {
            return "的條件 PetAbsentOrHitPointsBelow 的 percent 必須在 1～100";
        }

        foreach (var change in level.Effects.Concat(onHit).OfType<StatChangeEffect>().Where(change => change.Stat == SkillStat.EntryRate))
        {
            if (change.Target != SkillTarget.Pet)
            {
                return "的效果 StatChange 的 EntryRate 只能作用在寵物";
            }

            if (change.Percent is not null)
            {
                return "的效果 StatChange 的 EntryRate 只能用 amount";
            }
        }

        if (level.Effects.OfType<PetAssistEffect>().Count() > 1)
        {
            return "一級最多一個 PetAssist";
        }

        var hasConditions = level.Conditions is not [];
        var delayed = level.StrikeDelayRounds is not null;
        var followUp = timing == SkillTiming.AfterNormalAttackHit;
        foreach (var effect in level.Effects)
        {
            var waitsOrTriggers = effect.When is not null || effect.Trigger is not null;
            var problem = effect switch
            {
                StatChangeEffect { Target: SkillTarget.Pet } change when !PetStats.Contains(change.Stat) => $"的效果 StatChange 對象是寵物時不能改 {change.Stat}",
                StatChangeEffect { Target: SkillTarget.Pet } change when change.Scaling is not null || change.Chance is not null || waitsOrTriggers
                    || change.WhileHitPointsBelow is not null || change.OpeningRounds is not null || change.Extension is not null || change.Stacking is not null
                    => "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking",
                StatChangeEffect { Target: SkillTarget.Pet } when role == SkillRole.Attack => "的效果 StatChange 對象是寵物時不能放在攻擊技能",
                PetAssistEffect { Percent: <= 0 or > 10000 } => "的效果 PetAssist 的 percent 必須大於 0、最多 10000",
                PetAssistEffect { Bonus.PetHitPointsAbove: < 1 or > 99 } => "的效果 PetAssist 的 bonus.petHitPointsAbove 必須在 1～99",
                PetAssistEffect { Bonus.Percent: <= 0 } => "的效果 PetAssist 的 bonus.percent 要大於 0",
                PetAssistEffect { Rounds: not 0 } => "的效果 PetAssist 的 rounds 必須是 0",
                PetAssistEffect when waitsOrTriggers => "的效果 PetAssist 不能有 when、trigger",
                PetAssistEffect when role != SkillRole.Attack || level.Strikes is [] => "的效果 PetAssist 只能放在有出手的攻擊技能一級",
                PetAssistEffect when delayed => "的效果 PetAssist 不能放在有 strikeDelayRounds 的一級",
                PetAssistEffect when followUp => "的效果 PetAssist 不能放在時機是 AfterNormalAttackHit 的技能",
                PetEntryEffect { Rounds: not 0 } => "的效果 PetEntry 的 rounds 必須是 0",
                PetEntryEffect when effect.Trigger is not null => "的效果 PetEntry 不能有 trigger",
                PetEntryEffect when !hasConditions => "的效果 PetEntry 只能放在有發動條件的一級",
                PetEntryEffect when role == SkillRole.Attack && effect.When is null => "的效果 PetEntry 放在攻擊技能時必須有 when",
                PetEntryEffect when role != SkillRole.Attack && effect.When is not null => "的效果 PetEntry 放在輔助技能時不能有 when",
                PetEntryEffect when delayed => "的效果 PetEntry 不能放在有 strikeDelayRounds 的一級",
                PetEntryEffect when followUp => "的效果 PetEntry 不能放在時機是 AfterNormalAttackHit 的技能",
                PetRestoreEffect { PercentOfMaximumHitPoints: <= 0 or > 100 } => "的效果 PetRestore 的 percentOfMaximumHitPoints 必須大於 0、最多 100",
                PetRestoreEffect { Rounds: not 0 } => "的效果 PetRestore 的 rounds 必須是 0",
                PetRestoreEffect when waitsOrTriggers => "的效果 PetRestore 不能有 when、trigger",
                PetRestoreEffect when role == SkillRole.Attack => "的效果 PetRestore 不能放在攻擊技能",
                PetRestoreEffect when !hasConditions => "的效果 PetRestore 只能放在有發動條件的一級",
                PetAlwaysActsEffect { Rounds: < 1 } => "的效果 PetAlwaysActs 的 rounds 至少要 1",
                PetAlwaysActsEffect when waitsOrTriggers || effect.Extension is not null => "的效果 PetAlwaysActs 不能有 when、trigger、extension",
                PetAlwaysActsEffect when role == SkillRole.Attack => "的效果 PetAlwaysActs 不能放在攻擊技能",
                PetAlwaysActsEffect when !hasConditions => "的效果 PetAlwaysActs 只能放在有發動條件的一級",
                PetReviveEffect { Uses: < 1 } => "的效果 PetRevive 的 uses 至少要 1",
                PetReviveEffect { PercentOfMaximumHitPoints: <= 0 or > 100 } => "的效果 PetRevive 的 percentOfMaximumHitPoints 必須大於 0、最多 100",
                PetReviveEffect { Rounds: not 0 } => "的效果 PetRevive 的 rounds 必須是 0",
                PetReviveEffect when waitsOrTriggers => "的效果 PetRevive 不能有 when、trigger",
                PetReviveEffect when hasConditions => "的效果 PetRevive 只能放在沒有發動條件（常駐）的一級",
                _ => null,
            };
            if (problem is not null)
            {
                return problem;
            }
        }

        return null;
    }

    public static string? HexerPartsProblem(SkillLevel level)
    {
        var onHit = level.Strikes.SelectMany(strike => strike.OnHit).ToList();
        if (level.Effects.Any(effect => effect is DamageOverTimeEffect { Layers: not null }))
        {
            return "的 DamageOverTime 的 layers 只能放在 onHit";
        }

        if (onHit.Any(effect => effect is DamageOverTimeBoostEffect))
        {
            return "的 onHit 效果不能是 DamageOverTimeBoost";
        }

        var layered = onHit.OfType<DamageOverTimeEffect>().Where(poison => poison.Layers is not null).ToList();
        var layeredProblem = layered.Select(poison => poison switch
        {
            { Layers.PerApplication: < 1 } => "的 DamageOverTime 的 layers.perApplication 至少要 1",
            { Layers: var layers } when layers!.Maximum < layers.PerApplication => "的 DamageOverTime 的 layers.maximum 不能小於 perApplication",
            { Layers.Maximum: > 99 } => "的 DamageOverTime 的 layers.maximum 最多 99",
            { Rounds: < 1 } => "的 DamageOverTime 帶 layers 時 rounds 至少要 1",
            _ => null,
        }).FirstOrDefault(problem => problem is not null);
        if (layeredProblem is not null)
        {
            return layeredProblem;
        }

        if (layered.Count > 1)
        {
            return "一級最多一個帶 layers 的 DamageOverTime";
        }

        if (layered.Count == 1 && level.Effects.Concat(onHit).Any(effect => effect is DamageOverTimeEffect { Layers: null }))
        {
            return "的 DamageOverTime 帶 layers 與不帶 layers 的不能放在同一級";
        }

        foreach (var effect in level.Effects)
        {
            var problem = effect switch
            {
                DamageOverTimeBoostEffect { Percent: null, Critical: false } => "的 DamageOverTimeBoost 必須有 percent 或 critical true",
                DamageOverTimeBoostEffect { Percent: <= 0 or > 1000 } => "的 DamageOverTimeBoost 的 percent 必須大於 0、最多 1000",
                DamageOverTimeBoostEffect { Rounds: not 0 } => "的 DamageOverTimeBoost 的 rounds 必須是 0",
                DamageOverTimeBoostEffect when effect.When is not null || effect.Trigger is not null || effect.WhileHitPointsBelow is not null
                    || effect.Extension is not null || effect.OpeningRounds is not null
                    => "的 DamageOverTimeBoost 不能有 when、trigger、whileHitPointsBelow、extension、openingRounds",
                DamageOverTimeBoostEffect when level.Conditions is not [] => "的 DamageOverTimeBoost 只能放在沒有發動條件（常駐）的一級",
                _ => null,
            };
            if (problem is not null)
            {
                return problem;
            }
        }

        foreach (var change in level.Effects.Concat(onHit).OfType<StatChangeEffect>().Where(change => change.Stat == SkillStat.SkillActivationChance))
        {
            var problem = change switch
            {
                { Percent: null } => "只能用 percent",
                { Percent: < -100 } => "的 percent 不能小於 -100",
                { Stacking: not null } => "不能有 stacking",
                _ => null,
            };
            if (problem is not null)
            {
                return $"的效果 StatChange 的 SkillActivationChance {problem}";
            }

            if (change.Target == SkillTarget.Opponent && level.Conditions is [])
            {
                return "的效果 StatChange 作用在對手的 SkillActivationChance 只能放在有發動條件的一級";
            }
        }

        return null;
    }

    public static string? EffectChanceProblem(IEnumerable<SkillEffect> effects) =>
        effects.All(effect => EffectChance(effect) is null or >= 1 and <= 100) ? null : "的效果機率必須在 1～100";

    // 只在施放者 HP 低時生效（規格 skill-effects「An effect can require the caster's HP to be low」）：1～99、只放在自己的能力增減與減傷、
    // 不和 when 一起、不在命中後效果裡。levelEffects 是一級的效果，onHit 是那一級出手的命中後效果；回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? HealthPointThresholdProblem(IEnumerable<SkillEffect> levelEffects, IEnumerable<SkillEffect> onHit)
    {
        if (onHit.Any(effect => effect.WhileHitPointsBelow is not null))
        {
            return "的 onHit 效果不能有 whileHitPointsBelow";
        }

        foreach (var effect in levelEffects.Where(effect => effect.WhileHitPointsBelow is not null))
        {
            var problem = effect switch
            {
                { WhileHitPointsBelow: < 1 or > 99 } => "必須是 1～99",
                not (DamageReductionEffect or StatChangeEffect { Target: SkillTarget.Caster }) => "只能放在自己的能力增減與減傷",
                { When: not null } => "不能和 when 一起用",
                { Trigger: not null } => "不能和 trigger 一起用",
                _ => null,
            };
            if (problem is not null)
            {
                return $"的效果 whileHitPointsBelow {problem}";
            }
        }

        return null;
    }

    // 迴避後生效（規格 skill-effects「An effect can start when the caster evades」）：只放在常駐技能裡自己的能力增減與必定命中／暴擊，
    // 必定命中／暴擊也可以放在有持續效果的輔助技能一級；普通攻擊命中後生效（「Reducing cooldowns when a normal attack lands」）：只放在常駐技能裡的減少冷卻；
    // 暴擊後生效：只放在常駐技能裡的斬殺。都 rounds 0、不和 when 一起、不在命中後效果裡。回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? TriggerProblem(SkillLevel level, SkillRole role)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(effect => effect.Trigger is not null))
        {
            return "的 onHit 效果不能有 trigger";
        }

        // 同一級另有持續至少 1 回合的效果，迴避觸發才有「持續期間」可看
        var lasting = role == SkillRole.Support && level.Effects.Any(other => other is not GuaranteedStrikeEffect && other.Rounds >= 1);
        foreach (var effect in level.Effects.Where(effect => effect.Trigger is not null))
        {
            var problem = (effect.Trigger, effect) switch
            {
                (SkillEffectTrigger.Evaded, not (StatChangeEffect { Target: SkillTarget.Caster } or GuaranteedStrikeEffect)) => "只能放在自己的能力增減與 GuaranteedStrike",
                (SkillEffectTrigger.NormalAttackHit, not ReduceCooldownEffect) => "NormalAttackHit 只能放在 ReduceCooldown",
                (SkillEffectTrigger.CriticalHit, not ExecuteEffect) => "CriticalHit 只能放在 Execute",
                (_, GuaranteedStrikeEffect) when level.Conditions is not [] && !lasting => "的 GuaranteedStrike 只能放在常駐的一級，或有持續效果的輔助技能一級",
                (_, not GuaranteedStrikeEffect) when level.Conditions is not [] => "只能放在沒有發動條件（常駐）的一級",
                (_, { When: not null }) => "不能和 when 一起用",
                (_, { Rounds: not 0 }) => "的 rounds 必須是 0",
                _ => null,
            };
            if (problem is not null)
            {
                return $"的效果 trigger {problem}";
            }
        }

        return null;
    }

    // 不進入冷卻（規格 skill-strikes「An effect can keep the skill off cooldown」）：只放在有出手設定、冷卻至少 1 的一級的效果清單，一定有 when。
    // 回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null；不能有的欄位由讀取與其他規則擋下
    public static string? ResetCooldownProblem(SkillLevel level)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(effect => effect is ResetCooldownEffect))
        {
            return "的 onHit 效果不能是 ResetCooldown";
        }

        if (!level.Effects.Any(effect => effect is ResetCooldownEffect))
        {
            return null;
        }

        // 同一級另有持續 2 回合以上的效果時，技能還在持續中、重置冷卻也選不到它，所以不允許
        return level switch
        {
            { Strikes: [] } => "的 ResetCooldown 只能放在有出手設定的一級",
            { Cooldown: < 1 } => "的 ResetCooldown 只能放在冷卻至少 1 的一級",
            _ when level.Effects.Any(effect => effect is ResetCooldownEffect { When: null }) => "的 ResetCooldown 必須有 when",
            _ when level.Effects.Concat(level.Strikes.SelectMany(strike => strike.OnHit)).Any(effect => effect is not ResetCooldownEffect && effect.Rounds >= 2)
                => "的 ResetCooldown 不能和持續 2 回合以上的效果放在同一級",
            _ => null,
        };
    }

    // 減少冷卻（規格 skill-effects「Reducing cooldowns when a normal attack lands」）：只放在一級的效果清單、amount 至少 1，
    // 一定由普通攻擊命中觸發（常駐由 trigger 的規則擋下）。回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? ReduceCooldownProblem(SkillLevel level)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(effect => effect is ReduceCooldownEffect))
        {
            return "的 onHit 效果不能是 ReduceCooldown";
        }

        return level.Effects.OfType<ReduceCooldownEffect>().Select(reduction => reduction switch
        {
            { Amount: < 1 } => "的 ReduceCooldown 的 amount 至少要 1",
            { Trigger: not SkillEffectTrigger.NormalAttackHit } => "的 ReduceCooldown 必須有 trigger NormalAttackHit",
            _ => null,
        }).FirstOrDefault(problem => problem is not null);
    }

    // 延長（規格 skill-effects「Lasting effects can be extended by attack skill hits」）：只放在一級的效果清單裡持續至少 1 回合、
    // 發動時就生效（沒有 when、trigger）的效果，rounds、maximum 至少 1。回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? ExtensionProblem(SkillLevel level)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(effect => effect.Extension is not null))
        {
            return "的 onHit 效果不能有 extension";
        }

        foreach (var effect in level.Effects.Where(effect => effect.Extension is not null))
        {
            var problem = effect switch
            {
                { Rounds: < 1 } => "只能放在持續至少 1 回合的效果",
                { Extension.Rounds: < 1 } or { Extension.Maximum: < 1 } => "的 rounds 與 maximum 至少要 1",
                { When: not null } => "不能和 when 一起用",
                { Trigger: not null } => "不能和 trigger 一起用",
                _ => null,
            };
            if (problem is not null)
            {
                return $"的效果 extension {problem}";
            }
        }

        return null;
    }

    // 每回合回復（規格 skill-effects「Restoring over rounds」）：只放在一級的效果清單、沒有 when（有出手的一級也不行）；
    // 有條件的一級至少持續 1 回合，沒有條件（常駐）的一級 rounds 是 0；trigger、whileHitPointsBelow 由各自的規則擋下。
    // 回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? RestoreOverTimeProblem(SkillLevel level)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(effect => effect is RestoreOverTimeEffect))
        {
            return "的 onHit 效果不能是 RestoreOverTime";
        }

        var restores = level.Effects.OfType<RestoreOverTimeEffect>().ToList();
        if (restores.Any(restore => restore.When is not null))
        {
            return "的 RestoreOverTime 不能有 when";
        }

        if (restores.Any(restore => restore.PercentOfMaximum is <= 0 or > 100))
        {
            return "的 RestoreOverTime 的 percentOfMaximum 必須大於 0、最多 100";
        }

        if (level.Conditions.Count == 0)
        {
            return restores.Any(restore => restore.Rounds != 0) ? "的常駐 RestoreOverTime 的 rounds 必須是 0" : null;
        }

        return restores.Any(restore => restore.Rounds < 1) ? "的 RestoreOverTime 至少要持續 1 回合" : null;
    }

    // 反射（規格 skill-effects「The knight parts are refused where they are not supported」）：只放在一級的效果清單、至少持續 1 回合、
    // percent 與 restore 大於 0、最多 100，沒有 when、extension；trigger、whileHitPointsBelow 由各自的規則擋下。
    // 回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? ReflectProblem(SkillLevel level)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(effect => effect is ReflectEffect))
        {
            return "的 onHit 效果不能是 Reflect";
        }

        return level.Effects.OfType<ReflectEffect>().Select(reflect => reflect switch
        {
            { Rounds: < 1 } => "的 Reflect 至少要持續 1 回合",
            { Percent: <= 0 or > 300 } => "的 Reflect 的 percent 必須大於 0、最多 300",
            { RestorePercentOfMaximumHitPoints: <= 0 or > 100 } => "的 Reflect 的 restore.percentOfMaximumHitPoints 必須大於 0、最多 100",
            { When: not null } => "的 Reflect 不能有 when",
            { Extension: not null } => "的 Reflect 不能有 extension",
            _ => null,
        }).FirstOrDefault(problem => problem is not null);
    }

    // 只能放在常駐一級的效果（撐住、必定先手、增益放大、無視護甲、單次傷害上限）：沒有條件、不在 onHit、沒有 when；rounds 0、沒有 trigger 與 whileHitPointsBelow
    // 由常駐與各自的規則擋下。回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? AlwaysOnEffectProblem(SkillLevel level)
    {
        static string? NameOf(SkillEffect effect) => effect switch
        {
            EndureEffect => "Endure",
            ActsFirstEffect => "ActsFirst",
            BuffAmplifyEffect => "BuffAmplify",
            ArmorIgnoreEffect => "ArmorIgnore",
            DamageCapEffect => "DamageCap",
            _ => null,
        };

        if (level.Strikes.SelectMany(strike => strike.OnHit).Select(NameOf).FirstOrDefault(name => name is not null) is { } onHit)
        {
            return $"的 onHit 效果不能是 {onHit}";
        }

        foreach (var effect in level.Effects)
        {
            var problem = (NameOf(effect), effect) switch
            {
                (null, _) => null,
                (_, EndureEffect { Uses: < 1 }) => "的 uses 至少要 1",
                (_, BuffAmplifyEffect { Percent: <= 0 }) => "的 percent 要大於 0",
                (_, ArmorIgnoreEffect { Percent: <= 0 or > 100 }) => "的 percent 必須大於 0、最多 100",
                (_, ArmorIgnoreEffect { Stacking: { } stacking }) when StackingProblem(stacking) is { } stackingProblem => stackingProblem,
                (_, ArmorIgnoreEffect { Stacking: { } stacking } ignore) when ignore.Percent * stacking.Maximum > 100 => "的 percent × stacking.maximum 不能超過 100",
                (_, DamageCapEffect { PercentOfMaximumHitPoints: <= 0 or > 100 }) => "的 percentOfMaximumHitPoints 必須大於 0、最多 100",
                (_, DamageCapEffect { Rounds: not 0 }) => "的 rounds 必須是 0",
                _ when level.Conditions is not [] => "只能放在沒有發動條件（常駐）的一級",
                (_, { When: not null }) => "不能有 when",
                _ => null,
            };
            if (problem is not null)
            {
                return $"的效果 {NameOf(effect)} {problem}";
            }
        }

        return null;
    }

    // stacking 自己的數值：maximum 至少 1、有 rounds 時至少 1（resetOnMiss 是不是 true／false 由讀取擋下）
    private static string? StackingProblem(EffectStacking stacking) => stacking switch
    {
        { Maximum: < 1 } => "的 stacking.maximum 至少要 1",
        { Rounds: < 1 } => "的 stacking.rounds 至少要 1",
        _ => null,
    };

    // 累加的能力增減（規格 skill-effects「The fighter parts are refused where they are not supported」）：只放在常駐一級的效果清單、
    // 作用在自己、用大於 0 的 percent、rounds 0，沒有 chance、trigger、when、whileHitPointsBelow、openingRounds、extension。
    // 回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? StackedStatChangeProblem(SkillLevel level)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(effect => effect is StatChangeEffect { Stacking: not null }))
        {
            return "的 onHit 效果 StatChange 不能有 stacking";
        }

        foreach (var change in level.Effects.OfType<StatChangeEffect>().Where(change => change.Stacking is not null))
        {
            var problem = change switch
            {
                { Target: not SkillTarget.Caster } => "帶 stacking 時只能作用在自己（Caster）",
                { Percent: null } => "帶 stacking 時只能用 percent",
                { Percent: <= 0 } => "帶 stacking 時 percent 要大於 0",
                { Rounds: not 0 } => "帶 stacking 時 rounds 必須是 0",
                _ when level.Conditions is not [] => "帶 stacking 時只能放在沒有發動條件（常駐）的一級",
                { Chance: not null } => "帶 stacking 時不能有 chance",
                { Trigger: not null } => "帶 stacking 時不能有 trigger",
                { When: not null } => "帶 stacking 時不能有 when",
                { WhileHitPointsBelow: not null } => "帶 stacking 時不能有 whileHitPointsBelow",
                { OpeningRounds: not null } => "帶 stacking 時不能有 openingRounds",
                { Extension: not null } => "帶 stacking 時不能有 extension",
                _ => StackingProblem(change.Stacking!),
            };
            if (problem is not null)
            {
                return $"的效果 StatChange {problem}";
            }
        }

        return null;
    }

    // 開場回合（規格 skill-effects「Effects limited to the opening rounds」）：只放在常駐一級的能力增減與 Stun、至少 1、rounds 0，
    // 不和 trigger、when、whileHitPointsBelow 一起，不在命中後效果裡；常駐一級的 Stun 一定要有。回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? OpeningRoundsProblem(SkillLevel level)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(effect => effect.OpeningRounds is not null))
        {
            return "的 onHit 效果不能有 openingRounds";
        }

        if (level.Conditions is [] && level.Effects.Any(effect => effect is StunEffect { OpeningRounds: null }))
        {
            return "的常駐 Stun 必須有 openingRounds";
        }

        foreach (var effect in level.Effects.Where(effect => effect.OpeningRounds is not null))
        {
            var problem = effect switch
            {
                not (StatChangeEffect or StunEffect) => "只能放在能力增減與 Stun",
                { OpeningRounds: < 1 } => "至少要 1",
                _ when level.Conditions is not [] => "只能放在沒有發動條件（常駐）的一級",
                { Rounds: not 0 } => "的 rounds 必須是 0",
                { Trigger: not null } => "不能和 trigger 一起用",
                { When: not null } => "不能和 when 一起用",
                { WhileHitPointsBelow: not null } => "不能和 whileHitPointsBelow 一起用",
                _ => null,
            };
            if (problem is not null)
            {
                return $"的效果 openingRounds {problem}";
            }
        }

        return null;
    }

    // 必定命中／暴擊與斬殺本身的欄位（規格 skill-effects「The assassin parts are refused where they are not supported」）：
    // 不在命中後效果裡、一定有各自的 trigger、必定命中與必定暴擊至少一個、斬殺門檻 1～99；放在哪一級由 trigger 的規則擋下。
    // 回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? AssassinEffectProblem(SkillLevel level)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).FirstOrDefault(effect => effect is GuaranteedStrikeEffect or ExecuteEffect) is { } onHit)
        {
            return $"的 onHit 效果不能是 {(onHit is ExecuteEffect ? "Execute" : "GuaranteedStrike")}";
        }

        return level.Effects.Select(effect => effect switch
        {
            GuaranteedStrikeEffect { AlwaysHit: false, AlwaysCritical: false } => "的 GuaranteedStrike 的 alwaysHit、alwaysCritical 至少要有一個是 true",
            GuaranteedStrikeEffect { Trigger: not SkillEffectTrigger.Evaded } => "的 GuaranteedStrike 必須有 trigger Evaded",
            ExecuteEffect { OpponentHitPointsBelow: < 1 or > 99 } => "的 Execute 的 opponentHitPointsBelow 必須是 1～99",
            ExecuteEffect { Trigger: not SkillEffectTrigger.CriticalHit } => "的 Execute 必須有 trigger CriticalHit",
            _ => null,
        }).FirstOrDefault(problem => problem is not null);
    }

    // 不耗 SP（規格 skill-effects「Free skill point costs」）：只放在一級的效果清單、至少持續 1 回合；
    // trigger、whileHitPointsBelow 由各自的規則擋下。回傳違反的地方（接在「技能 編號 第 n 級」之後），沒有問題時 null
    public static string? FreeSkillPointsProblem(SkillLevel level)
    {
        if (level.Strikes.SelectMany(strike => strike.OnHit).Any(effect => effect is FreeSkillPointsEffect))
        {
            return "的 onHit 效果不能是 FreeSkillPoints";
        }

        return level.Effects.OfType<FreeSkillPointsEffect>().Any(free => free.Rounds < 1) ? "的 FreeSkillPoints 至少要持續 1 回合" : null;
    }

    // 作用在施放者自己身上、改變自己這一下或自己受到的傷害的效果；攻擊技能的這些效果只算在那一次出手（規格 battle-turn-flow）
    public static bool ActsOnCaster(SkillEffect effect) => effect is StatChangeEffect { Target: SkillTarget.Caster }
        or BonusDamageEffect or MultiHitEffect or DamageReductionEffect or AttackElementEffect or DefenseElementEffect or ElementAdvantageEffect;

    // 效果持續期間在誰身上，給快照的狀態清單用；新增效果種類時要在這裡決定
    public static EffectPresence PresenceOf(SkillEffect effect) => effect switch
    {
        StatChangeEffect { Target: SkillTarget.Opponent } or DamageOverTimeEffect => EffectPresence.Opponent,
        StunEffect or SilenceEffect => EffectPresence.Ailment,
        StatChangeEffect { Target: SkillTarget.Pet } or PetAlwaysActsEffect or PetReviveEffect => EffectPresence.Pet,
        StatChangeEffect or BonusDamageEffect or MultiHitEffect or DamageReductionEffect or AttackElementEffect or DefenseElementEffect or ElementAdvantageEffect
            or RestoreOverTimeEffect or EndureEffect or FreeSkillPointsEffect or ArmorIgnoreEffect or ReflectEffect or DamageCapEffect or ArmorSubstitutionEffect
            or DamageToSkillPointsEffect or GuaranteedStrikeEffect or ActsFirstEffect or BuffAmplifyEffect or CastAmplifyEffect or DamageOverTimeBoostEffect
            or ExecuteEffect or RescueEffect => EffectPresence.Caster,
        NextHitEffect or RestoreEffect or PercentDamageEffect or ReduceSkillPointsEffect or ReduceCooldownEffect or ResetCooldownEffect or ShortenCooldownEffect
            or CleanseEffect or PetAssistEffect or PetEntryEffect or PetRestoreEffect => EffectPresence.None,
        _ => throw new ArgumentOutOfRangeException(nameof(effect), effect, "沒有定義這種效果在誰身上"),
    };

    // 持續期間落在對手身上的效果：對手的能力增減、暈眩、持續傷害（規格 pet-combat「The monster's effects on an opponent fall on its target of that round」）
    public static bool LandsOnOpponent(SkillEffect effect) => effect is StatChangeEffect { Target: SkillTarget.Opponent } or StunEffect or DamageOverTimeEffect;

    // 攻擊技能的限制（規格 battle-turn-flow「Roles are checked at load」）：主動欄、出手前、每一級都有條件且冷卻至少 1、
    // 作用在自己身上的效果最多持續 1 回合；回傳違反的地方（接在「技能 編號 」之後），沒有問題時 null。輔助技能沒有限制
    public static string? RoleProblem(SkillDefinition skill)
    {
        if (skill.Role != SkillRole.Attack)
        {
            return null;
        }

        if (skill.Type != SkillType.Active)
        {
            return "的攻擊技能只能放主動欄";
        }

        if (skill.Timing != SkillTiming.BeforeAttack)
        {
            return "的攻擊技能時機必須是 BeforeAttack";
        }

        foreach (var level in skill.Levels)
        {
            if (level.Conditions is not { Count: > 0 })
            {
                return $"第 {level.Level} 級的攻擊技能必須有發動條件";
            }

            if (level.Cooldown < 1)
            {
                return $"第 {level.Level} 級的攻擊技能冷卻至少 1";
            }

            // 等出手打完才生效的效果（與出手的 onHit）是之後的效果，不限回合
            if (level.Effects?.Any(effect => effect.When is null && ActsOnCaster(effect) && effect.Rounds > 1) == true)
            {
                return $"第 {level.Level} 級的攻擊技能作用在自己身上的效果只能持續 0 或 1 回合";
            }
        }

        return null;
    }

    public const int MaximumStrikeHits = 20;

    public const int MaximumStrikePercent = 10000;

    // 出手清單的限制（規格 skill-strikes「Strike settings are checked at load」）：只有攻擊技能與普通攻擊命中後的技能可以有（後者每一級都要有）、
    // 每一級都有或都沒有、不能是空清單、
    // 每筆倍率大於 0 且不超過 10000、下數至少 1、一級的總下數最多 20、來源是能力時要寫判定面而來源是傷害時不能寫、同一級不能再有連打效果。
    // 回傳違反的地方（接在「技能 編號 」之後），沒有問題時 null；名稱寫錯由讀內容的地方擋
    public static string? StrikeProblem(SkillDefinition skill) =>
        FindStrikeProblem(skill.Role, skill.Timing, skill.Levels.Select(level => (level.Level, level.Strikes.Count > 0 ? level.Strikes : null, level.Effects.Any(effect => effect is MultiHitEffect), level.Effects.Any(effect => effect.When is not null),
            level.Cooldown, level.StrikeDelayRounds)).ToList())?.Message;

    // 一級的出手清單本身（不看各筆）：空清單、總下數；讀內容時清單還沒變成技能定義前也用這條（空清單在定義裡等於沒有出手）
    public static string? StrikeListProblem(int level, IReadOnlyList<SkillStrike> strikes)
    {
        var problem = strikes switch
        {
            [] => "不能是空清單",
            _ when strikes.Sum(strike => (long)strike.Hits) > MaximumStrikeHits => $"的總下數不能超過 {MaximumStrikeHits}",
            _ => null,
        };
        return problem is null ? null : $"第 {level} 級的出手設定（strikes）{problem}";
    }

    // 同上，給只有各級出手設定的地方（後台存檔）用；Strikes 是 null 代表那一級沒寫出手。Level 是出問題的那一級，整個技能的問題時是 null
    // HasWaitingEffect：這一級有效果寫了 when，只有有出手清單的那一級可以。
    // StrikeDelayRounds（規格 skill-strikes「A level's strikes can be delayed」）：1～10、只在有出手清單的一級、時機不是普通攻擊命中後、不大於這一級的冷卻
    public static SkillStrikeProblem? FindStrikeProblem(
        SkillRole role, SkillTiming timing,
        IReadOnlyList<(int Level, IReadOnlyList<SkillStrike>? Strikes, bool HasMultiHit, bool HasWaitingEffect, int Cooldown, int? StrikeDelayRounds)> levels)
    {
        if (levels.FirstOrDefault(level => level.Strikes is null && level.HasWaitingEffect) is { HasWaitingEffect: true } waiting)
        {
            return new(waiting.Level, $"第 {waiting.Level} 級沒有出手清單，效果不能有 when");
        }

        foreach (var level in levels.Where(level => level.StrikeDelayRounds is not null))
        {
            var delayProblem = level switch
            {
                { Strikes: null } => "沒有出手清單，不能有 strikeDelayRounds",
                _ when timing == SkillTiming.AfterNormalAttackHit => "的時機是普通攻擊命中後，不能有 strikeDelayRounds",
                { StrikeDelayRounds: < 1 or > 10 } => "的 strikeDelayRounds 必須是 1～10",
                _ when level.StrikeDelayRounds > level.Cooldown => "的 strikeDelayRounds 不能大於冷卻",
                _ => null,
            };
            if (delayProblem is not null)
            {
                return new(level.Level, $"第 {level.Level} 級{delayProblem}") { ConcernsDelay = true };
            }
        }

        // 只留有寫出手清單的級數
        var strikeLevels = levels
            .SelectMany(level => level.Strikes is { } strikes ? new[] { (level.Level, Strikes: strikes, level.HasMultiHit, Delayed: level.StrikeDelayRounds is not null) } : [])
            .ToList();
        if (timing == SkillTiming.AfterNormalAttackHit && strikeLevels.Count != levels.Count)
        {
            return new(null, "的時機是普通攻擊命中後，每一級都要有出手設定（strikes）");
        }

        if (strikeLevels.Count == 0)
        {
            return null;
        }

        if (role != SkillRole.Attack && timing != SkillTiming.AfterNormalAttackHit)
        {
            return new(null, "的出手設定（strikes）只有攻擊技能與普通攻擊命中後的技能可以有");
        }

        if (strikeLevels.Count != levels.Count)
        {
            return new(null, "的出手設定（strikes）必須每一級都有或都沒有");
        }

        foreach (var level in strikeLevels)
        {
            if (StrikeListProblem(level.Level, level.Strikes) is { } problem)
            {
                return new(level.Level, problem);
            }
        }

        foreach (var (level, strike, index) in strikeLevels.SelectMany(level => level.Strikes.Select((strike, index) => (level, strike, index))))
        {
            var problem = strike switch
            {
                // 第一筆前面沒有出手可等
                { When: not null } when index == 0 => "的第一筆不能有 when",
                { Source: StrikeSource.BothDamage, Percent: not null } => "的來源是兩面時不能有 percent",
                { Source: StrikeSource.BothDamage, PhysicalPercent: null } => "的來源是兩面時缺少 physicalPercent",
                { Source: StrikeSource.BothDamage, MagicPercent: null } => "的來源是兩面時缺少 magicPercent",
                { Source: StrikeSource.BothDamage, PhysicalPercent: <= 0 or > MaximumStrikePercent } => $"的 physicalPercent 必須大於 0、不能超過 {MaximumStrikePercent}",
                { Source: StrikeSource.BothDamage, MagicPercent: <= 0 or > MaximumStrikePercent } => $"的 magicPercent 必須大於 0、不能超過 {MaximumStrikePercent}",
                { Source: not StrikeSource.BothDamage } and ({ PhysicalPercent: not null } or { MagicPercent: not null }) => "的來源不是兩面時不能有 physicalPercent、magicPercent",
                { Source: not StrikeSource.BothDamage, Percent: null } => "缺少 percent",
                { Percent: <= 0 } => "的 percent 必須大於 0",
                { Percent: > MaximumStrikePercent } => $"的 percent 不能超過 {MaximumStrikePercent}",
                { Hits: < 1 } => "的 hits 必須至少 1",
                { Source: StrikeSource.NormalAttack or StrikeSource.BothDamage } and ({ DamageType: not null } or { JudgedAs: not null }) => "的來源是普通攻擊或兩面時不能有 damageType、judgedAs",
                { Source: not (StrikeSource.NormalAttack or StrikeSource.BothDamage), DamageType: null } => "的來源不是普通攻擊或兩面時必須有 damageType",
                { IsStatSource: true, JudgedAs: null } => "的來源是能力時必須有 judgedAs",
                { IsStatSource: false, JudgedAs: not null } => "的來源是物理傷害或魔法傷害時不能有 judgedAs",
                _ when level.HasMultiHit => "不能和 MultiHit 效果在同一級",
                // 視為普通攻擊（規格 skill-strikes「A strike entry can count as a normal attack」）：追加出手不再引出追加出手；延遲落下的不是一次行動
                { CountsAsNormalAttack: true } when timing == SkillTiming.AfterNormalAttackHit => "的時機是普通攻擊命中後，不能有 countsAsNormalAttack",
                { CountsAsNormalAttack: true } when level.Delayed => "的 countsAsNormalAttack 不能和 strikeDelayRounds 一起用",
                // 命中後的效果不能是連打，也不能再等出手（when 只屬於一級的 effects）
                _ when strike.OnHit.Any(effect => effect is MultiHitEffect) => "的 onHit 不能有 MultiHit",
                _ when strike.OnHit.Any(effect => effect.When is not null) => "的 onHit 不能有 when",
                _ => ModifierProblem(strike),
            };
            if (problem is not null)
            {
                return new(level.Level, $"第 {level.Level} 級的出手設定（strikes）{problem}");
            }
        }

        return null;
    }

    // 一筆出手的調整（規格 skill-strikes「Strike entries can carry adjustments」）；接在「第 n 級的出手設定（strikes）」之後
    private static string? ModifierProblem(SkillStrike strike)
    {
        if (strike.Modifiers.GroupBy(modifier => modifier.Kind).FirstOrDefault(kind => kind.Count() > 1) is { } repeated)
        {
            return $"的 modifiers 同一種調整只能有一個：{repeated.Key}";
        }

        foreach (var modifier in strike.Modifiers)
        {
            var problem = modifier switch
            {
                { Chance: < 1 or > 100 } => "的 chance 必須是 1～100",
                { Kind: StrikeModifierKind.TrueDamageShare, Chance: not null } => "不能有 chance",
                { OpponentHitPointsBelow: not null, Kind: not StrikeModifierKind.DamageMultiplier } => "不能有 opponentHitPointsBelow",
                { OpponentHitPointsBelow: < 1 or > 99 } => "的 opponentHitPointsBelow 必須是 1～99",
                { OpponentHitPointsBelow: not null, Chance: not null } => "的 opponentHitPointsBelow 不能和 chance 一起用",
                { OpponentHitPointsShareAboveOwn: false } => "的 opponentHitPointsShareAboveOwn 只能是 true",
                { OpponentHitPointsShareAboveOwn: not null, Kind: not StrikeModifierKind.DamageMultiplier } => "不能有 opponentHitPointsShareAboveOwn",
                { OpponentHitPointsShareAboveOwn: not null, Chance: not null } => "的 opponentHitPointsShareAboveOwn 不能和 chance 一起用",
                { OpponentHitPointsShareAboveOwn: not null, OpponentHitPointsBelow: not null } => "的 opponentHitPointsShareAboveOwn 不能和 opponentHitPointsBelow 一起用",
                { Kind: StrikeModifierKind.DamageMultiplier or StrikeModifierKind.IgnoreArmor or StrikeModifierKind.TrueDamageShare, Amount: not null } => "不能有 amount",
                { Kind: StrikeModifierKind.DamageMultiplier or StrikeModifierKind.IgnoreArmor or StrikeModifierKind.TrueDamageShare, Percent: null } => "缺少 percent",
                { Kind: StrikeModifierKind.DamageMultiplier, Percent: <= 0 or > MaximumStrikePercent } => $"的 percent 必須大於 0、不能超過 {MaximumStrikePercent}",
                { Kind: StrikeModifierKind.IgnoreArmor or StrikeModifierKind.TrueDamageShare, Percent: < 1 or > 100 } => "的 percent 必須是 1～100",
                { Kind: StrikeModifierKind.DamagePerSkillPointSpent, Chance: not null } => "的 DamagePerSkillPointSpent 不能有 chance",
                { Kind: StrikeModifierKind.DamagePerSkillPointSpent, Amount: not null } => "的 DamagePerSkillPointSpent 不能有 amount",
                { Kind: StrikeModifierKind.DamagePerSkillPointSpent, Percent: null or <= 0 } => "的 DamagePerSkillPointSpent 的 percent 必須大於 0",
                { Kind: StrikeModifierKind.HitRate or StrikeModifierKind.CriticalChance, Percent: not null } => "不能有 percent",
                { Kind: StrikeModifierKind.HitRate or StrikeModifierKind.CriticalChance, Amount: null } => "缺少 amount",
                { Kind: StrikeModifierKind.HitRate or StrikeModifierKind.CriticalChance, Amount: 0 or < -100 or > 100 } => "的 amount 必須是 -100～100 且不是 0",
                { Kind: StrikeModifierKind.AlwaysHit or StrikeModifierKind.AlwaysCritical, Percent: not null } or
                    { Kind: StrikeModifierKind.AlwaysHit or StrikeModifierKind.AlwaysCritical, Amount: not null } => "不能有 percent 或 amount",
                // 魔法判定的一下一定命中。兩面與來源是普通攻擊的一筆沒有固定的判定面（普通攻擊照施放者），命中的調整作用在物理那一份
                { Kind: StrikeModifierKind.HitRate or StrikeModifierKind.AlwaysHit }
                    when strike.Source is not (StrikeSource.BothDamage or StrikeSource.NormalAttack) && strike.JudgedSide == AttackKind.Magic
                    => "不能放在照魔法判定的一筆",
                // 真實傷害不吃護甲
                { Kind: StrikeModifierKind.IgnoreArmor or StrikeModifierKind.TrueDamageShare } when strike.DamageType == DamageType.True => "不能放在造成真實傷害的一筆",
                _ => null,
            };
            if (problem is not null)
            {
                return $"的 modifiers 的 {modifier.Kind} {problem}";
            }
        }

        return null;
    }

    // 命中、迴避、暴擊率、暴擊傷害、逃跑率是百分點：固定值就是百分點，不能用 percent
    public static bool IsPercentagePoint(SkillStat stat) => stat is SkillStat.HitRate or SkillStat.Evasion or SkillStat.PhysicalCriticalChance
        or SkillStat.MagicCriticalChance or SkillStat.PhysicalCriticalDamage or SkillStat.MagicCriticalDamage or SkillStat.EscapeRate;

    // 八個戰鬥值對應的目標；不是戰鬥值時 null
    public static JobBonusTarget? RatingTargetOf(SkillStat stat) => stat switch
    {
        SkillStat.HitRating => JobBonusTarget.Hit,
        SkillStat.EvasionRating => JobBonusTarget.Evasion,
        SkillStat.PhysicalCriticalRating => JobBonusTarget.PhysicalCritical,
        SkillStat.MagicCriticalRating => JobBonusTarget.MagicCritical,
        SkillStat.PhysicalCriticalResistanceRating => JobBonusTarget.PhysicalCriticalResistance,
        SkillStat.MagicCriticalResistanceRating => JobBonusTarget.MagicCriticalResistance,
        SkillStat.MagicResistanceRating => JobBonusTarget.MagicResistance,
        SkillStat.StatusResistanceRating => JobBonusTarget.StatusResistance,
        _ => null,
    };
}
