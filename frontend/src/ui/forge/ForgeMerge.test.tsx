import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { refineRangesText } from "../../game/bagText"
import { ForgeResultVo, MergeCrossVo } from "../../game/forge"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { makeItem } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { ForgeScreen, type ForgeScreenApi, type LedgerBookFactory } from "./ForgeScreen"
import { createForgeApi, forgeInventoryWith, smithy } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const flush = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const noAnimation: LedgerBookFactory = async () => null
const settle = () => flush(5000)

// 精鍊石：一格一列；內容順序＝種類（白 1、黃 2、紅 3、藍 4）
const stone = (inventoryId: number, kind: string, order: number, level: number, quantity: number) =>
  makeItem({
    inventoryId,
    itemId: `item-${700 + order * 10 + level}`,
    name: `${kind}精鍊石LV${level}`,
    category: "RefineStone",
    refineStoneLevel: level,
    quantity,
    refineMax: 0,
    refineRanges: [{ stat: "attack", minimum: level, maximum: level * 3 }],
    contentOrder: 700 + order * 10 + level,
  })
const white = (level: number, quantity: number) => stone(60 + level, "白", 1, level, quantity)
const yellow = (level: number, quantity: number) => stone(70 + level, "黃", 2, level, quantity)
const red = (level: number, quantity: number) => stone(80 + level, "紅", 3, level, quantity)
const blue = (level: number, quantity: number) => stone(90 + level, "藍", 4, level, quantity)
const bagOf = (...stones: InventoryItem[]) => forgeInventoryWith({ bag: stones })

const renderStones = async (inventory: InventoryVo, overrides: Partial<ForgeScreenApi> = {}) => {
  const api = createForgeApi({ getInventory: vi.fn().mockResolvedValue(inventory), ...overrides })
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ForgeScreen
        api={api}
        character={smithy}
        onCharacterChange={vi.fn()}
        onBack={vi.fn()}
        onOpenSource={vi.fn()}
        createLedgerBook={noAnimation}
      />
    </StageContext>,
  )
  await flush()
  fireEvent.click(screen.getByRole("button", { name: "合成" }))
  fireEvent.click(screen.getByRole("button", { name: "合成" }))
  fireEvent.click(
    within(screen.getByRole("tablist", { name: "分類" })).getByRole("tab", { name: "精鍊石" }),
  )
  return api
}

const open = (item: InventoryItem) =>
  fireEvent.click(screen.getByRole("button", { name: `${item.name}，持有 ${item.quantity}` }))
const card = () => screen.getByRole("group", { name: "精鍊石卡" })
const inCard = (name: string | RegExp) => within(card()).getByRole("button", { name })
const mode = (name: "同類" | "異類") =>
  within(within(card()).getByRole("group", { name: "合成方式" })).getByRole("button", {
    name: new RegExp(`^${name}`),
  })
const pairs = () => within(card()).getByLabelText("組數")
const result = () => screen.getByRole("dialog")
const rowValue = (label: string) =>
  within(result()).getByText(label).nextElementSibling?.textContent ?? null

// 規格「Refine stone merge card」：依等級、再依種類；每列名稱、加成範圍、持有
test("StoneLedger_ListsRefineStonesByLevelThenKind", async () => {
  await renderStones(bagOf(red(3, 2), yellow(1, 4), white(3, 1), white(1, 5)))

  const list = screen.getByRole("list", { name: "精鍊石" })
  expect(
    within(list)
      .getAllByRole("button")
      .map((row) => row.getAttribute("aria-label")),
  ).toEqual([
    "白精鍊石LV1，持有 5",
    "黃精鍊石LV1，持有 4",
    "白精鍊石LV3，持有 1",
    "紅精鍊石LV3，持有 2",
  ])
  expect(within(list).getAllByRole("button")[0].textContent).toContain(
    refineRangesText(white(1, 5)),
  )
})

// 規格「Level 1 stone only merges with its kind」
test("MergeCard_LevelOneStoneOnlyMergesWithItsKind", async () => {
  await renderStones(bagOf(white(1, 5)))
  open(white(1, 5))

  expect(mode("同類")).toHaveAttribute("aria-pressed", "true")
  expect(card()).toHaveTextContent("白精鍊石LV2")
  expect(card()).toHaveTextContent("×1")
  fireEvent.click(inCard("最多"))
  expect(pairs()).toHaveTextContent("2")
  expect(card()).toHaveTextContent("用掉 4 顆")
  expect(inCard("增加")).toBeDisabled()
  expect(mode("異類")).toBeDisabled()
  expect(mode("異類")).toHaveTextContent("Lv 2 起")
})

// 規格「Cross merge needs a partner」
test("MergeCard_CrossMergeNeedsAPartner", async () => {
  await renderStones(bagOf(yellow(3, 3)))
  open(yellow(3, 3))

  fireEvent.click(mode("異類"))

  expect(card()).toHaveTextContent("背包裡沒有其他 Lv 3 精鍊石。")
  expect(inCard("合成")).toBeDisabled()
})

// 最高級只能異類
test("MergeCard_TopLevelStoneOpensOnCrossMerge", async () => {
  await renderStones(bagOf(white(10, 2), yellow(10, 1)))
  open(white(10, 2))

  expect(mode("同類")).toBeDisabled()
  expect(mode("同類")).toHaveTextContent("已是最高級")
  expect(mode("異類")).toHaveAttribute("aria-pressed", "true")
})

