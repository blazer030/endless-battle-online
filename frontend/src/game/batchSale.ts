import {
  bagItems,
  clampQuantity,
  isEquipment,
  sellPrice,
  type InventoryItem,
  type InventoryVo,
} from "./inventory"

// 背包批次賣出的選取：背包編號 → 要賣的數量；點一疊就是整疊，數量在確認視窗調
export type BatchSelection = ReadonlyMap<number, number>
export type SaleRow = {
  readonly item: InventoryItem
  readonly quantity: number
  readonly money: number
}
type Bag = Pick<InventoryVo, "bag">

export const noSelection: BatchSelection = new Map()

// 勳章伺服器不收；售價 0 的只是不讓它混進批次，單件照樣能賣
export const isBatchSellable = (item: Pick<InventoryItem, "category" | "price" | "locked">) =>
  item.category !== "Medal" && item.price > 0 && !item.locked

const withQuantity = (selection: BatchSelection, inventoryId: number, quantity: number) =>
  new Map(selection).set(inventoryId, quantity)

export const toggleCell = (selection: BatchSelection, item: InventoryItem): BatchSelection => {
  if (!isBatchSellable(item)) return selection
  if (!selection.has(item.inventoryId))
    return withQuantity(selection, item.inventoryId, item.quantity)
  const next = new Map(selection)
  next.delete(item.inventoryId)
  return next
}

// 「全選」會選到的：強化過的裝備要自己點
export const selectableTargets = (items: readonly InventoryItem[]) =>
  items.filter((item) => isBatchSellable(item) && !item.enhanced)

export const isEveryTargetSelected = (
  selection: BatchSelection,
  items: readonly InventoryItem[],
) => {
  const targets = selectableTargets(items)
  return targets.length > 0 && targets.every((item) => selection.has(item.inventoryId))
}

// 「全選／全不選」：items 是目前分類的道具，其他分類的選取不動
export const toggleAll = (
  selection: BatchSelection,
  items: readonly InventoryItem[],
): BatchSelection => {
  const next = new Map(selection)
  if (isEveryTargetSelected(selection, items))
    items.forEach((item) => next.delete(item.inventoryId))
  else selectableTargets(items).forEach((item) => next.set(item.inventoryId, item.quantity))
  return next
}

export const selectedCellCount = (selection: BatchSelection, items: readonly InventoryItem[]) =>
  items.filter((item) => isBatchSellable(item) && selection.has(item.inventoryId)).length

// 確認視窗的列：強化過的在前，其餘照背包順序
export const saleRows = (selection: BatchSelection, inventory: Bag): SaleRow[] =>
  bagItems(inventory)
    .flatMap((item) => {
      const selected = selection.get(item.inventoryId)
      if (selected === undefined || !isBatchSellable(item)) return []
      const quantity = clampQuantity(selected, item.quantity)
      return [{ item, quantity, money: sellPrice(item.price, quantity) }]
    })
    .sort((left, right) => Number(right.item.enhanced) - Number(left.item.enhanced))

// 金額逐筆取整再相加，和後端一致
export const batchTotals = (rows: readonly SaleRow[]) => ({
  quantity: rows.reduce((total, row) => total + row.quantity, 0),
  money: rows.reduce((total, row) => total + row.money, 0),
})

export const setSaleQuantity = (
  selection: BatchSelection,
  item: InventoryItem,
  quantity: number,
): BatchSelection =>
  isBatchSellable(item)
    ? withQuantity(selection, item.inventoryId, clampQuantity(quantity, item.quantity))
    : selection

export const hasQuantityControl = (item: Pick<InventoryItem, "category" | "quantity">) =>
  !isEquipment(item.category) && item.quantity > 1

// 重讀背包之後只保留仍可賣的列與現有數量，之後解鎖或補貨也不自動選回來
export const reconcileSelection = (selection: BatchSelection, inventory: Bag): BatchSelection =>
  new Map(saleRows(selection, inventory).map(({ item, quantity }) => [item.inventoryId, quantity]))

export const batchSales = (rows: readonly SaleRow[]) =>
  rows.map(({ item, quantity }) => ({ inventoryId: item.inventoryId, quantity }))
