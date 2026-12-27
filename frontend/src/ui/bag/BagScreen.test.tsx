import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import { InventoryVo, ItemUseVo, type InventoryItem } from "../../game/inventory"
import { BagNoticeMilliseconds } from "../../motion/timings"
import {
  agilityAndSpiritCombatWeights,
  makeCharacter,
  makeLevelUpReport,
  makeObtainedItem,
} from "../../test/fixtures"
import { offlineResponse } from "../adventure/testing"
import { StageContext } from "../stage/stageContext"
import { BagScreen, type BagScreenApi } from "./BagScreen"
import {
  bagWith,
  bonusOf,
  createBagApi,
  demoBag,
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
  onAdventureSettled?: (report: AdventureOfflineVo) => void
  height?: number
}

const renderBag = async ({
  api = createBagApi(),
  onBack = vi.fn(),
  onCharacterChange = vi.fn(),
  onAdventureSettled = vi.fn(),
  height = 624,
}: Options = {}) => {
  const { unmount } = render(
    <StageContext value={{ height, scale: 1 }}>
      <BagScreen
        api={api}
        character={fighter}
        onCharacterChange={onCharacterChange}
        onAdventureSettled={onAdventureSettled}
        onBack={onBack}
      />
    </StageContext>,
  )
  await flush()
  return { api, onBack, onCharacterChange, onAdventureSettled, unmount }
}

const never = () => new Promise<never>(() => {})
const tabs = () => within(screen.getByRole("tablist", { name: "道具分類" })).getAllByRole("tab")
const statsPanel = () => screen.getByRole("group", { name: "能力與戰鬥數值" })
const statValue = (label: string) => within(statsPanel()).getByText(label).nextSibling
// 能力面板的分頁「能力」「戰鬥」；名稱後面可能接著 ▲▼
const statsTab = (name: "能力" | "戰鬥") =>
  within(statsPanel()).getByRole("tab", { name: new RegExp(`^${name}`) })
const showCombat = () => fireEvent.click(statsTab("戰鬥"))
// 物理／魔法對照表的一格（在「戰鬥」頁）
const tableValue = (row: "傷害" | "護甲" | "暴擊" | "暴擊抵抗", column: "物理" | "魔法") =>
  within(statsPanel()).getByText(row).parentElement!.querySelectorAll("b")[
    column === "物理" ? 0 : 1
  ]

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

const details = () => screen.getByRole("region", { name: "道具詳情" })
const queryDetails = () => screen.queryByRole("region", { name: "道具詳情" })
const bonusRow = (label: string) =>
  within(within(details()).getByRole("group", { name: "能力" }))
    .getAllByTestId("bonus-row")
    .find((row) => row.firstChild?.textContent === label)
const requirementsBox = () => within(details()).getByRole("group", { name: "裝備條件" })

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

// 規格 action-feedback「Loading and failures are announced」：讀取中恰有一個看不見的「讀取中」，讀完就拿掉
test("BagScreen_AnnouncesLoading", async () => {
  let answer: (inventory: InventoryVo) => void = () => undefined
  const getInventory = vi.fn(
    () =>
      new Promise<InventoryVo>((resolve) => {
        answer = resolve
      }),
  )
  await renderBag({ api: createBagApi({ getInventory }) })

  expect(screen.getAllByRole("status", { name: "讀取中" })).toHaveLength(1)

  answer(demoBag())
  await flush()

  expect(screen.queryByRole("status", { name: "讀取中" })).not.toBeInTheDocument()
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

const closePopup = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })

// 規格「Load failure and retry」：任一個讀不到就跳共用的讀取失敗彈窗，背後維持讀取中；再試一次兩個都重送
test("a failed load shows the load failure popup and retry shows the bag", async () => {
  const api = createBagApi({
    getInventory: vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(bagWith([steelSword])),
  })
  await renderBag({ api })

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(screen.getAllByRole("button", { name: "空格" })).toHaveLength(12)
  expect(screen.getByRole("button", { name: /^排序/ })).toBeDisabled()
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await closePopup()
  await flush()

  expect(api.getInventory).toHaveBeenCalledTimes(2)
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(screen.getByRole("button", { name: "鋼劍" })).toBeInTheDocument()
})

test("LoadFailure_WhenOnlyTheCharacterFails", async () => {
  const { onBack } = await renderBag({
    api: createBagApi({ getMyCharacter: vi.fn().mockRejectedValue(new Error("offline")) }),
  })

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "回城鎮" }))
  await closePopup()
  expect(onBack).toHaveBeenCalledTimes(1)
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
      { slot: "Weapon", quantity: 1, item: wornSword, active: true },
      { slot: "Supply", quantity: 30, item: smallSupply, active: true },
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

// 規格 bag-screen「Stats panel and previews」：10 個數值等於角色回應的 stats
test("StatsPanel_ShowsTheCharacterStats", async () => {
  await renderBag()

  const expectValues = (expected: [string, string][]) => {
    for (const [label, value] of expected)
      expect(statValue(label)).toHaveTextContent(new RegExp(`^${value}$`))
  }
  // 進背包時是「能力」頁：四項能力＋HP｜SP
  expect(statsTab("能力")).toHaveAttribute("aria-selected", "true")
  expectValues([
    ["力量", "20"],
    ["智力", "9"],
    ["敏捷", "12"],
    ["精神", "9"],
    ["HP", "400"],
    ["SP", "76"],
  ])
  expect(within(statsPanel()).queryByText("命中")).not.toBeInTheDocument()

  showCombat()
  expect(within(statsPanel()).queryByText("力量")).not.toBeInTheDocument()
  expect(tableValue("傷害", "物理")).toHaveTextContent(/^31$/)
  expect(tableValue("傷害", "魔法")).toHaveTextContent(/^0$/)
  expect(tableValue("護甲", "物理")).toHaveTextContent(/^0$/)
  expect(tableValue("護甲", "魔法")).toHaveTextContent(/^0$/)
  expect(tableValue("暴擊", "物理")).toHaveTextContent(/^12$/)
  expect(tableValue("暴擊", "魔法")).toHaveTextContent(/^9$/)
  expect(tableValue("暴擊抵抗", "物理")).toHaveTextContent(/^12$/)
  expect(tableValue("暴擊抵抗", "魔法")).toHaveTextContent(/^9$/)
  expectValues([
    ["命中", "12"],
    ["迴避", "12"],
    ["魔法抵抗", "9"],
    ["異常狀態抵抗", "9"],
  ])
})

