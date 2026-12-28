import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { InventoryItem } from "../../game/inventory"
import { makeItem } from "../../test/fixtures"
import {
  allShown,
  bagPage,
  cell,
  cellNames,
  chooseCategory,
  click,
  goBack,
  isSpeaking,
  memoryStorage,
  openBag,
  renderBag,
  shown,
  tab,
} from "./bagScreenTesting"
import { bagWith, bonusOf, ironOre, smallSupply, steelSword } from "./testing"
import { pressBack } from "../../test/deviceBack"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const open = async (items?: InventoryItem[], storage = memoryStorage()) => {
  const rendered = await renderBag({
    ...(items && { inventory: bagWith(items) }),
    storage,
  })
  await openBag()
  return { ...rendered, storage }
}
const title = () => screen.getByTestId("bag-title")
const sortOptions = () =>
  within(shown("listbox", "排序"))
    .getAllByRole("option")
    .map((option) => option.textContent)

// 規格「Bag page」
test("十二個分類依序排列，從武器開始，沒有全部", async () => {
  await open()

  const labels = within(bagPage())
    .getAllByRole("tab")
    .map((button) => button.textContent)
  expect(labels).toEqual("武器 頭部 身體 手部 腳部 飾品 道具 魔石 精鍊石 材料 勳章 鑰匙".split(" "))
  expect(tab("武器")).toHaveAttribute("aria-selected", "true")
})

test("擴充過的分類：道具、空格、最後一格擴充", async () => {
  const items = [1, 2, 3].map((inventoryId) => makeItem({ inventoryId, name: `劍${inventoryId}` }))
  const inventory = bagWith(items)
  await renderBag({
    inventory: {
      ...inventory,
      bag: inventory.bag.map((slots) =>
        slots.category === "Weapon" ? { ...slots, capacity: 20 } : slots,
      ),
    },
  })
  await openBag()

  expect(title()).toHaveTextContent("武器3/20")
  const grid = screen.getByTestId("bag-grid")
  expect(cellNames()).toEqual(["劍1", "劍2", "劍3", "擴充武器欄"])
  expect(within(grid).getAllByTestId("empty-cell")).toHaveLength(17)
  expect(grid.lastElementChild).toHaveAccessibleName("擴充武器欄")
})

test("空的分類變淡，照樣能打開", async () => {
  await open()
  expect(tab("鑰匙")).toHaveAttribute("data-empty")
  expect(tab("材料")).not.toHaveAttribute("data-empty")

  await chooseCategory("鑰匙")

  expect(title()).toHaveTextContent("鑰匙0/15")
  expect(cellNames()).toEqual(["擴充鑰匙欄"])
})

test("離開背包頁再回來還是同一個分類", async () => {
  await open()
  await chooseCategory("道具")

  await goBack()
  await openBag()

  expect(tab("道具")).toHaveAttribute("aria-selected", "true")
  expect(cellNames()).toContain("小補給藥劑")
})

test("格子有 +N、×N，條件不足的裝備蓋紅", async () => {
  await open([
    { ...steelSword, refineLevel: 3 },
    makeItem({
      inventoryId: 9,
      name: "巨斧",
      requires: { strength: 99, intelligence: 0, agility: 0, spirit: 0 },
    }),
    ironOre,
  ])

  expect(cell("鋼劍 +3")).toHaveTextContent("+3")
  expect(cell("鋼劍 +3")).not.toHaveAttribute("data-locked")
  expect(cell("巨斧")).toHaveAttribute("data-locked")

  await chooseCategory("材料")
  expect(cell("鐵礦石")).toHaveTextContent("×12")
})

