import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { StageContext } from "../stage/stageContext"
import { BagScreen, type BagScreenApi } from "./BagScreen"
import { bagWith, createBagApi, fighter, makeBagItem, smallSupply } from "./testing"

const woodenSword = makeBagItem({
  inventoryId: 21,
  name: "木劍",
  price: 15,
  contentOrder: 1,
})
const woodenBow = makeBagItem({ inventoryId: 22, name: "木弓", price: 15, contentOrder: 2 })
const steelSword = makeBagItem({
  inventoryId: 23,
  name: "鋼劍",
  price: 400,
  contentOrder: 3,
  refineLevel: 2,
  enhanced: true,
})
const potions = { ...smallSupply, inventoryId: 24, quantity: 23 }
const medal = makeBagItem({ inventoryId: 25, name: "大陸勳章", category: "Medal", price: 10 })
const worthless = makeBagItem({
  inventoryId: 26,
  name: "碎布",
  category: "Material",
  price: 0,
  quantity: 4,
})

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

const renderBag = async (api: BagScreenApi) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <BagScreen api={api} character={fighter} onCharacterChange={vi.fn()} onBack={vi.fn()} />
    </StageContext>,
  )
  await flush()
}

const fullBag = () => bagWith([woodenSword, woodenBow, steelSword, potions, medal, worthless])

const enterBatchMode = async (overrides: Partial<BagScreenApi> = {}) => {
  const api = createBagApi({ getInventory: vi.fn().mockResolvedValue(fullBag()), ...overrides })
  await renderBag(api)
  fireEvent.click(screen.getByRole("button", { name: "批次賣出" }))
  return api
}

const grid = () => within(screen.getByTestId("bag-grid"))
const cell = (name: string) => grid().getByRole("button", { name })
const tab = (label: string) => screen.getByRole("tab", { name: new RegExp(`^${label}`) })
const press = (...names: string[]) => names.forEach((name) => fireEvent.click(cell(name)))
const bar = () => screen.getByRole("group", { name: "批次賣出" })
const queryBar = () => screen.queryByRole("group", { name: "批次賣出" })
const inBar = (name: string) => within(bar()).getByRole("button", { name })
const queryDetails = () => screen.queryByRole("region", { name: "道具詳情" })

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
  localStorage.clear()
  Element.prototype.scrollIntoView = vi.fn()
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 bag-screen「Batch sale mode」
test("BatchMode_SelectingCellsAcrossCategories", async () => {
  await enterBatchMode()
  expect(inBar("賣出")).toBeDisabled()

  press("木劍")
  fireEvent.click(tab("道具"))
  press("小補給藥劑")

  expect(bar()).toHaveTextContent("已選 24 件237 金錢")
  expect(inBar("賣出")).toBeEnabled()
  expect(tab("武器")).toHaveTextContent("武器1")
  expect(tab("道具")).toHaveTextContent("道具1")
  expect(tab("材料")).toHaveTextContent(/^材料$/)
  expect(cell("小補給藥劑")).toHaveAttribute("aria-pressed", "true")
  expect(queryDetails()).not.toBeInTheDocument()
})

// 批次模式碰不到上半部，也不能擴充
test("BatchMode_UpperHalfIsInertAndExpansionIsHidden", async () => {
  await enterBatchMode()

  for (const element of [
    screen.getByRole("button", { name: "武器：鐵劍" }),
    screen.getByRole("button", { name: "補給欄" }),
    screen.getByRole("group", { name: "能力與戰鬥數值" }),
  ])
    expect(element.closest("[inert]")).not.toBeNull()
  expect(screen.queryByRole("button", { name: /^擴充/ })).not.toBeInTheDocument()
  expect(cell("木劍").closest("[inert]")).toBeNull()
})

