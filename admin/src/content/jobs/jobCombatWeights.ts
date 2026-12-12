import type { ContentStatKey } from "../shared/stats"

// 戰鬥能力權重的十個鍵，順序同後端 CombatWeights.Keys
export const combatWeightRows = [
  { key: "hit", label: "命中" },
  { key: "evasion", label: "迴避" },
  { key: "physicalCritical", label: "物理暴擊" },
  { key: "magicCritical", label: "魔法暴擊" },
  { key: "physicalCriticalResistance", label: "物理暴擊抵抗" },
  { key: "magicCriticalResistance", label: "魔法暴擊抵抗" },
  { key: "magicResistance", label: "魔法抵抗" },
  { key: "statusResistance", label: "異常狀態抵抗" },
  { key: "physicalArmor", label: "物理護甲" },
  { key: "magicArmor", label: "魔法護甲" },
] as const

export type CombatWeightKey = (typeof combatWeightRows)[number]["key"]

export type StatWeightsVo = Readonly<Record<ContentStatKey, number>>

export type JobCombatWeightsVo = Readonly<Record<CombatWeightKey, StatWeightsVo>>

export type JobCriticalDamageVo = { readonly physical: number; readonly magic: number }

const only = (stat: ContentStatKey, weight: number): StatWeightsVo => ({
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  [stat]: weight,
})

const none: StatWeightsVo = { strength: 0, intelligence: 0, agility: 0, spirit: 0 }

// 新職業的權重（同後端 CombatWeights.Default）：命中、迴避、物理暴擊＝敏捷 1，物理暴擊抵抗＝力量 1，魔法暴擊＝智力 1，
// 其他三個戰鬥值＝精神 1，兩種護甲 0（存檔前要填）
export const newJobCombatWeights: JobCombatWeightsVo = {
  hit: only("agility", 1),
  evasion: only("agility", 1),
  physicalCritical: only("agility", 1),
  magicCritical: only("intelligence", 1),
  physicalCriticalResistance: only("strength", 1),
  magicCriticalResistance: only("spirit", 1),
  magicResistance: only("spirit", 1),
  statusResistance: only("spirit", 1),
  physicalArmor: none,
  magicArmor: none,
}

export const newJobCriticalDamage: JobCriticalDamageVo = { physical: 150, magic: 130 }

// 兩種護甲只能用的能力（同後端 CombatWeights.FindProblem）；其他欄位停用、維持 0
export const allowedArmorStats: Partial<Record<CombatWeightKey, readonly ContentStatKey[]>> = {
  physicalArmor: ["strength", "agility"],
  magicArmor: ["intelligence", "spirit"],
}

export const isAllowedWeight = (key: CombatWeightKey, stat: ContentStatKey) =>
  allowedArmorStats[key]?.includes(stat) ?? true

export const maximumCombatWeight = 5
export const minimumCriticalDamage = 100
export const maximumCriticalDamage = 300
