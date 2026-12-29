import { screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { ShopScreenApi } from "./ShopScreen"
import { buyer, createShopApi, ironSword, potion } from "./testing"
import {
  allShown,
  click,
  isPanelShown,
  money,
  renderShop,
  scrollerOf,
  selectTab,
  shown,
  tabNames,
  wait,
} from "./shopScreenTesting"

// 規格 shop-screen「Arriving from the forge」

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const offline = () => Promise.reject(new Error("斷線"))
const arrive = (itemId: string, overrides: Partial<ShopScreenApi> = {}) =>
  renderShop({ api: createShopApi(overrides), arrival: { level: 6, itemId, visitor: "鐵舖" } })

// 規格「Opened on the item」「Back returns to the forge」
test("Arrival_OpensOnTheItemsConfirmationAndGoesBackToTheForge", async () => {
  const { api, onBack } = await arrive(potion.itemId)

  expect(api.getShopGoods).toHaveBeenCalledExactlyOnceWith(6)
  expect(screen.getByTestId("talk-card")).toHaveTextContent(potion.name)
  expect(shown("status")).toHaveTextContent("這件相當適合您。 需要為您包起來嗎？")
  expect(screen.queryByRole("region", { name: "商店街", hidden: true })).toBeNull()

  await click("取消")
  expect(shown("tab", "道具")).toHaveAttribute("aria-selected", "true")
  await click("鐵舖")
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("Arrival_BuyingLeavesThePlayerAtTheGoods", async () => {
  const spent = { ...buyer, money: 52_286 }
  const getMyCharacter = vi.fn().mockResolvedValueOnce(buyer).mockResolvedValue(spent)
  const { onBack, onCharacterChange } = await arrive(potion.itemId, { getMyCharacter })

  await click(/^購買/)
  await click("繼續")

  expect(isPanelShown("星鐵商會")).toBe(true)
  expect(money()).toContain("52,286")
  await selectTab("武器")
  await click(/^鐵劍/)
  await click("取消")
  await click("鐵舖")
  expect(onBack).toHaveBeenCalledTimes(1)
  expect(onCharacterChange).toHaveBeenLastCalledWith(spent)
})

// 規格「The item is no longer sold there」
test("Arrival_OfAnItemNotSoldThereShowsTheFirstTab", async () => {
  await arrive("gone")

  expect(isPanelShown("星鐵商會")).toBe(true)
  expect(shown("tab", tabNames()[0]!)).toHaveAttribute("aria-selected", "true")
  expect(allShown("button", { name: "取消" })).toHaveLength(0)
  expect(scrollerOf("星鐵商會").scrollTop).toBe(0)
})

// 規格「Goods fail when arriving from the forge」
test("Arrival_WithFailedGoodsOffersTheForge", async () => {
  const { onBack } = await arrive(potion.itemId, { getShopGoods: vi.fn(offline) })
  expect(shown("alert")).toHaveTextContent("讀取失敗帳目沒有送達， 請您稍後再試。")
  expect(allShown("button").map((button) => button.textContent)).toEqual(["再試一次", "回鐵舖"])

  await click("回鐵舖")

  expect(onBack).toHaveBeenCalledTimes(1)
})

test("Arrival_OpensTheConfirmationOnceARetrySucceeds", async () => {
  const getShopGoods = vi.fn().mockImplementationOnce(offline).mockResolvedValue([ironSword])
  await arrive(ironSword.itemId, { getShopGoods })

  await click("再試一次")

  expect(screen.getByTestId("talk-card")).toHaveTextContent(ironSword.name)
})

test("Arrival_WithAFailedInventoryClosesBackToTheForge", async () => {
  const { onBack } = await arrive(potion.itemId, { getInventory: vi.fn(offline) })

  await click("關閉")
  await wait(150)

  expect(onBack).toHaveBeenCalledTimes(1)
})

// 規格「Opened from the missions screen」
test("Arrival_FromTheMissions_GoesBackToThem", async () => {
  const arrival = { level: 6, itemId: potion.itemId, visitor: "任務板" } as const
  const { onBack } = await renderShop({ api: createShopApi(), arrival })
  expect(shown("status")).toHaveTextContent("這件相當適合您。")

  await click("取消")
  await click("任務板")

  expect(onBack).toHaveBeenCalledTimes(1)
})

// 規格「Goods fail when arriving from the missions screen」
test("Arrival_FromTheMissionsWithFailedGoods_OffersThem", async () => {
  const arrival = { level: 6, itemId: potion.itemId, visitor: "任務板" } as const
  const api = createShopApi({ getShopGoods: vi.fn(offline) })
  const { onBack } = await renderShop({ api, arrival })
  expect(allShown("button").map((button) => button.textContent)).toEqual(["再試一次", "回任務板"])

  await click("回任務板")

  expect(onBack).toHaveBeenCalledTimes(1)
})