// 規格 Scenario「A change on the other tab is marked」：基本物理護甲 4（力量 20 × 0.2）、沒穿身體裝備，只加物理護甲 25 的鎧甲
test("StatsPanel_MarksAChangeOnTheOtherTab", async () => {
  const armor = makeBagItem({
    inventoryId: 9,
    itemId: "leather-armor",
    name: "皮甲",
    category: "Body",
    bonus: bonusOf({ defense: 25 }),
  })
  await renderBag({
    api: createBagApi({
      getInventory: vi.fn().mockResolvedValue(
        bagWith([armor], {
          combatWeights: {
            ...agilityAndSpiritCombatWeights,
            physicalArmor: { strength: 0.2, intelligence: 0, agility: 0, spirit: 0 },
          },
        }),
      ),
    }),
  })

  fireEvent.click(screen.getByRole("tab", { name: "身體" }))
  fireEvent.click(screen.getByRole("button", { name: "皮甲" }))

  expect(statsTab("能力")).toHaveTextContent(/^能力$/)
  expect(statsTab("戰鬥")).toHaveTextContent(/^戰鬥▲$/)
  showCombat()
  expect(tableValue("護甲", "物理")).toHaveTextContent(/^▲29$/)
  expect(statsTab("能力")).toHaveTextContent(/^能力$/)
  expect(statsTab("戰鬥")).toHaveTextContent(/^戰鬥$/)
})

// 規格 Example「rating preview」：敏捷、精神 10，沒穿裝備，戒指敏捷 +2、異常狀態抵抗 +25
test("StatsPanel_PreviewsTheRatings", async () => {
  const ring = makeBagItem({
    inventoryId: 10,
    itemId: "guard-ring",
    name: "守護戒指",
    category: "Accessory",
    bonus: bonusOf({ agility: 2, statusResistance: 25 }),
  })
  const character = makeCharacter({
    ...fighter,
    baseStats: { strength: 20, intelligence: 9, agility: 10, spirit: 10 },
  })
  await renderBag({
    api: createBagApi({
      getMyCharacter: vi.fn().mockResolvedValue(character),
      getInventory: vi
        .fn()
        .mockResolvedValue(bagWith([ring], { bonus: bonusOf({}), equipment: [] })),
    }),
  })

  fireEvent.click(screen.getByRole("tab", { name: "飾品" }))
  fireEvent.click(screen.getByRole("button", { name: "守護戒指" }))
  expect(statValue("敏捷")).toHaveTextContent(/^▲12$/)
  // 兩頁都有變多的值：「能力」頁選著，只有「戰鬥」接 ▲
  expect(statsTab("戰鬥")).toHaveTextContent(/^戰鬥▲$/)

  showCombat()
  expect(statsTab("能力")).toHaveTextContent(/^能力▲$/)
  expect(statValue("命中")).toHaveTextContent(/^▲12$/)
  expect(statValue("迴避")).toHaveTextContent(/^▲12$/)
  expect(tableValue("暴擊", "物理")).toHaveTextContent(/^▲12$/)
  expect(tableValue("暴擊抵抗", "物理")).toHaveTextContent(/^▲12$/)
  expect(statValue("異常狀態抵抗")).toHaveTextContent(/^▲35$/)
  expect(tableValue("暴擊", "魔法")).toHaveTextContent(/^10$/)
  expect(tableValue("暴擊抵抗", "魔法")).toHaveTextContent(/^10$/)
  expect(statValue("魔法抵抗")).toHaveTextContent(/^10$/)
})

// 詳情開著也能切分頁，切了不關詳情
test("StatsPanel_SwitchesTabsWhileDetailsStayOpen", async () => {
  const armor = makeBagItem({
    inventoryId: 9,
    itemId: "leather-armor",
    name: "皮甲",
    category: "Body",
    bonus: bonusOf({ defense: 25 }),
  })
  await renderBag({
    api: createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([armor])) }),
  })

  fireEvent.click(screen.getByRole("tab", { name: "身體" }))
  fireEvent.click(screen.getByRole("button", { name: "皮甲" }))
  showCombat()

  expect(statsTab("戰鬥")).toHaveAttribute("aria-selected", "true")
  expect(details()).toHaveAttribute("aria-hidden", "false")
  expect(tableValue("護甲", "物理")).toHaveTextContent(/^▲25$/)

  // 分頁以外的地方（遮罩）照舊關詳情
  fireEvent.click(screen.getByTestId("detail-backdrop"))
  expect(queryDetails()).not.toBeInTheDocument()
})

// 開關詳情不重設分頁
test("StatsPanel_KeepsTheTabWhenDetailsOpenAndClose", async () => {
  await renderBag()

  showCombat()
  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  expect(statsTab("戰鬥")).toHaveAttribute("aria-selected", "true")
  fireEvent.click(within(details()).getByRole("button", { name: "關閉" }))

  expect(statsTab("戰鬥")).toHaveAttribute("aria-selected", "true")
})

// 規格「Stats panel and previews」：數字千分位
test("StatsPanel_UsesThousandsSeparators", async () => {
  await renderBag({
    api: createBagApi({
      getMyCharacter: vi
        .fn()
        .mockResolvedValue(makeCharacter({ ...fighter, baseMaxHealthPoints: 12_345 })),
    }),
  })

  expect(statValue("HP")).toHaveTextContent(/^12,345$/)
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
        kind: null,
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
  expect(holes.map((hole) => hole.dataset.stone)).toEqual(["red-stone", undefined])
})

// 規格「Two stones of one kind and different levels」「A hole and its stone in the bag」：
// 擲出的加成一樣，孔裡還是各自的魔石圖，跟背包裡那顆同一張
test("Cell_HolesShowTheirOwnStones", async () => {
  const kind = "strength"
  const rolled = bonusOf({ strength: 10 })
  const socketed = makeBagItem({
    inventoryId: 20,
    name: "雙孔劍",
    holes: 2,
    sockets: [
      { hole: 1, stoneId: "item-3396", stoneName: "力量魔石LV1", kind, rolled },
      { hole: 2, stoneId: "item-3400", stoneName: "力量魔石LV5", kind, rolled },
    ],
  })
  await renderBag({
    api: createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([socketed])) }),
  })

  const cell = screen.getByRole("button", { name: "雙孔劍" })
  const pictures = within(cell)
    .getAllByTestId("hole")
    .map((hole) => [...hole.querySelectorAll("img")].map((picture) => picture.dataset.asset))
  expect(pictures).toEqual([
    [undefined, "items/item-3396"],
    [undefined, "items/item-3400"],
  ])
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
  expect(sortOptionLabels()).toEqual(["種類", "取得順序", "物理攻擊", "魔法攻擊"])
  expect(screen.getByRole("option", { name: "種類" })).toHaveAttribute("aria-selected", "true")

  fireEvent.click(screen.getByRole("tab", { name: "材料" }))
  openSortMenu()
  expect(sortOptionLabels()).toEqual(["種類", "取得順序", "數量"])
})

