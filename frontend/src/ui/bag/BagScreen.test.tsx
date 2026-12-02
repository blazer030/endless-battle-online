import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { StageContext } from "../stage/stageContext"
import { BagScreen, type BagScreenApi } from "./BagScreen"
import {
  bagWith,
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
  render(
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
  return { api, onBack, onCharacterChange }
}

const never = () => new Promise<never>(() => {})
const tabs = () => within(screen.getByRole("tablist", { name: "道具分類" })).getAllByRole("tab")
const statValue = (label: string) =>
  within(screen.getByRole("group", { name: "能力與戰鬥數值" })).getByText(label).nextSibling

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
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
