import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { ApiClient } from "../api/client"
import { RecipeVo, type ItemSources } from "../game/forge"
import { RevealMilliseconds } from "../motion/timings"
import { makeCharacter, makeItem, makeStars, noSources, plainResult } from "../test/fixtures"
import { allShown } from "../test/talkScreen"
import {
  createAdventureApi,
  goOn,
  heroTalk,
  moveResponse,
  offlineResponse,
  world,
} from "./adventure/testing"
import { createCompanionsApi } from "./companions/testing"
import { createForgeApi, forgeInventoryWith } from "./forge/testing"
import { GameScreen } from "./GameScreen"
import { createHonourApi, demoExchanges, shopWith } from "./honour/testing"
import { createShopApi, goods } from "./shop/testing"
import { pressBack } from "../test/deviceBack"

// 從鐵舖的配方頁直接到地圖、商店、勳章所再回來（規格 forge-screen「Opening a source outside the forge」）

const character = makeCharacter({
  name: "收尾者",
  level: 6,
  money: 100_000,
  placeId: 1,
  subPlace: 1,
})
const fang = goods({ itemId: "fang", name: "獠牙", category: "Material", price: 300 })
const fangInBag = makeItem({
  inventoryId: 60,
  itemId: "fang",
  name: "獠牙",
  category: "Material",
  quantity: 1,
})

const sources: ItemSources = {
  ...noSources,
  drops: [
    {
      placeId: 20,
      placeName: "黑曜神廟",
      areaId: "restricted",
      subPlace: null,
      recommendedMinimum: 5,
    },
    { placeId: 1, placeName: "中央平原", areaId: "central", subPlace: 3, recommendedMinimum: 9 },
  ],
  shop: { level: 6, price: 300 },
  honour: { exchangeId: demoExchanges[0].id },
}
const recipe = RecipeVo.create({
  id: "a",
  resultItemId: "item-a",
  resultName: "鐵刃",
  resultCategory: "Weapon",
  resultQuantity: 1,
  materials: [{ itemId: "fang", name: "獠牙", quantity: 1, sources }],
  result: plainResult,
  successRate: 100,
  costPerAttempt: 1000,
  requiredMission: null,
})

const createApi = (overrides: Partial<ApiClient> = {}) =>
  ({
    ...createAdventureApi({ getWorld: vi.fn().mockResolvedValue(world()) }),
    ...createHonourApi(shopWith({ exchanges: demoExchanges })),
    ...createShopApi({ getShopGoods: vi.fn().mockResolvedValue([fang]) }),
    ...createForgeApi({
      getMyCharacter: vi.fn().mockResolvedValue(character),
      getInventory: vi.fn().mockResolvedValue(forgeInventoryWith({})),
      getRecipes: vi.fn().mockResolvedValue([recipe]),
    }),
    advance: vi.fn(() => new Promise(() => {})),
    getMissions: vi.fn(() => new Promise(() => {})),
    ...overrides,
  }) as unknown as ApiClient

const settle = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })
const press = async (name: string | RegExp, scope: HTMLElement = document.body) => {
  fireEvent.click(within(scope).getByRole("button", { name }))
  await settle()
}
const recipePage = () => screen.getByRole("region", { name: "鐵刃" })
const summary = () => heroTalk()

const openRecipePage = async (api: ApiClient) => {
  render(<GameScreen api={api} initialCharacter={character} onSignOut={vi.fn()} />)
  await press("市集")
  await press("鐵舖")
  await settle(RevealMilliseconds)
  await press("合成")
  fireEvent.click(
    within(screen.getByRole("region", { name: "合成" })).getByRole("tab", { name: "武器" }),
  )
  await press("鐵刃")
}

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

