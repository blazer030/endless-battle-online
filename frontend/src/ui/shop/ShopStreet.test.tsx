import { screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { makeCharacter } from "../../test/fixtures"
import { createShopApi, ironSword, potion } from "./testing"
import {
  allShown,
  click,
  enter,
  goInside,
  isPanelShown,
  money,
  pressBackground,
  renderShop,
  scrollerOf,
  shown,
  tabNames,
  wait,
} from "./shopScreenTesting"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const never = () => new Promise<never>(() => {})
const offline = () => Promise.reject(new Error("斷線"))
const placeholders = () =>
  screen.queryAllByTestId("placeholder-rows").filter((rows) => rows.closest("[inert]") === null)
const loadFailurePopup = () => screen.queryByRole("alertdialog", { name: "讀取失敗" })

// 規格 shop-screen「Cards carry no goods summary」
test("ShopStreet_ShowsSevenCardsWithoutGoodsSummary", async () => {
  await renderShop()

  const cards = within(shown("region", "商店街")).getAllByRole("button")

  expect(cards.map((card) => card.textContent)).toEqual([
    "Lv 1轉角雜貨鋪見習商人・莉可",
    "Lv 2鐵砧鍛冶屋矮人鐵匠・巴爾克",
    "Lv 3月銀細工坊精靈銀匠・希爾薇",
    "Lv 4冒險者補給站退役冒險者・葛雷",
    "Lv 5魔導具工房魔女・梅露",
    "Lv 6星鐵商會商會千金・艾蓮娜",
    "Lv 7龍鱗秘庫龍人守庫者・薩格",
  ])
})

test("ShopStreet_MarketGoesBack", async () => {
  const { api, onBack } = await renderShop()

  await click("市集")

  expect(onBack).toHaveBeenCalledTimes(1)
  expect(api.getShopGoods).not.toHaveBeenCalled()
})

test("ShopScreen_LoadsTheCharacterAndShowsTheMoney", async () => {
  const { api, onCharacterChange } = await renderShop()

  expect(api.getInventory).toHaveBeenCalledTimes(1)
  expect(money()).toContain("52,300")
  expect(onCharacterChange).toHaveBeenCalledTimes(1)
})

test("ShopScreen_MoneyIsADashWhileLoading", async () => {
  await renderShop({ api: createShopApi({ getMyCharacter: vi.fn(never) }) })

  expect(money()).toContain("—")
  expect(allShown("status", { name: "讀取中" })).toHaveLength(1)
})

// 規格「Greeting before the goods」
test("Greeting_IsSpokenBeforeTheGoods", async () => {
  await renderShop()

  await enter(2)

  expect(shown("status")).toHaveTextContent("哼，要買就挑把結實的，別讓鐵砧丟臉。")
  expect(screen.getByText("巴爾克")).toBeInTheDocument()
  expect(allShown("button").map((button) => button.textContent)).toEqual(["商店街", ""])
  expect(isPanelShown("鐵砧鍛冶屋")).toBe(false)
  expect(isPanelShown("商店街")).toBe(false)
})

// 規格「Dismissing the greeting」：點背景收起
test("Greeting_PressingTheBackgroundShowsTheGoods", async () => {
  await renderShop()
  await enter(2)

  await pressBackground()

  expect(isPanelShown("鐵砧鍛冶屋")).toBe(true)
  expect(allShown("button", { name: "繼續" })).toHaveLength(0)
})

// 規格「Back during the greeting」
test("Greeting_BackReturnsToTheStreet", async () => {
  await renderShop()
  await enter(2)

  await click("商店街")

  expect(isPanelShown("商店街")).toBe(true)
  expect(shown("button", "市集")).toBeEnabled()
})

// 規格「Going back keeps the list position」的例子
test("ShopStreet_KeepsItsScrollPosition", async () => {
  await renderShop()
  scrollerOf("商店街").scrollTop = 490

  await goInside(7)
  await click("商店街")

  expect(isPanelShown("商店街")).toBe(true)
  expect(scrollerOf("商店街").scrollTop).toBe(490)
})

// 規格「Greeting again on re-entering」
test("Greeting_IsSpokenAgainWithoutLoadingTheGoodsAgain", async () => {
  const { api } = await renderShop()
  await goInside(1)
  await click("商店街")

  await enter(1)

  expect(shown("status")).toHaveTextContent("歡迎光臨～冒險要用的小東西，這裡都有喔！")
  expect(api.getShopGoods).toHaveBeenCalledExactlyOnceWith(1)
})

// 規格「High-level shop is enterable」
test("ShopStreet_ALowLevelCharacterEntersTheTopShop", async () => {
  const getMyCharacter = vi.fn().mockResolvedValue(makeCharacter({ level: 1 }))
  const { api } = await renderShop({ api: createShopApi({ getMyCharacter }) })

  await goInside(7)

  expect(isPanelShown("龍鱗秘庫")).toBe(true)
  expect(api.getShopGoods).toHaveBeenCalledExactlyOnceWith(7)
})

// 規格「Goods still loading after the greeting」
test("Goods_StillLoadingShowPlaceholdersWithoutTabs", async () => {
  await renderShop({ api: createShopApi({ getShopGoods: vi.fn(never) }) })

  await goInside(1)

  expect(placeholders()).toHaveLength(1)
  expect(placeholders()[0]!.children).toHaveLength(6)
  expect(tabNames()).toEqual([])
  expect(allShown("status", { name: "讀取中" })).toHaveLength(1)
})

test("Goods_WaitForTheInventoryToo", async () => {
  await renderShop({ api: createShopApi({ getInventory: vi.fn(never) }) })

  await goInside(1)

  expect(placeholders()).toHaveLength(1)
  expect(tabNames()).toEqual([])
})

// 規格「Goods fail and retry」、action-feedback「A failed load of a shop's goods is announced by the dialogue box」
test("GoodsFailure_IsSpokenAndRetried", async () => {
  const getShopGoods = vi
    .fn()
    .mockImplementationOnce(offline)
    .mockImplementationOnce(offline)
    .mockResolvedValue([ironSword, potion])
  await renderShop({ api: createShopApi({ getShopGoods }) })
  await enter(1)
  const expectFailure = () => {
    expect(shown("alert")).toHaveTextContent("讀取失敗咦，帳本卡住了…… 等一下再試試看好嗎？")
    expect(allShown("button").map((button) => button.textContent)).toEqual(["再試一次", "回商店街"])
    expect(loadFailurePopup()).toBeNull()
    expect(screen.getAllByTestId("placeholder-rows")).toHaveLength(1)
  }
  expectFailure()

  await click("再試一次")
  expectFailure()
  await click("再試一次")

  expect(allShown("alert")).toHaveLength(0)
  expect(isPanelShown("轉角雜貨鋪")).toBe(true)
  expect(tabNames()).toEqual(["武器", "道具"])
})

// 規格「Leaving after the goods fail」
test("GoodsFailure_LeavingLoadsAgainNextTime", async () => {
  const getShopGoods = vi.fn().mockImplementationOnce(offline).mockResolvedValue([ironSword])
  await renderShop({ api: createShopApi({ getShopGoods }) })
  await enter(1)

  await click("回商店街")
  expect(isPanelShown("商店街")).toBe(true)
  await goInside(1)

  expect(getShopGoods).toHaveBeenCalledTimes(2)
  expect(tabNames()).toEqual(["武器"])
})

test("GoodsFailure_AfterLeavingIsNotSpokenOnTheStreet", async () => {
  let fail = () => {}
  const getShopGoods = vi.fn(
    () =>
      new Promise<never>((_, reject) => {
        fail = () => reject(new Error("斷線"))
      }),
  )
  await renderShop({ api: createShopApi({ getShopGoods }) })
  await enter(1)
  await click("商店街")

  fail()
  await wait()

  expect(allShown("alert")).toHaveLength(0)
})

// 規格「Shop list fails」
test("LoadFailure_OfTheInventoryShowsThePopup", async () => {
  const getInventory = vi.fn(createShopApi().getInventory).mockImplementationOnce(offline)
  const api = createShopApi({ getInventory })
  await renderShop({ api })

  expect(loadFailurePopup()).toBeInTheDocument()
  expect(screen.queryByRole("status", { name: "讀取中" })).toBeNull()
  expect(money()).toContain("—")
  expect(shown("button", "回城鎮")).toBeEnabled()
  await click("再試一次")
  await wait(150)

  expect(loadFailurePopup()).toBeNull()
  expect(getInventory).toHaveBeenCalledTimes(2)
  expect(api.getMyCharacter).toHaveBeenCalledTimes(2)
  expect(money()).toContain("52,300")
})

test("LoadFailure_ReturnsToTheTown", async () => {
  const { onBack } = await renderShop({
    api: createShopApi({ getMyCharacter: vi.fn(offline) }),
  })

  await click("回城鎮")
  await wait(150)

  expect(onBack).toHaveBeenCalledTimes(1)
})

// 兩種都讀不到時只出彈窗；角色與背包重讀好了，商品還是讀不到才由店長說
test("LoadFailure_SilencesTheKeeperUntilTheCharacterIsBack", async () => {
  let fail = () => {}
  const getMyCharacter = vi.fn(createShopApi().getMyCharacter).mockImplementationOnce(
    () =>
      new Promise<never>((_, reject) => {
        fail = () => reject(new Error("斷線"))
      }),
  )
  await renderShop({
    api: createShopApi({ getMyCharacter, getShopGoods: vi.fn(offline) }),
  })
  await enter(2)
  fail()
  await wait()

  expect(loadFailurePopup()).toBeInTheDocument()
  expect(allShown("alert")).toHaveLength(0)
  expect(allShown("button", { name: "繼續" })).toHaveLength(0)

  await click("再試一次")
  await wait(150)

  expect(loadFailurePopup()).toBeNull()
  expect(shown("alert")).toHaveTextContent("讀取失敗")
})