test("BatchMode_PressingASelectedCellAgain", async () => {
  await enterBatchMode()
  press("木劍")
  fireEvent.click(tab("道具"))
  press("小補給藥劑")
  fireEvent.click(tab("武器"))
  expect(within(cell("木劍")).getByTestId("tick")).toBeInTheDocument()

  press("木劍")

  expect(cell("木劍")).toHaveAttribute("aria-pressed", "false")
  expect(bar()).toHaveTextContent("已選 23 件230 金錢")
})

// 換排序也保留選取
test("BatchMode_ChangingTheSortKeepsTheSelection", async () => {
  await enterBatchMode()
  press("木劍")

  fireEvent.click(screen.getByRole("button", { name: /^排序：/ }))
  fireEvent.click(screen.getAllByRole("option")[1])

  expect(cell("木劍")).toHaveAttribute("aria-pressed", "true")
  expect(bar()).toHaveTextContent("已選 1 件")
})

test("BatchMode_SelectAllSkipsEnhancedEquipment", async () => {
  await enterBatchMode()

  fireEvent.click(screen.getByRole("button", { name: "全選" }))

  expect(cell("木劍")).toHaveAttribute("aria-pressed", "true")
  expect(cell("木弓")).toHaveAttribute("aria-pressed", "true")
  expect(cell("鋼劍")).toHaveAttribute("aria-pressed", "false")
  expect(screen.getByRole("button", { name: "全不選" })).toBeInTheDocument()
})

test("BatchMode_DeselectAllClearsOnlyTheCurrentCategory", async () => {
  await enterBatchMode()
  press("木劍", "木弓")
  fireEvent.click(tab("道具"))
  press("小補給藥劑")
  fireEvent.click(tab("武器"))

  fireEvent.click(screen.getByRole("button", { name: "全不選" }))

  expect(bar()).toHaveTextContent("已選 23 件")
  expect(cell("木劍")).toHaveAttribute("aria-pressed", "false")
  expect(tab("道具")).toHaveTextContent("道具1")
})

test("BatchMode_CellsThatCannotBeSelected", async () => {
  await enterBatchMode()

  fireEvent.click(tab("勳章"))
  expect(cell("大陸勳章")).toBeDisabled()
  expect(screen.getByRole("button", { name: "全選" })).toBeDisabled()

  fireEvent.click(tab("材料"))
  expect(cell("碎布")).toBeDisabled()
})

test("BatchMode_LeavingTheMode", async () => {
  await enterBatchMode()
  press("木劍", "木弓")

  fireEvent.click(inBar("取消"))

  expect(queryBar()).not.toBeInTheDocument()
  expect(cell("木劍")).not.toHaveAttribute("aria-pressed")
  expect(screen.getByRole("button", { name: "武器：鐵劍" }).closest("[inert]")).toBeNull()
  expect(screen.getByRole("button", { name: /^擴充/ })).toBeInTheDocument()
  // 再進來是空的
  fireEvent.click(screen.getByRole("button", { name: "批次賣出" }))
  expect(bar()).toHaveTextContent("已選 0 件0 金錢")
})

// 開著的詳情卡在進入時收起；離開後點格子照舊開詳情
test("BagScreen_AfterLeavingBatchMode_CellOpensItemDetails", async () => {
  await renderBag(createBagApi({ getInventory: vi.fn().mockResolvedValue(fullBag()) }))
  press("木劍")
  expect(queryDetails()).toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "批次賣出" }))
  expect(queryDetails()).not.toBeInTheDocument()

  fireEvent.click(inBar("取消"))
  press("木劍")
  expect(queryDetails()).toBeInTheDocument()
})

// 規格 bag-screen「Batch sale dialog」
const dialog = () => screen.getByRole("dialog", { name: "確認批次賣出" })
const queryDialog = () => screen.queryByRole("dialog", { name: "確認批次賣出" })
const rows = () => within(dialog()).getAllByRole("listitem")
const row = (name: string) =>
  within(dialog())
    .getAllByRole("listitem")
    .find((entry) => entry.textContent.includes(name))!
const inRow = (name: string, button: string) =>
  within(row(name)).getByRole("button", { name: button })
