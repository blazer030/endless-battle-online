import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { ForgeResultVo } from "../../game/forge"
import type { InventoryVo } from "../../game/inventory"
import { StageContext } from "../stage/stageContext"
import { ForgeScreen, type ForgeScreenApi, type LedgerBookFactory } from "./ForgeScreen"
import {
  bonusOf,
  createForgeApi,
  forgeInventoryWith,
  greenStone,
  ironSword,
  leatherCap,
  redStone,
  redStoneLevel3,
  safeStone,
  smithy,
} from "./testing"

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

// 等待層收掉、彈窗淡入淡出都跑完
const settle = () => flush(5000)

const withInventory = (inventory: InventoryVo, overrides: Partial<ForgeScreenApi> = {}) =>
  createForgeApi({ getInventory: vi.fn().mockResolvedValue(inventory), ...overrides })

const renderRefine = async (api: ForgeScreenApi) => {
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
  fireEvent.click(screen.getByRole("button", { name: "精鍊" }))
  return api
}

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }))
const pickCell = (name: string) => fireEvent.click(screen.getByRole("button", { name }))
const card = () => screen.getByRole("group", { name: "精鍊卡" })
const result = () => screen.getByRole("dialog")
const rowValue = (label: string) =>
  within(result()).getByText(label).nextElementSibling?.textContent ?? null

const swordLabel = "鐵劍 +1，裝備中，精鍊上限 +3"
const baseInventory = () =>
  forgeInventoryWith({ worn: [ironSword], bag: [redStone, greenStone, redStoneLevel3] })

// 精鍊成功後：+2、加成多了精神 +7，用掉一顆紅精鍊石
const refinedInventory = () =>
  forgeInventoryWith({
    worn: [{ ...ironSword, refineLevel: 2, refineBonus: bonusOf({ attack: 3, spirit: 7 }) }],
    bag: [{ ...redStone, quantity: 3 }, greenStone, redStoneLevel3],
  })

// 規格 forge-screen「Only owned stones of the next level」
test("RefineCard_ListsOnlyOwnedStonesOfTheNextLevel", async () => {
  await renderRefine(withInventory(baseInventory()))

  pickCell(swordLabel)

  expect(card()).toHaveTextContent("+1")
  expect(card()).toHaveTextContent("+2")
  expect(card()).toHaveTextContent("成功率 81%")
  expect(card()).toHaveTextContent("上限 +3")
  expect(card()).toHaveTextContent("物理攻擊 +3")
  const stones = within(card())
    .getAllByRole("button", { pressed: true })
    .concat(within(card()).getAllByRole("button", { pressed: false }))
  expect(stones.map((stone) => stone.textContent)).toEqual([
    "紅精鍊石LV2精神\u00A0+1\u2060～\u20608持有 4",
    "綠精鍊石LV2精神\u00A0+1\u2060～\u20608持有 2",
  ])
})

// 規格「No stone of a higher level」：沒有精鍊石時印章停用，改寫去哪拿（各種列法見 ForgeSources）
test("RefineCard_NoStoneOfTheNextLevelDisablesTheSeal", async () => {
  await renderRefine(withInventory(forgeInventoryWith({ worn: [ironSword], bag: [leatherCap] })))

  pickCell(swordLabel)

  expect(card()).toHaveTextContent("Lv 2 精鍊石")
  expect(within(card()).getByRole("button", { name: "精鍊" })).toBeDisabled()
})

// 安全精鍊石：沒有時停用（有的時候能切換，見下一條）
test("RefineCard_SafeStoneIsDisabledWithoutAny", async () => {
  await renderRefine(withInventory(baseInventory()))
  pickCell(swordLabel)
  expect(within(card()).getByRole("switch", { name: /安全精鍊石/ })).toBeDisabled()
})

// 到上限：沒有安全精鍊石那一列，改寫「已達上限」，印章停用
test("RefineCard_AtTheMaximumShowsOnlyTheLimit", async () => {
  const maxed = { ...ironSword, refineLevel: 3 }
  await renderRefine(withInventory(forgeInventoryWith({ worn: [maxed], bag: [safeStone(2)] })))

  pickCell("鐵劍 +3，裝備中，精鍊上限 +3")

  expect(within(card()).queryByRole("switch", { name: /安全精鍊石/ })).not.toBeInTheDocument()
  expect(card()).toHaveTextContent("已達上限")
  expect(within(card()).getByRole("button", { name: "精鍊" })).toBeDisabled()
})

