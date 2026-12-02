import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { StageContext } from "../stage/stageContext"
import { BagScreen, type BagScreenApi } from "./BagScreen"
import {
  bagWith,
  bonusOf,
  createBagApi,
  fighter,
  ironOre,
  makeBagItem,
  smallSupply,
  steelSword,
  wornSword,
} from "./testing"

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

type Options = {
  api?: BagScreenApi
  onBack?: () => void
  onCharacterChange?: () => void
  height?: number
}

const renderBag = async ({
  api = createBagApi(),
  onBack = vi.fn(),
  onCharacterChange = vi.fn(),
  height = 624,
}: Options = {}) => {
  const { unmount } = render(
    <StageContext value={{ height, scale: 1 }}>
      <BagScreen
        api={api}
        character={fighter}
        onCharacterChange={onCharacterChange}
        onBack={onBack}
      />
    </StageContext>,
  )
  await flush()
  return { api, onBack, onCharacterChange, unmount }
}

const never = () => new Promise<never>(() => {})
const tabs = () => within(screen.getByRole("tablist", { name: "道具分類" })).getAllByRole("tab")
const statValue = (label: string) =>
  within(screen.getByRole("group", { name: "能力與戰鬥數值" })).getByText(label).nextSibling

// 例 weapon order：A (1, 8)、B (2, 12)、C (3, 8)
const weaponsApi = () =>
  createBagApi({
    getInventory: vi.fn().mockResolvedValue(
      bagWith([
        makeBagItem({
          inventoryId: 31,
          name: "C",
          contentOrder: 3,
          bonus: bonusOf({ attack: 8 }),
        }),
        makeBagItem({
          inventoryId: 32,
          name: "A",
          contentOrder: 1,
          bonus: bonusOf({ attack: 8 }),
        }),
        makeBagItem({
          inventoryId: 33,
          name: "B",
          contentOrder: 2,
          bonus: bonusOf({ attack: 12 }),
        }),
      ]),
    ),
  })

const openSortMenu = () => fireEvent.click(screen.getByRole("button", { name: /^排序：/ }))
const sortOptionLabels = () =>
  within(screen.getByRole("listbox", { name: "排序" }))
    .getAllByRole("option")
    .map((option) => option.textContent)
const itemNames = () =>
  within(screen.getByTestId("bag-grid"))
    .getAllByRole("button")
    .map((cell) => cell.getAttribute("aria-label"))
    .filter((name) => name !== "空格" && !name?.startsWith("擴充"))

const scrollTo = (
  element: HTMLElement,
  metrics: { scrollTop: number; clientHeight: number; scrollHeight: number },
) => {
  for (const [key, value] of Object.entries(metrics))
    Object.defineProperty(element, key, { configurable: true, value })
  fireEvent.scroll(element)
}
const hints = (element: HTMLElement) => ({
  top: element.dataset.moreTop === "true",
  bottom: element.dataset.moreBottom === "true",
})

const scrollIntoView = vi.fn()

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
  localStorage.clear()
  scrollIntoView.mockClear()
  Element.prototype.scrollIntoView = scrollIntoView
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 bag-screen「Loading the bag screen」：打開時讀背包與角色，讀到的角色交回城鎮
test("LoadsTheInventoryAndTheCharacterOnOpen", async () => {
  const { api, onCharacterChange } = await renderBag()

  expect(api.getInventory).toHaveBeenCalledTimes(1)
  expect(api.getMyCharacter).toHaveBeenCalledTimes(1)
  expect(onCharacterChange).toHaveBeenCalledWith(fighter)
})

// 讀取中：裝備欄空著不能點、12 個空格沒有「＋」、排序鈕停用
test("WhileLoading_ShowsEmptySlotsAndTwelveEmptyCells", async () => {
  await renderBag({
    api: createBagApi({ getInventory: vi.fn(never), getMyCharacter: vi.fn(never) }),
  })

  expect(screen.getAllByRole("button", { name: "空格" })).toHaveLength(12)
  expect(screen.queryByRole("button", { name: /^擴充/ })).not.toBeInTheDocument()
  expect(screen.getByRole("button", { name: /^排序/ })).toBeDisabled()
  for (const slot of ["武器", "頭部", "身體", "手部", "腳部", "飾品"])
    expect(screen.getByRole("button", { name: `${slot}：空` })).toBeDisabled()
  expect(screen.getByRole("button", { name: "補給欄" })).toBeDisabled()
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("")
})

