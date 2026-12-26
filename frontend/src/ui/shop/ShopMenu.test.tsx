import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ShopLeaveMilliseconds, ShopZoomMilliseconds } from "../../motion/timings"
import { StageContext } from "../stage/stageContext"
import { ShopScreen, type MenuBookFactory, type ShopScreenApi } from "./ShopScreen"
import { buyer, createShopApi, fakeMenuBook, heavyBlade, ironSword, potion } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const flush = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const noAnimation: MenuBookFactory = async () => null

const renderShop = async ({
  api = createShopApi(),
  createMenuBook = noAnimation,
}: { api?: ShopScreenApi; createMenuBook?: MenuBookFactory } = {}) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ShopScreen
        api={api}
        character={buyer}
        onCharacterChange={vi.fn()}
        onBack={vi.fn()}
        createMenuBook={createMenuBook}
      />
    </StageContext>,
  )
  await flush()
  return { api }
}

const never = () => new Promise<never>(() => {})

const scrollTo = (
  element: HTMLElement,
  metrics: { scrollTop: number; clientHeight: number; scrollHeight: number },
) => {
  for (const [key, value] of Object.entries(metrics))
    Object.defineProperty(element, key, { configurable: true, value })
  fireEvent.scroll(element)
}
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

const enter = async (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }))
  await flush(ShopZoomMilliseconds)
}

const leave = async () => {
  click("商店街")
  await flush(ShopLeaveMilliseconds)
}

const openMenu = async (shopName = "鐵砧鍛冶屋") => {
  click(`${shopName} 的菜單`)
  await flush()
}

const bookmarks = () =>
  within(screen.getByRole("tablist", { name: "商品分類" })).getAllByRole("tab")
const goodsList = () => screen.getByRole("list", { name: "商品" })
const rows = () => within(goodsList()).getAllByRole("listitem")
const row = (name: string) => rows().find((item) => within(item).queryByText(name) !== null)!

// 規格 shop-screen「Inside a shop」：進店有店長、招呼語、金錢與菜單名牌；「商店街」回列表
test("ShopInterior_EnterAndGoBack", async () => {
  await renderShop()

  await enter("Lv 2 鐵砧鍛冶屋")

  expect(screen.getByRole("img", { name: "矮人鐵匠・巴爾克" })).toBeInTheDocument()
  expect(screen.getByText("哼，要買就挑把結實的，別讓鐵砧丟臉。")).toBeInTheDocument()
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("52,300")
  const menu = screen.getByRole("button", { name: "鐵砧鍛冶屋 的菜單" })
  expect(menu).toHaveTextContent("Lv 2")
  expect(menu).toHaveTextContent("鐵砧鍛冶屋")
  expect(screen.queryByRole("list", { name: "商店" })).not.toBeInTheDocument()

  await leave()

  expect(screen.getByRole("list", { name: "商店" })).toBeInTheDocument()
})

// 從店裡回店列表時，列表停在進店前捲到的位置
test("ShopList_KeepsItsScrollPositionAfterLeavingAShop", async () => {
  await renderShop()
  scrollTo(screen.getByRole("list", { name: "商店" }), {
    scrollTop: 490,
    clientHeight: 550,
    scrollHeight: 1040,
  })

  await enter("Lv 7 龍鱗秘庫")
  // 進店前捲到底（下面沒有內容）；讓回來的新列表比較長，暗示要照新列表重算成上下都有
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(550)
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(2000)
  await leave()

  const list = screen.getByRole("list", { name: "商店" })
  expect(list.scrollTop).toBe(490)
  expect([list.dataset.moreTop, list.dataset.moreBottom]).toEqual(["true", "true"])
})

// 規格 shop-screen「Shop list」：不鎖等級，Lv 1 角色也能進 Lv 7 的店
test("ShopInterior_LowLevelCharacterEntersTheTopShop", async () => {
  await renderShop()

  await enter("Lv 7 龍鱗秘庫")

  expect(screen.getByRole("img", { name: "龍人守庫者・薩格" })).toBeInTheDocument()
  expect(screen.getByText("能走到這裡的冒險者……已經不多了。")).toBeInTheDocument()
})