// 送出選的精鍊石與安全精鍊石
test("Refine_SendsTheChosenStoneAndSafeStone", async () => {
  const refine = vi
    .fn()
    .mockResolvedValue(ForgeResultVo.create({ success: true, inventory: refinedInventory() }))
  await renderRefine(
    withInventory(
      forgeInventoryWith({ worn: [ironSword], bag: [redStone, greenStone, safeStone(1)] }),
      { refine },
    ),
  )
  pickCell(swordLabel)

  fireEvent.click(within(card()).getByRole("button", { name: /綠精鍊石LV2/ }))
  fireEvent.click(within(card()).getByRole("switch", { name: /安全精鍊石/ }))
  fireEvent.click(within(card()).getByRole("button", { name: "精鍊" }))
  await settle()

  expect(refine).toHaveBeenCalledWith(ironSword.inventoryId, greenStone.inventoryId, true)
})

// 規格「Refine success shows the rolled stats」＋「Refine again from the same card」
test("Refine_SuccessShowsTheResultAndTheCardMovesOn", async () => {
  await renderRefine(
    withInventory(baseInventory(), {
      refine: vi
        .fn()
        .mockResolvedValue(ForgeResultVo.create({ success: true, inventory: refinedInventory() })),
    }),
  )
  pickCell(swordLabel)

  fireEvent.click(within(card()).getByRole("button", { name: "精鍊" }))
  await settle()

  expect(result()).toHaveAccessibleName("精鍊成功")
  expect(within(result()).getByText("成")).toBeInTheDocument()
  expect(rowValue("擲出")).toBe("精神\u00A0+7")
  expect(rowValue("加成合計")).toBe("物理攻擊\u00A0+3、精神\u00A0+7")
  expect(rowValue("用掉")).toBe("紅精鍊石LV2")
  // 全形空白在比對時會被當成一般空白
  expect(result()).toHaveTextContent("下一次 +2 → +3・成功率 71%")

  click("確定")
  await settle()

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  expect(card()).toHaveTextContent("+2")
  expect(card()).toHaveTextContent("+3")
  expect(card()).toHaveTextContent("紅精鍊石LV3")
})

// 失敗：精鍊石碎了
test("Refine_FailureShowsTheBrokenStone", async () => {
  await renderRefine(
    withInventory(baseInventory(), {
      refine: vi.fn().mockResolvedValue(
        ForgeResultVo.create({
          success: false,
          inventory: forgeInventoryWith({
            worn: [ironSword],
            bag: [{ ...redStone, quantity: 3 }, greenStone],
          }),
        }),
      ),
    }),
  )
  pickCell(swordLabel)

  fireEvent.click(within(card()).getByRole("button", { name: "精鍊" }))
  await settle()

  expect(result()).toHaveAccessibleName("精鍊失敗")
  expect(within(result()).getByText("碎")).toBeInTheDocument()
  expect(rowValue("碎了")).toBe("紅精鍊石LV2")
})

// 規格「Refine again until the maximum」：「再精鍊」照同樣的選擇再送；到上限時停用
test("Refine_AgainRepeatsUntilTheMaximum", async () => {
  const maxed = forgeInventoryWith({
    worn: [{ ...ironSword, refineLevel: 3, refineBonus: bonusOf({ attack: 3, spirit: 9 }) }],
    bag: [redStoneLevel3],
  })
  const refine = vi
    .fn()
    .mockResolvedValueOnce(ForgeResultVo.create({ success: true, inventory: refinedInventory() }))
    .mockResolvedValueOnce(ForgeResultVo.create({ success: true, inventory: maxed }))
  await renderRefine(withInventory(baseInventory(), { refine }))
  pickCell(swordLabel)
  fireEvent.click(within(card()).getByRole("button", { name: "精鍊" }))
  await settle()

  click("再精鍊")
  await settle()

  expect(refine).toHaveBeenNthCalledWith(
    2,
    ironSword.inventoryId,
    redStoneLevel3.inventoryId,
    false,
  )
  expect(within(result()).getByText("已達上限 +3")).toBeInTheDocument()
  expect(within(result()).getByRole("button", { name: "再精鍊" })).toBeDisabled()
})

// 規格「Waiting and failures」：被拒絕時跳共用的失敗彈窗，卡片照舊
test("Refine_RejectedShowsTheFailurePopupAndKeepsTheCard", async () => {
  await renderRefine(
    withInventory(baseInventory(), {
      refine: vi.fn().mockRejectedValue(new ApiError(404, ["ITEM_NOT_FOUND"])),
    }),
  )
  pickCell(swordLabel)

  fireEvent.click(within(card()).getByRole("button", { name: "精鍊" }))
  await settle()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("找不到這件道具")
  expect(card()).toHaveTextContent("+1")
})

// 連線失敗
test("Refine_NetworkFailureSaysConnectionFailed", async () => {
  await renderRefine(
    withInventory(baseInventory(), { refine: vi.fn().mockRejectedValue(new TypeError("斷線")) }),
  )
  pickCell(swordLabel)

  fireEvent.click(within(card()).getByRole("button", { name: "精鍊" }))
  await settle()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("連線失敗")
})
