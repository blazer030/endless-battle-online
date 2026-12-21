import type { SkillEffectElement } from "../shared/elements"

export const skillSlotTypes = ["Active", "Passive"] as const
export type SkillSlotType = (typeof skillSlotTypes)[number]

export const skillTimings = [
  "BeforeAttack",
  "AfterHit",
  "RoundEnd",
  "AfterMagicHit",
  "AfterNormalAttackHit",
] as const
export type SkillTiming = (typeof skillTimings)[number]

export const skillRoles = ["Attack", "Support"] as const
export type SkillRole = (typeof skillRoles)[number]

export const skillStatChoices = [
  "PhysicalDamage",
  "MagicDamage",
  "PhysicalArmor",
  "MagicArmor",
  "HitRating",
  "EvasionRating",
  "PhysicalCriticalRating",
  "MagicCriticalRating",
  "PhysicalCriticalResistanceRating",
  "MagicCriticalResistanceRating",
  "MagicResistanceRating",
  "StatusResistanceRating",
  "HitRate",
  "Evasion",
  "PhysicalCriticalChance",
  "MagicCriticalChance",
  "PhysicalCriticalDamage",
  "MagicCriticalDamage",
  "EscapeRate",
  "SkillActivationChance",
  "EntryRate",
] as const
export type SkillStat = (typeof skillStatChoices)[number]

export const skillBases = [
  "Strength",
  "Intelligence",
  "Agility",
  "Spirit",
  "Level",
  "PhysicalDamage",
  "MagicDamage",
  "PhysicalArmor",
  "SkillPoints",
] as const
export type SkillBasis = (typeof skillBases)[number]

// OwnSide：施放者與在場的寵物（夥伴）；Pet：主角帶的寵物
export const skillTargets = ["Caster", "Opponent", "OwnSide", "Pet"] as const
export type SkillTarget = (typeof skillTargets)[number]

// 改用另一種護甲時用哪一種護甲
export const skillArmors = ["PhysicalArmor", "MagicArmor"] as const
export type SkillArmor = (typeof skillArmors)[number]

export const skillAttackKinds = ["Physical", "Magic", "Any"] as const
export type SkillAttackKind = (typeof skillAttackKinds)[number]

// 出手設定：來源是傷害（打那一面）、兩面（物理、魔法各一份，各有倍率，沒有傷害類型與判定面）、
// 普通攻擊（照施放者的普通攻擊，沒有傷害類型與判定面）或能力（要寫判定面）
export const strikeSources = [
  "PhysicalDamage",
  "MagicDamage",
  "BothDamage",
  "NormalAttack",
  "Strength",
  "Intelligence",
  "Agility",
  "Spirit",
] as const
export type StrikeSource = (typeof strikeSources)[number]

export const strikeDamageTypes = ["Physical", "Magic", "True"] as const
export type StrikeDamageType = (typeof strikeDamageTypes)[number]

export const strikeJudgedSides = ["Physical", "Magic"] as const
export type StrikeJudgedSide = (typeof strikeJudgedSides)[number]

export const isStatSource = (source: StrikeSource) =>
  source !== "PhysicalDamage" &&
  source !== "MagicDamage" &&
  source !== "BothDamage" &&
  source !== "NormalAttack"

// 沒有傷害類型的來源：普通攻擊照施放者的普通攻擊、兩面照各自那一面
export const hasDamageType = (source: StrikeSource) =>
  source !== "NormalAttack" && source !== "BothDamage"

// 對出手一筆每一下的調整：傷害倍率、無視護甲、每消耗 1 SP 加傷害帶 percent，命中率、暴擊率帶 amount，必定命中、必定暴擊不帶數值
export const strikeModifierKinds = [
  "DamageMultiplier",
  "HitRate",
  "CriticalChance",
  "AlwaysHit",
  "AlwaysCritical",
  "IgnoreArmor",
  "DamagePerSkillPointSpent",
  "TrueDamageShare",
] as const
export type StrikeModifierKind = (typeof strikeModifierKinds)[number]