// 例 weapon order：物理攻擊 → B, A, C；再點一次 → A, C, B（倒序只反轉主鍵）
test("SortMenu_ChoosingTheSameSortTogglesTheDirection", async () => {
  await renderBag({ api: weaponsApi() })

  openSortMenu()
  fireEvent.click(screen.getByRole("option", { name: "物理攻擊" }))
  expect(screen.queryByRole("listbox", { name: "排序" })).not.toBeInTheDocument()
  expect(itemNames()).toEqual(["B", "A", "C"])
  expect(screen.getByRole("button", { name: "排序：物理攻擊" })).toBeInTheDocument()

  openSortMenu()
  fireEvent.click(screen.getByRole("option", { name: "物理攻擊" }))
  expect(itemNames()).toEqual(["A", "C", "B"])
  expect(screen.getByRole("button", { name: "排序：物理攻擊（倒序）" })).toBeInTheDocument()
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
  fireEvent.click(screen.getByRole("option", { name: "物理攻擊" }))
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

// 舞台高度變了（轉向、調整視窗）：格子區與吊牌欄高度跟著變，提示要重算
test("ScrollHints_RecomputeAfterTheStageHeightChanges", async () => {
  const api = createBagApi()
  const screenAt = (height: number) => (
    <StageContext value={{ height, scale: 1 }}>
      <BagScreen api={api} character={fighter} onCharacterChange={vi.fn()} onBack={vi.fn()} />
    </StageContext>
  )
  const { rerender } = render(screenAt(780))
  await flush()
  const grid = screen.getByTestId("bag-grid")
  for (const [key, value] of Object.entries({ scrollTop: 0, clientHeight: 254, scrollHeight: 600 }))
    Object.defineProperty(grid, key, { configurable: true, value })

  rerender(screenAt(624))

  expect(hints(screen.getByTestId("bag-grid"))).toEqual({ top: false, bottom: true })
})

// 規格 bag-screen「Item details」：點格子從下滑出，再點同一格／背幕／「×」關閉
test("Details_OpenAndCloseThreeWays", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  expect(details()).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  expect(queryDetails()).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  fireEvent.click(screen.getByTestId("detail-backdrop"))
  expect(queryDetails()).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  fireEvent.click(within(details()).getByRole("button", { name: "關閉" }))
  expect(queryDetails()).not.toBeInTheDocument()
})

// 背包裡的裝備：能力列與同部位身上那件的差值、條件「無」
test("Details_EquipmentInTheBagShowsDifferences", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))

  const card = details()
  expect(card).toHaveTextContent("鋼劍")
  expect(within(card).getByText("武器")).toBeInTheDocument()
  expect(within(card).queryByText("裝備中")).not.toBeInTheDocument()
  expect(bonusRow("物理攻擊")).toHaveTextContent("物理攻擊+12▲4")
  expect(bonusRow("力量")).toHaveTextContent("力量+2▲2")
  expect(within(requirementsBox()).getByText("無")).toBeInTheDocument()
})

// 規格「A four-digit difference」：差值加千分位
test("Details_DifferenceUsesThousandsSeparators", async () => {
  const charm = makeBagItem({
    inventoryId: 41,
    name: "守護護符",
    category: "Accessory",
    bonus: bonusOf({ statusResistance: 1200 }),
  })
  await renderBag({
    api: createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([charm])) }),
  })

  fireEvent.click(screen.getByRole("tab", { name: "飾品" }))
  fireEvent.click(screen.getByRole("button", { name: "守護護符" }))

  expect(bonusRow("異常狀態抵抗")).toHaveTextContent(/^異常狀態抵抗\+1,200▲1,200$/)
})

// 身上的裝備：「裝備中」、沒有差值欄
test("Details_WornEquipmentHasNoDifference", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("button", { name: "武器：鐵劍" }))

  const card = details()
  expect(card).toHaveTextContent("鐵劍 +2")
  expect(within(card).getByText("裝備中")).toBeInTheDocument()
  expect(bonusRow("物理攻擊")).toHaveTextContent(/^物理攻擊\+8$/)
})

// 條件不符的列紅字、格子蓋紅；職業列在前
test("Details_UnmetRequirementsAreMarked", async () => {
  const heavy = makeBagItem({
    inventoryId: 40,
    name: "巨劍",
    requires: { strength: 30, intelligence: 0, agility: 12, spirit: 0 },
  })
  await renderBag({
    api: createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([heavy])) }),
  })

  const cell = screen.getByRole("button", { name: "巨劍" })
  expect(cell).toHaveAttribute("data-locked", "true")
  fireEvent.click(cell)

  const rows = within(requirementsBox()).getAllByTestId("requirement")
  expect(rows.map((row) => [row.textContent, row.dataset.met])).toEqual([
    ["力量30", "false"],
    ["敏捷12", "true"],
  ])
})

test("Details_WeaponSkillAndSockets", async () => {
  const fancy = makeBagItem({
    inventoryId: 41,
    name: "雙孔劍",
    holes: 2,
    weaponSkill: { skillId: "skill-9", name: "連斬", level: 3, rate: 15 },
    sockets: [
      {
        hole: 1,
        stoneId: "red-stone",
        stoneName: "紅魔石",
        kind: null,
        rolled: bonusOf({ attack: 5 }),
      },
    ],
  })
  await renderBag({
    api: createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([fancy])) }),
  })

  fireEvent.click(screen.getByRole("button", { name: "雙孔劍" }))

  const skill = within(details()).getByRole("group", { name: "附帶技能" })
  expect(skill).toHaveTextContent("連斬 Lv 3")
  expect(skill).toHaveTextContent("發動率 15%")
  const sockets = within(details()).getByRole("group", { name: "鑲嵌" })
  expect(sockets).toHaveTextContent("1 / 2")
  expect(sockets).toHaveTextContent("紅魔石物理攻擊 +5")
  expect(sockets).toHaveTextContent("空孔可以鑲一顆魔石")
  const holes = within(sockets).getAllByTestId("hole")
  expect(holes.map((hole) => hole.dataset.stone)).toEqual(["red-stone", undefined])
})

// 非裝備：持有 N＋一列效果；材料沒有效果列
test("Details_NonEquipmentShowsOneEffectRow", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "小補給藥劑" }))
  expect(details()).toHaveTextContent("持有 30")
  expect(within(details()).getByTestId("effect-row")).toHaveTextContent("回復HP +50、SP +25")

  fireEvent.click(screen.getByRole("tab", { name: "材料" }))
  fireEvent.click(screen.getByRole("button", { name: "鐵礦石" }))
  expect(within(details()).queryByTestId("effect-row")).not.toBeInTheDocument()
})

// 換分類時關掉詳情卡
test("Details_CloseWhenTheCategoryChanges", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  fireEvent.click(screen.getByRole("tab", { name: "頭部" }))

  expect(queryDetails()).not.toBeInTheDocument()
})

// 例 swap preview：力量 22 ▲、物理攻擊 34 ▲（12 + 22），物理護甲不變
test("StatsPreview_SwapIntoTheSlot", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))

  // ▲▼ 在數字左邊；(22×1.2＋12×0.4)×1.12＝34.944 → 35
  expect(statValue("力量")).toHaveTextContent(/^▲22$/)
  showCombat()
  expect(tableValue("傷害", "物理")).toHaveTextContent(/^▲35$/)
  expect(tableValue("傷害", "物理")).toHaveAttribute("data-change", "up")
  expect(tableValue("護甲", "物理")).toHaveTextContent(/^0$/)
  expect(statValue("命中")).toHaveTextContent(/^12$/)
})