// 翻書模組進店建立、離店銷毀，同一時間只有一個 Pixi Application
test("MenuBook_DisposedWhenLeavingTheShop", async () => {
  const menuBook = fakeMenuBook()
  await renderShop({ createMenuBook: menuBook.create })

  await enter("Lv 2 鐵砧鍛冶屋")
  expect(menuBook.create).toHaveBeenCalledTimes(1)
  expect(menuBook.book.dispose).not.toHaveBeenCalled()

  await leave()

  expect(menuBook.book.dispose).toHaveBeenCalledTimes(1)
})

// 翻書模組還沒建好就離店：建好時直接銷毀
test("MenuBook_DisposedWhenReadyAfterLeaving", async () => {
  const menuBook = fakeMenuBook()
  let ready: (book: typeof menuBook.book) => void = () => {}
  const createMenuBook: MenuBookFactory = () =>
    new Promise((resolve) => {
      ready = resolve
    })
  await renderShop({ createMenuBook })

  await enter("Lv 2 鐵砧鍛冶屋")
  await leave()
  await act(async () => ready(menuBook.book))

  expect(menuBook.book.dispose).toHaveBeenCalledTimes(1)
})

// 按「商店街」後淡出的那段時間，櫃檯上的菜單不再接受點擊
test("ShopInterior_MenuIgnoresClicksWhileLeaving", async () => {
  await renderShop()
  await enter("Lv 2 鐵砧鍛冶屋")

  click("商店街")
  click("鐵砧鍛冶屋 的菜單")
  await flush()

  expect(screen.queryByRole("tablist", { name: "商品分類" })).not.toBeInTheDocument()
})

// 進店讀該店商品；同一次打開讀過的店不重讀
test("ShopInterior_LoadsGoodsOncePerShop", async () => {
  const { api } = await renderShop()

  await enter("Lv 2 鐵砧鍛冶屋")
  await leave()
  await enter("Lv 2 鐵砧鍛冶屋")
  await leave()
  await enter("Lv 4 冒險者補給站")

  expect(vi.mocked(api.getShopGoods).mock.calls).toEqual([[2], [4]])
})

// 規格「Menu book」：開書說開書句、翻開時對話框隱藏、闔書說闔書句，闔好回到招呼語
test("MenuBook_OpeningAndClosingLines", async () => {
  const menuBook = fakeMenuBook()
  await renderShop({ createMenuBook: menuBook.create })
  await enter("Lv 1 轉角雜貨鋪")

  await openMenu("轉角雜貨鋪")
  expect(screen.getByText("請慢慢挑～")).toBeInTheDocument()
  expect(screen.queryByRole("tablist", { name: "商品分類" })).not.toBeInTheDocument()

  await act(async () => menuBook.finish())
  expect(screen.queryByText("請慢慢挑～")).not.toBeInTheDocument()
  expect(screen.queryByText(/歡迎光臨/)).not.toBeInTheDocument()
  expect(bookmarks()).not.toHaveLength(0)

  click("闔上菜單")
  await flush()
  // 稿上兩段式的台詞照原意換行
  expect(screen.getByText(/謝謝光臨/).textContent).toBe("謝謝光臨，\n下次再來喔！")
  expect(menuBook.book.close).toHaveBeenCalledTimes(1)

  await act(async () => menuBook.finish())
  expect(screen.getByText("歡迎光臨～冒險要用的小東西，這裡都有喔！")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "轉角雜貨鋪 的菜單" })).toBeInTheDocument()
})

// 規格「Back button while the menu book is open」：菜單沒闔上時「商店街」停用，闔上後才能離開
test("ShopInterior_BackDisabledWhileTheMenuIsOpen", async () => {
  const menuBook = fakeMenuBook()
  await renderShop({ createMenuBook: menuBook.create })
  await enter("Lv 1 轉角雜貨鋪")

  await openMenu("轉角雜貨鋪")
  expect(screen.getByRole("button", { name: "商店街" })).toBeDisabled()
  await act(async () => menuBook.finish())
  expect(screen.getByRole("button", { name: "商店街" })).toBeDisabled()

  click("闔上菜單")
  await flush()
  expect(screen.getByRole("button", { name: "商店街" })).toBeDisabled()
  await act(async () => menuBook.finish())

  expect(screen.getByRole("button", { name: "商店街" })).toBeEnabled()
  await leave()
  expect(screen.getByRole("list", { name: "商店" })).toBeInTheDocument()
})

