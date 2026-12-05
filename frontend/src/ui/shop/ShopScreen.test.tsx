import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { StageContext } from "../stage/stageContext"
import { ShopScreen, type ShopScreenApi } from "./ShopScreen"
import { buyer, createShopApi } from "./testing"

const preloads = vi.hoisted(() => [] as (readonly string[])[])
vi.mock("../stage/preloadImages", () => ({
  preloadImages: (urls: readonly string[]) => {
    preloads.push(urls)
    return Promise.resolve()
  },
}))

beforeEach(() => {
  vi.useFakeTimers()
  preloads.length = 0
})

afterEach(() => {
  vi.useRealTimers()
})

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

type Options = {
  api?: ShopScreenApi
  onBack?: () => void
  onCharacterChange?: () => void
  height?: number
}

const renderShop = async ({
  api = createShopApi(),
  onBack = vi.fn(),
  onCharacterChange = vi.fn(),
  height = 624,
}: Options = {}) => {
  render(
    <StageContext value={{ height, scale: 1 }}>
      <ShopScreen
        api={api}
        character={buyer}
        onCharacterChange={onCharacterChange}
        onBack={onBack}
      />
    </StageContext>,
  )
  await flush()
  return { api, onBack, onCharacterChange }
}

const never = () => new Promise<never>(() => {})
const shopList = () => screen.getByRole("list", { name: "商店" })
const cards = () => within(shopList()).getAllByRole("button")

const scrollTo = (
  element: HTMLElement,
  metrics: { scrollTop: number; clientHeight: number; scrollHeight: number },
) => {
  for (const [key, value] of Object.entries(metrics))
    Object.defineProperty(element, key, { configurable: true, value })
  fireEvent.scroll(element)
}

// 規格 shop-screen「Shop list」：七張卡有 Lv、店名、店長，沒有商品數與價格
test("ShopList_ShowsSevenCardsWithoutGoodsSummary", async () => {
  await renderShop()

  expect(cards().map((card) => card.textContent)).toEqual([
    "Lv 1轉角雜貨鋪見習商人・莉可",
    "Lv 2鐵砧鍛冶屋矮人鐵匠・巴爾克",
    "Lv 3月銀細工坊精靈銀匠・希爾薇",
    "Lv 4冒險者補給站退役冒險者・葛雷",
    "Lv 5魔導具工房魔女・梅露",
    "Lv 6星鐵商會商會千金・艾蓮娜",
    "Lv 7龍鱗秘庫龍人守庫者・薩格",
  ])
})

// 規格「Loading the shop screen」：打開時讀角色與背包，讀完顯示金錢並交回角色
test("ShopScreen_LoadsCharacterAndInventoryOnOpen", async () => {
  const { api, onCharacterChange } = await renderShop()

  expect(api.getMyCharacter).toHaveBeenCalledTimes(1)
  expect(api.getInventory).toHaveBeenCalledTimes(1)
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("52,300")
  expect(onCharacterChange).toHaveBeenCalledWith(buyer)
})

test("ShopScreen_MoneyIsBlankWhileLoading", async () => {
  await renderShop({ api: createShopApi({ getMyCharacter: vi.fn(never) }) })

  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("")
  expect(cards()).toHaveLength(7)
})

const closePopup = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })

// 規格「Shop list fails」：角色或背包讀不到時跳共用的讀取失敗彈窗，商店列表維持讀取中；「再試一次」兩個都重讀
test("a failed character or inventory load shows the load failure popup", async () => {
  const getMyCharacter = vi.fn().mockRejectedValueOnce(new Error("斷線")).mockResolvedValue(buyer)
  const api = createShopApi({ getMyCharacter })
  await renderShop({ api })

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(cards()).toHaveLength(7)
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("")
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await closePopup()
  await flush()

  expect(getMyCharacter).toHaveBeenCalledTimes(2)
  expect(api.getInventory).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("52,300")
})

test("回城鎮 leaves the shopping street when the inventory fails", async () => {
  const { onBack } = await renderShop({
    api: createShopApi({ getInventory: vi.fn().mockRejectedValue(new Error("斷線")) }),
  })

  fireEvent.click(screen.getByRole("button", { name: "回城鎮" }))
  await closePopup()

  expect(onBack).toHaveBeenCalledTimes(1)
})

// 規格「Entering and leaving the shop screen」：「市集」收回
test("ShopScreen_MarketButtonGoesBack", async () => {
  const { onBack, api } = await renderShop()

  fireEvent.click(screen.getByRole("button", { name: "市集" }))

  expect(onBack).toHaveBeenCalledTimes(1)
  expect(api.getShopGoods).not.toHaveBeenCalled()
})

// 規格「Scroll hints」：在頂端只有下緣淡出與向下箭頭
test("ScrollHints_FollowTheShopList", async () => {
  await renderShop()
  const list = shopList()

  scrollTo(list, { scrollTop: 0, clientHeight: 550, scrollHeight: 1040 })
  expect([list.dataset.moreTop, list.dataset.moreBottom]).toEqual(["false", "true"])
  expect(screen.queryByTestId("shops-up")).not.toBeInTheDocument()
  expect(screen.getByTestId("shops-down")).toBeInTheDocument()

  scrollTo(list, { scrollTop: 490, clientHeight: 550, scrollHeight: 1040 })
  expect([list.dataset.moreTop, list.dataset.moreBottom]).toEqual(["true", "false"])
  expect(screen.getByTestId("shops-up")).toBeInTheDocument()
  expect(screen.queryByTestId("shops-down")).not.toBeInTheDocument()
})

// 打開商店街才載店裡的圖（菜單、櫃檯），城鎮只預載店列表
test("ShopScreen_PreloadsTheInteriorOnOpen", async () => {
  await renderShop()

  expect(preloads).toHaveLength(1)
  expect(preloads[0]!.some((url) => url.includes("menu-cover"))).toBe(true)
  expect(preloads[0]!.some((url) => url.includes("keeper-1"))).toBe(false)
})