export type StrikeModifierVo = {
  readonly kind: StrikeModifierKind
  readonly percent?: number
  readonly amount?: number
  readonly chance?: number
  // 只在對手 HP 低於這個百分比時才算（只有傷害倍率）
  readonly opponentHitPointsBelow?: number
  // 只在對手 HP 比例高於自己時才算（只有傷害倍率）
  readonly opponentHitPointsShareAboveOwn?: boolean
}

// 出手清單的一筆；hits 沒寫是 1
export type SkillStrikeVo = {
  readonly source: StrikeSource
  // 來源是兩面時沒有，改用 physicalPercent、magicPercent
  readonly percent?: number
  readonly physicalPercent?: number
  readonly magicPercent?: number
  readonly hits?: number
  // 來源是普通攻擊或兩面時沒有
  readonly damageType?: StrikeDamageType
  // 只有來源是能力時才有
  readonly judgedAs?: StrikeJudgedSide
  // 沒有調整時沒有這個鍵
  readonly modifiers?: readonly StrikeModifierVo[]
  // 這一筆第一次打中時生效的效果；沒有時沒有這個鍵
  readonly onHit?: readonly SkillEffectVo[]
  // 前面每一筆都命中（或都暴擊）才打這一筆；沒有時沒有這個鍵
  readonly when?: StrikeWhen
  // 這一筆的每一下視為普通攻擊；沒有時沒有這個鍵
  readonly countsAsNormalAttack?: boolean
}

export const strikeWhens = ["AllPreviousStrikesHit", "AllPreviousStrikesCritical"] as const
export type StrikeWhen = (typeof strikeWhens)[number]

// 這一筆照哪一面判定命中與暴擊：來源是傷害時是那一面，來源是能力時照 judgedAs
export const judgedSideOf = (source: StrikeSource, judgedAs: StrikeJudgedSide): StrikeJudgedSide =>
  source === "PhysicalDamage" ? "Physical" : source === "MagicDamage" ? "Magic" : judgedAs

export const skillResources = ["HitPoints", "SkillPoints"] as const
export type SkillResource = (typeof skillResources)[number]

// 回復與淨化的對象：沒寫是施放者自己，Ally 是我方（回給 HP 比例較低的一個、解除有減益的一個）
export const allyTargets = ["Ally"] as const
export type AllyTarget = (typeof allyTargets)[number]

export type SkillScalingVo = { readonly basis: SkillBasis; readonly ratio: number }

export type SkillConditionVo =
  | { readonly kind: "Chance" | "HitPointsBelow" | "SkillPointsBelow"; readonly percent: number }
  | { readonly kind: "HitPointsBelowOpponent" }
  | { readonly kind: "StatAbove"; readonly stat: SkillBasis }
  // 寵物不在場，或在場而 HP 低於 percent%
  | { readonly kind: "PetAbsentOrHitPointsBelow"; readonly percent: number }
  // 施放者或在場的寵物任一個 HP 低於 percent%
  | { readonly kind: "AllyHitPointsBelow"; readonly percent: number }

export type SkillCostVo =
  | { readonly kind: "HitPoints"; readonly amount?: number; readonly percent?: number }
  | {
      readonly kind: "SkillPoints"
      readonly amount?: number
      readonly percent?: number
      readonly all?: boolean
      readonly percentOfCurrent?: number
      readonly maximum?: number
    }
  | { readonly kind: "Money"; readonly amount: number }

// 等出手打完才依命中結果生效；沒有 when 是發動時
export const skillEffectWhens = ["AnyStrikeHit", "AllStrikesHit", "AnyStrikeCritical"] as const
export type SkillEffectWhen = (typeof skillEffectWhens)[number]

// 戰鬥中的事件發生後才生效：迴避後到下一次出手結束；普通攻擊命中後（只給減少冷卻）；暴擊後（只給斬殺）
export const skillEffectTriggers = ["Evaded", "NormalAttackHit", "CriticalHit"] as const
export type SkillEffectTrigger = (typeof skillEffectTriggers)[number]

