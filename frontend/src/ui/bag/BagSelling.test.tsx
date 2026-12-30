import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { InventoryItem } from "../../game/inventory"
import { makeItem } from "../../test/fixtures"
import type { BagScreenApi } from "./BagScreen"
import {
  cardHeading,
  cardRows,
  cell,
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
  tab,
} from "./bagScreenTesting"
import { bagWith, smallSupply } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const openSale = async (item: InventoryItem, category: string, api: Partial<BagScreenApi> = {}) => {
  const rendered = await renderBag({ inventory: bagWith([item]), api })
  await openBag()
  await chooseCategory(category)
  await click(new RegExp(`^${item.name}`))
  await click("賣出")
  return rendered
}
const slideTo = async (value: number) => {
  const slider = shown("slider", "數量")
  for (let left = value - Number(slider.getAttribute("aria-valuenow")); left > 0; left--)
    fireEvent.keyDown(slider, { key: "ArrowRight" })
}

// 規格「Selling from the item card」
test("賣一整疊：金額跟著數量，請求帶選的數量", async () => {
  const { api } = await openSale(smallSupply, "道具", {
    sell: vi.fn().mockResolvedValue(bagWith([])),
  })
  expect(cardHeading()).toEqual(["小補給藥劑", "持有 30"])
  expect(spoken()).toMatchObject({ result: null, line: "我真的／不需要它了嗎？" })
  expect(options()).toEqual(["賣出10", "取消"])
  expect(shown("button", "數量減少")).toBeDisabled()

  await slideTo(30)
  expect(options()).toEqual(["賣出300", "取消"])
  expect(shown("button", "數量增加")).toBeDisabled()
  await click(/^賣出/)

  expect(api.sell).toHaveBeenCalledExactlyOnceWith(smallSupply.inventoryId, 30)
  expect(spoken()).toMatchObject({
    result: "賣出 小補給藥劑 ×30",
    kind: "success",
    line: "獲得 300 金錢。",
  })
})

test("只有一件就沒有數量；名稱有逗號也不會切錯", async () => {
  await openSale(makeItem({ inventoryId: 9, name: "劍，盾", price: 200 }), "武器", {
    sell: vi.fn().mockResolvedValue(bagWith([])),
  })
  expect(cardHeading()).toEqual(["劍，盾", "武器"])
  expect(screen.queryByRole("slider")).toBeNull()
  expect(options()).toEqual(["賣出100", "取消"])

  await click(/^賣出/)
  expect(spoken()).toMatchObject({ result: "賣出 劍，盾", line: "獲得 100 金錢。" })
})

test("強化過的先提醒", async () => {
  await openSale(
    makeItem({ inventoryId: 9, name: "銀刃劍", refineLevel: 1, enhanced: true, price: 5400 }),
    "武器",
  )

  expect(cardHeading()).toEqual(["銀刃劍 +1", "武器"])
  expect(spoken()).toMatchObject({ result: "精鍊與鑲嵌不會補償", kind: "warning" })
  expect(options()).toEqual(["賣出2,700", "取消"])
})

test("取消回到道具卡，不送請求", async () => {
  const { api } = await openSale(smallSupply, "道具")
  await slideTo(5)
  await click("取消")

  expect(cardHeading()).toEqual(["小補給藥劑", "道具・持有 30"])
  expect(options()).toEqual(["賣出", "取消"])
  expect(api.sell).not.toHaveBeenCalled()
})

test("賣出失敗，點掉回到賣出，數量還在", async () => {
  await openSale(smallSupply, "道具", { sell: vi.fn().mockRejectedValue(new TypeError("offline")) })
  await slideTo(5)
  await click(/^賣出/)
  expect(spoken()).toMatchObject({ result: "連線失敗", kind: "failure" })

  await pressBackground()
  expect(options()).toEqual(["賣出50", "取消"])
  expect(shown("slider", "數量")).toHaveAttribute("aria-valuenow", "5")
})

// 規格「Action results」的「A success on the bag page keeps the place」
test("賣完點掉，還在同一個分類與捲動位置", async () => {
  const rendered = await renderBag({
    inventory: bagWith([smallSupply]),
    api: { sell: vi.fn().mockResolvedValue(bagWith([{ ...smallSupply, quantity: 29 }])) },
  })
  await openBag()
  await chooseCategory("道具")
  screen.getByTestId("bag-grid").scrollTop = 90
  await click("小補給藥劑")
  await click("賣出")
  await click(/^賣出/)
  await pressBackground()

  expect(rendered.api.sell).toHaveBeenCalledOnce()
  expect(pages()).toEqual(["背包"])
  expect(tab("道具")).toHaveAttribute("aria-selected", "true")
  expect(cell("小補給藥劑")).toHaveTextContent("×29")
  expect(screen.getByTestId("bag-grid").scrollTop).toBe(90)
})

