import { formatNumber, formatSigned } from "./format"
import {
  bonusLabels,
  RangeSeparator,
  type ItemStone,
  type RefineRange,
  type StatBonus,
} from "./inventory"

// 列與資料卡上的小標籤
export type ForgeTag =
  | {
      readonly kind: "stat"
      readonly name: string
      readonly value: string
      readonly negative: boolean
    }
  // note 是沒有底色的一句話，例如不能再做的原因
  | { readonly kind: "text" | "note"; readonly text: string }

export const textTag = (text: string): ForgeTag => ({ kind: "text", text })
export const noteTag = (text: string): ForgeTag => ({ kind: "note", text })

export const bonusTags = (bonus: StatBonus): ForgeTag[] =>
  bonusLabels
    .filter(({ key }) => bonus[key] !== 0)
    .map(({ key, label }) => ({
      kind: "stat",
      name: label,
      value: formatSigned(bonus[key]),
      negative: bonus[key] < 0,
    }))

const rangeTag = (name: string, minimum: number, maximum: number): ForgeTag => ({
  kind: "stat",
  name,
  value:
    minimum === maximum
      ? formatSigned(minimum)
      : `${formatSigned(minimum)}${RangeSeparator}${formatNumber(maximum)}`,
  negative: maximum < 0,
})

// 精鍊石可能帶的能力範圍，照給的順序
export const rangeTags = (ranges: readonly RefineRange[]): ForgeTag[] =>
  ranges.map(({ stat, minimum, maximum }) =>
    rangeTag(bonusLabels.find(({ key }) => key === stat)?.label ?? stat, minimum, maximum),
  )

// 魔石鑲上去的效果；隨機的寫範圍
export const stoneTags = (stone: ItemStone | null): ForgeTag[] => {
  if (stone === null) return []
  const { random, fixed, minimum, maximum } = stone
  if (!random || minimum === null || maximum === null) return bonusTags(fixed)
  return bonusLabels
    .filter(({ key }) => minimum[key] !== 0 || maximum[key] !== 0)
    .map(({ key, label }) => rangeTag(label, minimum[key], maximum[key]))
}