test("StatsPreview_UnequipTheWornItem", async () => {
  await renderBag()

  showCombat()
  fireEvent.click(screen.getByRole("button", { name: "武器：鐵劍" }))
  // 卸下後 (20×1.2＋12×0.4)×1＝28.8 → 29
  expect(tableValue("傷害", "物理")).toHaveTextContent(/^▼29$/)
  expect(tableValue("傷害", "物理")).toHaveAttribute("data-change", "down")

  fireEvent.click(within(details()).getByRole("button", { name: "關閉" }))
  expect(tableValue("傷害", "物理")).toHaveTextContent(/^31$/)
})

test("StatsPreview_NonEquipmentChangesNothing", async () => {
  await renderBag()

  showCombat()
  fireEvent.click(screen.getByRole("tab", { name: "材料" }))
  fireEvent.click(screen.getByRole("button", { name: "鐵礦石" }))

  expect(tableValue("傷害", "物理")).toHaveTextContent(/^31$/)
})

// 補給欄有東西時點了打開那件
test("SupplySlot_OpensItsDetails", async () => {
  const inventory = bagWith([], {
    equipment: [
      { slot: "Weapon", quantity: 1, item: wornSword, active: true },
      { slot: "Supply", quantity: 30, item: smallSupply, active: true },
    ],
  })
  await renderBag({ api: createBagApi({ getInventory: vi.fn().mockResolvedValue(inventory) }) })

  fireEvent.click(screen.getByRole("button", { name: "補給欄" }))

  expect(details()).toHaveTextContent("小補給藥劑")
  expect(within(details()).getByText("裝備中")).toBeInTheDocument()
})

// 規格 bag-screen「Scroll hints」：詳情卡中段
test("ScrollHints_FollowTheDetailBody", async () => {
  await renderBag()
  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  const body = screen.getByTestId("detail-body")

  scrollTo(body, { scrollTop: 10, clientHeight: 200, scrollHeight: 400 })

  expect(hints(body)).toEqual({ top: true, bottom: true })
})

// 規格 bag-screen「Item actions」：各種道具的按鈕
const buttonsOf = () =>
  within(details())
    .getAllByRole("button")
    .filter((button) => button.getAttribute("aria-label") !== "關閉")
    .map((button) => `${button.textContent}${button.hasAttribute("disabled") ? "（停用）" : ""}`)

const openFrom = async (item: InventoryItem, tab: string) => {
  await renderBag({
    api: createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([item])) }),
  })
  fireEvent.click(screen.getByRole("tab", { name: tab }))
  fireEvent.click(screen.getByRole("button", { name: item.name }))
}

test.each<[string, InventoryItem, string, string[]]>([
  ["背包裡的裝備", steelSword, "武器", ["賣出", "裝備"]],
  [
    "條件不符的裝備",
    makeBagItem({
      inventoryId: 50,
      name: "巨劍",
      requires: { strength: 99, intelligence: 0, agility: 0, spirit: 0 },
    }),
    "武器",
    ["賣出", "裝備（停用）"],
  ],
  ["補給藥劑", smallSupply, "道具", ["賣出", "放進補給欄"]],
  [
    "地區蛋",
    makeBagItem({
      inventoryId: 51,
      name: "中央平原的蛋",
      category: "Consumable",
      consumable: "PetEgg",
      eggPlaceName: "中央平原",
    }),
    "道具",
    ["賣出", "使用"],
  ],
  [
    "經驗膠囊",
    makeBagItem({
      inventoryId: 52,
      name: "經驗膠囊",
      category: "Consumable",
      consumable: "ExperienceCapsule",
    }),
    "道具",
    ["賣出", "使用"],
  ],
  [
    "背包擴充券",
    makeBagItem({
      inventoryId: 53,
      name: "擴充券",
      category: "Consumable",
      consumable: "BagExpansion",
    }),
    "道具",
    ["賣出"],
  ],
  ["材料", ironOre, "材料", ["賣出"]],
  ["勳章", makeBagItem({ inventoryId: 54, name: "勇氣勳章", category: "Medal" }), "勳章", []],
])("Actions_%s", async (_, item, tab, expected) => {
  await openFrom(item, tab)

  expect(buttonsOf()).toEqual(expected)
})

test("Actions_WornItemOffersUnequip", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("button", { name: "武器：鐵劍" }))

  expect(buttonsOf()).toEqual(["卸下"])
})

// 卸下時該類已滿：停用並說明
test("Actions_UnequipBlockedWhenTheCategoryIsFull", async () => {
  const inventory = bagWith([steelSword])
  const full = {
    ...inventory,
    bag: inventory.bag.map((category) =>
      category.category === "Weapon" ? { ...category, capacity: 1 } : category,
    ),
  }
  await renderBag({ api: createBagApi({ getInventory: vi.fn().mockResolvedValue(full) }) })

  fireEvent.click(screen.getByRole("button", { name: "武器：鐵劍" }))

  expect(buttonsOf()).toEqual(["卸下（停用）"])
  expect(details()).toHaveTextContent("背包這一類已滿，卸不下來")
})

// 規格 Scenario「Equip from the grid」：換新畫面、關卡、提示、重讀角色
test("Equip_ShowsTheNewBagAndReloadsTheCharacter", async () => {
  const swapped = bagWith([wornSword], {
    equipment: [{ slot: "Weapon", quantity: 1, item: steelSword, active: true }],
  })
  const richer = { ...fighter, money: 130_000 }
  const api = createBagApi({
    equip: vi.fn().mockResolvedValue(swapped),
    getMyCharacter: vi.fn().mockResolvedValueOnce(fighter).mockResolvedValue(richer),
  })
  const { onCharacterChange } = await renderBag({ api })

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  fireEvent.click(within(details()).getByRole("button", { name: "裝備" }))
  await flush()

  expect(api.equip).toHaveBeenCalledWith(2)
  expect(screen.getByRole("button", { name: "武器：鋼劍" })).toBeInTheDocument()
  expect(queryDetails()).not.toBeInTheDocument()
  expect(screen.getByRole("status")).toHaveTextContent("已裝備 鋼劍")
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  expect(onCharacterChange).toHaveBeenLastCalledWith(richer)
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("130,000")
})

test("Unequip_SendsTheSlot", async () => {
  const api = createBagApi({
    unequip: vi.fn().mockResolvedValue(bagWith([steelSword, wornSword], { equipment: [] })),
  })
  await renderBag({ api })

  fireEvent.click(screen.getByRole("button", { name: "武器：鐵劍" }))
  fireEvent.click(within(details()).getByRole("button", { name: "卸下" }))
  await flush()

  expect(api.unequip).toHaveBeenCalledWith("Weapon")
  expect(screen.getByRole("button", { name: "武器：空" })).toBeInTheDocument()
  expect(screen.getByRole("status")).toHaveTextContent("已卸下 鐵劍")
})

// 放進補給欄送整疊，最多 99
test("Supply_SendsTheWholeStackUpTo99", async () => {
  const stack = makeBagItem({ ...smallSupply, quantity: 120 })
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([stack])),
    equip: vi.fn().mockResolvedValue(bagWith([])),
  })
  await renderBag({ api })

  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "小補給藥劑" }))
  fireEvent.click(within(details()).getByRole("button", { name: "放進補給欄" }))
  await flush()

  expect(api.equip).toHaveBeenCalledWith(3, 99)
  expect(screen.getByRole("status")).toHaveTextContent("小補給藥劑 ×99 放進補給欄")
})