// 任一個讀不到就整頁失敗；「再試一次」兩個都重送
test("LoadFailure_RetryLoadsBothAgain", async () => {
  const api = createBagApi({
    getInventory: vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(bagWith([steelSword])),
  })
  await renderBag({ api })

  expect(screen.getByText("背包的資料讀不到。")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await flush()

  expect(api.getInventory).toHaveBeenCalledTimes(2)
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  expect(screen.queryByText("背包的資料讀不到。")).not.toBeInTheDocument()
  expect(screen.getByRole("button", { name: "鋼劍" })).toBeInTheDocument()
})

test("LoadFailure_WhenOnlyTheCharacterFails", async () => {
  await renderBag({
    api: createBagApi({ getMyCharacter: vi.fn().mockRejectedValue(new Error("offline")) }),
  })

  expect(screen.getByText("背包的資料讀不到。")).toBeInTheDocument()
})

// 規格 bag-screen「Equipment doll, supply slot and money」
test("ShowsTheEquipmentSlotsTheSupplySlotAndTheMoney", async () => {
  await renderBag()

  expect(screen.getByRole("button", { name: "武器：鐵劍" })).toHaveTextContent("+2")
  for (const slot of ["頭部", "身體", "手部", "腳部", "飾品"])
    expect(screen.getByRole("button", { name: `${slot}：空` })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "補給欄" })).toHaveTextContent("（空）")
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("128,400")
})

test("SupplySlot_ShowsTheNameAndQuantity", async () => {
  const inventory = bagWith([], {
    equipment: [
      { slot: "Weapon", quantity: 1, item: wornSword },
      { slot: "Supply", quantity: 30, item: smallSupply },
    ],
  })
  await renderBag({ api: createBagApi({ getInventory: vi.fn().mockResolvedValue(inventory) }) })

  expect(screen.getByRole("button", { name: "補給欄" })).toHaveTextContent("小補給藥劑 ×30")
})

// 空的裝備欄點了沒反應：不能按、分類不變
test("EmptySlot_DoesNothing", async () => {
  await renderBag()

  const head = screen.getByRole("button", { name: "頭部：空" })
  fireEvent.click(head)

  expect(head).toBeDisabled()
  expect(screen.getByRole("tab", { name: "武器" })).toHaveAttribute("aria-selected", "true")
})

// 規格 bag-screen「Stats panel and previews」：13 個數值等於角色回應的 stats
test("StatsPanel_ShowsTheCharacterStats", async () => {
  await renderBag()

  const expected: [string, string][] = [
    ["力量", "20"],
    ["智力", "9"],
    ["生命", "14"],
    ["體質", "18"],
    ["敏捷", "12"],
    ["魅力", "9"],
    ["信仰", "8"],
    ["物攻", "28"],
    ["魔攻", "9"],
    ["物防", "18"],
    ["魔防", "8"],
    ["HP", "400"],
    ["SP", "76"],
  ]
  for (const [label, value] of expected) expect(statValue(label)).toHaveTextContent(value)
})

// 規格 bag-screen「Category tags and grid」
test("Tags_ListTwelveCategoriesAndStartAtWeapon", async () => {
  await renderBag()

  expect(tabs().map((tab) => tab.textContent)).toEqual([
    "武器",
    "頭部",
    "身體",
    "手部",
    "腳部",
    "飾品",
    "道具",
    "魔石",
    "精鍊石",
    "材料",
    "勳章",
    "鑰匙",
  ])
  expect(screen.getByRole("tab", { name: "武器" })).toHaveAttribute("aria-selected", "true")
  expect(screen.getByRole("button", { name: "鋼劍" })).toBeInTheDocument()
})

