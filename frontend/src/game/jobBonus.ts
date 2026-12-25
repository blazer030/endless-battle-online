import type { BaseStats } from "./character"
import { roundLikeServer } from "./equipmentStats"

// 職業補正（來自 /api/inventory 的 jobBonuses），名稱同內容檔與後端 JobBonusTarget
export const jobBonusTargets = [
  "Strength",
  "Intelligence",
  "Agility",
  "Spirit",
  "Hit",
  "Evasion",
  "PhysicalCritical",
  "MagicCritical",
  "PhysicalCriticalResistance",
  "MagicCriticalResistance",
  "MagicResistance",
  "StatusResistance",
  "PhysicalArmor",
  "MagicArmor",
  "PhysicalCriticalDamage",
  "MagicCriticalDamage",
  "DamageOverTime",
] as const
export type JobBonusTarget = (typeof jobBonusTargets)[number]

export const jobBonusKinds = ["Percent", "Flat"] as const
export type JobBonusKind = (typeof jobBonusKinds)[number]

export type JobBonus = {
  readonly target: JobBonusTarget
  readonly kind: JobBonusKind
  readonly value: number
}

// 同後端 JobBonusRules.ApplyPercent：原值＋|原值|×百分比，正的一定往上、負的一定往下（−250、+10% → −225）
export const applyPercent = (value: number, percent: number): number =>
  roundLikeServer((value * 100 + Math.abs(value) * percent) / 100)

// 調整能力與戰鬥值用的補正來源：目前職業的補正與所有職業已達到的熟練度獎勵
// （背包回應的 jobBonuses、proficiencyLevelBonuses）
export type BonusSources = {
  readonly jobBonuses: readonly JobBonus[]
  readonly proficiencyLevelBonuses: readonly JobBonus[]
}

const sumOf = (bonuses: readonly JobBonus[], target: JobBonusTarget, kind: JobBonusKind) =>
  bonuses
    .filter((bonus) => bonus.target === target && bonus.kind === kind)
    .reduce((total, bonus) => total + bonus.value, 0)

// 同後端 JobBonusRules.Apply：同一目標的固定值（現職補正＋熟練度獎勵）相加後先加，
// 百分比相加後再套一次（見 applyPercent、.5 遠離零進位）；
// 能力與戰鬥值低於 0 當 0（有沒有那一項補正都一樣），護甲可以是負的
export const applyJobBonus = (
  value: number,
  target: JobBonusTarget,
  { jobBonuses, proficiencyLevelBonuses }: BonusSources,
): number => {
  const bonuses = [...jobBonuses, ...proficiencyLevelBonuses]
  const adjusted = applyPercent(
    value + sumOf(bonuses, target, "Flat"),
    sumOf(bonuses, target, "Percent"),
  )
  return target === "PhysicalArmor" || target === "MagicArmor" ? adjusted : Math.max(0, adjusted)
}

export const adjustedStats = (stats: BaseStats, bonuses: BonusSources): BaseStats => ({
  strength: applyJobBonus(stats.strength, "Strength", bonuses),
  intelligence: applyJobBonus(stats.intelligence, "Intelligence", bonuses),
  agility: applyJobBonus(stats.agility, "Agility", bonuses),
  spirit: applyJobBonus(stats.spirit, "Spirit", bonuses),
})

export const jobBonusLabels: Record<JobBonusTarget, string> = {
  Strength: "力量",
  Intelligence: "智力",
  Agility: "敏捷",
  Spirit: "精神",
  Hit: "命中",
  Evasion: "迴避",
  PhysicalCritical: "物理暴擊",
  MagicCritical: "魔法暴擊",
  PhysicalCriticalResistance: "物理暴擊抵抗",
  MagicCriticalResistance: "魔法暴擊抵抗",
  MagicResistance: "魔法抵抗",
  StatusResistance: "異常狀態抵抗",
  PhysicalArmor: "物理護甲",
  MagicArmor: "魔法護甲",
  PhysicalCriticalDamage: "物理暴擊傷害",
  MagicCriticalDamage: "魔法暴擊傷害",
  DamageOverTime: "持續傷害",
}

export type JobBonusCell = {
  readonly label: string
  readonly text: string
  readonly positive: boolean
}

const isPercentText = ({ target, kind }: JobBonus) =>
  kind === "Percent" || target === "PhysicalCriticalDamage" || target === "MagicCriticalDamage"

// 「+10%」「+1.5%」「−10%」（U+2212）；固定值不帶 %，暴擊傷害的固定值是百分點所以帶
export const jobBonusText = (bonus: JobBonus) =>
  `${bonus.value < 0 ? "−" : "+"}${Math.abs(bonus.value)}${isPercentText(bonus) ? "%" : ""}`

// 職業詳細與建角介紹冊共用：照固定順序排
export const jobBonusCells = (bonuses: readonly JobBonus[]): JobBonusCell[] =>
  jobBonusTargets.flatMap((target) => {
    const bonus = bonuses.find((candidate) => candidate.target === target)
    if (bonus === undefined) return []
    return [{ label: jobBonusLabels[target], text: jobBonusText(bonus), positive: bonus.value > 0 }]
  })
