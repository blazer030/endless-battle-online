import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { StageContext } from "../stage/stageContext"
import { ForgeScreen, type ForgeScreenApi, type LedgerBookFactory } from "./ForgeScreen"
import { createForgeApi, fakeLedgerBook, smithy } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

const noAnimation: LedgerBookFactory = async () => null

type Options = {
  api?: ForgeScreenApi
  onCharacterChange?: () => void
  onBack?: () => void
  createLedgerBook?: LedgerBookFactory
}

const renderForge = async ({
  api = createForgeApi(),
  onCharacterChange = vi.fn(),
  onBack = vi.fn(),
  createLedgerBook = noAnimation,
}: Options = {}) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ForgeScreen
        api={api}
        character={smithy}
        onCharacterChange={onCharacterChange}
        onBack={onBack}
        onOpenSource={vi.fn()}
        createLedgerBook={createLedgerBook}
      />
    </StageContext>,
  )
  await flush()
  return { api, onCharacterChange, onBack }
}

const never = () => new Promise<never>(() => {})
const smithSays = () => screen.queryByTestId("smith-line")?.textContent ?? null
const middleLedger = () => screen.getByTestId("ledger-name").textContent
const shelf = () => screen.getByRole("group", { name: "帳簿" })

const drag = (target: HTMLElement, dx: number) => {
  fireEvent.pointerDown(target, { clientX: 200 })
  fireEvent.pointerUp(target, { clientX: 200 + dx })
}

// 規格 forge-screen「Loading the forge screen」：打開時讀角色、背包、配方，讀到的角色交回城鎮
test("ForgeScreen_LoadsCharacterInventoryAndRecipes", async () => {
  const { api, onCharacterChange } = await renderForge()

  expect(api.getMyCharacter).toHaveBeenCalledOnce()
  expect(api.getInventory).toHaveBeenCalledOnce()
  expect(api.getRecipes).toHaveBeenCalledOnce()
  expect(api.getRefineStones).toHaveBeenCalledOnce()
  expect(onCharacterChange).toHaveBeenCalledWith(smithy)
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("52,300")
})

// 讀取中金錢不寫字
test("ForgeScreen_MoneyIsBlankWhileLoading", async () => {
  await renderForge({ api: createForgeApi({ getRecipes: vi.fn(never) }) })

  expect(screen.getByLabelText("持有金錢")).toHaveTextContent(/^$/)
})

// 「市集」回城鎮
test("ForgeScreen_BackReturnsToTheMarket", async () => {
  const { onBack } = await renderForge()

  fireEvent.click(screen.getByRole("button", { name: "市集" }))

  expect(onBack).toHaveBeenCalledOnce()
})

// 規格「The smith does not speak the failure」：讀取失敗時鐵匠不說找不到帳簿
test("the smith does not speak the load failure", async () => {
  await renderForge({
    api: createForgeApi({ getInventory: vi.fn().mockRejectedValue(new Error("斷線")) }),
  })

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(smithSays()).not.toBe("嘖，帳簿一時找不到……")
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
})

// 規格 action-feedback「The speech bubble is hidden under the popup」：重讀時才回到帳簿的招呼
test("the speech bubble is hidden under the load failure popup", async () => {
  const getInventory = vi.fn().mockRejectedValueOnce(new Error("斷線")).mockImplementation(never)
  await renderForge({ api: createForgeApi({ getInventory }) })

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(screen.queryByTestId("smith-line")).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })
  expect(smithSays()).toBe("鐵砧空著呢。放上來，\n我幫你把鈍邊都砸平整。")
})

