// 模擬戰鬥舞台外兩側：一方的能力與狀態
import type { BattleStatus, CombatRatings, SideSnapshot, SimulatedSide } from "./battleSimulation"
import { formatNumber } from "./format"
import { baseStatLabels } from "./stats"

const ElementNames = ["無", "地", "水", "火", "木", "風", "毒"] as const

// entry 只在跟進場時不同時有
export type RatingView = {
  readonly value: string
  readonly entry: string | null
  readonly change: "lower" | "higher" | null
}

export type StatusView = Pick<BattleStatus, "skillId" | "skillName" | "kind" | "added"> & {
  readonly left: string
  readonly effects: readonly string[]
}

export type SideView = {
  readonly name: string
  readonly level: number
  readonly element: string
  readonly stats: readonly { readonly label: string; readonly value: string }[]
  // 物理、魔法並排的五項
  readonly pairs: readonly {
    readonly label: string
    readonly physical: RatingView
    readonly magic: RatingView
  }[]
  readonly singles: readonly { readonly label: string; readonly rating: RatingView }[]
  readonly statuses: readonly StatusView[]
}

type RatingKey = keyof CombatRatings

const pairRows: readonly {
  label: string
  physical: RatingKey
  magic: RatingKey
  percent?: boolean
}[] = [
  { label: "傷害", physical: "physicalDamage", magic: "magicDamage" },
  { label: "護甲", physical: "physicalArmor", magic: "magicArmor" },
  { label: "暴擊", physical: "physicalCritical", magic: "magicCritical" },
  { label: "暴擊抵抗", physical: "physicalCriticalResistance", magic: "magicCriticalResistance" },
  {
    label: "暴擊傷害",
    physical: "physicalCriticalDamage",
    magic: "magicCriticalDamage",
    percent: true,
  },
]

const singleRows: readonly { label: string; key: RatingKey; percent?: boolean }[] = [
  { label: "命中", key: "hit" },
  { label: "迴避", key: "evasion" },
  { label: "魔法抵抗", key: "magicResistance" },
  { label: "異常狀態抵抗", key: "statusResistance" },
  { label: "護甲穿透", key: "armorPenetration" },
  { label: "穩定度", key: "stability", percent: true },
]

const statusLeft = ({ remainingRounds, untilNextHit }: BattleStatus) => {
  if (untilNextHit) return "到下一擊"
  if (remainingRounds === null) return "常駐"
  return remainingRounds <= 1 ? "這回合" : `剩 ${remainingRounds} 回合`
}

// 疊層的層數接在第一個效果後面
const statusEffects = ({ effects, stacks }: BattleStatus) =>
  effects.map((effect, index) =>
    stacks !== null && index === 0 ? `${effect}（${stacks} 層）` : effect,
  )

export const sideView = (side: SimulatedSide, snapshot: SideSnapshot): SideView => {
  const rating = (key: RatingKey, percent = false): RatingView => {
    const text = (value: number | null) =>
      value === null ? "—" : `${formatNumber(value)}${percent ? "%" : ""}`
    const [entry, value] = [side.entryRatings[key], snapshot.ratings[key]]
    if (entry === value) return { value: text(value), entry: null, change: null }
    return {
      value: text(value),
      entry: text(entry),
      change: (value ?? 0) < (entry ?? 0) ? "lower" : "higher",
    }
  }
  return {
    name: side.name,
    level: side.level,
    element: ElementNames.at(snapshot.defenceElement) ?? ElementNames[0],
    stats: baseStatLabels.map(({ key, label }) => ({ label, value: formatNumber(side[key]) })),
    pairs: pairRows.map(({ label, physical, magic, percent }) => ({
      label,
      physical: rating(physical, percent),
      magic: rating(magic, percent),
    })),
    singles: singleRows.map(({ label, key, percent }) => ({ label, rating: rating(key, percent) })),
    statuses: snapshot.statuses.map((status) => ({
      skillId: status.skillId,
      skillName: status.skillName,
      kind: status.kind,
      added: status.added,
      left: statusLeft(status),
      effects: statusEffects(status),
    })),
  }
}
