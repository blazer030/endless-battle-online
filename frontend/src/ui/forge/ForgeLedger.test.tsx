import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { makeInventory } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { ForgeScreen, type ForgeScreenApi, type LedgerBookFactory } from "./ForgeScreen"
import {
  createForgeApi,
  fakeLedgerBook,
  forgeInventoryWith,
  ironSword,
  leatherCap,
  silverRing,
  smithy,
} from "./testing"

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

const renderForge = async ({
  api = createForgeApi(),
  createLedgerBook = noAnimation,
}: { api?: ForgeScreenApi; createLedgerBook?: LedgerBookFactory } = {}) => {
  const view = render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ForgeScreen
        api={api}
        character={smithy}
        onCharacterChange={vi.fn()}
        onBack={vi.fn()}
        onOpenSource={vi.fn()}
        createLedgerBook={createLedgerBook}
      />
    </StageContext>,
  )
  await flush()
  return { api, view }
}

const never = () => new Promise<never>(() => {})
const smithSays = () => screen.queryByTestId("smith-line")?.textContent ?? null
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }))
const page = (name = "精鍊") => screen.getByRole("region", { name })
const tabs = () => within(screen.getByRole("tablist", { name: "分類" })).getAllByRole("tab")
const cells = () => within(screen.getByRole("group", { name: "裝備" })).getAllByRole("button")
const section = (name: string) => screen.queryByRole("list", { name })

// 規格 forge-screen「Ledger book」＋「Smith and ledger shelf」的台詞：開書「嗯，我瞧瞧。」，翻開後對話框收起
test("ForgeLedger_OpeningSaysTheLineThenHidesTheBubble", async () => {
  const ledgerBook = fakeLedgerBook()
  await renderForge({ createLedgerBook: ledgerBook.create })

  click("精鍊")

  expect(smithSays()).toBe("嗯，我瞧瞧。")
  expect(screen.queryByRole("region", { name: "精鍊" })).not.toBeInTheDocument()
  await act(async () => ledgerBook.finish())
  expect(smithSays()).toBeNull()
  expect(page()).toBeInTheDocument()
})

// 皮扣帶闔上：闔書台詞，播完回到帳簿架與招呼
test("ForgeLedger_StrapClosesTheBook", async () => {
  const ledgerBook = fakeLedgerBook()
  await renderForge({ createLedgerBook: ledgerBook.create })
  click("鑲嵌")
  click("鑲嵌")
  await act(async () => ledgerBook.finish())

  click("闔上帳簿")

  expect(ledgerBook.book.close).toHaveBeenCalledWith(1, 624)
  expect(smithSays()).toBe("還有要敲的，\n隨時拿過來。")
  await act(async () => ledgerBook.finish())
  expect(screen.queryByRole("region", { name: "鑲嵌" })).not.toBeInTheDocument()
  expect(smithSays()).toBe("裝備上的槽可不是裝飾品。\n挑顆合適的石頭放進去吧。")
})

// 規格「Without PixiJS the book switches at once」
test("ForgeLedger_WithoutPixiJSTheBookSwitchesAtOnce", async () => {
  await renderForge()

  click("精鍊")
  expect(page()).toBeInTheDocument()
  click("闔上帳簿")

  expect(screen.queryByRole("region", { name: "精鍊" })).not.toBeInTheDocument()
})

// 規格「Loading the forge screen」：讀取中帳簿照樣能翻開，書頁 6 列空白、沒有書籤
test("ForgeLedger_LoadingShowsBlankRowsWithoutBookmarks", async () => {
  await renderForge({ api: createForgeApi({ getRecipes: vi.fn(never) }) })

  click("精鍊")

  expect(screen.getAllByTestId("ledger-skeleton")).toHaveLength(6)
  expect(screen.queryByRole("tablist", { name: "分類" })).not.toBeInTheDocument()
})

const closePopup = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })

// 規格「Load failure can retry」：不論帳簿有沒有翻開都跳共用的讀取失敗彈窗，翻開的書頁維持 6 列空白；再試一次三個都重送
test("a failed load shows the load failure popup whether or not a ledger is open", async () => {
  let fail: () => void = () => {}
  const getRecipes = vi
    .fn()
    .mockReturnValueOnce(
      new Promise<never>((_, reject) => {
        fail = () => reject(new Error("斷線"))
      }),
    )
    .mockResolvedValue([])
  const { api } = await renderForge({ api: createForgeApi({ getRecipes }) })
  click("精鍊")
  fail()
  await flush()

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(screen.getAllByTestId("ledger-skeleton")).toHaveLength(6)
  expect(screen.queryByRole("tablist", { name: "分類" })).not.toBeInTheDocument()
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()

  click("再試一次")
  await closePopup()
  await flush()

  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  expect(api.getInventory).toHaveBeenCalledTimes(2)
  expect(api.getRecipes).toHaveBeenCalledTimes(2)
  expect(api.getRefineStones).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(cells()).toHaveLength(1)
})

// 規格「Refine page leaves out accessories」
test("ForgeLedger_RefinePageLeavesOutAccessories", async () => {
  await renderForge({
    api: createForgeApi({
      getInventory: vi
        .fn()
        .mockResolvedValue(forgeInventoryWith({ worn: [ironSword, silverRing] })),
    }),
  })

  click("精鍊")

  expect(tabs().map((tab) => tab.getAttribute("aria-label"))).toEqual([
    "全部",
    "武器",
    "頭部",
    "身體",
    "手部",
    "腳部",
  ])
  expect(cells().map((cell) => cell.getAttribute("aria-label"))).toEqual([
    "鐵劍 +1，裝備中，精鍊上限 +3",
  ])
})

