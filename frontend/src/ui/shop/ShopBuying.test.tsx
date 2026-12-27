import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { makeInventory } from "../../test/fixtures"
import {
  bonusOf,
  buyer,
  createShopApi,
  goods,
  heavyBlade,
  ironSword,
  leatherCap,
  ore,
  potion,
  wearing,
  wornBlade,
} from "./testing"
import {
  allShown,
  click,
  goInside,
  isPanelShown,
  money,
  pressBackground,
  renderShop,
  scrollerOf,
  selectTab,
  shopNames,
  shown,
  wait,
} from "./shopScreenTesting"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const voucher = goods({
  itemId: "bag-expansion-ticket",
  name: "背包擴充券",
  category: "Consumable",
  consumable: "BagExpansion",
  amount: 5,
  price: 10_000,
})

type Options = Partial<ReturnType<typeof createShopApi>> & {
  level?: number
  items?: readonly InventoryItem[]
  cash?: number
}
const openGoods = async ({ level = 1, items = [ironSword], cash, ...overrides }: Options = {}) => {
  const rendered = await renderShop({
    api: createShopApi({
      getShopGoods: vi.fn().mockResolvedValue(items),
      ...(cash === undefined
        ? {}
        : { getMyCharacter: vi.fn().mockResolvedValue({ ...buyer, money: cash }) }),
      ...overrides,
    }),
  })
  await goInside(level)
  return rendered
}
const pick = (item: InventoryItem) => click(new RegExp(`^${item.name}`))
const card = () => screen.getByTestId("talk-card")
const statLines = () =>
  within(card())
    .queryAllByRole("listitem")
    .map((line) => [...line.children].map((column) => column.textContent))
const isConfirming = () => allShown("button", { name: "取消" }).length === 1
const buyButton = () => shown("button", /^購買/)

// 規格 shop-screen「Comparing with the worn weapon」：身上的武器物理攻擊 +37
test("Confirmation_ComparesWithTheWornWeapon", async () => {
  const { api } = await openGoods()

  await pick(ironSword)

  expect(card()).toHaveTextContent("鐵劍武器")
  expect(within(card()).getAllByTestId("hole")).toHaveLength(1)
  expect(statLines()).toEqual([["物理攻擊", "+50", "▲13"]])
  expect(card()).toHaveTextContent("需要力量30")
  expect(within(card()).queryByRole("slider")).toBeNull()
  expect(shown("status")).toHaveTextContent("要帶這個嗎？ 我幫你包起來～")
  expect(allShown("button").map((button) => button.textContent)).toEqual(["購買1,200", "取消"])
  expect(api.buy).not.toHaveBeenCalled()
})

test("Confirmation_ListsWhatOnlyTheWornItemHas", async () => {
  const worn = { ...wornBlade, bonus: bonusOf({ attack: 50, magicDefense: 1200 }) }
  const inventory = makeInventory([], {
    equipment: [{ slot: "Weapon", quantity: 1, item: worn, active: true }],
  })
  await openGoods({ getInventory: vi.fn().mockResolvedValue(inventory) })

  await pick(ironSword)

  expect(statLines()).toEqual([
    ["物理攻擊", "+50", "—"],
    ["魔法護甲", "+0", "▼1,200"],
  ])
})

// 失效的那件本來就沒有加成，跟 0 比
test("Confirmation_ComparesWithNothingWhenTheWornItemIsInactive", async () => {
  const inventory = makeInventory([], {
    equipment: [{ slot: "Weapon", quantity: 1, item: wornBlade, active: false }],
  })
  await openGoods({ getInventory: vi.fn().mockResolvedValue(inventory) })

  await pick(ironSword)

  expect(statLines()).toEqual([["物理攻擊", "+50", "▲50"]])
})

// 規格「No requirements, no requirement lines」
test("Confirmation_WithoutRequirementsHasNoRequirementLines", async () => {
  await openGoods({ items: [leatherCap] })

  await pick(leatherCap)

  expect(statLines()).toEqual([["物理護甲", "+6", "▲6"]])
  expect(card()).not.toHaveTextContent("需要")
})