// 持續效果每次攻擊技能命中延長 rounds 回合，一次發動最多延長 maximum 回合
export const effectExtensionTriggers = ["AttackSkillHit"] as const
export type EffectExtensionTrigger = (typeof effectExtensionTriggers)[number]
export type EffectExtensionVo = {
  readonly trigger: EffectExtensionTrigger
  readonly rounds: number
  readonly maximum: number
}

// 每次攻擊命中再疊一層，最多 maximum 層；rounds 回合沒有再命中就清掉、resetOnMiss 時落空就清掉，沒設定時沒有這兩個鍵
export const effectStackingTriggers = ["AttackHit"] as const
export type EffectStackingTrigger = (typeof effectStackingTriggers)[number]
export type EffectStackingVo = {
  readonly trigger: EffectStackingTrigger
  readonly maximum: number
  readonly rounds?: number
  readonly resetOnMiss?: boolean
}

// whileHitPointsBelow：施放者 HP 低於最大 HP 的這個百分比時才算；openingRounds：只在戰鬥的第 1～N 回合有效
export type SkillEffectVo = SkillEffectPartVo & {
  readonly when?: SkillEffectWhen
  readonly trigger?: SkillEffectTrigger
  readonly whileHitPointsBelow?: number
  readonly extension?: EffectExtensionVo
  readonly openingRounds?: number
}

