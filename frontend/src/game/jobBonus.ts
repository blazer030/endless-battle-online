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

// 調整能力與戰鬥值用的補正來源：目前職業的補正（背包回應的 jobBonuses）
export type BonusSources = { readonly jobBonuses: readonly JobBonus[] }

// 同後端 JobBonusRules.Apply：百分比見 applyPercent、.5 遠離零進位，固定值直接加；
// 能力與戰鬥值低於 0 當 0（有沒有那一項補正都一樣），護甲可以是負的
export const applyJobBonus = (
  value: number,
  target: JobBonusTarget,
  { jobBonuses }: BonusSources,
): number => {
  const bonus = jobBonuses.find((candidate) => candidate.target === target)
  const adjusted =
    bonus === undefined
      ? value
      : bonus.kind === "Percent"
        ? applyPercent(value, bonus.value)
        : value + bonus.value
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
}

export type JobBonusCell = {
  readonly label: string
  readonly text: string
  readonly positive: boolean
}

// 「+10%」「−10%」（U+2212）、固定值不帶 %
export const jobBonusText = (bonus: JobBonus) =>
  `${bonus.value < 0 ? "−" : "+"}${Math.abs(bonus.value)}${bonus.kind === "Percent" ? "%" : ""}`

// 職業詳細與建角介紹冊共用：照固定順序排
export const jobBonusCells = (bonuses: readonly JobBonus[]): JobBonusCell[] =>
  jobBonusTargets.flatMap((target) => {
    const bonus = bonuses.find((candidate) => candidate.target === target)
    if (bonus === undefined) return []
    return [{ label: jobBonusLabels[target], text: jobBonusText(bonus), positive: bonus.value > 0 }]
  })
