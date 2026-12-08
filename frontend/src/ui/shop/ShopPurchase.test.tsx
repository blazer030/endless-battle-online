import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { ShopNoticeMilliseconds, ShopZoomMilliseconds } from "../../motion/timings"
import { StageContext } from "../stage/stageContext"
import { ShopScreen, type MenuBookFactory, type ShopScreenApi } from "./ShopScreen"
import { makeInventory } from "../../test/fixtures"
import { buyer, createShopApi, heavyBlade, ironSword, wornBlade } from "./testing"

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

const noAnimation: MenuBookFactory = async () => null

const renderShop = async (api: ShopScreenApi = createShopApi()) => {
  const onCharacterChange = vi.fn()
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ShopScreen
        api={api}
        character={buyer}
        onCharacterChange={onCharacterChange}
        onBack={vi.fn()}
        createMenuBook={noAnimation}
      />
    </StageContext>,
  )
  await flush()
  return { api, onCharacterChange }
}

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

// 進 Lv 2 店、翻開菜單、切到指定書籤
const openPage = async (category = "武器") => {
  click("Lv 2 鐵砧鍛冶屋")
  await flush(ShopZoomMilliseconds)
  click("鐵砧鍛冶屋 的菜單")
  await flush()
  fireEvent.click(screen.getByRole("tab", { name: category }))
  await flush()
}

const card = () => screen.getByRole("region", { name: "購買" })
const quantity = () => within(card()).getByLabelText("數量")
const seal = () => within(card()).getByRole("button", { name: "購買" })

// 規格 shop-screen「Purchase card」：點一列打開購買卡，再點同一列或「×」關閉
test("PurchaseCard_OpensFromRowAndCloses", async () => {
  await renderShop()
  await openPage()

  click("鐵劍 1,200 金錢")
  expect(within(card()).getByText("鐵劍")).toBeInTheDocument()
  expect(within(card()).getByText("武器")).toBeInTheDocument()

  click("取消選取")
  expect(screen.queryByRole("region", { name: "購買" })).not.toBeInTheDocument()

  click("鐵劍 1,200 金錢")
  click("鐵劍 1,200 金錢")
  expect(screen.queryByRole("region", { name: "購買" })).not.toBeInTheDocument()
})

// 規格「Purchase card」：分類那行只寫分類，孔畫在道具圖下緣
test("PurchaseCard_ShowsHolesOnThePicture", async () => {
  await renderShop()
  await openPage()

  click("鐵劍 1,200 金錢")

  expect(within(card()).getByText("武器")).toBeInTheDocument()
  expect(card()).not.toHaveTextContent("孔")
  const holes = within(card()).getAllByTestId("hole")
  expect(holes).toHaveLength(1)
  expect(holes[0]).toHaveAttribute("data-gem", "empty")
  expect(holes[0].closest(".shop-purchase__picture")).not.toBeNull()
})

// 裝備：跟身上同部位比較，兩件有的能力都列；條件紅字但印章可按；沒有數量列
test("PurchaseCard_ComparesWithTheWornWeapon", async () => {
  const api = createShopApi({ getShopGoods: vi.fn().mockResolvedValue([ironSword, heavyBlade]) })
  await renderShop(api)
  await openPage()

  click("末日之劍 54,760 金錢")
  click("取消選取")
  click("鐵劍 1,200 金錢")

  const attack = within(card()).getByText("物理攻擊").closest("div")!
  expect(attack).toHaveTextContent("+50")
  expect(attack).toHaveTextContent("▲13")
  expect(within(card()).getByText("力量").closest("div")).not.toHaveClass(
    "shop-purchase__requirement--unmet",
  )
  expect(within(card()).queryByLabelText("數量")).not.toBeInTheDocument()
  expect(seal()).toBeEnabled()
})

// 規格 shop-screen：同背包詳情，身上那件失效時本來就沒有加成，差值跟 0 比
test("PurchaseCard_ComparesAgainstNothingWhenTheWornItemIsInactive", async () => {
  const api = createShopApi({
    getShopGoods: vi.fn().mockResolvedValue([ironSword]),
    getInventory: vi.fn().mockResolvedValue(
      makeInventory([], {
        equipment: [{ slot: "Weapon", quantity: 1, item: wornBlade, active: false }],
      }),
    ),
  })
  await renderShop(api)
  await openPage()

  click("鐵劍 1,200 金錢")

  expect(within(card()).getByText("物理攻擊").closest("div")).toHaveTextContent("▲50")
})

// 負的加成照背包詳情卡寫成「-100」，不是「+-100」
test("PurchaseCard_NegativeBonusKeepsItsSign", async () => {
  const cursedAxe = {
    ...ironSword,
    itemId: "item-254",
    name: "逆天之斧",
    bonus: { ...ironSword.bonus, magicDefense: -100 },
  }
  const api = createShopApi({ getShopGoods: vi.fn().mockResolvedValue([cursedAxe]) })
  await renderShop(api)
  await openPage()

  click("逆天之斧 1,200 金錢")

  const row = within(card()).getByText("魔法護甲").closest("div")!
  expect(row).toHaveTextContent("-100")
  expect(row).not.toHaveTextContent("+-100")
  expect(row).toHaveTextContent("▼100")
})

test("PurchaseCard_UnmetRequirementIsRedButBuyable", async () => {
  const cheapBlade = { ...heavyBlade, price: 500 }
  const api = createShopApi({ getShopGoods: vi.fn().mockResolvedValue([cheapBlade]) })
  await renderShop(api)
  await openPage()

  click("末日之劍 500 金錢")

  expect(within(card()).getByText("力量").closest("div")).toHaveClass(
    "shop-purchase__requirement--unmet",
  )
  expect(seal()).toBeEnabled()
})