type SkillEffectPartVo =
  | {
      readonly kind: "StatChange"
      readonly target: SkillTarget
      readonly stat: SkillStat
      readonly percent?: number
      readonly amount?: number
      readonly scaling?: readonly SkillScalingVo[]
      readonly chance?: number
      readonly rounds: number
      // 只給作用在自己身上、用百分比的常駐能力增減；沒有累加時沒有 stacking
      readonly stacking?: EffectStackingVo
    }
  | {
      readonly kind: "BonusDamage"
      readonly attackKind: SkillAttackKind
      readonly scaling: readonly SkillScalingVo[]
      readonly chance?: number
      readonly rounds: number
    }
  | {
      readonly kind: "MultiHit"
      readonly attackKind: SkillAttackKind
      readonly hits: number
      readonly rounds: number
    }
  | {
      readonly kind: "DamageReduction"
      readonly attackKind: SkillAttackKind
      readonly percent: number
      readonly rounds: number
    }
  | {
      readonly kind: "Restore"
      readonly resource: SkillResource
      readonly scaling?: readonly SkillScalingVo[]
      readonly percentOfDamage?: number
      readonly percentOfMaximum?: number
      readonly criticalMultiplier?: number
      readonly rounds: number
      // 施放者 HP 低於 below% 時回復量再乘 multiplier
      readonly lowHitPoints?: { readonly below: number; readonly multiplier: number }
      readonly target?: AllyTarget
    }
  | { readonly kind: "Stun"; readonly chance: number; readonly rounds: number }
  // 對手 HP 高於 opponentHitPointsAbove% 時機率再 +amount
  | {
      readonly kind: "Silence"
      readonly chance: number
      readonly rounds: number
      readonly chanceBonus?: { readonly opponentHitPointsAbove: number; readonly amount: number }
    }
  | {
      readonly kind: "PercentDamage" | "ElementAdvantage"
      readonly percent: number
      readonly rounds: number
    }
  | {
      readonly kind: "DamageOverTime"
      readonly scaling: readonly SkillScalingVo[]
      readonly rounds: number
      // 疊層（只放在出手的 onHit）；沒寫時沒有這個鍵
      readonly layers?: { readonly perApplication: number; readonly maximum: number }
    }
  // 強化持續傷害（只放在常駐的一級）；兩個欄位沒寫時沒有這個鍵（至少要一項，由後端檢查）
  | {
      readonly kind: "DamageOverTimeBoost"
      readonly percent?: number
      readonly critical?: boolean
      readonly rounds: number
    }
  // 施放者每有一招發動中的輔助技能，那些技能的增益 +percent%（只放在常駐的一級）
  | { readonly kind: "BuffAmplify"; readonly percent: number; readonly rounds: number }
  // 只有這一方有時每回合必定先攻（只放在常駐的一級）
  | { readonly kind: "ActsFirst"; readonly rounds: number }
  // rounds 回合內施放者的技能不扣 SP
  | { readonly kind: "FreeSkillPoints"; readonly rounds: number }
  // HP 歸零時以 1 HP 撐住，每場 uses 次（只放在常駐的一級）
  | { readonly kind: "Endure"; readonly uses: number; readonly rounds: number }
  // 發動時不回復，接下來 rounds 回合的開頭各回復一次；常駐（rounds 0）時每回合開頭回復。scaling、percentOfMaximum 擇一
  | {
      readonly kind: "RestoreOverTime"
      readonly resource: SkillResource
      readonly scaling?: readonly SkillScalingVo[]
      readonly percentOfMaximum?: number
      readonly rounds: number
      // 身上有增益時才回復（只放在常駐的一級）
      readonly whileBuffed?: boolean
      readonly target?: AllyTarget
    }
  | {
      readonly kind: "ReduceSkillPoints"
      readonly amount?: number
      readonly percentOfMaximum?: number
      readonly rounds: number
    }
  | {
      readonly kind: "AttackElement" | "DefenseElement"
      readonly element: SkillEffectElement
      // 只和 Random 一起；沒寫時沒有這個鍵
      readonly excludeDisadvantaged?: boolean
      readonly rounds: number
    }
  // 下一擊；兩個欄位沒寫時沒有這個鍵（至少要一項，由後端檢查）
  | { readonly kind: "NextHit"; readonly damagePercent?: number; readonly alwaysCritical?: boolean }
  // 等出手打完、when 成立時清掉這次發動開始的冷卻；只有 kind 與 when
  | { readonly kind: "ResetCooldown" }
  // 常駐的無視護甲（只放在常駐的一級）；沒有累加時沒有 stacking
  | { readonly kind: "ArmorIgnore"; readonly percent: number; readonly stacking?: EffectStackingVo }
  // 普通攻擊命中後，那一種技能的冷卻減少 amount 回合（只放在常駐的一級）
  | { readonly kind: "ReduceCooldown"; readonly role: SkillRole; readonly amount: number }
  // rounds 回合內把受到的每一下護甲前傷害的 percent% 反射回去；有 restore 時每次反射回復最大 HP 的百分比
  | {
      readonly kind: "Reflect"
      readonly percent: number
      readonly rounds: number
      readonly restore?: { readonly percentOfMaximumHitPoints: number }
    }
  // 單次受到的傷害不超過最大 HP 的百分比（只放在常駐的一級）
  | { readonly kind: "DamageCap"; readonly percentOfMaximumHitPoints: number }
  // 迴避後的下一次出手必定命中、必定暴擊（trigger Evaded）
  | {
      readonly kind: "GuaranteedStrike"
      readonly alwaysHit: boolean
      readonly alwaysCritical: boolean
      readonly rounds: number
    }
  // 暴擊後對手 HP 低於 opponentHitPointsBelow% 時直接擊倒（trigger CriticalHit，只放在常駐的一級）
  | { readonly kind: "Execute"; readonly opponentHitPointsBelow: number; readonly rounds: number }
  // 解除施放者身上 count 個減益（只放在有發動條件的一級）
  | {
      readonly kind: "Cleanse"
      readonly count: number
      readonly rounds: number
      readonly target?: AllyTarget
    }
  // 受到傷害後 HP 低於 hitPointsBelow% 時回復最大 HP 的 percentOfMaximumHitPoints%，每場 uses 次（只放在常駐的一級）
  | {
      readonly kind: "Rescue"
      readonly hitPointsBelow: number
      readonly percentOfMaximumHitPoints: number
      readonly uses: number
      readonly rounds: number
    }
  // 發動有條件的輔助技能時 chance% 機率讓那一次的增益 +percent%（只放在常駐的一級）
  | {
      readonly kind: "CastAmplify"
      readonly chance: number
      readonly percent: number
      readonly rounds: number
    }
  // rounds 回合內受到 damageType 的傷害改用 armor 計算（只放在有發動條件的一級）
  | {
      readonly kind: "ArmorSubstitution"
      readonly damageType: StrikeDamageType
      readonly armor: SkillArmor
      readonly rounds: number
    }
  // rounds 回合內受到的傷害有 percent% 改扣 SP（只放在有發動條件的一級）
  | { readonly kind: "DamageToSkillPoints"; readonly percent: number; readonly rounds: number }
  // 等出手打完、when 成立時這次發動開始的冷卻縮短 percent%；沒有回合
  | { readonly kind: "ShortenCooldown"; readonly percent: number }
  // 以下是馴獸師的零件；rounds 只在內容有寫時才有（PetAlwaysActs 除外）
  // 主角出手後在場的寵物補一下，傷害是寵物普通攻擊的 percent%；bonus 是寵物 HP 高於門檻時再加的傷害
  | {
      readonly kind: "PetAssist"
      readonly percent: number
      readonly alwaysHit?: boolean
      readonly bonus?: { readonly petHitPointsAbove: number; readonly percent: number }
      readonly rounds?: number
    }
  // 讓場外的寵物登場；rolled 時照登場率擲骰
  | { readonly kind: "PetEntry"; readonly rolled: boolean; readonly rounds?: number }
  // 回復在場寵物最大 HP 的 percentOfMaximumHitPoints%
  | {
      readonly kind: "PetRestore"
      readonly percentOfMaximumHitPoints: number
      readonly rounds?: number
    }
  // rounds 回合內寵物不擲活力
  | { readonly kind: "PetAlwaysActs"; readonly rounds: number }
  // 寵物倒下時回場，HP 是最大 HP 的 percentOfMaximumHitPoints%，每場 uses 次
  | {
      readonly kind: "PetRevive"
      readonly uses: number
      readonly percentOfMaximumHitPoints: number
      readonly rounds?: number
    }