const pressTimes = (name: string, button: string, times: number) => {
  for (let count = 0; count < times; count++) fireEvent.click(inRow(name, button))
}
const confirmSale = async () => {
  fireEvent.click(within(dialog()).getByRole("button", { name: "確定賣出" }))
  await flush()
}

// 木劍、鋼劍 +2、整疊 23 個藥都選好，打開確認視窗
const openDialog = async (overrides: Partial<BagScreenApi> = {}) => {
  const api = await enterBatchMode(overrides)
  press("木劍", "鋼劍")
  fireEvent.click(tab("道具"))
  press("小補給藥劑")
  fireEvent.click(inBar("賣出"))
  return api
}

test("BatchDialog_ConfirmingABatch", async () => {
  await openDialog()

  expect(rows().map((entry) => entry.textContent)).toEqual([
    expect.stringMatching(/^鋼劍 \+2精鍊與鑲嵌不會補償/),
    expect.stringMatching(/^木劍/),
    expect.stringMatching(/^小補給藥劑/),
  ])
  expect(within(row("小補給藥劑")).getByText("23")).toBeInTheDocument()
  expect(row("木劍")).not.toHaveTextContent("精鍊與鑲嵌不會補償")
  expect(dialog()).toHaveTextContent("共25件獲得437金錢")
})

test("BatchDialog_LoweringAStack", async () => {
  const api = await openDialog({
    sellBatch: vi.fn().mockResolvedValue(bagWith([{ ...potions, quantity: 13 }])),
  })

  pressTimes("小補給藥劑", "減少", 13)
  expect(dialog()).toHaveTextContent("共12件獲得307金錢")
  await confirmSale()

  expect(api.sellBatch).toHaveBeenCalledTimes(1)
  expect(api.sellBatch).toHaveBeenCalledWith([
    { inventoryId: 23, quantity: 1 },
    { inventoryId: 21, quantity: 1 },
    { inventoryId: 24, quantity: 10 },
  ])
  expect(api.sell).not.toHaveBeenCalled()
})

test("BatchDialog_QuantityLimits", async () => {
  await openDialog()

  expect(inRow("小補給藥劑", "增加")).toBeDisabled()
  expect(inRow("小補給藥劑", "減少")).toBeEnabled()
  pressTimes("小補給藥劑", "減少", 22)
  expect(inRow("小補給藥劑", "減少")).toBeDisabled()
  expect(inRow("小補給藥劑", "增加")).toBeEnabled()
  for (const name of ["木劍", "鋼劍"])
    expect(within(row(name)).queryByRole("button")).not.toBeInTheDocument()
})

test("BatchDialog_ASuccessfulBatch", async () => {
  const api = await openDialog({
    sellBatch: vi.fn().mockResolvedValue(bagWith([{ ...potions, quantity: 13 }])),
  })
  pressTimes("小補給藥劑", "減少", 13)

  await confirmSale()

  expect(queryDialog()).not.toBeInTheDocument()
  expect(queryBar()).not.toBeInTheDocument()
  expect(cell("小補給藥劑")).toHaveTextContent("×13")
  expect(screen.getByRole("status")).toHaveTextContent("賣出 12 件，獲得 307 金錢")
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  fireEvent.click(tab("武器"))
  expect(grid().queryByRole("button", { name: /劍$/ })).not.toBeInTheDocument()
})

test("BatchDialog_CancellingKeepsTheSelection", async () => {
  await openDialog()
  pressTimes("小補給藥劑", "減少", 13)

  fireEvent.click(within(dialog()).getByRole("button", { name: "取消" }))

  expect(queryDialog()).not.toBeInTheDocument()
  expect(bar()).toHaveTextContent("已選 12 件307 金錢")
  expect(cell("小補給藥劑")).toHaveAttribute("aria-pressed", "true")
  fireEvent.click(tab("武器"))
  expect(cell("木劍")).toHaveAttribute("aria-pressed", "true")
  expect(cell("鋼劍")).toHaveAttribute("aria-pressed", "true")
})