// 規格「Batch sale confirmation」
const woodenSword = makeItem({ inventoryId: 21, name: "木劍", price: 15, contentOrder: 1 })
const refinedSword = makeItem({
  inventoryId: 23,
  name: "鋼劍",
  price: 400,
  contentOrder: 3,
  refineLevel: 2,
  enhanced: true,
})
const potions = { ...smallSupply, inventoryId: 24, quantity: 23 }
const fullBag = () => bagWith([woodenSword, refinedSword, potions])
const bar = () => within(screen.getByRole("group", { name: "批次賣出", hidden: true }))

const openBatch = async (api: Partial<BagScreenApi> = {}, swords = ["木劍", "鋼劍 +2"]) => {
  const rendered = await renderBag({ inventory: fullBag(), api })
  await openBag()
  await click("批次賣出")
  for (const sword of swords) await click(sword)
  await chooseCategory("道具")
  await click("小補給藥劑")
  fireEvent.click(bar().getByRole("button", { name: "賣出" }))
  return rendered
}
const lower = async (times: number) => {
  for (let count = 0; count < times; count++) await click("小補給藥劑減少")
}
const threeRows = ["鋼劍 +2200不補償精鍊與鑲嵌", "木劍7", "小補給藥劑23023"]
const refused = (reason: string) => vi.fn().mockRejectedValue(new ApiError(400, [reason]))

test("批次確認：強化過的在前並有備註、件數與總額", async () => {
  await openBatch()

  expect(cardRows()).toEqual(threeRows)
  expect(spoken()).toMatchObject({
    result: "精鍊與鑲嵌不會補償",
    kind: "warning",
    line: "一共 25 件，／我都不需要了嗎？",
  })
  expect(options()).toEqual(["賣出437", "取消"])
})

test("數量在 1 到整疊之間；兩把劍沒有數量按鈕", async () => {
  await openBatch()
  const buttons = () => within(shown("list")).getAllByRole("button")
  expect(buttons().map((button) => button.getAttribute("aria-label"))).toEqual([
    "小補給藥劑減少",
    "小補給藥劑增加",
  ])
  expect(buttons()[1]).toBeDisabled()

  await lower(22)
  expect(buttons()[0]).toBeDisabled()
  expect(buttons()[1]).toBeEnabled()
})

test("調低一疊再賣：送一次、離開批次、說結果", async () => {
  const { api } = await openBatch({
    sellBatch: vi.fn().mockResolvedValue(bagWith([{ ...potions, quantity: 13 }])),
  })
  await lower(13)
  expect(spoken().line).toBe("一共 12 件，／我都不需要了嗎？")
  expect(options()).toEqual(["賣出307", "取消"])
  await click(/^賣出/)

  expect(api.sellBatch).toHaveBeenCalledExactlyOnceWith([
    { inventoryId: 23, quantity: 1 },
    { inventoryId: 21, quantity: 1 },
    { inventoryId: 24, quantity: 10 },
  ])
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  expect(spoken()).toMatchObject({ result: "賣出 12 件", line: "獲得 307 金錢。" })

  await pressBackground()
  expect(screen.queryByRole("group", { name: "批次賣出" })).toBeNull()
  expect(cell("小補給藥劑")).toHaveTextContent("×13")
  await chooseCategory("武器")
  expect(cellNames()).toEqual(["擴充武器欄"])
})

test("取消保留選取與調過的數量", async () => {
  await openBatch()
  await lower(13)
  await click("取消")

  expect(isSpeaking()).toBe(false)
  expect(shown("group", "批次賣出")).toHaveTextContent("已選 12 件307")
  expect(cell("小補給藥劑")).toHaveAttribute("aria-pressed", "true")
  await chooseCategory("武器")
  expect(cell("木劍")).toHaveAttribute("aria-pressed", "true")
  expect(cell("鋼劍 +2")).toHaveAttribute("aria-pressed", "true")
})

test("確認時碰不到後面的控制", async () => {
  await openBatch()

  for (const element of [
    cell("小補給藥劑"),
    screen.getByRole("button", { name: "全不選", hidden: true }),
    screen.getByRole("tab", { name: /^武器/, hidden: true }),
    bar().getByRole("button", { name: "取消" }),
  ])
    expect(element.closest("[inert]")).not.toBeNull()
  expect(cardRows()).toEqual(threeRows)
})