// PixiJS 起不來：直接翻開
test("MenuBook_FallsBackWithoutAnimation", async () => {
  await renderShop()
  await enter("Lv 2 鐵砧鍛冶屋")

  await openMenu()

  expect(bookmarks()).not.toHaveLength(0)
  expect(screen.queryByText("看仔細點。")).not.toBeInTheDocument()
})

// 換書籤翻一頁；翻頁中不接受其他書籤
test("MenuBook_TurnsOnePageAndIgnoresClicksWhileTurning", async () => {
  const menuBook = fakeMenuBook()
  await renderShop({ createMenuBook: menuBook.create })
  await enter("Lv 1 轉角雜貨鋪")
  await openMenu("轉角雜貨鋪")
  await act(async () => menuBook.finish())

  fireEvent.click(screen.getByRole("tab", { name: "頭部" }))
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  await flush()

  expect(menuBook.book.turn).toHaveBeenCalledTimes(1)
  expect(screen.getByRole("tab", { name: "頭部" })).toHaveAttribute("aria-selected", "true")
  await act(async () => menuBook.finish())
  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  await flush()
  expect(menuBook.book.turn).toHaveBeenCalledTimes(2)
  expect(screen.getByRole("tab", { name: "道具" })).toHaveAttribute("aria-selected", "true")
})

// 規格「Menu page」：書籤照這家店有的分類、第一個選中；換書籤顯示該分類商品
test("MenuPage_BookmarksFollowTheStock", async () => {
  await renderShop()
  await enter("Lv 1 轉角雜貨鋪")
  await openMenu("轉角雜貨鋪")

  expect(bookmarks().map((tab) => tab.getAttribute("aria-label"))).toEqual([
    "武器",
    "頭部",
    "道具",
    "材料",
  ])
  expect(bookmarks()[0]).toHaveAttribute("aria-selected", "true")
  expect(rows().map((item) => within(item).getByRole("button").getAttribute("aria-label"))).toEqual(
    ["鐵劍 1,200 金錢"],
  )

  fireEvent.click(screen.getByRole("tab", { name: "道具" }))
  await flush()

  expect(screen.getByRole("tab", { name: "道具" })).toHaveAttribute("aria-selected", "true")
  expect(rows()).toHaveLength(1)
  expect(row("300HP回復劑")).toHaveTextContent("14")
  expect(row("300HP回復劑")).toHaveTextContent("HP +300")
  expect(screen.getByRole("heading", { name: "轉角雜貨鋪" })).toBeInTheDocument()
})

// 規格「Menu page」Row colours：錢不夠價錢紅、條件不夠條件紅；材料沒有效果列
test("MenuPage_RowsShowEffectRequirementAndColours", async () => {
  const api = createShopApi({ getShopGoods: vi.fn().mockResolvedValue([ironSword, heavyBlade]) })
  await renderShop({ api })
  await enter("Lv 2 鐵砧鍛冶屋")
  await openMenu()

  const sword = row("鐵劍")
  expect(within(sword).getByText("物理攻擊 +50")).toBeInTheDocument()
  expect(within(sword).getByText("需要 力量 30")).not.toHaveClass("shop-menu__requirement--unmet")
  expect(within(sword).getByText("1,200")).not.toHaveClass("shop-menu__price--short")

  const blade = row("末日之劍")
  expect(within(blade).getByText("物理攻擊 +2,800")).toBeInTheDocument()
  expect(within(blade).getByText("需要 力量 470")).toHaveClass("shop-menu__requirement--unmet")
  expect(within(blade).getByText("54,760")).toHaveClass("shop-menu__price--short")
})

// 規格「Menu page」Holes on the picture：效果只列能力（千分位），孔畫在道具圖下緣
test("MenuRow_ShowsHolesOnThePictureNotInTheText", async () => {
  const bigSword = { ...ironSword, bonus: { ...ironSword.bonus, attack: 2000 } }
  const api = createShopApi({ getShopGoods: vi.fn().mockResolvedValue([bigSword]) })
  await renderShop({ api })
  await enter("Lv 2 鐵砧鍛冶屋")
  await openMenu()

  const sword = row("鐵劍")
  expect(within(sword).getByText("物理攻擊 +2,000")).toBeInTheDocument()
  expect(sword).not.toHaveTextContent("孔")
  const holes = within(sword).getAllByTestId("hole")
  expect(holes).toHaveLength(1)
  expect(holes[0]).toHaveAttribute("data-gem", "empty")
  expect(holes[0].closest(".shop-menu__picture")).not.toBeNull()
})