const usedResult = (
  inventory: InventoryVo,
  values: Partial<Parameters<typeof ItemUseVo.create>[0]>,
) =>
  ItemUseVo.create({
    inventory,
    obtained: [],
    hatchedPet: null,
    buff: null,
    levelUp: null,
    offline: null,
    ...values,
  })

const stoneBox = (quantity: number) =>
  makeBagItem({
    inventoryId: 60,
    itemId: "stone-box",
    name: "魔石寶箱",
    category: "Consumable",
    consumable: "StoneBox",
    amount: 1,
    quantity,
  })

const useFromConsumables = async (name: string) => {
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name }))
  fireEvent.click(within(details()).getByRole("button", { name: "使用" }))
  await flush()
}

const boxResult = () => screen.getByRole("dialog", { name: "開箱結果" })
const queryBoxResult = () => screen.queryByRole("dialog", { name: "開箱結果" })
const boxRows = () =>
  within(boxResult())
    .getAllByRole("listitem")
    .map((row) => row.textContent)

// 規格 bag-screen「Open one of several boxes」
test("Use_BoxShowsTheResultPopupInsteadOfANotice", async () => {
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([stoneBox(3)])),
    useItem: vi
      .fn()
      .mockResolvedValue(
        usedResult(bagWith([stoneBox(2)]), { obtained: [makeObtainedItem("火之魔石")] }),
      ),
  })
  await renderBag({ api })

  await useFromConsumables("魔石寶箱")

  expect(api.useItem).toHaveBeenCalledWith(60)
  expect(queryDetails()).not.toBeInTheDocument()
  expect(screen.queryByRole("status")).not.toBeInTheDocument()
  expect(within(boxResult()).getByText("魔石寶箱")).toBeInTheDocument()
  expect(boxRows()).toEqual(["火之魔石×1"])
  expect(within(boxResult()).getByText("剩 2 個")).toBeInTheDocument()
  expect(
    within(boxResult())
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["確定", "再開一個"])
})

// 規格 bag-screen「Open another」：再送一次使用，彈窗只換成新結果與新的剩餘數量
test("Use_OpenAnotherShowsOnlyTheNewResult", async () => {
  const useItem = vi
    .fn()
    .mockResolvedValueOnce(
      usedResult(bagWith([stoneBox(2)]), { obtained: [makeObtainedItem("火之魔石")] }),
    )
    .mockResolvedValueOnce(
      usedResult(bagWith([stoneBox(1)]), { obtained: [makeObtainedItem("水之魔石")] }),
    )
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([stoneBox(3)])),
    useItem,
  })
  await renderBag({ api })
  await useFromConsumables("魔石寶箱")

  fireEvent.click(within(boxResult()).getByRole("button", { name: "再開一個" }))
  await flush()

  expect(useItem).toHaveBeenCalledTimes(2)
  expect(useItem).toHaveBeenLastCalledWith(60)
  expect(boxRows()).toEqual(["水之魔石×1"])
  expect(within(boxResult()).getByText("剩 1 個")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "魔石寶箱" })).toHaveTextContent("×1")
})

// 規格 bag-screen「Opening another fails」：結果彈窗關掉，跳失敗彈窗
test("Use_OpenAnotherFailureShowsTheReason", async () => {
  const useItem = vi
    .fn()
    .mockResolvedValueOnce(
      usedResult(bagWith([stoneBox(2)]), { obtained: [makeObtainedItem("火之魔石")] }),
    )
    .mockRejectedValueOnce(new ApiError(409, ["BAG_FULL"]))
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([stoneBox(3)])),
    useItem,
  })
  await renderBag({ api })
  await useFromConsumables("魔石寶箱")

  fireEvent.click(within(boxResult()).getByRole("button", { name: "再開一個" }))
  await flush()

  expect(queryBoxResult()).not.toBeInTheDocument()
  expect(screen.getByRole("alertdialog")).toHaveTextContent("背包已滿")
})

// 規格 bag-screen「Open the last box」：最後一個只有「確定」，按了關掉
test("Use_LastBoxOffersOnlyConfirm", async () => {
  const refineBox = makeBagItem({
    inventoryId: 62,
    itemId: "refine-box",
    name: "精鍊寶盒",
    category: "Consumable",
    consumable: "RefineBox",
    amount: 3,
  })
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([refineBox])),
    useItem: vi.fn().mockResolvedValue(
      usedResult(bagWith([]), {
        obtained: [
          makeObtainedItem("紅精鍊石LV3", { itemId: "red-refine-3", category: "RefineStone" }),
        ],
      }),
    ),
  })
  await renderBag({ api })

  await useFromConsumables("精鍊寶盒")

  expect(boxRows()).toEqual(["紅精鍊石LV3×1"])
  expect(within(boxResult()).queryByText(/^剩/)).not.toBeInTheDocument()
  expect(
    within(boxResult())
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["確定"])

  fireEvent.click(within(boxResult()).getByRole("button", { name: "確定" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })
  expect(queryBoxResult()).not.toBeInTheDocument()
})

// 規格 bag-screen「popup content」第 2 列：大魔石寶箱開出 A、B，沒剩只有「確定」
test("Use_LargeBoxListsEveryItemWithOnlyConfirm", async () => {
  const largeBox = makeBagItem({
    inventoryId: 61,
    itemId: "large-stone-box",
    name: "大魔石寶箱",
    category: "Consumable",
    consumable: "StoneBox",
    amount: 2,
  })
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([largeBox])),
    useItem: vi.fn().mockResolvedValue(
      usedResult(bagWith([]), {
        obtained: [makeObtainedItem("火之魔石"), makeObtainedItem("水之魔石")],
      }),
    ),
  })
  await renderBag({ api })

  await useFromConsumables("大魔石寶箱")

  expect(boxRows()).toEqual(["火之魔石×1", "水之魔石×1"])
  expect(within(boxResult()).queryByText(/^剩/)).not.toBeInTheDocument()
  expect(
    within(boxResult())
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["確定"])
})

// 規格 bag-screen「popup content」第 3 列：精鍊寶盒還剩 1 個
test("Use_RefineBoxWithOneLeftOffersAnother", async () => {
  const refineBox = (quantity: number) =>
    makeBagItem({
      inventoryId: 62,
      itemId: "refine-box",
      name: "精鍊寶盒",
      category: "Consumable",
      consumable: "RefineBox",
      amount: 3,
      quantity,
    })
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([refineBox(2)])),
    useItem: vi.fn().mockResolvedValue(
      usedResult(bagWith([refineBox(1)]), {
        obtained: [
          makeObtainedItem("紅精鍊石LV3", { itemId: "red-refine-3", category: "RefineStone" }),
        ],
      }),
    ),
  })
  await renderBag({ api })

  await useFromConsumables("精鍊寶盒")

  expect(boxRows()).toEqual(["紅精鍊石LV3×1"])
  expect(within(boxResult()).getByText("剩 1 個")).toBeInTheDocument()
  expect(
    within(boxResult())
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["確定", "再開一個"])
})