// 身上的放「裝備中」段、格子不加標記；精鍊過的標「+N」；到上限的標「上限」
test("ForgeLedger_WornItemsSitInTheirOwnSection", async () => {
  await renderForge({
    api: createForgeApi({
      getInventory: vi
        .fn()
        .mockResolvedValue(
          forgeInventoryWith({ worn: [ironSword], bag: [{ ...leatherCap, refineLevel: 2 }] }),
        ),
    }),
  })

  click("精鍊")

  const sword = within(section("裝備中")!).getByRole("button")
  const cap = within(section("背包")!).getByRole("button")
  expect(sword).toHaveTextContent(/^\+1$/)
  expect(within(sword).getByText("+1")).toBeInTheDocument()
  expect(within(cap).getByText("上限")).toBeInTheDocument()
  expect(screen.getByRole("heading", { name: "裝備中" })).toBeInTheDocument()
  expect(screen.getByRole("heading", { name: "背包" })).toBeInTheDocument()
})

// 規格「Only the worn section」：書籤篩掉背包的之後，空的段連小標都不出
test("ForgeLedger_OnlyTheWornSection", async () => {
  await renderForge({
    api: createForgeApi({
      getInventory: vi
        .fn()
        .mockResolvedValue(forgeInventoryWith({ worn: [leatherCap], bag: [ironSword] })),
    }),
  })
  click("精鍊")

  fireEvent.click(screen.getByRole("tab", { name: "頭部" }))

  expect(within(section("裝備中")!).getByRole("button")).toHaveAccessibleName(/^皮帽/)
  expect(section("背包")).toBeNull()
  expect(screen.queryByRole("heading", { name: "背包" })).toBeNull()
})

// 規格「Only the bag section」
test("ForgeLedger_OnlyTheBagSection", async () => {
  await renderForge({
    api: createForgeApi({
      getInventory: vi.fn().mockResolvedValue(forgeInventoryWith({ bag: [ironSword] })),
    }),
  })

  click("精鍊")

  expect(within(section("背包")!).getByRole("button")).toHaveAccessibleName(/^鐵劍/)
  expect(screen.queryByRole("heading", { name: "裝備中" })).toBeNull()
})

// 規格「Nothing to refine」：兩段都空寫一行字、不出小標
test("ForgeLedger_NothingToRefine", async () => {
  await renderForge({
    api: createForgeApi({ getInventory: vi.fn().mockResolvedValue(forgeInventoryWith({})) }),
  })

  click("精鍊")

  expect(page()).toHaveTextContent("沒有可精鍊的裝備。")
  expect(screen.queryByRole("heading", { name: "裝備中" })).toBeNull()
  expect(screen.queryByRole("heading", { name: "背包" })).toBeNull()
})

// 規格「Inactive worn item」：失效的那格標出來，照樣能打開精鍊卡
test("ForgeLedger_InactiveWornItemIsMarkedAndStillOpens", async () => {
  const inventory = makeInventory([], {
    equipment: [{ slot: "Weapon", quantity: 1, item: ironSword, active: false }],
  })
  await renderForge({
    api: createForgeApi({ getInventory: vi.fn().mockResolvedValue(inventory) }),
  })
  click("精鍊")

  const sword = within(section("裝備中")!).getByRole("button")
  expect(sword.dataset.inactive).toBe("true")
  fireEvent.click(sword)

  expect(screen.getByRole("group", { name: "精鍊卡" })).toHaveTextContent("鐵劍")
})

// 換書籤翻一頁，只列那一類
test("ForgeLedger_BookmarkTurnsToItsCategory", async () => {
  const ledgerBook = fakeLedgerBook()
  await renderForge({
    createLedgerBook: ledgerBook.create,
    api: createForgeApi({
      getInventory: vi
        .fn()
        .mockResolvedValue(forgeInventoryWith({ worn: [ironSword], bag: [leatherCap] })),
    }),
  })
  click("精鍊")
  await act(async () => ledgerBook.finish())

  fireEvent.click(screen.getByRole("tab", { name: "頭部" }))
  await act(async () => ledgerBook.finish())

  expect(ledgerBook.book.turn).toHaveBeenCalledOnce()
  expect(screen.getByRole("tab", { name: "頭部" })).toHaveAttribute("aria-selected", "true")
  expect(cells().map((cell) => cell.getAttribute("aria-label"))).toEqual(["皮帽，精鍊上限 +2"])
})

// 規格「Ledger book」：鐵舖關閉時翻書被銷毀
test("ForgeLedger_LeavingDisposesTheBook", async () => {
  const ledgerBook = fakeLedgerBook()
  const { view } = await renderForge({ createLedgerBook: ledgerBook.create })

  view.unmount()

  expect(ledgerBook.book.dispose).toHaveBeenCalledOnce()
})

// 規格「Forge scroll hints」：格子放不下時只有下緣的提示，捲到底換成上緣
test("ForgeLedger_GridShowsScrollHintsAtTheEdgesWithMore", async () => {
  await renderForge()
  click("精鍊")
  const grid = screen.getByRole("group", { name: "裝備" })

  const scrollTo = (scrollTop: number) => {
    for (const [key, value] of Object.entries({ scrollTop, clientHeight: 300, scrollHeight: 600 }))
      Object.defineProperty(grid, key, { configurable: true, value })
    fireEvent.scroll(grid)
  }
  scrollTo(0)
  expect(screen.queryByTestId("ledger-up")).not.toBeInTheDocument()
  expect(screen.getByTestId("ledger-down")).toBeInTheDocument()

  scrollTo(300)
  expect(screen.getByTestId("ledger-up")).toBeInTheDocument()
  expect(screen.queryByTestId("ledger-down")).not.toBeInTheDocument()
})