test("PurchaseCard_NoRequirementsSaysNone", async () => {
  await renderShop()
  await openPage("頭部")

  click("皮帽 300 金錢")

  expect(within(card()).getByText("無")).toBeInTheDocument()
  expect(within(card()).getByText("物理護甲").closest("div")).toHaveTextContent("▲6")
})

// 道具：效果列與數量列，上下限停用
test("PurchaseCard_QuantityLimits", async () => {
  await renderShop()
  await openPage("道具")

  click("300HP回復劑 14 金錢")
  expect(within(card()).getByText("HP +300")).toBeInTheDocument()
  expect(quantity()).toHaveTextContent("1")
  expect(within(card()).getByRole("button", { name: "減少" })).toBeDisabled()

  for (let press = 0; press < 10; press++) click("增加 10")
  click("增加")

  expect(quantity()).toHaveTextContent("99")
  expect(within(card()).getByRole("button", { name: "增加" })).toBeDisabled()
  expect(within(card()).getByRole("button", { name: "增加 10" })).toBeDisabled()
  expect(within(card()).getByLabelText("合計")).toHaveTextContent("1,386")
})

test("PurchaseCard_MaterialHasQuantityButNoEffect", async () => {
  await renderShop()
  await openPage("材料")

  click("鐵礦 40 金錢")

  expect(quantity()).toHaveTextContent("1")
  expect(within(card()).queryByText(/HP/)).not.toBeInTheDocument()
})

// 錢不夠：合計紅字、印章停用、不送請求
test("PurchaseCard_NotEnoughMoney", async () => {
  const api = createShopApi({ getShopGoods: vi.fn().mockResolvedValue([heavyBlade]) })
  await renderShop(api)
  await openPage()

  click("末日之劍 54,760 金錢")

  expect(within(card()).getByLabelText("合計")).toHaveClass("shop-purchase__total--short")
  expect(seal()).toBeDisabled()
  fireEvent.click(seal())
  expect(api.buy).not.toHaveBeenCalled()
})

// 規格「Purchase feedback」Buying several：卡片關閉、金錢更新、提示停 2.4 秒、交回最新角色
test("PurchaseFeedback_BuyingSeveral", async () => {
  const afterPurchase = { ...buyer, money: buyer.money - 70 }
  const getMyCharacter = vi.fn().mockResolvedValueOnce(buyer).mockResolvedValue(afterPurchase)
  const { api, onCharacterChange } = await renderShop(createShopApi({ getMyCharacter }))
  await openPage("道具")

  click("300HP回復劑 14 金錢")
  for (let press = 0; press < 4; press++) click("增加")
  fireEvent.click(seal())
  await flush()

  expect(api.buy).toHaveBeenCalledWith("item-224", 5)
  expect(screen.queryByRole("region", { name: "購買" })).not.toBeInTheDocument()
  expect(screen.getByRole("status")).toHaveTextContent("買了 300HP回復劑 ×5，放進背包")
  expect(screen.getAllByLabelText("持有金錢")[0]).toHaveTextContent("52,230")
  expect(onCharacterChange).toHaveBeenLastCalledWith(afterPurchase)

  await flush(ShopNoticeMilliseconds)
  expect(screen.queryByRole("status")).not.toBeInTheDocument()
})

// Bag full：失敗彈窗，確定後購買卡還在
test("PurchaseFeedback_BagFull", async () => {
  const api = createShopApi({ buy: vi.fn().mockRejectedValue(new ApiError(409, ["BAG_FULL"])) })
  await renderShop(api)
  await openPage()

  click("鐵劍 1,200 金錢")
  fireEvent.click(seal())
  await flush()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("哎呀，武器的格子已經滿了……")
  click("確定")
  await flush(500)

  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  expect(card()).toBeInTheDocument()
})

// 規格 action-feedback「Money is reloaded after NOT_ENOUGH_MONEY」：錢在別處花掉了，拒絕後金錢換成重讀的值
test("ShopScreen_NotEnoughMoneyReloadsTheMoney", async () => {
  const spentElsewhere = { ...buyer, money: 800 }
  const getMyCharacter = vi.fn().mockResolvedValueOnce(buyer).mockResolvedValue(spentElsewhere)
  const buy = vi.fn().mockRejectedValue(new ApiError(400, ["NOT_ENOUGH_MONEY"]))
  const { onCharacterChange } = await renderShop(createShopApi({ getMyCharacter, buy }))
  await openPage()

  click("鐵劍 1,200 金錢")
  fireEvent.click(seal())
  await flush(1000)

  expect(screen.getByRole("alertdialog")).toHaveTextContent("金錢不足")
  expect(screen.getAllByLabelText("持有金錢")[0]).toHaveTextContent("800")
  expect(onCharacterChange).toHaveBeenLastCalledWith(spentElsewhere)
})

// 等待中出墨點
test("PurchaseFeedback_ShowsWaitingDots", async () => {
  const api = createShopApi({ buy: vi.fn(() => new Promise<never>(() => {})) })
  await renderShop(api)
  await openPage()

  click("鐵劍 1,200 金錢")
  fireEvent.click(seal())
  await flush(1000)

  expect(screen.getByLabelText("等待中")).toBeInTheDocument()
})

// 規格「Scroll hints」：購買卡超出時下緣淡出（沒有箭頭）
test("ScrollHints_FollowThePurchaseCard", async () => {
  await renderShop()
  await openPage()
  click("鐵劍 1,200 金錢")
  const region = card()

  for (const [key, value] of Object.entries({ scrollTop: 0, clientHeight: 400, scrollHeight: 520 }))
    Object.defineProperty(region, key, { configurable: true, value })
  fireEvent.scroll(region)

  expect([region.dataset.moreTop, region.dataset.moreBottom]).toEqual(["false", "true"])
})
