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

// 同後端 JobBonusRules.Apply：百分比乘 (1＋值÷100) 後 .5 遠離零進位，固定值直接加；有補正時低於 0 當 0
export const applyJobBonus = (
  value: number,
  target: JobBonusTarget,
  bonuses: readonly JobBonus[],
): number => {
  const bonus = bonuses.find((candidate) => candidate.target === target)
  if (bonus === undefined) return value
  const adjusted =
    bonus.kind === "Percent"
      ? roundLikeServer((value * (100 + bonus.value)) / 100)
      : value + bonus.value
  return Math.max(0, adjusted)
}

export const adjustedStats = (stats: BaseStats, bonuses: readonly JobBonus[]): BaseStats => ({
  strength: applyJobBonus(stats.strength, "Strength", bonuses),
  intelligence: applyJobBonus(stats.intelligence, "Intelligence", bonuses),
  agility: applyJobBonus(stats.agility, "Agility", bonuses),
  spirit: applyJobBonus(stats.spirit, "Spirit", bonuses),
})

const jobBonusLabels: Record<JobBonusTarget, string> = {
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

// 職業詳細與建角介紹冊共用：照固定順序排，「+10%」「−10%」（U+2212）、固定值不帶 %
export const jobBonusCells = (bonuses: readonly JobBonus[]): JobBonusCell[] =>
  jobBonusTargets.flatMap((target) => {
    const bonus = bonuses.find((candidate) => candidate.target === target)
    if (bonus === undefined) return []
    const sign = bonus.value < 0 ? "−" : "+"
    const unit = bonus.kind === "Percent" ? "%" : ""
    return [
      {
        label: jobBonusLabels[target],
        text: `${sign}${Math.abs(bonus.value)}${unit}`,
        positive: bonus.value > 0,
      },
    ]
  })
