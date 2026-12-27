import { placedFailures, type Wearer } from "./equipmentActivity"
import type { BonusSources } from "./jobBonus"
import { equipmentContribution } from "./equipmentStats"
import { buffLabel } from "./buffs"
import { formatNumber } from "./format"
import { statLabel } from "./stats"
import {
  bonusLabels,
  bonusText,
  NoBreakSpace,
  RangeSeparator,
  requirementStats,
  type InventoryItem,
  type InventoryVo,
  type StatBonus,
} from "./inventory"

// 背包頁的詳情卡效果列、能力差值與成功提示的文字

export type EffectRow = { readonly label: string; readonly text: string }

const SecondsPerMinute = 60

const labelOf = (key: keyof StatBonus) => bonusLabels.find((row) => row.key === key)?.label ?? key

const rangeText = (rows: readonly { key: keyof StatBonus; minimum: number; maximum: number }[]) =>
  rows
    .map(
      ({ key, minimum, maximum }) =>
        `${labelOf(key)}${NoBreakSpace}+${minimum}${RangeSeparator}${maximum}`,
    )
    .join("、")

export type ConsumableDetail = Pick<
  InventoryItem,
  | "consumable"
  | "supplyHealthPoints"
  | "supplyManaPoints"
  | "bonus"
  | "elixir"
  | "amount"
  | "eggPlaceName"
>

export const consumableEffect = (item: ConsumableDetail): EffectRow | null => {
  switch (item.consumable) {
    case "Supply":
      return {
        label: "回復",
        text: [
          item.supplyHealthPoints > 0 ? `HP +${formatNumber(item.supplyHealthPoints)}` : null,
          item.supplyManaPoints > 0 ? `SP +${formatNumber(item.supplyManaPoints)}` : null,
        ]
          .filter((part) => part !== null)
          .join("、"),
      }
    case "StatPotion":
      return { label: "效果", text: bonusText(item.bonus) }
    case "Elixir":
      return item.elixir === null
        ? null
        : {
            label: "效果",
            text: `${buffLabel(item.elixir.kind)}${NoBreakSpace}×${item.elixir.multiplier}・${item.elixir.seconds / SecondsPerMinute} 分鐘`,
          }
    case "ExperienceCapsule":
      return { label: "效果", text: `經驗值 +${formatNumber(item.amount)}` }
    case "StoneBox":
      return { label: "效果", text: `打開獲得 ${item.amount} 顆魔石` }
    case "RefineBox":
      return { label: "效果", text: `打開獲得 1 顆 Lv ${item.amount} 精鍊石` }
    case "PetEgg":
      return item.eggPlaceName === null
        ? null
        : { label: "效果", text: `孵出一隻「${item.eggPlaceName}」的寵物` }
    case "BagExpansion":
      return { label: "效果", text: `背包任一分類 +${item.amount} 格` }
    case "None":
      return null
  }
}

// 魔石鑲上去的效果（背包詳情、配方卡的成品共用）
export const stoneEffect = (item: Pick<InventoryItem, "stone">): EffectRow | null => {
  const stone = item.stone
  if (stone === null) return null
  if (!stone.random || stone.minimum === null || stone.maximum === null)
    return { label: "鑲嵌效果", text: bonusText(stone.fixed) }
  const { minimum, maximum } = stone
  return {
    label: "鑲嵌效果",
    text: rangeText(
      bonusLabels
        .filter(({ key }) => minimum[key] !== 0 || maximum[key] !== 0)
        .map(({ key }) => ({ key, minimum: minimum[key], maximum: maximum[key] })),
    ),
  }
}

// 精鍊石可能帶的能力範圍
export const refineRangesText = (item: Pick<InventoryItem, "refineRanges">) =>
  rangeText(
    item.refineRanges.map((range) => ({
      key: range.stat,
      minimum: range.minimum,
      maximum: range.maximum,
    })),
  )

// 材料、勳章、鑰匙與裝備沒有效果列
export const effectRow = (item: InventoryItem): EffectRow | null => {
  switch (item.category) {
    case "Consumable":
      return consumableEffect(item)
    case "Stone":
      return stoneEffect(item)
    case "RefineStone":
      return {
        label: "精鍊",
        text: `Lv ${item.refineStoneLevel ?? 0}：${refineRangesText(item)}`,
      }
    default:
      return null
  }
}

// 職業編號對到名稱
export type JobNames = ReadonlyMap<string, string>

// 有道具限的職業還不知道名稱
export const hasUnnamedJob = (
  { bag, equipment }: Pick<InventoryVo, "bag" | "equipment">,
  jobNames: JobNames,
) =>
  [...bag.flatMap(({ items }) => items), ...equipment.map(({ item }) => item)].some(
    ({ jobId }) => jobId !== null && !jobNames.has(jobId),
  )

export type DetailRequirement = {
  readonly label: string
  readonly value: string
  readonly met: boolean
}

// 詳情卡的裝備條件：職業在前；夠不夠用換上後的判斷（裸點＋其他有效裝備再套職業補正，同後端）。
// 名稱不在 jobNames 裡（還沒讀到）時寫「—」，不寫編號；商店的商品都不限職業，不用給
export const detailRequirements = (
  item: InventoryItem,
  character: Wearer,
  inventory: Pick<InventoryVo, "equipment"> & BonusSources,
  jobNames: JobNames = new Map(),
): DetailRequirement[] => {
  const failures = placedFailures(item, character, inventory)
  return [
    ...(item.jobId === null
      ? []
      : [
          {
            label: "職業",
            value: jobNames.get(item.jobId) ?? "—",
            met: !failures.includes("job"),
          },
        ]),
    ...requirementStats
      .filter((stat) => item.requires[stat] > 0)
      .map((stat) => ({
        label: statLabel(stat),
        value: String(item.requires[stat]),
        met: !failures.includes(stat),
      })),
  ]
}

export type BonusDifference = {
  readonly key: keyof StatBonus
  readonly label: string
  readonly value: number
  readonly difference: number | null
}

// compareWith：同部位身上那件（空著為 null）；"worn" 表示看的就是身上那件，不列差值
export const bonusDifferences = (
  item: Pick<InventoryItem, "bonus" | "refineBonus" | "sockets">,
  compareWith: InventoryItem | null | "worn",
): BonusDifference[] => {
  const own = equipmentContribution(item)
  const other =
    compareWith === null || compareWith === "worn" ? null : equipmentContribution(compareWith)
  return bonusLabels
    .filter(({ key }) => own[key] !== 0 || (other !== null && other[key] !== 0))
    .map(({ key, label }) => ({
      key,
      label,
      value: own[key],
      difference: compareWith === "worn" ? null : own[key] - (other?.[key] ?? 0),
    }))
}
