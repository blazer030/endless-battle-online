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
