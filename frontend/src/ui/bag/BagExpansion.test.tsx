import { fireEvent, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { InventoryVo } from "../../game/inventory"
import { makeItem } from "../../test/fixtures"
import {
  cardText,
  cellNames,
  chooseCategory,
  click,
  isSpeaking,
  openBag,
  options,
  pages,
  pressBackground,
  renderBag,
  shown,
  spoken,
} from "./bagScreenTesting"
import { bagWith } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const ticket = (quantity: number) =>
  makeItem({
    inventoryId: 50,
    itemId: "bag-expansion",
    name: "背包擴充券",
    category: "Consumable",
    consumable: "BagExpansion",
    amount: 5,
    quantity,
  })
const consumables = (capacity: number, tickets: number): InventoryVo => {
  const inventory = bagWith(tickets > 0 ? [ticket(tickets)] : [])
  return {
    ...inventory,
    bag: inventory.bag.map((slots) =>
      slots.category === "Consumable" ? { ...slots, capacity } : slots,
    ),
  }
}
const open = async (
  tickets: number,
  expandBag = vi
    .fn()
    .mockResolvedValueOnce(consumables(25, 1))
    .mockResolvedValueOnce(consumables(30, 0)),
) => {
  const rendered = await renderBag({ inventory: consumables(20, tickets), api: { expandBag } })
  await openBag()
  await chooseCategory("道具")
  await click("擴充道具欄")
  return rendered
}
// 看不見的狀態列與浮起的 +S
const status = () => screen.getByTestId("expansion-status").textContent
const floating = () => screen.queryByTestId("expansion-gain")?.textContent ?? null

// 規格「Expanding a category」
test("打開：現在與之後的格數、擴充券，沒有播任何東西", async () => {
  await open(2)

  expect(cardText()).toContain("20→25格背包擴充券2 張")
  expect(spoken()).toMatchObject({ result: null, line: "用一張擴充券，／我就能多帶 5 格。" })
  expect(options()).toEqual(["擴充", "取消"])
  expect(status()).toBe("")
  expect(floating()).toBeNull()
})

test("成功後留在這一步", async () => {
  const { api } = await open(2)
  await click("擴充")

  expect(api.expandBag).toHaveBeenCalledExactlyOnceWith(50, "Consumable")
  expect(spoken()).toMatchObject({
    result: "道具欄 +5 格",
    kind: "success",
    line: "我又能多帶一些了。",
  })
  expect(status()).toBe("道具欄 +5 格，共 25 格")
  expect(floating()).toBe("+5")
  expect(cardText()).toContain("→30格")
  expect(options()).toEqual(["擴充", "好了"])
})

test("連擴兩次，券用完就停用", async () => {
  await open(2)
  await click("擴充")
  const first = screen.getByTestId("expansion-gain")
  await click("擴充")

  // 每次成功都重播
  expect(screen.getByTestId("expansion-gain")).not.toBe(first)
  expect(cardText()).toContain("→35格背包擴充券0 張")
  expect(shown("button", "擴充")).toBeDisabled()
  expect(spoken().line).toBe("擴充券都用完了，／我得再找找。")
})

test("好了回到新容量的格子；重開不播任何東西", async () => {
  await open(2)
  await click("擴充")
  await click("好了")
  expect(isSpeaking()).toBe(false)
  expect(pages()).toEqual(["背包"])
  expect(screen.getByTestId("bag-title")).toHaveTextContent("道具1/25")

  await click("擴充道具欄")
  expect(status()).toBe("")
  expect(floating()).toBeNull()
  expect(spoken().result).toBeNull()
  expect(options()).toEqual(["擴充", "取消"])
})

test("沒有擴充券：停用、換台詞", async () => {
  await open(0)

  expect(shown("button", "擴充")).toBeDisabled()
  expect(spoken().line).toBe("擴充券都用完了，／我得再找找。")
  await click("取消")
  expect(cellNames()).toEqual(["擴充道具欄"])
})

test("失敗點掉回到擴充，容量不變", async () => {
  await open(2, vi.fn().mockRejectedValue(new TypeError("offline")))
  await click("擴充")
  expect(spoken()).toMatchObject({ result: "連線失敗", kind: "failure" })

  await pressBackground()
  expect(cardText()).toContain("20→25格背包擴充券2 張")
  fireEvent.click(shown("button", "取消"))
  expect(isSpeaking()).toBe(false)
})