// 負的加成寫成「魔法護甲 -100」，不是「+-100」
test("MenuPage_NegativeBonusKeepsItsSign", async () => {
  const cursedAxe = {
    ...ironSword,
    itemId: "item-254",
    name: "逆天之斧",
    bonus: { ...ironSword.bonus, attack: 2500, magicDefense: -100 },
  }
  const api = createShopApi({ getShopGoods: vi.fn().mockResolvedValue([cursedAxe]) })
  await renderShop({ api })
  await enter("Lv 2 鐵砧鍛冶屋")
  await openMenu()

  expect(within(row("逆天之斧")).getByText("物理攻擊 +2,500、魔法護甲 -100")).toBeInTheDocument()
})

// 規格「Loading the shop screen」：商品讀取中仍能翻開，6 列空白、沒有書籤
test("MenuPage_ShowsSkeletonWhileGoodsLoad", async () => {
  await renderShop({ api: createShopApi({ getShopGoods: vi.fn(never) }) })
  await enter("Lv 2 鐵砧鍛冶屋")
  await openMenu()

  expect(screen.getAllByTestId("goods-skeleton")).toHaveLength(6)
  expect(screen.queryByRole("tablist", { name: "商品分類" })).not.toBeInTheDocument()
  expect(screen.getByRole("button", { name: "闔上菜單" })).toBeInTheDocument()
})

// 規格「Goods fail and retry」：共用的讀取失敗彈窗（關閉），書頁維持 6 列空白；再試一次重讀
test("MenuPage_GoodsFailAndRetry", async () => {
  const getShopGoods = vi
    .fn()
    .mockRejectedValueOnce(new Error("斷線"))
    .mockResolvedValue([ironSword, potion])
  await renderShop({ api: createShopApi({ getShopGoods }) })
  await enter("Lv 2 鐵砧鍛冶屋")
  await openMenu()

  const popup = screen.getByRole("alertdialog", { name: "讀取失敗" })
  expect(
    within(popup)
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["關閉", "再試一次"])
  expect(screen.getAllByTestId("goods-skeleton")).toHaveLength(6)
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  click("再試一次")
  await flush(150)
  await flush()

  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(bookmarks().map((tab) => tab.getAttribute("aria-label"))).toEqual(["武器", "道具"])
  expect(getShopGoods).toHaveBeenCalledTimes(2)
})

// 重試又失敗：彈窗要換成新的一個，再按「再試一次」仍會重讀
test("goods that fail again can be retried again", async () => {
  const getShopGoods = vi
    .fn()
    .mockRejectedValueOnce(new Error("斷線"))
    .mockRejectedValueOnce(new Error("斷線"))
    .mockResolvedValue([ironSword, potion])
  await renderShop({ api: createShopApi({ getShopGoods }) })
  await enter("Lv 2 鐵砧鍛冶屋")

  click("再試一次")
  await flush(150)
  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).not.toHaveClass("popup--closing")
  click("再試一次")
  await flush(150)
  await flush()

  expect(getShopGoods).toHaveBeenCalledTimes(3)
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
})

test("failed goods show the load failure popup and 關閉 returns to the shop list", async () => {
  const getShopGoods = vi
    .fn()
    .mockRejectedValueOnce(new Error("斷線"))
    .mockResolvedValue([ironSword, potion])
  await renderShop({ api: createShopApi({ getShopGoods }) })
  await enter("Lv 2 鐵砧鍛冶屋")

  // 菜單還沒翻開也跳：這一頁的資料讀不到
  click("關閉")
  await flush(150)
  await flush(ShopLeaveMilliseconds)

  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(screen.getByRole("list", { name: "商店" })).toBeInTheDocument()

  // 再進同一間店會重讀，不會一進去就跳上一次的失敗
  await enter("Lv 2 鐵砧鍛冶屋")
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(getShopGoods).toHaveBeenCalledTimes(2)
})

