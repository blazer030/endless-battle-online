import { combineBonus, zeroBonus } from "./equipmentStats"
import { countInBag, DrillSuccessPercent, MaxHoles, type RefineStoneSource } from "./forge"
import {
  equipmentHeading,
  holdsSameStone,
  holeStones,
  LowRatePercent,
  refineStonesOfLevel,
  refineSuccessPercent,
  stackRows,
  type EquipmentList,
} from "./forgeRules"
import { bonusTags, rangeTags, stoneTags, type ForgeTag } from "./forgeTags"
import {
  bagSlotsOf,
  ForgeTools,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
} from "./inventory"

// 精鍊與鑲嵌：裝備清單的列、精鍊頁、鑲嵌頁與孔的魔石頁（規格 forge-screen）

export type EquipmentRow = {
  readonly item: InventoryItem
  readonly title: string
  readonly status: "裝備中" | "失效" | null
  readonly side: string
  readonly tags: readonly ForgeTag[]
  readonly dimmed: boolean
  readonly unmet: boolean
}

export const isAtRefineMaximum = (item: InventoryItem) => item.refineLevel >= item.refineMax

const sideOf = (item: InventoryItem, list: EquipmentList) => {
  if (list === "refine")
    return isAtRefineMaximum(item)
      ? { side: "已達上限", dimmed: true }
      : { side: `上限 +${item.refineMax}`, dimmed: false }
  return item.holes === 0
    ? { side: "無孔", dimmed: true }
    : { side: `孔 ${item.sockets.length}/${item.holes}`, dimmed: false }
}

export const equipmentRow = (
  item: InventoryItem,
  list: EquipmentList,
  inventory: InventoryVo,
): EquipmentRow => {
  const worn = inventory.equipment.find((entry) => entry.item.inventoryId === item.inventoryId)
  const inactive = worn !== undefined && !worn.active
  return {
    item,
    title: equipmentHeading(item, false).title,
    status: worn === undefined ? null : inactive ? "失效" : "裝備中",
    ...sideOf(item, list),
    tags: bonusTags(
      list === "refine"
        ? item.refineBonus
        : item.sockets.reduce((sum, socket) => combineBonus(sum, socket.rolled, 1), zeroBonus),
    ),
    unmet: inactive,
  }
}

export const equipmentRows = (
  inventory: InventoryVo,
  list: EquipmentList,
  category: ItemCategory,
) => ({
  worn: inventory.equipment
    .filter(({ item }) => item.category === category)
    .map(({ item }) => equipmentRow(item, list, inventory)),
  bag: bagSlotsOf(inventory, category).items.map((item) => equipmentRow(item, list, inventory)),
})

type Heading = {
  readonly title: string
  readonly note?: string
  readonly warning?: boolean
  readonly empty?: string
}

type StoneRow = {
  readonly itemId: string
  readonly name: string
  readonly side: string
  readonly tags: readonly ForgeTag[]
}

export const noStoneText = (level: number) => `背包裡沒有 Lv ${level} 精鍊石`

export const refinePage = (
  item: InventoryItem,
  inventory: InventoryVo,
  catalogue: readonly RefineStoneSource[],
): {
  heading: Heading
  stones: readonly StoneRow[]
  // 背包沒有這一級時，這一級的精鍊石全部與去哪裡拿
  catalogue: readonly RefineStoneSource[]
} => {
  if (isAtRefineMaximum(item))
    return { heading: { title: `已達上限 +${item.refineMax}` }, stones: [], catalogue: [] }
  const level = item.refineLevel + 1
  const percent = refineSuccessPercent(level)
  const heading = {
    title: `Lv ${level} 精鍊石`,
    note: `成功率 ${percent}%`,
    warning: percent < LowRatePercent,
  }
  const stones = stackRows(refineStonesOfLevel(inventory, level)).map(({ first, owned }) => ({
    itemId: first.itemId,
    name: first.name,
    side: `持有 ${owned}`,
    tags: rangeTags(first.refineRanges),
  }))
  return stones.length > 0
    ? { heading, stones, catalogue: [] }
    : {
        heading: { ...heading, empty: noStoneText(level) },
        stones,
        catalogue: catalogue.filter((stone) => stone.level === level),
      }
}

export type HoleRow = {
  readonly hole: number
  readonly stoneId: string | null
  readonly name: string
  readonly side: "拆下" | "鑲嵌"
  readonly tags: readonly ForgeTag[]
}

export const socketPage = (
  item: InventoryItem,
  inventory: InventoryVo,
): {
  heading: Heading
  holes: readonly HoleRow[]
  // 孔滿了就沒有鑽孔
  drill: { readonly text: string; readonly reason?: string } | null
} => ({
  heading: {
    title: "孔",
    note: `${item.holes} / ${MaxHoles}`,
    empty: item.holes === 0 ? "沒有孔" : undefined,
  },
  holes: holeStones(item).map((stoneId, index): HoleRow => {
    const hole = index + 1
    const socket = item.sockets.find((entry) => entry.hole === hole)
    return socket === undefined
      ? { hole, stoneId, name: "空孔", side: "鑲嵌", tags: [] }
      : { hole, stoneId, name: socket.stoneName, side: "拆下", tags: bonusTags(socket.rolled) }
  }),
  drill:
    item.holes >= MaxHoles
      ? null
      : {
          text: `成功率 ${DrillSuccessPercent}%`,
          ...(countInBag(inventory, ForgeTools.holeDriller) === 0 ? { reason: "沒有打孔石" } : {}),
        },
})

export const holePage = (
  item: InventoryItem,
  hole: number,
  inventory: InventoryVo,
): { heading: Heading; stones: readonly (StoneRow & { readonly duplicate: boolean })[] } => {
  const stones = stackRows(bagSlotsOf(inventory, "Stone").items).map(({ first, owned }) => ({
    itemId: first.itemId,
    name: first.name,
    side: `持有 ${owned}`,
    tags: stoneTags(first.stone),
    duplicate: holdsSameStone(item, first),
  }))
  return {
    heading: {
      title: `第 ${hole} 孔`,
      empty: stones.length === 0 ? "背包裡沒有魔石" : undefined,
    },
    stones,
  }
}