// 帳簿闔著時也跳彈窗；「回城鎮」離開鐵舖
test("回城鎮 leaves the forge after a failed load", async () => {
  const { onBack } = await renderForge({
    api: createForgeApi({ getRecipes: vi.fn().mockRejectedValue(new Error("斷線")) }),
  })

  fireEvent.click(screen.getByRole("button", { name: "回城鎮" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })
  expect(onBack).toHaveBeenCalledOnce()
})

// 規格「Back button while a ledger is open」：帳簿沒闔上時「市集」停用，闔上後才能回去
test("ForgeScreen_BackDisabledWhileALedgerIsOpen", async () => {
  const ledgerBook = fakeLedgerBook()
  const { onBack } = await renderForge({ createLedgerBook: ledgerBook.create })
  const back = () => screen.getByRole("button", { name: "市集" })

  fireEvent.click(screen.getByRole("button", { name: "精鍊" }))
  await flush()
  expect(back()).toBeDisabled()
  await act(async () => ledgerBook.finish())
  expect(back()).toBeDisabled()

  fireEvent.click(screen.getByRole("button", { name: "闔上帳簿" }))
  await flush()
  expect(back()).toBeDisabled()
  await act(async () => ledgerBook.finish())

  expect(back()).toBeEnabled()
  fireEvent.click(back())
  expect(onBack).toHaveBeenCalledOnce()
})

// 規格 forge-screen「Smith and ledger shelf」：三本依精鍊、鑲嵌、合成；精鍊在中間，鐵匠聊精鍊
test("ForgeScreen_ShelfHoldsThreeLedgersWithRefineInTheMiddle", async () => {
  await renderForge()

  expect(
    Array.from(shelf().querySelectorAll("button"), (button) => button.getAttribute("aria-label")),
  ).toEqual(["精鍊", "鑲嵌", "合成"])
  expect(middleLedger()).toBe("精鍊")
  expect(smithSays()).toBe("鐵砧空著呢。放上來，\n我幫你把鈍邊都砸平整。")
})

// 點旁邊那本換到中間，台詞跟著換
test("ForgeScreen_ClickingASideLedgerBringsItToTheMiddle", async () => {
  await renderForge()

  fireEvent.click(screen.getByRole("button", { name: "合成" }))

  expect(middleLedger()).toBe("合成")
  expect(smithSays()).toBe("材料都帶齊了吧？剩下的，\n交給我的爐子跟鎚子。")
})

// 規格「Swipe changes the ledger and the line」：精鍊在中間時左滑 60px，鑲嵌到中間
test("ForgeScreen_SwipeLeftBringsTheNextLedger", async () => {
  await renderForge()

  drag(shelf(), -60)

  expect(middleLedger()).toBe("鑲嵌")
  expect(smithSays()).toBe("裝備上的槽可不是裝飾品。\n挑顆合適的石頭放進去吧。")
})

// 右滑回上一本（循環：精鍊的上一本是合成）
test("ForgeScreen_SwipeRightBringsThePreviousLedger", async () => {
  await renderForge()

  drag(shelf(), 60)

  expect(middleLedger()).toBe("合成")
})

// 滑動放開後的 click 不算點到書
test("ForgeScreen_ClickAfterASwipeIsIgnored", async () => {
  await renderForge()
  const socket = screen.getByRole("button", { name: "鑲嵌" })

  drag(socket, -60)
  fireEvent.click(socket)

  expect(middleLedger()).toBe("鑲嵌")
  expect(smithSays()).toBe("裝備上的槽可不是裝飾品。\n挑顆合適的石頭放進去吧。")
})

// 規格「Ledger book」：開書動畫播放時點旁邊那本或滑動都不換本
test("ForgeScreen_SideLedgerIgnoredWhileTheBookOpens", async () => {
  const ledgerBook = fakeLedgerBook()
  await renderForge({ createLedgerBook: ledgerBook.create })

  fireEvent.click(screen.getByRole("button", { name: "精鍊" }))
  await flush()
  fireEvent.click(screen.getByRole("button", { name: "鑲嵌" }))
  drag(shelf(), -60)

  expect(ledgerBook.book.open).toHaveBeenCalledTimes(1)
  expect(middleLedger()).toBe("精鍊")
})

// 規格「Short drag is a click」：在中間那本拖 20px 放開，翻開那本、不換本
test("ForgeScreen_ShortDragOnTheMiddleLedgerOpensIt", async () => {
  const ledgerBook = fakeLedgerBook()
  await renderForge({ createLedgerBook: ledgerBook.create })
  const refine = screen.getByRole("button", { name: "精鍊" })

  drag(refine, -20)
  fireEvent.click(refine)

  expect(middleLedger()).toBe("精鍊")
  expect(smithSays()).toBe("嗯，我瞧瞧。")
  expect(ledgerBook.book.open).toHaveBeenCalledWith(0, 624)
})
