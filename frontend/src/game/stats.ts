import type { BaseStats } from "./character"

export type { BaseStats, DerivedStats } from "./character"

export const baseStatLabels: { key: keyof BaseStats; label: string }[] = [
  { key: "strength", label: "力量" },
  { key: "intelligence", label: "智力" },
  { key: "agility", label: "敏捷" },
  { key: "spirit", label: "精神" },
]

export const statLabel = (stat: string) =>
  baseStatLabels.find((row) => row.key === stat)?.label ?? stat