// 規格「Back from the shop」：買一件回來，同一頁、持有數變了
test("ForgeSource_BackFromTheShopShowsTheSamePageWithTheNewCount", async () => {
  const api = createApi()
  await openRecipePage(api)
  expect(within(recipePage()).getByText("0/1")).toBeInTheDocument()

  await press("Lv 6", recipePage())
  expect(screen.queryByRole("region", { name: "商店街" })).not.toBeInTheDocument()
  expect(api.getShopGoods).toHaveBeenCalledExactlyOnceWith(6)
  vi.mocked(api.buy).mockResolvedValue(forgeInventoryWith({ bag: [fangInBag] }))
  vi.mocked(api.getInventory).mockResolvedValue(forgeInventoryWith({ bag: [fangInBag] }))
  await press(/^購買/)
  expect(api.buy).toHaveBeenCalledWith("fang", 1)
  await settle(1000)

  await press("鐵舖")

  expect(within(recipePage()).getAllByText("鐵刃")[0]).toBeInTheDocument()
  expect(within(recipePage()).getByText("1/1")).toBeInTheDocument()
  expect(screen.queryByTestId("town-world")).not.toBeInTheDocument()
})

// 缺陷：回來馬上合成而請求失敗時，重讀不能作廢，否則持有數停在買之前
test("ForgeSource_AFailedSynthesisRightAfterTheShopStillShowsTheNewCount", async () => {
  const api = createApi({
    getInventory: vi.fn().mockResolvedValue(forgeInventoryWith({ bag: [fangInBag] })),
    synthesize: vi.fn().mockRejectedValue(new Error("offline")),
  })
  await openRecipePage(api)
  await press("Lv 6", recipePage())
  const bought = forgeInventoryWith({ bag: [{ ...fangInBag, quantity: 2 }] })
  vi.mocked(api.buy).mockResolvedValue(bought)
  await press(/^購買/)
  await settle(1000)
  let arrive = () => {}
  vi.mocked(api.getInventory).mockReturnValue(
    new Promise((resolve) => {
      arrive = () => resolve(bought)
    }),
  )

  await press("鐵舖")
  await press("合成", recipePage())
  await press("合成", screen.getByTestId("talk-card").parentElement!)
  expect(api.synthesize).toHaveBeenCalledTimes(1)
  await settle(1000)
  arrive()
  await settle()

  expect(within(recipePage()).getByText("2/1")).toBeInTheDocument()
})

// 規格「Closing the map without moving」
test("ForgeSource_ClosingTheMapReturnsToThePageWithoutAdventureRequests", async () => {
  const api = createApi()
  await openRecipePage(api)

  await press("中央平原 Lv 9", recipePage())
  const panel = within(screen.getByRole("region", { name: "地點" }))
  expect(panel.getByRole("button", { name: /白沙海灣/ })).toHaveAttribute("aria-pressed", "true")
  await press("鐵舖")

  expect(screen.queryByRole("region", { name: "地圖" })).not.toBeInTheDocument()
  expect(within(recipePage()).getAllByText("鐵刃")[0]).toBeInTheDocument()
  expect(api.getWorld).toHaveBeenCalledTimes(1)
  expect(api.enterAdventure).not.toHaveBeenCalled()
  expect(api.advance).not.toHaveBeenCalled()
  expect(api.moveTo).not.toHaveBeenCalled()
})

// 規格「Moving to the place」＋ adventure-screen「Going to a place from the forge after eight hours away」
test("ForgeSource_MovingOpensTheAdventureWithTheTimeAwayOnce", async () => {
  const moved = {
    ...character,
    placeId: 20,
    placeName: "黑曜神廟",
    subPlace: null,
    subPlaceName: null,
  }
  const api = createApi({
    enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character: moved })),
    moveTo: vi
      .fn()
      .mockResolvedValue(
        moveResponse(
          moved,
          0,
          null,
          undefined,
          offlineResponse(
            { character: moved, summary: { fights: 900, wins: 900 } },
            { awaySeconds: 28_800 },
          ),
        ),
      ),
  })
  await openRecipePage(api)

  await press("黑曜神廟 Lv 5", recipePage())
  await press("前往")
  await settle(1000)

  expect(api.moveTo).toHaveBeenCalledExactlyOnceWith(20, null)
  expect(screen.queryByRole("region", { name: "鐵刃", hidden: true })).not.toBeInTheDocument()
  expect(screen.getByRole("button", { name: "開啟地圖", hidden: true })).toBeInTheDocument()
  expect(api.enterAdventure).toHaveBeenCalledTimes(1)
  expect(summary()).toHaveTextContent("打了 900 場")
  goOn()
  await settle(1000)
  expect(summary()).toBeNull()
})