test("Confirmation_AnUnmetRequirementDoesNotBlockBuying", async () => {
  const cheapBlade = { ...heavyBlade, price: 500 }
  await openGoods({ items: [cheapBlade] })

  await pick(cheapBlade)

  expect(within(card()).getByText("需要力量").parentElement).toHaveAttribute("data-unmet")
  expect(buyButton()).toBeEnabled()
})

// 規格「Quantity follows the money」
test("Confirmation_QuantityFollowsTheMoney", async () => {
  await openGoods({ items: [voucher], cash: 35_000 })
  await pick(voucher)
  expect(card()).toHaveTextContent("背包任一分類+5 格")
  expect(shown("button", "數量減少")).toBeDisabled()

  await click("數量增加")
  await click("數量增加")

  expect(shown("slider", "數量")).toHaveAttribute("aria-valuenow", "3")
  expect(shown("button", "數量增加")).toBeDisabled()
  expect(buyButton()).toHaveTextContent("30,000")
})

test("Confirmation_OfAMaterialHasOnlyTheQuantity", async () => {
  await openGoods({ items: [ore] })

  await pick(ore)

  expect(shown("slider", "數量")).toHaveAttribute("aria-valuemax", "99")
  expect(statLines()).toEqual([])
  expect(card()).toHaveTextContent(/^鐵礦材料1$/)
})

// 規格「Too little money for one」
test("Confirmation_WithTooLittleMoneyIsSpokenAsAFailure", async () => {
  await openGoods({ level: 5, cash: 1_199 })

  await pick(ironSword)

  expect(shown("alert")).toHaveTextContent("金錢不足嘿嘿，錢包空空的呢。 賺夠了再來唷～")
  expect(buyButton()).toBeDisabled()
  await click("取消")
  expect(isPanelShown("魔導具工房")).toBe(true)
  expect(isConfirming()).toBe(false)
})

// 規格「Cancelling keeps the place」
test("Confirmation_CancellingKeepsTheTabAndTheScrollPosition", async () => {
  const { api } = await openGoods({ items: [ironSword, leatherCap] })
  await selectTab("頭部")
  scrollerOf(shopNames[0]).scrollTop = 240

  await pick(leatherCap)
  await click("取消")

  expect(shown("tab", "頭部")).toHaveAttribute("aria-selected", "true")
  expect(scrollerOf(shopNames[0]).scrollTop).toBe(240)
  expect(api.buy).not.toHaveBeenCalled()
})

test("Confirmation_PressingTheBackgroundDoesNothing", async () => {
  await openGoods()
  await pick(ironSword)

  await pressBackground()

  expect(isConfirming()).toBe(true)
  expect(screen.getByTestId("shop-top-bar")).toHaveAttribute("inert")
})

test("Confirmation_StartsAtOneEveryTime", async () => {
  await openGoods({ items: [potion] })
  await pick(potion)
  await click("數量增加")
  await click("取消")

  await pick(potion)

  expect(shown("slider", "數量")).toHaveAttribute("aria-valuenow", "1")
})

test("Confirmation_TheSliderSetsTheQuantity", async () => {
  await openGoods({ items: [potion] })
  await pick(potion)

  fireEvent.keyDown(shown("slider", "數量"), { key: "ArrowRight" })

  expect(buyButton()).toHaveTextContent("28")
})

const reject = (status: number, code: string) =>
  vi.fn().mockRejectedValue(new ApiError(status, [code]))