// 規格 bag-screen「Opening a box shows a result popup」：點彈窗外面也會關掉
test("Use_PressingOutsideClosesTheBoxResult", async () => {
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([stoneBox(3)])),
    useItem: vi
      .fn()
      .mockResolvedValue(
        usedResult(bagWith([stoneBox(2)]), { obtained: [makeObtainedItem("火之魔石")] }),
      ),
  })
  await renderBag({ api })
  await useFromConsumables("魔石寶箱")

  fireEvent.click(document.querySelector(".popup-scrim")!)
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })

  expect(queryBoxResult()).not.toBeInTheDocument()
})

// 規格 bag-screen「Other consumables keep the notice」
test("Use_OtherConsumablesKeepTheNotice", async () => {
  const capsule = makeBagItem({
    inventoryId: 63,
    itemId: "exp-capsule",
    name: "經驗膠囊",
    category: "Consumable",
    consumable: "ExperienceCapsule",
    amount: 9000,
  })
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([capsule])),
    useItem: vi.fn().mockResolvedValue(usedResult(bagWith([]), {})),
  })
  await renderBag({ api })

  await useFromConsumables("經驗膠囊")

  expect(queryBoxResult()).not.toBeInTheDocument()
  expect(screen.getByRole("status")).toHaveTextContent("使用了 經驗膠囊：經驗值 +9,000")
  expect(screen.getByRole("status")).not.toHaveTextContent("升級")
})

const capsule = makeBagItem({
  inventoryId: 63,
  itemId: "exp-capsule",
  name: "經驗膠囊",
  category: "Consumable",
  consumable: "ExperienceCapsule",
  amount: 9000,
})

const levelUpDialog = () => screen.queryByRole("dialog", { name: "升級" })

// 規格 level-up-popup「A capsule that gains two levels」：卡關掉、不出提示、跳升級彈窗
test("Use_LevelsGainedOpenTheLevelUpPopup", async () => {
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([capsule])),
    useItem: vi.fn().mockResolvedValue(
      usedResult(bagWith([]), {
        levelUp: makeLevelUpReport({ levelBefore: 11, levelAfter: 13, proficiency: 800 }),
      }),
    ),
  })
  await renderBag({ api })

  await useFromConsumables("經驗膠囊")

  expect(queryDetails()).not.toBeInTheDocument()
  expect(screen.queryByRole("status")).not.toBeInTheDocument()
  const popup = within(levelUpDialog()!)
  expect(popup.getByLabelText("Lv 11 → 13")).toBeInTheDocument()
  expect(popup.getByText("獲得").parentElement).toHaveTextContent("獲得+800")
})

// 規格「A capsule that gains no level」
test("Use_NoLevelGainedKeepsTheNotice", async () => {
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([capsule])),
    useItem: vi.fn().mockResolvedValue(usedResult(bagWith([]), {})),
  })
  await renderBag({ api })

  await useFromConsumables("經驗膠囊")

  expect(levelUpDialog()).not.toBeInTheDocument()
  expect(screen.getByRole("status")).toHaveTextContent("使用了 經驗膠囊：經驗值 +9,000")
})

// 規格「An elixir after levels gained while away」：離開期間的升級跟著留存的結算走，背包不跳
test("Use_LevelsOfTheSettlementStayWithTheKeptReport", async () => {
  const elixir = makeBagItem({
    inventoryId: 61,
    name: "經驗藥水",
    category: "Consumable",
    consumable: "Elixir",
    amount: 1,
  })
  const report = offlineResponse({ levelUp: makeLevelUpReport() }, { awaySeconds: 7200 })
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([elixir])),
    useItem: vi.fn().mockResolvedValue(usedResult(bagWith([]), { offline: report })),
  })
  const { onAdventureSettled } = await renderBag({ api })

  await useFromConsumables("經驗藥水")

  expect(levelUpDialog()).not.toBeInTheDocument()
  expect(screen.getByRole("status")).toHaveTextContent("使用了 經驗藥水")
  expect(onAdventureSettled).toHaveBeenCalledExactlyOnceWith(report)
})

// 規格 adventure-screen「An offline report from using an item is shown on entering the adventure」
test("Use_HandsOverTheSettledTimeAway", async () => {
  const elixir = makeBagItem({
    inventoryId: 61,
    name: "經驗藥水",
    category: "Consumable",
    consumable: "Elixir",
    amount: 1,
  })
  const report = offlineResponse({}, { awaySeconds: 7200 })
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([elixir])),
    useItem: vi.fn().mockResolvedValue(
      ItemUseVo.create({
        inventory: bagWith([]),
        obtained: [],
        hatchedPet: null,
        buff: null,
        levelUp: null,
        offline: report,
      }),
    ),
  })
  const { onAdventureSettled } = await renderBag({ api })

  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "經驗藥水" }))
  fireEvent.click(within(details()).getByRole("button", { name: "使用" }))
  await flush()

  expect(onAdventureSettled).toHaveBeenCalledExactlyOnceWith(report)
})

test("Use_WithoutTimeAwayOrOnFailure_HandsOverNothing", async () => {
  const box = makeBagItem({
    inventoryId: 60,
    name: "魔石寶箱",
    category: "Consumable",
    consumable: "StoneBox",
    amount: 2,
  })
  const useItem = vi
    .fn()
    .mockRejectedValueOnce(new ApiError(409, ["BAG_FULL"]))
    .mockResolvedValueOnce(
      ItemUseVo.create({
        inventory: bagWith([box]),
        obtained: [makeObtainedItem("紅魔石")],
        hatchedPet: null,
        buff: null,
        levelUp: null,
        offline: null,
      }),
    )
  const api = createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([box])), useItem })
  const { onAdventureSettled } = await renderBag({ api })

  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "魔石寶箱" }))
  fireEvent.click(within(details()).getByRole("button", { name: "使用" }))
  await flush()
  fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button"))
  fireEvent.click(within(details()).getByRole("button", { name: "使用" }))
  await flush()

  expect(useItem).toHaveBeenCalledTimes(2)
  expect(onAdventureSettled).not.toHaveBeenCalled()
})

// 等待中擋住第二次按下
test("Actions_WaitingBlocksASecondPress", async () => {
  const api = createBagApi({ equip: vi.fn(never) })
  await renderBag({ api })

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  fireEvent.click(within(details()).getByRole("button", { name: "裝備" }))
  fireEvent.click(within(details()).getByRole("button", { name: "裝備" }))
  await flush()

  expect(api.equip).toHaveBeenCalledTimes(1)
})

// 規格 Scenario「Failure keeps the card open」
// 規格 Scenario「Failure keeps the card open」
test("Actions_FailureShowsThePopupAndKeepsTheCard", async () => {
  const box = makeBagItem({
    inventoryId: 60,
    name: "魔石寶箱",
    category: "Consumable",
    consumable: "StoneBox",
    amount: 2,
  })
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([box])),
    useItem: vi.fn().mockRejectedValue(new ApiError(409, ["BAG_FULL"])),
  })
  await renderBag({ api })

  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "魔石寶箱" }))
  fireEvent.click(within(details()).getByRole("button", { name: "使用" }))
  await flush()

  const popup = screen.getByRole("alertdialog")
  expect(popup).toHaveTextContent("背包已滿")
  fireEvent.click(within(popup).getByRole("button", { name: "確定" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })
  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  expect(details()).toHaveTextContent("魔石寶箱")
})