test.each([
  ["沒連到伺服器", vi.fn().mockRejectedValue(new TypeError("offline")), "連線失敗"],
  ["其他認得的原因", refused("EQUIPPED"), "請先卸下這件裝備"],
])("%s：說原因，點掉回到同樣三列、不重讀", async (_, sellBatch, text) => {
  const { api } = await openBatch({ sellBatch })
  await click(/^賣出/)
  expect(spoken()).toMatchObject({ result: text, kind: "failure", alert: true })

  await pressBackground()
  expect(cardRows()).toEqual(threeRows)
  expect(api.getInventory).toHaveBeenCalledOnce()
})

const reloading = (reason: string, reloaded: ReturnType<typeof fullBag>) => ({
  getInventory: vi.fn().mockResolvedValueOnce(fullBag()).mockResolvedValue(reloaded),
  sellBatch: refused(reason),
})

test("數量已變動：重讀背包、修正選取，點掉回確認", async () => {
  await openBatch(
    reloading("INVALID_QUANTITY", bagWith([refinedSword, { ...potions, quantity: 8 }])),
    ["木劍"],
  )
  await click(/^賣出/)
  expect(spoken()).toMatchObject({ result: "道具數量已變動", kind: "failure" })

  await pressBackground()
  expect(cardRows()).toEqual(["小補給藥劑808"])
  expect(spoken().line).toBe("一共 8 件，／我都不需要了嗎？")
  expect(options()).toEqual(["賣出80", "取消"])
})

test("選的都不在了：點掉是批次模式的格子", async () => {
  await openBatch(reloading("ITEM_NOT_FOUND", bagWith([refinedSword])))
  await click("取消")
  await chooseCategory("武器")
  await click("鋼劍 +2")
  fireEvent.click(bar().getByRole("button", { name: "賣出" }))
  await click(/^賣出/)
  expect(spoken().result).toBe("道具數量已變動")

  await pressBackground()
  expect(isSpeaking()).toBe(false)
  expect(shown("group", "批次賣出")).toHaveTextContent("已選 0 件")
  expect(cell("鋼劍 +2")).toHaveAttribute("aria-pressed", "false")
})

test("重讀也失敗：選取不動", async () => {
  await openBatch({
    getInventory: vi
      .fn()
      .mockResolvedValueOnce(fullBag())
      .mockRejectedValue(new TypeError("offline")),
    sellBatch: refused("ITEM_NOT_FOUND"),
  })
  await click(/^賣出/)
  expect(spoken().result).toBe("道具數量已變動")

  await pressBackground()
  expect(cardRows()).toEqual(threeRows)
})

test("全選排除鎖定和強化品，手選只能加上未鎖定的強化品", async () => {
  const locked = { ...woodenSword, inventoryId: 25, name: "木弓", locked: true }
  await renderBag({ inventory: bagWith([woodenSword, refinedSword, locked]) })
  await openBag()
  await click("批次賣出")
  await click("全選")
  expect(cell("木弓")).toBeDisabled()
  expect(cell("木弓")).toHaveAccessibleDescription(/已鎖定/)
  expect(cell("鋼劍 +2")).toHaveAttribute("aria-pressed", "false")
  fireEvent.click(cell("木弓"))
  await click("鋼劍 +2")
  expect(shown("group", "批次賣出")).toHaveTextContent("已選 2 件207")
})

test("批次鎖定衝突後重算價格、數量和強化警告，清空時關閉確認", async () => {
  const getInventory = vi
    .fn()
    .mockResolvedValueOnce(fullBag())
    .mockResolvedValueOnce(
      bagWith([
        { ...refinedSword, locked: true },
        { ...potions, quantity: 8, price: 30 },
      ]),
    )
    .mockResolvedValue(bagWith([refinedSword]))
  const { api } = await openBatch({
    getInventory,
    sellBatch: vi
      .fn()
      .mockRejectedValueOnce(new ApiError(400, ["EQUIPMENT_LOCKED"]))
      .mockRejectedValue(new ApiError(409, ["CONCURRENT_UPDATE"])),
  })
  await click(/^賣出/)
  expect(spoken().result).toBe("裝備已鎖定")
  await pressBackground()
  expect(spoken().result).toBeNull()
  expect(cardRows()).toEqual(["小補給藥劑1208"])
  expect(options()).toEqual(["賣出120", "取消"])
  expect(api.sellBatch).toHaveBeenCalledOnce()
  await click(/^賣出/)
  expect(api.sellBatch).toHaveBeenLastCalledWith([{ inventoryId: 24, quantity: 8 }])
  expect(spoken().result).toBe("資料已更新")
  await pressBackground()
  expect(isSpeaking()).toBe(false)
  expect(shown("group", "批次賣出")).toHaveTextContent("已選 0 件")
})