// 異類：列出同級的其他精鍊石，預設第一顆、可以換；組數上限取兩種較少的
test("MergeCard_CrossMergePicksAPartner", async () => {
  await renderStones(bagOf(yellow(3, 3), red(3, 2), blue(3, 1)))
  open(yellow(3, 3))
  fireEvent.click(mode("異類"))

  expect(inCard(/^紅精鍊石LV3/)).toHaveAttribute("aria-pressed", "true")
  expect(card()).toHaveTextContent("Lv 2 精鍊石")
  expect(card()).toHaveTextContent("種類隨機（不會是這兩種）")
  fireEvent.click(inCard("最多"))
  expect(pairs()).toHaveTextContent("2")
  expect(card()).toHaveTextContent("兩種各用掉 2 顆")

  fireEvent.click(inCard(/^藍精鍊石LV3/))

  expect(inCard(/^藍精鍊石LV3/)).toHaveAttribute("aria-pressed", "true")
  expect(pairs()).toHaveTextContent("1")
})

// 同類合成：送組數；結果彈窗；卡片留著、照新背包更新
test("MergeSame_SendsPairsAndKeepsTheCardOpen", async () => {
  const mergeStones = vi
    .fn()
    .mockResolvedValue(
      ForgeResultVo.create({ success: true, inventory: bagOf(white(1, 1), white(2, 2)) }),
    )
  await renderStones(bagOf(white(1, 5)), { mergeStones })
  open(white(1, 5))
  fireEvent.click(inCard("最多"))

  fireEvent.click(inCard("合成"))
  await settle()

  expect(mergeStones).toHaveBeenCalledWith(white(1, 5).inventoryId, 2)
  expect(result()).toHaveAccessibleName("合成完成")
  expect(result()).toHaveTextContent("白精鍊石LV2×2")
  expect(rowValue("用掉")).toBe("白精鍊石LV1 ×4")
  expect(result()).toHaveTextContent("精鍊石不夠了")
  expect(within(result()).getByRole("button", { name: "再合成" })).toBeDisabled()

  fireEvent.click(within(result()).getByRole("button", { name: "確定" }))
  await settle()

  expect(card()).toHaveTextContent("持有 1")
  expect(inCard("合成")).toBeDisabled()
})

// 規格「Do it again」：「再合成」照卡上的組數再送
test("MergeSame_AgainSendsTheSamePairs", async () => {
  const mergeStones = vi
    .fn()
    .mockResolvedValueOnce(
      ForgeResultVo.create({ success: true, inventory: bagOf(white(1, 4), white(2, 2)) }),
    )
    .mockResolvedValueOnce(ForgeResultVo.create({ success: true, inventory: bagOf(white(2, 4)) }))
  await renderStones(bagOf(white(1, 8)), { mergeStones })
  open(white(1, 8))
  fireEvent.click(inCard("增加"))
  fireEvent.click(inCard("合成"))
  await settle()

  fireEvent.click(within(result()).getByRole("button", { name: "再合成" }))
  await settle()

  expect(mergeStones).toHaveBeenNthCalledWith(2, white(1, 8).inventoryId, 2)
})

// 規格「Cards stay open after an action」：精鍊石用完時卡片關閉
test("Merge_UsedUpStoneClosesTheCard", async () => {
  await renderStones(bagOf(white(1, 2)), {
    mergeStones: vi
      .fn()
      .mockResolvedValue(ForgeResultVo.create({ success: true, inventory: bagOf(white(2, 1)) })),
  })
  open(white(1, 2))

  fireEvent.click(inCard("合成"))
  await settle()

  expect(within(result()).getByRole("button", { name: "再合成" })).toBeDisabled()
  fireEvent.click(within(result()).getByRole("button", { name: "確定" }))
  await settle()

  expect(screen.queryByRole("group", { name: "精鍊石卡" })).not.toBeInTheDocument()
})

// 異類合成：送兩格與組數；彈窗照回傳的精鍊石列出
test("MergeCross_SendsBothStonesAndListsWhatCameOut", async () => {
  const mergeCrossStones = vi.fn().mockResolvedValue(
    MergeCrossVo.create({
      obtained: [{ itemId: "item-742", name: "藍精鍊石LV2", quantity: 2 }],
      inventory: bagOf(yellow(3, 1), blue(2, 2)),
    }),
  )
  await renderStones(bagOf(yellow(3, 3), red(3, 2)), { mergeCrossStones })
  open(yellow(3, 3))
  fireEvent.click(mode("異類"))
  fireEvent.click(inCard("最多"))

  fireEvent.click(inCard("合成"))
  await settle()

  expect(mergeCrossStones).toHaveBeenCalledWith(yellow(3, 3).inventoryId, red(3, 2).inventoryId, 2)
  expect(result()).toHaveAccessibleName("異類合成")
  expect(result()).toHaveTextContent("藍精鍊石LV2×2")
  expect(rowValue("用掉")).toBe("黃精鍊石LV3 ×2")
})

// 規格「Waiting and failures」：BAG_FULL 寫精鍊石
test("Merge_BagFullNamesRefineStones", async () => {
  await renderStones(bagOf(white(1, 4)), {
    mergeStones: vi.fn().mockRejectedValue(new ApiError(400, ["BAG_FULL"])),
  })
  open(white(1, 4))

  fireEvent.click(inCard("合成"))
  await settle()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("哎呀，精鍊石的格子已經滿了……")
  expect(card()).toBeInTheDocument()
})