// 規格「Buying several」
test("Purchase_OfSeveralIsAnnouncedAndReturnsToTheSameTab", async () => {
  const afterPurchase = { ...buyer, money: buyer.money - 70 }
  const getMyCharacter = vi.fn().mockResolvedValueOnce(buyer).mockResolvedValue(afterPurchase)
  const { api, onCharacterChange } = await openGoods({
    items: [ironSword, potion, ore],
    getMyCharacter,
  })
  await selectTab("道具")
  await pick(potion)
  for (let press = 0; press < 4; press++) await click("數量增加")

  await click(/^購買/)

  expect(api.buy).toHaveBeenCalledExactlyOnceWith("item-224", 5)
  expect(shown("status")).toHaveTextContent("買到 300HP回復劑 ×5謝謝惠顧！ 還有想要的嗎？")
  expect(screen.queryByTestId("talk-card")).toBeNull()
  expect(allShown("button")).toHaveLength(1)
  expect(money()).toContain("52,230")
  expect(onCharacterChange).toHaveBeenLastCalledWith(afterPurchase)

  await pressBackground()
  expect(shown("tab", "道具")).toHaveAttribute("aria-selected", "true")
  expect(allShown("status")).toHaveLength(0)
})

// 規格「Buying one」
test("Purchase_OfOneHasNoCount", async () => {
  await openGoods()
  await pick(ironSword)

  await click(/^購買/)

  expect(screen.getByText("買到 鐵劍")).toBeInTheDocument()
})

// 買完換上回傳的背包與新的金錢：清單的標記跟著換
test("Purchase_UpdatesTheMarksOnTheRows", async () => {
  const spent = { ...buyer, money: 1_199 }
  const getMyCharacter = vi.fn().mockResolvedValueOnce(buyer).mockResolvedValue(spent)
  const ring = goods({ category: "Accessory", bonus: bonusOf({ strength: 500 }) })
  const strong = makeInventory([], {
    equipment: [{ slot: "Accessory", quantity: 1, item: ring, active: true }],
  })
  const items = [ironSword, { ...heavyBlade, price: 100 }]
  await openGoods({ items, getMyCharacter, buy: vi.fn().mockResolvedValue(strong) })
  const row = (name: string) => shown("button", new RegExp(`^${name}`))
  expect(row("末日之劍").querySelector("[data-unmet]")).not.toBeNull()

  await pick(ironSword)
  await click(/^購買/)
  await pressBackground()

  expect(within(row("鐵劍")).getByTestId("row-price")).toHaveAttribute("data-short")
  expect(row("末日之劍").querySelector("[data-unmet]")).toBeNull()
})

test("Purchase_KeepsTheMoneyWhenTheCharacterCannotBeReloaded", async () => {
  const getMyCharacter = vi.fn().mockResolvedValueOnce(buyer).mockRejectedValue(new Error("斷線"))
  await openGoods({ getMyCharacter })
  await pick(ironSword)

  await click(/^購買/)

  expect(shown("status")).toHaveTextContent("買到 鐵劍")
  expect(money()).toContain("52,300")
})

// 規格「Category full returns to the list」、action-feedback「The shop does not use the popup」
test("Purchase_WithAFullCategoryReturnsToTheList", async () => {
  await openGoods({ level: 2, buy: reject(409, "BAG_FULL") })
  await pick(ironSword)

  await click(/^購買/)

  expect(shown("alert")).toHaveTextContent("武器的格子滿了你那背包都滿了， 塞哪去？")
  expect(screen.queryByRole("alertdialog")).toBeNull()
  await click("繼續")
  expect(isPanelShown("鐵砧鍛冶屋")).toBe(true)
  expect(isConfirming()).toBe(false)
})

// 規格「Money spent elsewhere」、action-feedback「Buying without enough money refreshes the money」
test("Purchase_WithoutEnoughMoneyReloadsTheMoney", async () => {
  const spentElsewhere = { ...buyer, money: 800 }
  const getMyCharacter = vi
    .fn()
    .mockResolvedValueOnce({ ...buyer, money: 5_000 })
    .mockResolvedValue(spentElsewhere)
  const { onCharacterChange } = await openGoods({
    items: [{ ...ironSword, price: 1_000 }],
    getMyCharacter,
    buy: reject(400, "NOT_ENOUGH_MONEY"),
  })
  await pick(ironSword)

  await click(/^購買/)

  expect(shown("alert")).toHaveTextContent("金錢不足啊……金幣好像 還差一點點耶。")
  expect(money()).toContain("800")
  expect(onCharacterChange).toHaveBeenLastCalledWith(spentElsewhere)
})