export type SkillLevelVo = {
  readonly level: number
  readonly learningCost: number
  readonly cooldown: number
  readonly conditions: readonly SkillConditionVo[]
  readonly costs: readonly SkillCostVo[]
  readonly effects: readonly SkillEffectVo[]
  // 出手清單，照順序打；沒有出手時沒有這個鍵
  readonly strikes?: readonly SkillStrikeVo[]
  // 出手延後幾回合才落下；沒有延後時沒有這個鍵
  readonly strikeDelayRounds?: number
}

type SkillVoParams = {
  id: string
  name: string
  slotType: SkillSlotType
  timing: SkillTiming
  role: SkillRole
  description: string
  maxLevel: number
  prerequisite: { readonly skillId: string; readonly level: number } | null
  jobIds: readonly string[]
  levels: readonly SkillLevelVo[]
}

export class SkillVo {
  readonly id: string
  readonly name: string
  readonly slotType: SkillSlotType
  readonly timing: SkillTiming
  readonly role: SkillRole
  readonly description: string
  readonly maxLevel: number
  readonly prerequisite: { readonly skillId: string; readonly level: number } | null
  readonly jobIds: readonly string[]
  readonly levels: readonly SkillLevelVo[]

  private constructor(params: SkillVoParams) {
    this.id = params.id
    this.name = params.name
    this.slotType = params.slotType
    this.timing = params.timing
    this.role = params.role
    this.description = params.description
    this.maxLevel = params.maxLevel
    this.prerequisite = params.prerequisite
    this.jobIds = params.jobIds
    this.levels = params.levels
  }

  static create(params: SkillVoParams): SkillVo {
    return new SkillVo(params)
  }
}
