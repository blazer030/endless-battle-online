import {
  bagItems,
  bagSlotsOf,
  bonusLabels,
  categoryLabel,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
  type StatBonus,
} from "./inventory"
import { MaxHoles } from "./forge"

// 鐵舖的規則：清單、單件頁、確認與結果共用

// 拆下的魔石回到背包的機率
export const RecoverPercent = 24

// 成功率低於這個數字時卡上改用警示色
export const LowRatePercent = 50

// 精鍊到 +level 的成功率
export const refineSuccessPercent = (level: number) => 101 - 10 * level

// 同種道具分好幾格時合成一列：持有數加總、送出用第一格
type StackRow = { readonly first: InventoryItem; readonly owned: number }
export const stackRows = (items: readonly InventoryItem[]): StackRow[] => {
  const rows = new Map<string, StackRow>()
  for (const item of items) {
    const row = rows.get(item.itemId)
    rows.set(item.itemId, { first: row?.first ?? item, owned: (row?.owned ?? 0) + item.quantity })
  }
  return [...rows.values()]
}

// 精鍊卡、鑲嵌卡的標頭：道具名（精鍊過的加 +N）、部位與是否穿在身上
export const equipmentHeading = (item: InventoryItem, worn: boolean) => ({
  title: item.refineLevel > 0 ? `${item.name} +${item.refineLevel}` : item.name,
  subtitle: `${categoryLabel(item.category)}${worn ? "・裝備中" : ""}`,
})

export const refineStonesOfLevel = (inventory: InventoryVo, level: number) =>
  bagSlotsOf(inventory, "RefineStone").items.filter((stone) => stone.refineStoneLevel === level)

export const LevelSuffix = /LV(\d+)$/

// 同一種精鍊石不分等級的名稱（白精鍊石LV2 → 白精鍊石）
export const stoneSeries = (name: string) => name.replace(LevelSuffix, "")

// 格子、卡片共用：照孔位，每個孔鑲的魔石道具，空孔是 null
export const holeStones = (item: InventoryItem): (string | null)[] =>
  Array.from(
    { length: Math.min(item.holes, MaxHoles) },
    (_, index) => item.sockets.find((socket) => socket.hole === index + 1)?.stoneId ?? null,
  )

// 這件已經有同一種魔石：有種類的比種類（不論等級），沒有種類的比道具
export const holdsSameStone = (item: InventoryItem, stone: InventoryItem) => {
  const kind = stone.stone?.kind ?? null
  return item.sockets.some((socket) =>
    kind === null ? socket.stoneId === stone.itemId : socket.kind === kind,
  )
}

// 身上或背包
export const findForgeItem = (inventory: InventoryVo, inventoryId: number) =>
  inventory.equipment.find(({ item }) => item.inventoryId === inventoryId)?.item ??
  bagItems(inventory).find((item) => item.inventoryId === inventoryId) ??
  null

export const bonusDifference = (before: StatBonus, after: StatBonus): StatBonus =>
  Object.fromEntries(bonusLabels.map(({ key }) => [key, after[key] - before[key]])) as StatBonus

export type EquipmentList = "refine" | "socket"
// 飾品精鍊上限是 0，精鍊那一頁不列
const equipmentCategories: readonly ItemCategory[] = [
  "Weapon",
  "Head",
  "Body",
  "Hand",
  "Foot",
  "Accessory",
]
export const categoriesOf = (list: EquipmentList) =>
  list === "refine"
    ? equipmentCategories.filter((category) => category !== "Accessory")
    : equipmentCategories