// adventure-screen「Changing stars and closing the map」
test("ForgeSource_ChangingStarsKeepsTheTimeAwayForTheNextAdventure", async () => {
  const areas = world().map((area) => ({
    ...area,
    stars: makeStars(1, 2, 3),
  }))
  const api = createApi({
    getWorld: vi.fn().mockResolvedValue(areas),
    enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character })),
    selectStars: vi
      .fn()
      .mockResolvedValue(
        moveResponse(
          character,
          0,
          null,
          undefined,
          offlineResponse(
            { character, summary: { fights: 300, wins: 300 } },
            { awaySeconds: 7200 },
          ),
        ),
      ),
  })
  await openRecipePage(api)
  await press("黑曜神廟 Lv 5", recipePage())

  // 星數在選單面板，要先收起地點
  await press("關閉")
  await press(/2 星/)
  await settle(1000)
  expect(api.selectStars).toHaveBeenCalledTimes(1)
  await press("鐵舖")
  expect(summary()).toBeNull()

  // 返回跟面板裡的「合成」同名，排在前面
  fireEvent.click(screen.getAllByRole("button", { name: "合成" })[0])
  await press("鐵舖")
  await press("市集")
  await settle(RevealMilliseconds)
  await press(/城門口/)
  await press(/^出發/)
  await settle(RevealMilliseconds)
  expect(summary()).toHaveTextContent("打了 300 場")
})

// 規格 honour-screen「Opened on the exchange」「Back returns to the forge」
test("ForgeSource_TheHonourHallOpensOnTheExchangeAndReturns", async () => {
  await openRecipePage(createApi())

  await press("勳章所", recipePage())
  expect(screen.getByTestId("talk-card")).toHaveTextContent(demoExchanges[0].rewardName)
  expect(screen.queryByText("歡迎來到勳章所", { exact: false })?.closest("[inert]")).not.toBeNull()
  await press("繼續")
  await press("鐵舖")

  expect(within(recipePage()).getAllByText("鐵刃")[0]).toBeInTheDocument()
})

// 規格 honour-screen「Originally from the forge」：去派遣時鐵舖已經關掉，回來就不回鐵舖
test("ForgeSource_ComingBackFromTheHall_LeavesToTheGuildSquare", async () => {
  const exchanges = [{ ...demoExchanges[0], affordable: true }]
  const signed = shopWith({ exchanges, hiredMercenaryName: demoExchanges[0].rewardName })
  await openRecipePage(
    createApi({
      ...createCompanionsApi(),
      getMyCharacter: vi.fn().mockResolvedValue(character),
      getHonourShop: vi.fn().mockResolvedValue(shopWith({ exchanges })),
      exchangeHonour: vi.fn().mockResolvedValue(signed),
    }),
  )
  await press("勳章所", recipePage())
  await press("兌換")
  await press("去派遣")

  await press("勳章所")

  expect(allShown("button", { name: "鐵舖" })).toEqual([])
  await press("公會前")
  await settle(RevealMilliseconds)
  expect(screen.getByTestId("town-world").dataset.segment).toBe("2")
})

// 規格 device-back-key「A screen opened from the forge」
test("ForgeSource_DeviceBackInTheShop_ShowsTheForge", async () => {
  await openRecipePage(createApi())
  await press("Lv 6", recipePage())
  pressBack()

  expect(pressBack()).toBe("done")

  expect(recipePage()).toBeInTheDocument()
  expect(screen.queryByTestId("shop-top-bar")).toBeNull()
})