// 規格「Scroll hints」Goods list at the top：在頂端只有下緣淡出與向下箭頭，捲到底換成上緣
test("ScrollHints_FollowTheGoodsList", async () => {
  await renderShop()
  await enter("Lv 2 鐵砧鍛冶屋")
  await openMenu()
  const list = goodsList()

  scrollTo(list, { scrollTop: 0, clientHeight: 398, scrollHeight: 1792 })
  expect([list.dataset.moreTop, list.dataset.moreBottom]).toEqual(["false", "true"])
  expect(screen.queryByTestId("goods-up")).not.toBeInTheDocument()
  expect(screen.getByTestId("goods-down")).toBeInTheDocument()

  scrollTo(list, { scrollTop: 1394, clientHeight: 398, scrollHeight: 1792 })
  expect([list.dataset.moreTop, list.dataset.moreBottom]).toEqual(["true", "false"])
  expect(screen.getByTestId("goods-up")).toBeInTheDocument()
  expect(screen.queryByTestId("goods-down")).not.toBeInTheDocument()
})

// 規格「Loading and failures are announced」：進店時角色還沒讀到，也要讓讀屏軟體知道在讀取
test("ShopInterior_AnnouncesLoadingWhileTheCharacterLoads", async () => {
  await renderShop({ api: createShopApi({ getMyCharacter: vi.fn(never) }) })

  await enter("Lv 2 鐵砧鍛冶屋")

  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
})

// 角色和商品都還在讀時翻開菜單：只有一個「讀取中」
test("ShopInterior_AnnouncesLoadingOnceWhileTheMenuLoads", async () => {
  await renderShop({
    api: createShopApi({ getMyCharacter: vi.fn(never), getShopGoods: vi.fn(never) }),
  })

  await enter("Lv 2 鐵砧鍛冶屋")
  await openMenu()

  expect(screen.getAllByRole("status", { name: "讀取中" })).toHaveLength(1)
})

// 進店後角色才讀失敗：店裡也跳共用的讀取失敗彈窗，背後維持讀取中
test("a load failure after entering shows the load failure popup in the shop", async () => {
  let fail: () => void = () => {}
  const getMyCharacter = vi.fn(
    () =>
      new Promise<never>((_, reject) => {
        fail = () => reject(new Error("斷線"))
      }),
  )
  await renderShop({ api: createShopApi({ getMyCharacter }) })
  await enter("Lv 2 鐵砧鍛冶屋")

  fail()
  await flush()

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
})

const keeperBubble = () => document.querySelector(".shop-interior__bubble")

// 規格 action-feedback「The speech bubble is hidden under the popup」：商品讀不到時店長不說話，重讀到了才招呼
test("the keeper's bubble is hidden under the goods load failure popup", async () => {
  const getShopGoods = vi
    .fn()
    .mockRejectedValueOnce(new Error("斷線"))
    .mockResolvedValue([ironSword, potion])
  await renderShop({ api: createShopApi({ getShopGoods }) })
  await enter("Lv 2 鐵砧鍛冶屋")

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(keeperBubble()).toBeNull()

  click("再試一次")
  await flush(150)
  await flush()
  expect(keeperBubble()).not.toBeNull()
})

// 進店後角色讀不到：店長也不說話
test("the keeper's bubble is hidden when the character fails to load in the shop", async () => {
  let fail: () => void = () => {}
  const getMyCharacter = vi.fn(
    () =>
      new Promise<never>((_, reject) => {
        fail = () => reject(new Error("斷線"))
      }),
  )
  await renderShop({ api: createShopApi({ getMyCharacter }) })
  await enter("Lv 2 鐵砧鍛冶屋")
  expect(keeperBubble()).not.toBeNull()

  fail()
  await flush()

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(keeperBubble()).toBeNull()
})

// 規格 action-feedback「Loading and failures are announced」：角色和商品都讀不到時只有外層一個彈窗；整頁重讀好了商品還是讀不到才換店內的
test("only the whole-screen popup shows when the character and the goods both fail", async () => {
  let fail: () => void = () => {}
  const getMyCharacter = vi
    .fn()
    .mockReturnValueOnce(
      new Promise<never>((_, reject) => {
        fail = () => reject(new Error("斷線"))
      }),
    )
    .mockResolvedValue(buyer)
  const getShopGoods = vi.fn().mockRejectedValue(new Error("斷線"))
  await renderShop({ api: createShopApi({ getMyCharacter, getShopGoods }) })
  await enter("Lv 2 鐵砧鍛冶屋")
  fail()
  await flush()

  const popups = screen.getAllByRole("alertdialog", { name: "讀取失敗" })
  expect(popups).toHaveLength(1)
  expect(within(popups[0]!).getByRole("button", { name: "回城鎮" })).toBeInTheDocument()

  click("再試一次")
  await flush(150)
  await flush()

  const after = screen.getAllByRole("alertdialog", { name: "讀取失敗" })
  expect(after).toHaveLength(1)
  expect(within(after[0]!).getByRole("button", { name: "關閉" })).toBeInTheDocument()
})