test("Tags_PickingATagChangesTheGrid", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("tab", { name: "材料" }))

  expect(screen.getByRole("tab", { name: "材料" })).toHaveAttribute("aria-selected", "true")
  expect(screen.queryByRole("button", { name: "鋼劍" })).not.toBeInTheDocument()
  expect(screen.getByRole("button", { name: "鐵礦石" })).toHaveTextContent("×12")
  expect(screen.getAllByRole("button", { name: "空格" })).toHaveLength(14)
  expect(screen.getByRole("button", { name: "擴充材料欄" })).toBeInTheDocument()
})

test("Grid_OfAnExpandedCategory", async () => {
  const swords = [1, 2, 3].map((index) =>
    makeBagItem({ inventoryId: 10 + index, name: `練習劍${index}` }),
  )
  const inventory = bagWith(swords)
  const expanded = {
    ...inventory,
    bag: inventory.bag.map((category) =>
      category.category === "Weapon" ? { ...category, capacity: 20 } : category,
    ),
  }
  await renderBag({ api: createBagApi({ getInventory: vi.fn().mockResolvedValue(expanded) }) })

  expect(screen.getAllByRole("button", { name: /^練習劍/ })).toHaveLength(3)
  expect(screen.getAllByRole("button", { name: "空格" })).toHaveLength(17)
  expect(screen.getByRole("button", { name: "擴充武器欄" })).toBeInTheDocument()
})

// 格子：精鍊 +N、非裝備 ×N、孔（鑲了的依能力分色）
test("Grid_ShowsRefineQuantityAndHoles", async () => {
  const socketed = makeBagItem({
    inventoryId: 20,
    name: "雙孔劍",
    refineLevel: 3,
    holes: 2,
    sockets: [
      {
        hole: 1,
        stoneId: "red-stone",
        stoneName: "紅魔石",
        rolled: { ...steelSword.refineBonus, attack: 5 },
      },
    ],
  })
  await renderBag({
    api: createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([socketed, ironOre])) }),
  })

  const cell = screen.getByRole("button", { name: "雙孔劍" })
  expect(cell).toHaveTextContent("+3")
  const holes = within(cell).getAllByTestId("hole")
  expect(holes.map((hole) => hole.dataset.gem)).toEqual(["red", "empty"])
})

test("Back_CallsOnBack", async () => {
  const { onBack } = await renderBag()

  fireEvent.click(screen.getByRole("button", { name: "城鎮" }))

  expect(onBack).toHaveBeenCalled()
})

// 規格 bag-screen「Sorting」：紙條只寫分類名與排序鈕
test("Slip_ShowsTheCategoryAndTheSortButton", async () => {
  await renderBag()

  const sort = screen.getByRole("button", { name: "排序：種類" })
  expect(sort).toHaveAttribute("aria-expanded", "false")
  expect(sort.parentElement).toHaveTextContent(/^武器種類$/)
})

test("SortMenu_OffersTheOptionsOfTheCategory", async () => {
  await renderBag()

  openSortMenu()
  expect(sortOptionLabels()).toEqual(["種類", "取得順序", "物攻", "魔攻"])
  expect(screen.getByRole("option", { name: "種類" })).toHaveAttribute("aria-selected", "true")

  fireEvent.click(screen.getByRole("tab", { name: "材料" }))
  openSortMenu()
  expect(sortOptionLabels()).toEqual(["種類", "取得順序", "數量"])
})

// 例 weapon order：物攻 → B, A, C；再點一次 → A, C, B（倒序只反轉主鍵）
test("SortMenu_ChoosingTheSameSortTogglesTheDirection", async () => {
  await renderBag({ api: weaponsApi() })

  openSortMenu()
  fireEvent.click(screen.getByRole("option", { name: "物攻" }))
  expect(screen.queryByRole("listbox", { name: "排序" })).not.toBeInTheDocument()
  expect(itemNames()).toEqual(["B", "A", "C"])
  expect(screen.getByRole("button", { name: "排序：物攻" })).toBeInTheDocument()

  openSortMenu()
  fireEvent.click(screen.getByRole("option", { name: "物攻" }))
  expect(itemNames()).toEqual(["A", "C", "B"])
  expect(screen.getByRole("button", { name: "排序：物攻（倒序）" })).toBeInTheDocument()
})