// 規格 bag-screen「Hatching with a full stable keeps the egg」：寵物已滿（10 隻），用蛋 → 失敗彈窗是 PETS_FULL 的文字，說明卡留著、蛋數不變
test("Actions_FullStableKeepsTheEgg", async () => {
  const egg = makeBagItem({
    inventoryId: 61,
    name: "中央平原的蛋",
    category: "Consumable",
    consumable: "PetEgg",
    quantity: 2,
    eggPlaceName: "中央平原",
  })
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([egg])),
    useItem: vi.fn().mockRejectedValue(new ApiError(400, ["PETS_FULL"])),
  })
  await renderBag({ api })

  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "中央平原的蛋" }))
  fireEvent.click(within(details()).getByRole("button", { name: "使用" }))
  await flush()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("獸欄已滿，放不下新的寵物了")
  expect(details()).toHaveTextContent("中央平原的蛋")
  expect(details()).toHaveTextContent("持有 2")
  expect(details()).toHaveTextContent("孵出一隻「中央平原」的寵物")
})

// 提示停 2.4 秒；換分類時清掉
test("Notice_DisappearsAfterItsTime", async () => {
  const api = createBagApi({
    unequip: vi.fn().mockResolvedValue(bagWith([steelSword, wornSword], { equipment: [] })),
  })
  await renderBag({ api })
  fireEvent.click(screen.getByRole("button", { name: "武器：鐵劍" }))
  fireEvent.click(within(details()).getByRole("button", { name: "卸下" }))
  await flush()

  await act(async () => {
    await vi.advanceTimersByTimeAsync(BagNoticeMilliseconds)
  })

  expect(screen.queryByRole("status")).not.toBeInTheDocument()
})

test("Notice_ClearsWhenTheCategoryChanges", async () => {
  const api = createBagApi({
    unequip: vi.fn().mockResolvedValue(bagWith([steelSword, wornSword], { equipment: [] })),
  })
  await renderBag({ api })
  fireEvent.click(screen.getByRole("button", { name: "武器：鐵劍" }))
  fireEvent.click(within(details()).getByRole("button", { name: "卸下" }))
  await flush()

  fireEvent.click(screen.getByRole("tab", { name: "頭部" }))

  expect(screen.queryByRole("status")).not.toBeInTheDocument()
})

// 重讀角色失敗：留著舊的、不報錯
test("Actions_CharacterReloadFailureKeepsTheOldOne", async () => {
  const api = createBagApi({
    unequip: vi.fn().mockResolvedValue(bagWith([steelSword, wornSword], { equipment: [] })),
    getMyCharacter: vi.fn().mockResolvedValueOnce(fighter).mockRejectedValue(new Error("offline")),
  })
  await renderBag({ api })

  fireEvent.click(screen.getByRole("button", { name: "武器：鐵劍" }))
  fireEvent.click(within(details()).getByRole("button", { name: "卸下" }))
  await flush()

  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("128,400")
  expect(screen.getByRole("status")).toHaveTextContent("已卸下 鐵劍")
})

// 規格 bag-screen「Sale dialog」
const saleDialog = () => screen.getByRole("dialog", { name: "確認賣出" })
const querySaleDialog = () => screen.queryByRole("dialog", { name: "確認賣出" })

const openSupplySale = async (api = createBagApi()) => {
  await renderBag({ api })
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "小補給藥劑" }))
  fireEvent.click(within(details()).getByRole("button", { name: "賣出" }))
  return api
}

// 規格 Scenario「Selling all of a stack」
test("Sale_QuantityControlForAStack", async () => {
  const api = await openSupplySale(
    createBagApi({ sell: vi.fn().mockResolvedValue(bagWith([steelSword, ironOre])) }),
  )

  const dialog = saleDialog()
  expect(dialog).toHaveTextContent("獲得10金錢")
  expect(within(dialog).getByRole("button", { name: "減少" })).toBeDisabled()
  fireEvent.click(within(dialog).getByRole("button", { name: "增加" }))
  expect(dialog).toHaveTextContent("獲得20金錢")
  fireEvent.click(within(dialog).getByRole("button", { name: "全部" }))
  expect(dialog).toHaveTextContent("獲得300金錢")
  expect(within(dialog).getByRole("button", { name: "增加" })).toBeDisabled()
  expect(within(dialog).getByRole("button", { name: "全部" })).toBeDisabled()

  fireEvent.click(within(dialog).getByRole("button", { name: "確定賣出" }))
  await flush()

  expect(api.sell).toHaveBeenCalledWith(3, 30)
  expect(querySaleDialog()).not.toBeInTheDocument()
  expect(queryDetails()).not.toBeInTheDocument()
  expect(screen.getByRole("status")).toHaveTextContent("賣出 小補給藥劑 ×30，獲得 300 金錢")
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
})

// 強化過的裝備多一行紅字；單件沒有數量鈕
test("Sale_EnhancedEquipmentWarnsAndHasNoQuantity", async () => {
  const enhanced = makeBagItem({ ...steelSword, refineLevel: 1, enhanced: true })
  await renderBag({
    api: createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([enhanced])) }),
  })

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  fireEvent.click(within(details()).getByRole("button", { name: "賣出" }))

  const dialog = saleDialog()
  expect(dialog).toHaveTextContent("精鍊與鑲嵌不會補償")
  expect(dialog).toHaveTextContent("獲得100金錢")
  expect(within(dialog).queryByRole("button", { name: "增加" })).not.toBeInTheDocument()
})

test("Sale_PlainEquipmentHasNoWarning", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("button", { name: "鋼劍" }))
  fireEvent.click(within(details()).getByRole("button", { name: "賣出" }))

  expect(saleDialog()).not.toHaveTextContent("精鍊與鑲嵌不會補償")
})

// 「取消」與點遮罩關閉，詳情卡還在
test("Sale_CancelOrBackdropCloses", async () => {
  await openSupplySale()

  fireEvent.click(within(saleDialog()).getByRole("button", { name: "取消" }))
  expect(querySaleDialog()).not.toBeInTheDocument()
  expect(details()).toBeInTheDocument()

  fireEvent.click(within(details()).getByRole("button", { name: "賣出" }))
  fireEvent.click(screen.getByTestId("dialog-backdrop"))
  expect(querySaleDialog()).not.toBeInTheDocument()
})

test("Sale_FailureKeepsTheDialog", async () => {
  await openSupplySale(
    createBagApi({ sell: vi.fn().mockRejectedValue(new ApiError(409, ["INVALID_QUANTITY"])) }),
  )

  fireEvent.click(within(saleDialog()).getByRole("button", { name: "確定賣出" }))
  await flush()

  expect(screen.getByRole("alertdialog")).toBeInTheDocument()
  expect(saleDialog()).toBeInTheDocument()
})

