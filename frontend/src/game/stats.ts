import type { BaseStats, StatAllocation } from "./character"

export type { BaseStats, DerivedStats } from "./character"

// 登記證上暫留的配點：可分配 10 點，分配的四項另加 10（建角請求已不送配點）
// 登記證的能力列改成照職業顯示時（stats-seven-to-four 4.1）連同 allocatedStats、allocationStatLabels 一起刪
export const AllocationTotalPoints = 10
export const MinimumAllocation = 1
const StartingBonus = 10

export const allocatedStats = (
  allocation: StatAllocation,
): Record<keyof StatAllocation, number> => ({
  strength: allocation.strength + StartingBonus,
  intelligence: allocation.intelligence + StartingBonus,
  life: allocation.life + StartingBonus,
  agility: allocation.agility + StartingBonus,
})

export const allocationStatLabels: { key: keyof StatAllocation; label: string }[] = [
  { key: "strength", label: "力量" },
  { key: "intelligence", label: "智力" },
  { key: "life", label: "生命" },
  { key: "agility", label: "敏捷" },
]

export const baseStatLabels: { key: keyof BaseStats; label: string }[] = [
  { key: "strength", label: "力量" },
  { key: "intelligence", label: "智力" },
  { key: "agility", label: "敏捷" },
  { key: "spirit", label: "精神" },
]

export const statLabel = (stat: string) =>
  baseStatLabels.find((row) => row.key === stat)?.label ?? stat