// 錢不夠後的重讀還沒回來就又買了一次：晚到的舊金錢不能動到畫面與交出去的角色
const buyAgainWhileReloading = async (secondBuy: () => Promise<InventoryVo>) => {
  let answerReload = () => {}
  const getMyCharacter = vi
    .fn()
    .mockResolvedValueOnce({ ...buyer, money: 140 })
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          answerReload = () => resolve({ ...buyer, money: 28 })
        }),
    )
    .mockResolvedValue({ ...buyer, money: 98 })
  const buy = vi
    .fn()
    .mockRejectedValueOnce(new ApiError(400, ["NOT_ENOUGH_MONEY"]))
    .mockImplementationOnce(secondBuy)
  const { onCharacterChange } = await openGoods({ items: [potion], getMyCharacter, buy })
  await pick(potion)
  await click(/^購買/)
  await click("繼續")
  await pick(potion)
  await click("數量增加")
  await click("數量增加")
  return { onCharacterChange, answerReload: () => answerReload() }
}

test("Purchase_ALateReloadDoesNotReplaceTheNewerMoney", async () => {
  const { onCharacterChange, answerReload } = await buyAgainWhileReloading(async () => wearing())
  await click(/^購買/)
  expect(money()).toContain("98")

  answerReload()
  await wait()

  expect(money()).toContain("98")
  expect(onCharacterChange).toHaveBeenLastCalledWith({ ...buyer, money: 98 })
})

test("Purchase_AReloadArrivingWhileBuyingWaitsForTheResult", async () => {
  let fail = () => {}
  const { onCharacterChange, answerReload } = await buyAgainWhileReloading(
    () =>
      new Promise((_, reject) => {
        fail = () => reject(new Error("斷線"))
      }),
  )
  fireEvent.click(buyButton())
  // 連按的第二下不送，也不能讓重讀一直等下去
  fireEvent.click(buyButton())
  await wait()

  answerReload()
  await wait()
  expect(shown("slider", "數量")).toHaveAttribute("aria-valuenow", "3")
  expect(buyButton()).toHaveTextContent("42")

  // 沒買成就沒有更新的金錢，等到的重讀照樣用
  fail()
  await wait(1000)
  expect(shown("alert")).toHaveTextContent("沒有買成")
  expect(money()).toContain("28")
  expect(onCharacterChange).toHaveBeenLastCalledWith({ ...buyer, money: 28 })
})

// 規格「Connection failure」
test("Purchase_ThatCannotBeSentIsSpokenByTheKeeper", async () => {
  await openGoods({ level: 7, buy: vi.fn().mockRejectedValue(new Error("斷線")) })
  await pick(ironSword)

  await click(/^購買/)

  expect(shown("alert")).toHaveTextContent("沒有買成……門沒開。 等一下。")
  expect(screen.queryByRole("alertdialog")).toBeNull()
})

// 規格「Slow purchase shows the waiting ink dots」
test("Purchase_ThatIsSlowShowsTheWaitingDotsBeforeTheResult", async () => {
  let answer = () => {}
  const buy = vi.fn(
    () =>
      new Promise<InventoryVo>((resolve) => {
        answer = () => resolve(wearing())
      }),
  )
  await openGoods({ items: [potion], buy })
  await pick(potion)

  fireEvent.click(buyButton())
  await wait(450)
  expect(screen.getByLabelText("等待中")).toBeInTheDocument()
  expect(buyButton()).toBeEnabled()

  // 等待中鍵盤也不能取消或改數量
  fireEvent.click(shown("button", "取消"))
  fireEvent.keyDown(shown("slider", "數量"), { key: "ArrowRight" })
  expect(isConfirming()).toBe(true)
  expect(shown("slider", "數量")).toHaveAttribute("aria-valuenow", "1")

  answer()
  await wait()
  expect(screen.queryByText(/^買到/)).toBeNull()
  await wait(1000)
  expect(screen.getByText("買到 300HP回復劑")).toBeInTheDocument()
  expect(screen.queryByLabelText("等待中")).toBeNull()
})