// 規格 bag-screen「The controls behind the dialog cannot change the selection」
test("BatchDialog_ControlsBehindAreInert", async () => {
  await openDialog({ sellBatch: vi.fn().mockRejectedValue(new TypeError("offline")) })
  const behind = () => [
    cell("小補給藥劑"),
    tab("武器"),
    screen.getByRole("button", { name: /^全(不)?選$/ }),
    screen.getByRole("button", { name: "城鎮" }),
    inBar("取消"),
    inBar("賣出"),
  ]

  for (const element of behind()) expect(element.closest("[inert]")).not.toBeNull()
  expect(dialog().closest("[inert]")).toBeNull()

  await confirmSale()
  const failure = screen.getByRole("alertdialog")
  expect(failure.closest("[inert]")).toBeNull()
  fireEvent.click(within(failure).getByRole("button"))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })
  expect(screen.queryByRole("alertdialog")).toBeNull()

  fireEvent.click(within(dialog()).getByRole("button", { name: "取消" }))
  for (const element of behind()) expect(element.closest("[inert]")).toBeNull()
})

test("BatchDialog_TheRequestDoesNotReachTheServer", async () => {
  const api = await openDialog({ sellBatch: vi.fn().mockRejectedValue(new TypeError("offline")) })

  await confirmSale()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("連線失敗")
  expect(dialog()).toHaveTextContent("共25件獲得437金錢")
  expect(api.getInventory).toHaveBeenCalledTimes(1)
})

// 其他認得的原因照既有文字，不重讀
test("BatchDialog_AnotherRefusalKeepsTheSelection", async () => {
  const api = await openDialog({
    sellBatch: vi.fn().mockRejectedValue(new ApiError(400, ["EQUIPPED"])),
  })

  await confirmSale()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("請先卸下這件裝備")
  expect(dialog()).toHaveTextContent("共25件獲得437金錢")
  expect(api.getInventory).toHaveBeenCalledTimes(1)
})

test("BatchDialog_AStackChangedOnTheServer", async () => {
  await enterBatchMode({
    getInventory: vi
      .fn()
      .mockResolvedValueOnce(fullBag())
      .mockResolvedValue(bagWith([steelSword, { ...potions, quantity: 8 }])),
    sellBatch: vi.fn().mockRejectedValue(new ApiError(400, ["INVALID_QUANTITY"])),
  })
  press("木劍")
  fireEvent.click(tab("道具"))
  press("小補給藥劑")
  fireEvent.click(inBar("賣出"))

  await confirmSale()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("道具數量已變動")
  expect(rows()).toHaveLength(1)
  expect(within(row("小補給藥劑")).getByText("8")).toBeInTheDocument()
  expect(dialog()).toHaveTextContent("共8件獲得80金錢")
})

// 選的都不在了：沒有東西可確認，視窗收掉、留在批次模式
test("BatchDialog_NothingLeftAfterReloadingClosesTheDialog", async () => {
  await enterBatchMode({
    getInventory: vi
      .fn()
      .mockResolvedValueOnce(fullBag())
      .mockResolvedValue(bagWith([potions])),
    sellBatch: vi.fn().mockRejectedValue(new ApiError(400, ["ITEM_NOT_FOUND"])),
  })
  press("木劍")
  fireEvent.click(inBar("賣出"))

  await confirmSale()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("道具數量已變動")
  expect(queryDialog()).not.toBeInTheDocument()
  expect(bar()).toHaveTextContent("已選 0 件")
})

// 重讀也失敗：說的還是原本的原因，選取不動
test("BatchDialog_ReloadFailureKeepsTheSelection", async () => {
  await openDialog({
    getInventory: vi
      .fn()
      .mockResolvedValueOnce(fullBag())
      .mockRejectedValue(new TypeError("offline")),
    sellBatch: vi.fn().mockRejectedValue(new ApiError(400, ["ITEM_NOT_FOUND"])),
  })

  await confirmSale()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("道具數量已變動")
  expect(dialog()).toHaveTextContent("共25件獲得437金錢")
})