// 角色還在讀、商品讀不到時翻開菜單：也只有一個「讀取中」
test("one loading status while the character loads and the goods failed", async () => {
  await renderShop({
    api: createShopApi({
      getMyCharacter: vi.fn(never),
      getShopGoods: vi.fn().mockRejectedValue(new Error("斷線")),
    }),
  })

  await enter("Lv 2 鐵砧鍛冶屋")
  await openMenu()

  expect(screen.getAllByRole("status", { name: "讀取中" })).toHaveLength(1)
})

// 商品重讀送出後、回應回來前：彈窗已收起，菜單是讀取中
test("the goods popup is gone while the retry is on its way", async () => {
  const getShopGoods = vi.fn().mockRejectedValueOnce(new Error("斷線")).mockImplementation(never)
  await renderShop({ api: createShopApi({ getShopGoods }) })
  await enter("Lv 2 鐵砧鍛冶屋")

  click("再試一次")
  await flush(150)
  await flush()

  expect(getShopGoods).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
})

// 離店淡出途中商品才讀不到：不跳商品的讀取失敗彈窗
test("goods failing while leaving the shop show no popup", async () => {
  let fail: () => void = () => {}
  const getShopGoods = vi.fn(
    () =>
      new Promise<never>((_, reject) => {
        fail = () => reject(new Error("斷線"))
      }),
  )
  await renderShop({ api: createShopApi({ getShopGoods }) })
  await enter("Lv 2 鐵砧鍛冶屋")

  click("商店街")
  fail()
  await flush()

  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
})

// 規格 shop-screen「Arriving from the forge」
const arriveFromForge = async (
  itemId: string,
  { api = createShopApi(), createMenuBook = noAnimation as MenuBookFactory } = {},
) => {
  const onBack = vi.fn()
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ShopScreen
        api={api}
        character={buyer}
        onCharacterChange={vi.fn()}
        arrival={{ level: 6, itemId }}
        onBack={onBack}
        createMenuBook={createMenuBook}
      />
    </StageContext>,
  )
  await flush()
  return { api, onBack }
}
const purchaseCard = () => screen.queryByRole("region", { name: "購買" })

test("ShopMenu_FromTheForge_OpensOnTheItemWithItsPurchaseCard", async () => {
  const { api, onBack } = await arriveFromForge(potion.itemId)

  expect(api.getShopGoods).toHaveBeenCalledExactlyOnceWith(6)
  expect(row(potion.name)).toBeDefined()
  expect(within(purchaseCard()!).getByText(potion.name)).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "商店街" })).not.toBeInTheDocument()

  // 購買卡開著、只剩菜單、菜單闔上都回鐵舖
  click("鐵舖")
  click("取消選取")
  expect(purchaseCard()).toBeNull()
  click("鐵舖")
  click("闔上菜單")
  await flush()
  expect(screen.queryByRole("list", { name: "商品" })).not.toBeInTheDocument()
  click("鐵舖")
  expect(onBack).toHaveBeenCalledTimes(3)
})

test("ShopMenu_FromTheForge_TurnsFromTheItemsPage", async () => {
  const menu = fakeMenuBook()
  await arriveFromForge(potion.itemId, { createMenuBook: menu.create })
  const names = () => bookmarks().map((mark) => mark.getAttribute("aria-selected"))
  expect(names().indexOf("true")).toBeGreaterThan(0)

  fireEvent.click(bookmarks()[0])
  menu.finish()
  await flush()

  expect(menu.book.turn).toHaveBeenCalledTimes(1)
  expect(row(ironSword.name)).toBeDefined()
  expect(purchaseCard()).toBeNull()
})

test("ShopMenu_FromTheForge_LeavingAFailedLoadReturnsToTheForge", async () => {
  const { onBack } = await arriveFromForge(potion.itemId, {
    api: createShopApi({ getShopGoods: vi.fn().mockRejectedValue(new Error("offline")) }),
  })

  click("關閉")
  await flush(1000)

  expect(onBack).toHaveBeenCalledTimes(1)
})
