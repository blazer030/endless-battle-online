import { placedFailures, type Wearer } from "./equipmentActivity"
import type { BonusSources } from "./jobBonus"
import { equipmentContribution } from "./equipmentStats"
import { buffLabel, durationMinutes } from "./buffs"
import { formatNumber } from "./format"
import { statLabel } from "./stats"
import {
  bonusLabels,
  bonusText,
  NoBreakSpace,
  RangeSeparator,
  categoryLabel,
  itemUseResultLines,
  type EquipmentRequirement,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
  type ItemUseVo,
  type StatBonus,
} from "./inventory"

// 背包頁的詳情卡效果列、能力差值與成功提示的文字

export type EffectRow = { readonly label: string; readonly text: string }

const SecondsPerMinute = 60
const SecondsPerHour = 3600

const labelOf = (key: keyof StatBonus) => bonusLabels.find((row) => row.key === key)?.label ?? key

const rangeText = (rows: readonly { key: keyof StatBonus; minimum: number; maximum: number }[]) =>
  rows
    .map(
      ({ key, minimum, maximum }) =>
        `${labelOf(key)}${NoBreakSpace}+${minimum}${RangeSeparator}${maximum}`,
    )
    .join("、")

const durationText = (seconds: number) =>
  seconds % SecondsPerHour === 0
    ? `${seconds / SecondsPerHour} 小時`
    : `${Math.round(seconds / SecondsPerMinute)} 分鐘`

const consumableEffect = (item: InventoryItem): EffectRow | null => {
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
    case "ProficiencyBook":
      return { label: "效果", text: `技能點 +${formatNumber(item.amount)}` }
    case "StoneBox":
      return { label: "效果", text: `打開獲得 ${item.amount} 顆魔石` }
    case "RefineBox":
      return { label: "效果", text: `打開獲得 1 顆 Lv ${item.amount} 精鍊石` }
    case "PetEgg":
      return { label: "效果", text: `孵出一隻寵物・能力 ×${item.amount}` }
    case "Capture":
      return { label: "效果", text: `捕捉寵物・能力 ×${item.amount}` }
    case "BagExpansion":
      return { label: "效果", text: `背包任一分類 +${item.amount} 格` }
    case "None":
      return null
  }
}

const stoneEffect = (item: InventoryItem): EffectRow | null => {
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

// 材料、勳章與裝備沒有效果列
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
    case "Key":
      return item.key === null
        ? null
        : {
            label: "效果",
            text: `進入 ${item.key.placeName} 停留 ${durationText(item.key.seconds)}`,
          }
    default:
      return null
  }
}

export type DetailRequirement = {
  readonly label: string
  readonly value: string
  readonly met: boolean
}

const requirementOrder: (keyof EquipmentRequirement)[] = [
  "strength",
  "intelligence",
  "agility",
  "spirit",
]

// 詳情卡的裝備條件：職業在前；夠不夠用換上後的判斷（裸點＋其他有效裝備再套職業補正，同後端）；
// 內容沒有道具限職業，職業先顯示編號
export const detailRequirements = (
  item: InventoryItem,
  character: Wearer,
  inventory: Pick<InventoryVo, "equipment"> & BonusSources,
): DetailRequirement[] => {
  const failures = placedFailures(item, character, inventory)
  return [
    ...(item.jobId === null
      ? []
      : [{ label: "職業", value: item.jobId, met: !failures.includes("job") }]),
    ...requirementOrder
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
  item: InventoryItem,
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

export type Notice =
  | {
      readonly kind: "use"
      readonly item: InventoryItem
      readonly result: Pick<
        ItemUseVo,
        "obtained" | "petName" | "skillPoints" | "levelsGained" | "buff"
      >
      readonly now: Date
    }
  | { readonly kind: "supply"; readonly item: InventoryItem; readonly quantity: number }
  | { readonly kind: "equip" | "unequip"; readonly item: InventoryItem }
  | {
      readonly kind: "sell"
      readonly item: InventoryItem
      readonly quantity: number
      readonly money: number
    }
  | {
      readonly kind: "expand"
      readonly category: ItemCategory
      readonly added: number
      readonly capacity: number
    }

const noticeForUse = (notice: Extract<Notice, { kind: "use" }>) => {
  const { item, result, now } = notice
  if (result.buff !== null)
    return `${item.name} 生效：${buffLabel(result.buff.kind)} ×${result.buff.multiplier}，持續 ${durationMinutes(result.buff.endsAt, now)} 分鐘`
  const lines = [
    ...(result.obtained.length > 0
      ? [`獲得 ${result.obtained.map((item) => item.name).join("、")}`]
      : []),
    ...itemUseResultLines(item, { ...result, obtained: [] }, now),
  ]
  return lines.length === 0 ? `使用了 ${item.name}` : `使用了 ${item.name}：${lines.join("，")}`
}

export const noticeText = (notice: Notice): string => {
  switch (notice.kind) {
    case "use":
      return noticeForUse(notice)
    case "supply":
      return `${notice.item.name} ×${notice.quantity} 放進補給欄`
    case "equip":
      return `已裝備 ${notice.item.name}`
    case "unequip":
      return `已卸下 ${notice.item.name}`
    case "sell":
      return `賣出 ${notice.item.name}${notice.quantity > 1 ? ` ×${notice.quantity}` : ""}，獲得 ${formatNumber(notice.money)} 金錢`
    case "expand":
      return `${categoryLabel(notice.category)}欄 +${notice.added} 格，共 ${notice.capacity} 格`
  }
}