// 規格「Holes show the picture of the stone they hold」：擲出的加成一樣，孔裡還是各自的魔石圖
test("孔畫的是鑲著的那顆魔石，跟背包裡那顆同一張圖", async () => {
  const kind = "strength"
  const rolled = bonusOf({ strength: 10 })
  await open([
    makeItem({
      inventoryId: 20,
      name: "三孔劍",
      holes: 3,
      sockets: [
        { hole: 1, stoneId: "item-3396", stoneName: "力量魔石LV1", kind, rolled },
        { hole: 2, stoneId: "item-3400", stoneName: "力量魔石LV5", kind, rolled },
      ],
    }),
    makeItem({ inventoryId: 21, itemId: "item-3396", name: "力量魔石LV1", category: "Stone" }),
  ])

  const pictures = (element: HTMLElement) =>
    [...element.querySelectorAll("img")].map((picture) => picture.dataset.asset)
  expect(within(cell("三孔劍")).getAllByTestId("hole").map(pictures)).toEqual([
    [undefined, "items/item-3396"],
    [undefined, "items/item-3400"],
    [undefined],
  ])
  await chooseCategory("魔石")
  expect(pictures(cell("力量魔石LV1"))).toEqual(["items/item-3396"])
})

// 規格「Sorting」的例子：A (1, 8)、B (2, 12)、C (3, 8)
const weapons = (
  [
    ["C", 3, 8],
    ["A", 1, 8],
    ["B", 2, 12],
  ] as const
).map(([name, contentOrder, attack]) =>
  makeItem({ inventoryId: contentOrder, name, contentOrder, bonus: bonusOf({ attack }) }),
)
const sortBy = async (label: string) => {
  await click(/^排序：/)
  fireEvent.click(shown("option", label))
}
const order = () => cellNames().slice(0, 3)

test("選排序，再選同一個就換方向（只反轉主鍵）", async () => {
  await open(weapons)
  expect(order()).toEqual(["A", "B", "C"])

  await sortBy("物理攻擊")
  expect(screen.queryByRole("listbox")).toBeNull()
  expect(order()).toEqual(["B", "A", "C"])
  expect(shown("button", "排序：物理攻擊")).toBeInTheDocument()

  await sortBy("物理攻擊")
  expect(order()).toEqual(["A", "C", "B"])
  expect(shown("button", "排序：物理攻擊（倒序）")).toBeInTheDocument()
})

test("種類倒序", async () => {
  await open(weapons)

  await sortBy("種類")

  expect(order()).toEqual(["C", "B", "A"])
})

test("每個分類的選項；目前那項打勾", async () => {
  await open()

  await click("排序：種類")
  expect(sortOptions()).toEqual(["種類", "取得順序", "物理攻擊", "魔法攻擊"])
  expect(shown("option", "種類")).toHaveAttribute("aria-selected", "true")

  await chooseCategory("材料")
  expect(screen.queryByRole("listbox")).toBeNull()
  await click("排序：種類")
  expect(sortOptions()).toEqual(["種類", "取得順序", "數量"])
})

test("點選單外只收起選單", async () => {
  await open()
  await click("排序：種類")

  fireEvent.click(screen.getByTestId("sort-mask"))

  expect(screen.queryByRole("listbox")).toBeNull()
  expect(shown("button", "排序：種類")).toBeInTheDocument()
})

test("排序選單開著就換分類或離開，回來時是關的", async () => {
  await open()
  await click("排序：種類")
  await chooseCategory("頭部")
  await chooseCategory("武器")
  expect(allShown("listbox")).toEqual([])

  await click("排序：種類")
  await goBack()
  await openBag()
  expect(allShown("listbox")).toEqual([])
})

test("每個分類各記各的排序，重開背包還在", async () => {
  const { storage, unmount } = await open(weapons)
  await sortBy("物理攻擊")
  unmount()

  await open(weapons, storage)

  expect(order()).toEqual(["B", "A", "C"])
  await chooseCategory("道具")
  expect(shown("button", "排序：種類")).toBeInTheDocument()
})

test("存的排序讀不出來就照種類", async () => {
  await open(weapons, { getItem: () => "{broken", setItem: () => {} })

  expect(order()).toEqual(["A", "B", "C"])
})

// 規格「Batch sale mode」
const woodenSword = makeItem({ inventoryId: 21, name: "木劍", price: 15, contentOrder: 1 })
const woodenBow = makeItem({ inventoryId: 22, name: "木弓", price: 15, contentOrder: 2 })
const refinedSword = makeItem({
  inventoryId: 23,
  name: "鋼劍",
  price: 400,
  contentOrder: 3,
  refineLevel: 2,
  enhanced: true,
})
const potions = { ...smallSupply, inventoryId: 24, quantity: 23 }
const medal = makeItem({ inventoryId: 25, name: "大陸勳章", category: "Medal", price: 10 })
const worthless = makeItem({ inventoryId: 26, name: "碎布", category: "Material", price: 0 })

