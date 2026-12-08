import type { components } from "../../api/schema"

export type JobBonusTarget = components["schemas"]["JobBonusTarget"]
export type JobBonusKind = components["schemas"]["JobBonusKind"]

// 補正可以加在的項目與方式，順序同後端 JobBonusTarget
export const jobBonusTargets: readonly { value: JobBonusTarget; label: string }[] = [
  { value: "Strength", label: "力量" },
  { value: "Intelligence", label: "智力" },
  { value: "Agility", label: "敏捷" },
  { value: "Spirit", label: "精神" },
  { value: "Hit", label: "命中" },
  { value: "Evasion", label: "迴避" },
  { value: "PhysicalCritical", label: "物理暴擊" },
  { value: "MagicCritical", label: "魔法暴擊" },
  { value: "PhysicalCriticalResistance", label: "物理暴擊抵抗" },
  { value: "MagicCriticalResistance", label: "魔法暴擊抵抗" },
  { value: "MagicResistance", label: "魔法抵抗" },
  { value: "StatusResistance", label: "異常狀態抵抗" },
  { value: "PhysicalArmor", label: "物理護甲" },
  { value: "MagicArmor", label: "魔法護甲" },
]

export const jobBonusKinds: readonly { value: JobBonusKind; label: string }[] = [
  { value: "Percent", label: "百分比" },
  { value: "Flat", label: "固定值" },
]

// 百分比最低 -100（同後端 JobBonus.MinimumPercent）
export const minimumBonusPercent = -100