test("SortMenu_KindDescending", async () => {
  await renderBag({ api: weaponsApi() })

  openSortMenu()
  fireEvent.click(screen.getByRole("option", { name: "種類" }))

  expect(itemNames()).toEqual(["C", "B", "A"])
})

// 點選單外只收起選單，不觸發底下的東西
test("SortMenu_ClickingOutsideOnlyClosesIt", async () => {
  await renderBag()

  openSortMenu()
  fireEvent.click(screen.getByTestId("sort-mask"))

  expect(screen.queryByRole("listbox", { name: "排序" })).not.toBeInTheDocument()
  expect(screen.getByRole("tab", { name: "武器" })).toHaveAttribute("aria-selected", "true")
})

test("SortMenu_ClosesWhenTheCategoryChanges", async () => {
  await renderBag()

  openSortMenu()
  fireEvent.click(screen.getByRole("tab", { name: "頭部" }))

  expect(screen.queryByRole("listbox", { name: "排序" })).not.toBeInTheDocument()
})

// 每個分類各記各的，重開背包頁照 localStorage
test("Sort_IsRememberedPerCategory", async () => {
  const { unmount } = await renderBag({ api: weaponsApi() })
  openSortMenu()
  fireEvent.click(screen.getByRole("option", { name: "物攻" }))
  unmount()

  await renderBag({ api: weaponsApi() })

  expect(itemNames()).toEqual(["B", "A", "C"])
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  expect(screen.getByRole("button", { name: "排序：種類" })).toBeInTheDocument()
})

test("Sort_UnreadableStorageFallsBackToKind", async () => {
  localStorage.setItem("ebo.bag.sort", "{broken")
  await renderBag({ api: weaponsApi() })

  expect(itemNames()).toEqual(["A", "B", "C"])
})

// 規格 bag-screen「Scroll hints」
test("ScrollHints_FollowTheTagColumn", async () => {
  await renderBag()
  const tags = screen.getByRole("tablist", { name: "道具分類" })

  scrollTo(tags, { scrollTop: 0, clientHeight: 284, scrollHeight: 516 })
  expect(hints(tags)).toEqual({ top: false, bottom: true })
  expect(screen.queryByTestId("tags-up")).not.toBeInTheDocument()
  expect(screen.getByTestId("tags-down")).toBeInTheDocument()

  scrollTo(tags, { scrollTop: 100, clientHeight: 284, scrollHeight: 516 })
  expect(hints(tags)).toEqual({ top: true, bottom: true })

  scrollTo(tags, { scrollTop: 232, clientHeight: 284, scrollHeight: 516 })
  expect(hints(tags)).toEqual({ top: true, bottom: false })
  expect(screen.getByTestId("tags-up")).toBeInTheDocument()
  expect(screen.queryByTestId("tags-down")).not.toBeInTheDocument()
})

test("ScrollHints_FollowTheGrid", async () => {
  await renderBag()
  const grid = screen.getByTestId("bag-grid")

  scrollTo(grid, { scrollTop: 0, clientHeight: 440, scrollHeight: 440 })

  expect(hints(grid)).toEqual({ top: false, bottom: false })
})

// 選中的吊牌捲進可見區
test("SelectedTag_ScrollsIntoView", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("tab", { name: "鑰匙" }))

  expect(scrollIntoView).toHaveBeenLastCalledWith({ block: "nearest" })
  expect(scrollIntoView.mock.contexts.at(-1)).toBe(screen.getByRole("tab", { name: "鑰匙" }))
})

// 換分類後重算（不等捲動）
test("ScrollHints_RecomputeAfterChangingCategory", async () => {
  await renderBag()
  const grid = screen.getByTestId("bag-grid")
  for (const [key, value] of Object.entries({ scrollTop: 0, clientHeight: 254, scrollHeight: 600 }))
    Object.defineProperty(grid, key, { configurable: true, value })

  fireEvent.click(screen.getByRole("tab", { name: "材料" }))

  expect(hints(screen.getByTestId("bag-grid"))).toEqual({ top: false, bottom: true })
})