const enterBatch = async () => {
  await open([woodenSword, woodenBow, refinedSword, potions, medal, worthless])
  await click("批次賣出")
}
const bar = () => shown("group", "批次賣出")
const picked = (name: string) => cell(name).getAttribute("aria-pressed") === "true"

test("跨分類選取：件數、金額與分類上的格數", async () => {
  await enterBatch()
  expect(within(bar()).getByRole("button", { name: "賣出" })).toBeDisabled()
  expect(cellNames()).not.toContain("擴充武器欄")

  await click("木劍")
  await chooseCategory("道具")
  await click("小補給藥劑")

  expect(bar()).toHaveTextContent("已選 24 件")
  expect(bar()).toHaveTextContent("237")
  expect(tab("武器")).toHaveTextContent("武器1")
  expect(tab("道具")).toHaveTextContent("道具1")
  expect(tab("材料")).toHaveTextContent(/^材料$/)
  expect(isSpeaking()).toBe(false)

  await chooseCategory("武器")
  await click("木劍")
  expect(picked("木劍")).toBe(false)
  expect(bar()).toHaveTextContent("已選 23 件")
  expect(bar()).toHaveTextContent("230")
})

test("換排序保留選取", async () => {
  await enterBatch()
  await click("木劍")

  await sortBy("取得順序")

  expect(picked("木劍")).toBe(true)
  expect(bar()).toHaveTextContent("已選 1 件")
})

test("全選跳過強化過的；全不選只清目前分類", async () => {
  await enterBatch()
  await chooseCategory("道具")
  await click("小補給藥劑")
  await chooseCategory("武器")

  await click("全選")
  expect(["木劍", "木弓", "鋼劍 +2"].map(picked)).toEqual([true, true, false])

  await click("全不選")
  expect(["木劍", "木弓"].map(picked)).toEqual([false, false])
  expect(tab("道具")).toHaveTextContent("道具1")
  expect(bar()).toHaveTextContent("已選 23 件")
})

test("勳章與售價 0 的不能選", async () => {
  await enterBatch()

  await chooseCategory("勳章")
  expect(cell("大陸勳章")).toBeDisabled()
  expect(shown("button", "全選")).toBeDisabled()

  await chooseCategory("材料")
  expect(cell("碎布")).toBeDisabled()
})

test("取消與離開背包頁都結束批次賣出、清掉選取", async () => {
  await enterBatch()
  await click("木劍")

  fireEvent.click(within(bar()).getByRole("button", { name: "取消" }))
  expect(screen.queryByRole("group", { name: "批次賣出" })).toBeNull()
  expect(cell("木劍")).not.toHaveAttribute("aria-pressed")
  expect(cellNames()).toContain("擴充武器欄")

  await click("批次賣出")
  expect(bar()).toHaveTextContent("已選 0 件")
  await click("木劍")
  await goBack()
  await openBag()
  expect(screen.queryByRole("group", { name: "批次賣出" })).toBeNull()
  await click("批次賣出")
  expect(bar()).toHaveTextContent("已選 0 件")
})

// 規格 device-back-key
test("手機返回鍵：排序選單、批次賣出、背包頁各退一步", async () => {
  await open()
  await click("批次賣出")
  await click(/^排序/)

  pressBack()
  expect(allShown("listbox")).toHaveLength(0)
  expect(shown("group", "批次賣出")).toBeInTheDocument()

  pressBack()
  expect(allShown("group", { name: "批次賣出" })).toHaveLength(0)
  expect(bagPage()).toBeInTheDocument()

  pressBack()
  expect(isSpeaking()).toBe(true)
})

test("手機返回鍵：道具卡退回背包頁", async () => {
  await open()
  await click(cellNames()[0]!)
  expect(isSpeaking()).toBe(true)

  pressBack()

  expect(isSpeaking()).toBe(false)
  expect(bagPage()).toBeInTheDocument()
})