// 規格 action-feedback「Shared failure popup」：只顯示第一個認得的原因，不串接
test("BagScreen_FailurePopupShowsOnlyTheFirstKnownReason", async () => {
  await openSupplySale(
    createBagApi({
      sell: vi
        .fn()
        .mockRejectedValue(new ApiError(409, ["SOMETHING_NEW", "BAG_FULL", "NOT_ENOUGH_MONEY"])),
    }),
  )

  fireEvent.click(within(saleDialog()).getByRole("button", { name: "確定賣出" }))
  await flush()

  expect(screen.getByRole("alertdialog")).toHaveTextContent(/^！?背包已滿確定$/)
})

// 沒連到伺服器：「連線失敗」
test("BagScreen_ConnectionFailureSaysConnectionFailed", async () => {
  await openSupplySale(createBagApi({ sell: vi.fn().mockRejectedValue(new TypeError("offline")) }))

  fireEvent.click(within(saleDialog()).getByRole("button", { name: "確定賣出" }))
  await flush()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("連線失敗")
})

// 規格 bag-screen「Expansion dialog」
const ticket = (quantity: number) =>
  makeBagItem({
    inventoryId: 70,
    itemId: "bag-ticket",
    name: "背包擴充券",
    category: "Consumable",
    consumable: "BagExpansion",
    amount: 5,
    quantity,
  })

const withConsumableCapacity = (inventory: InventoryVo, capacity: number) =>
  InventoryVo.create({
    ...inventory,
    bag: inventory.bag.map((category) =>
      category.category === "Consumable" ? { ...category, capacity } : category,
    ),
  })

const expansionDialog = () => screen.getByRole("dialog", { name: "擴充道具欄" })

// 打開時關掉詳情卡
test("Expand_DialogShowsCapacitiesAndTickets", async () => {
  await renderBag({
    api: createBagApi({ getInventory: vi.fn().mockResolvedValue(bagWith([ticket(2)])) }),
  })
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "背包擴充券" }))

  fireEvent.click(screen.getByRole("button", { name: "擴充道具欄" }))

  expect(queryDetails()).not.toBeInTheDocument()
  const dialog = expansionDialog()
  expect(dialog).toHaveTextContent("15格→20格")
  expect(dialog).toHaveTextContent("持有 2・每張 +5 格")
  expect(within(dialog).getByRole("button", { name: "擴充 +5 格" })).toBeEnabled()
})

// 規格 Scenario「Expanding twice」：成功後視窗不關，可以連按
test("Expand_TwiceInARow", async () => {
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(bagWith([ticket(2)])),
    expandBag: vi
      .fn()
      .mockResolvedValueOnce(withConsumableCapacity(bagWith([ticket(1)]), 20))
      .mockResolvedValueOnce(withConsumableCapacity(bagWith([]), 25)),
  })
  await renderBag({ api })
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "擴充道具欄" }))

  fireEvent.click(within(expansionDialog()).getByRole("button", { name: "擴充 +5 格" }))
  await flush()
  expect(within(expansionDialog()).getByRole("status")).toHaveTextContent("道具欄 +5 格，共 20 格")
  fireEvent.click(within(expansionDialog()).getByRole("button", { name: "擴充 +5 格" }))
  await flush()
  expect(within(expansionDialog()).getByRole("status")).toHaveTextContent("道具欄 +5 格，共 25 格")

  expect(api.expandBag).toHaveBeenCalledTimes(2)
  expect(api.expandBag).toHaveBeenCalledWith(70, "Consumable")
  const dialog = expansionDialog()
  expect(dialog).toHaveTextContent("→30格")
  expect(dialog).toHaveTextContent("持有 0")
  expect(within(dialog).getByRole("button", { name: "擴充 +5 格" })).toBeDisabled()
  expect(screen.getAllByRole("button", { name: "空格" })).toHaveLength(25)
})

// 規格 Scenario「Success feedback stays in the dialog」：視窗開著時不出一行提示，改在視窗裡回饋
test("Expand_SuccessFeedbackStaysInTheDialog", async () => {
  await renderBag({
    api: createBagApi({
      getInventory: vi.fn().mockResolvedValue(withConsumableCapacity(bagWith([ticket(2)]), 20)),
      expandBag: vi.fn().mockResolvedValue(withConsumableCapacity(bagWith([ticket(1)]), 25)),
    }),
  })
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "擴充道具欄" }))

  fireEvent.click(within(expansionDialog()).getByRole("button", { name: "擴充 +5 格" }))
  await flush()

  const statuses = screen.getAllByRole("status")
  expect(statuses).toHaveLength(1)
  expect(within(expansionDialog()).getByRole("status")).toHaveTextContent("道具欄 +5 格，共 25 格")
  expect(within(expansionDialog()).getByText("+5")).toHaveAttribute("aria-hidden", "true")
})

// 規格 Scenario「Reopening plays nothing」：重新打開視窗時回饋歸零
test("Expand_ReopeningPlaysNothing", async () => {
  await renderBag({
    api: createBagApi({
      getInventory: vi.fn().mockResolvedValue(bagWith([ticket(2)])),
      expandBag: vi.fn().mockResolvedValue(withConsumableCapacity(bagWith([ticket(1)]), 20)),
    }),
  })
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "擴充道具欄" }))
  fireEvent.click(within(expansionDialog()).getByRole("button", { name: "擴充 +5 格" }))
  await flush()
  fireEvent.click(within(expansionDialog()).getByRole("button", { name: "取消" }))

  fireEvent.click(screen.getByRole("button", { name: "擴充道具欄" }))

  expect(within(expansionDialog()).getByRole("status")).toBeEmptyDOMElement()
  expect(within(expansionDialog()).queryByText("+5")).not.toBeInTheDocument()
})

test("Expand_WithoutTicketsIsDisabledAndCancelCloses", async () => {
  await renderBag()

  fireEvent.click(screen.getByRole("button", { name: "擴充武器欄" }))
  const dialog = screen.getByRole("dialog", { name: "擴充武器欄" })
  expect(within(dialog).getByRole("button", { name: "擴充 +5 格" })).toBeDisabled()

  fireEvent.click(within(dialog).getByRole("button", { name: "取消" }))
  expect(screen.queryByRole("dialog", { name: "擴充武器欄" })).not.toBeInTheDocument()
})

test("Expand_FailureKeepsTheDialog", async () => {
  await renderBag({
    api: createBagApi({
      getInventory: vi.fn().mockResolvedValue(bagWith([ticket(1)])),
      expandBag: vi.fn().mockRejectedValue(new ApiError(409, ["INVALID_QUANTITY"])),
    }),
  })
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  fireEvent.click(screen.getByRole("button", { name: "擴充道具欄" }))

  fireEvent.click(within(expansionDialog()).getByRole("button", { name: "擴充 +5 格" }))
  await flush()

  expect(screen.getByRole("alertdialog")).toBeInTheDocument()
  expect(expansionDialog()).toBeInTheDocument()
})
