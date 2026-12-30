import { expect, test } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import {
  batchSales,
  batchTotals,
  hasQuantityControl,
  isBatchSellable,
  isEveryTargetSelected,
  noSelection,
  reconcileSelection,
  saleRows,
  selectableTargets,
  selectedCellCount,
  setSaleQuantity,
  toggleAll,
  toggleCell,
  type BatchSelection,
} from "./batchSale"
import type { InventoryItem } from "./inventory"

const woodenSword = makeItem({ inventoryId: 1, name: "木劍", price: 15 })
const woodenBow = makeItem({ inventoryId: 2, name: "木弓", price: 15 })
const steelSword = makeItem({
  inventoryId: 3,
  name: "鋼劍",
  price: 400,
  refineLevel: 2,
  enhanced: true,
})
const potions = makeItem({
  inventoryId: 4,
  name: "小補給藥劑",
  category: "Consumable",
  consumable: "Supply",
  quantity: 23,
  price: 20,
})
const medal = makeItem({ inventoryId: 5, name: "大陸勳章", category: "Medal", price: 10 })
const worthless = makeItem({ inventoryId: 6, name: "碎布", category: "Material", price: 0 })

const weapons = [woodenSword, woodenBow, steelSword]
const inventory = makeInventory([...weapons, potions, medal, worthless])
const select = (...items: InventoryItem[]) => items.reduce<BatchSelection>(toggleCell, noSelection)
const totalsOf = (selection: BatchSelection) => batchTotals(saleRows(selection, inventory))
const names = (selection: BatchSelection) =>
  saleRows(selection, inventory).map((row) => row.item.name)

// 規格 bag-screen「Selecting cells across categories」
test("ToggleCell_AStackIsSelectedWhole", () => {
  expect(totalsOf(select(woodenSword, potions))).toEqual({ quantity: 24, money: 237 })
})

// 規格 bag-screen「Pressing a selected cell again」
test("ToggleCell_ASelectedCellIsDropped", () => {
  expect(totalsOf(select(woodenSword, potions, woodenSword))).toEqual({ quantity: 23, money: 230 })
})

// 金額逐筆取整再相加：7＋7，不是 floor(15)＝15
test("BatchTotals_MoneyIsFlooredPerRow", () => {
  expect(totalsOf(select(woodenSword, woodenBow))).toEqual({ quantity: 2, money: 14 })
})

test("IsBatchSellable_MedalsAndPriceZeroCannotBeSelected", () => {
  expect([woodenSword, steelSword, potions, medal, worthless].map(isBatchSellable)).toEqual([
    true,
    true,
    true,
    false,
    false,
  ])
})

// 規格 bag-screen「Select all skips enhanced equipment」
test("ToggleAll_SkipsEnhancedEquipment", () => {
  const selection = toggleAll(noSelection, weapons)

  expect(selectableTargets(weapons)).toEqual([woodenSword, woodenBow])
  expect(names(selection)).toEqual(["木劍", "木弓"])
  expect(isEveryTargetSelected(selection, weapons)).toBe(true)
  expect(isEveryTargetSelected(select(woodenSword), weapons)).toBe(false)
})

// 沒有可選的分類不算「已全選」
test("IsEveryTargetSelected_NoTargetsIsNotAllSelected", () => {
  expect(isEveryTargetSelected(select(steelSword), [steelSword])).toBe(false)
  expect(isEveryTargetSelected(noSelection, [medal])).toBe(false)
})

// 規格 bag-screen「Deselect all clears only the current category」；自己點的強化裝備也算這一類的選取
test("ToggleAll_DeselectClearsOnlyTheGivenCategory", () => {
  const selection = toggleAll(select(woodenSword, woodenBow, steelSword, potions), weapons)

  expect(names(selection)).toEqual(["小補給藥劑"])
  expect(totalsOf(selection).quantity).toBe(23)
})

test("SelectedCellCount_CountsCellsNotQuantity", () => {
  const selection = select(woodenSword, potions)

  expect(selectedCellCount(selection, weapons)).toBe(1)
  expect(selectedCellCount(selection, [potions])).toBe(1)
  expect(selectedCellCount(selection, [medal])).toBe(0)
})

// 規格 bag-screen「Confirming a batch」
test("SaleRows_EnhancedFirstThenBagOrder", () => {
  const selection = select(potions, woodenSword, steelSword)

  expect(
    saleRows(selection, inventory).map(({ item, quantity, money }) => [item.name, quantity, money]),
  ).toEqual([
    ["鋼劍", 1, 200],
    ["木劍", 1, 7],
    ["小補給藥劑", 23, 230],
  ])
  expect(totalsOf(selection)).toEqual({ quantity: 25, money: 437 })
})

// 規格 bag-screen「Lowering a stack in the dialog」
test("SetSaleQuantity_StaysBetweenOneAndTheStack", () => {
  const selection = select(potions, woodenSword, steelSword)
  const lowered = setSaleQuantity(selection, potions, 10)

  expect(totalsOf(lowered)).toEqual({ quantity: 12, money: 307 })
  expect(batchSales(saleRows(lowered, inventory))).toEqual([
    { inventoryId: 3, quantity: 1 },
    { inventoryId: 1, quantity: 1 },
    { inventoryId: 4, quantity: 10 },
  ])
  expect(setSaleQuantity(selection, potions, 0).get(4)).toBe(1)
  expect(setSaleQuantity(selection, potions, 24).get(4)).toBe(23)
})

test("HasQuantityControl_OnlyStacksOfMoreThanOne", () => {
  expect(hasQuantityControl(potions)).toBe(true)
  expect(hasQuantityControl({ ...potions, quantity: 1 })).toBe(false)
  expect(hasQuantityControl(steelSword)).toBe(false)
})

// 規格 bag-screen「A stack changed on the server」
test("ReconcileSelection_DropsMissingAndLowersToTheStack", () => {
  const now = makeInventory([steelSword, { ...potions, quantity: 8 }])
  const selection = reconcileSelection(select(woodenSword, potions), now)

  expect(batchTotals(saleRows(selection, now))).toEqual({ quantity: 8, money: 80 })
  expect([...selection]).toEqual([[4, 8]])
  // 沒超過的數量不動
  expect(reconcileSelection(new Map([[4, 5]]), now).get(4)).toBe(5)
})

test("BatchSale_ReloadPrunesProtectedRows", () => {
  const locked = { ...woodenBow, locked: true }
  const refreshed = makeInventory([locked, { ...potions, quantity: 8, price: 30 }])
  const initial = select(woodenSword, woodenBow, potions)
  expect(selectedCellCount(initial, [locked])).toBe(0)
  expect(batchTotals(saleRows(initial, refreshed))).toEqual({ quantity: 8, money: 120 })
  const reconciled = reconcileSelection(initial, refreshed)
  expect([...reconciled]).toEqual([[4, 8]])
  expect([...reconcileSelection(reconciled, inventory)]).toEqual([[4, 8]])
  expect(toggleCell(noSelection, locked).size).toBe(0)
  expect(toggleAll(noSelection, [locked, woodenSword, steelSword])).toEqual(select(woodenSword))
})
