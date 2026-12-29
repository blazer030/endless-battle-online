import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError, type ApiClient } from "../api/client"
import { RecipeVo, SynthesisVo, type ItemSources } from "../game/forge"
import { RevealMilliseconds } from "../motion/timings"
import {
  makeCharacter,
  makeItem,
  makeMission,
  makeMissionBoard,
  noSources,
  plainResult,
} from "../test/fixtures"
import { allShown, shown } from "../test/talkScreen"
import { createAdventureApi, moveResponse, offlineResponse, world } from "./adventure/testing"
import { createForgeApi, forgeInventoryWith } from "./forge/testing"
import { GameScreen } from "./GameScreen"
import { createHonourApi, demoExchanges, shopWith } from "./honour/testing"
import { createShopApi, goods } from "./shop/testing"

// 從任務板的詳情直接到地圖、商店、勳章所、鐵舖配方再回來（規格 missions-screen「Where objectives come from」）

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
// 持有的勳章夠換
const [, hammer] = demoExchanges
const sources: ItemSources = {
  ...noSources,
  shop: { level: 6, price: 300 },
  honour: { exchangeId: hammer.id },
  recipeIds: ["fang-recipe"],
}
const recipe = RecipeVo.create({
  id: "fang-recipe",
  resultItemId: "fang",
  resultName: "獠牙",
  resultCategory: "Material",
  resultQuantity: 1,
  materials: [{ itemId: "ore", name: "鐵礦", quantity: 1, sources: noSources }],
  result: plainResult,
  successRate: 100,
  costPerAttempt: 1000,
  requiredMission: null,
})

const ore = makeItem({
  inventoryId: 61,
  itemId: "ore",
  name: "鐵礦",
  category: "Material",
  quantity: 1,
})

const boardWith = (owned: number) =>
  makeMissionBoard({
    active: [
      makeMission({
        id: "mission-1",
        title: "獵牙",
        kills: [
          {
            monsterId: "m",
            monsterName: "野狼",
            count: 5,
            progress: 0,
            placeId: 20,
            placeName: "黑曜神廟",
          },
        ],
        deliver: [
          { itemId: "fang", name: "獠牙", quantity: 1, owned, category: "Material", sources },
        ],
      }),
    ],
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
    getMissions: vi.fn().mockResolvedValue(boardWith(0)),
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
const pressShown = async (name: string | RegExp) => {
  fireEvent.click(shown("button", name))
  await settle()
}
const missionPage = () => shown("region", "獵牙")

const openMissionPage = async (api: ApiClient) => {
  render(<GameScreen api={api} initialCharacter={character} onSignOut={vi.fn()} />)
  await press("市集")
  await press("公會前")
  await press(/^任務板/)
  await settle(RevealMilliseconds)
  await pressShown("繼續")
  await pressShown(/獵牙/)
}
const boardReads = (api: ApiClient) => vi.mocked(api.getMissions).mock.calls.length

// 同一張委託、沒有招呼、任務板多讀了一次
const expectSamePage = (api: ApiClient, readsBefore: number) => {
  expect(missionPage()).toBeInTheDocument()
  expect(allShown("status")).toEqual([])
  expect(boardReads(api)).toBe(readsBefore + 1)
}

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

// 「Closing the map」；adventure-screen「Opened from the missions screen」
test("closing the map shows the same mission and starts no battle", async () => {
  const api = createApi()
  await openMissionPage(api)
  const reads = boardReads(api)

  await press("黑曜神廟", missionPage())
  expect(allShown("region", { name: "獵牙" })).toEqual([])
  await pressShown("任務板")

  expectSamePage(api, reads)
  expect(api.enterAdventure).not.toHaveBeenCalled()
  expect(api.advance).not.toHaveBeenCalled()
})

// 「Moving to the place」
test("moving to the place shows the adventure, and the board does not come back", async () => {
  const moved = {
    ...character,
    placeId: 20,
    placeName: "黑曜神廟",
    subPlace: null,
    subPlaceName: null,
  }
  const api = createApi({
    enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character: moved })),
    moveTo: vi.fn().mockResolvedValue(moveResponse(moved)),
  })
  await openMissionPage(api)

  await press("黑曜神廟", missionPage())
  await pressShown("前往")
  await settle(1000)

  expect(api.moveTo).toHaveBeenCalledExactlyOnceWith(20, null)
  expect(screen.getByRole("button", { name: "開啟地圖", hidden: true })).toBeInTheDocument()
  expect(screen.queryByRole("region", { name: "獵牙", hidden: true })).toBeNull()
})

// 「Back from the shop」；shop-screen「Opened from the missions screen」
test("buying the item and coming back shows the new count", async () => {
  const api = createApi()
  await openMissionPage(api)
  expect(within(missionPage()).getByText("0 / 1")).toBeInTheDocument()
  const reads = boardReads(api)

  await press("Lv 6", missionPage())
  vi.mocked(api.buy).mockResolvedValue(forgeInventoryWith({ bag: [fangInBag] }))
  await pressShown(/^購買/)
  await settle(1000)
  await pressShown("繼續")
  vi.mocked(api.getMissions).mockResolvedValue(boardWith(1))
  await pressShown("任務板")

  expectSamePage(api, reads)
  expect(within(missionPage()).getByText("1 / 1")).toBeInTheDocument()
})

// honour-screen「Opened from the missions screen」
test("the honour hall opens on the exchange and returns", async () => {
  const api = createApi()
  await openMissionPage(api)
  const reads = boardReads(api)

  await press("勳章所", missionPage())
  expect(screen.getByTestId("talk-card")).toHaveTextContent(hammer.rewardName)
  expect(shown("button", "兌換")).toBeEnabled()
  await pressShown("取消")
  await pressShown("任務板")

  expectSamePage(api, reads)
})

// 「Back from a recipe」；forge-screen「Back returns to the missions screen」
test("synthesising at the recipe and coming back shows the same mission", async () => {
  const api = createApi({
    getInventory: vi.fn().mockResolvedValue(forgeInventoryWith({ bag: [ore] })),
    synthesize: vi.fn().mockResolvedValue(
      SynthesisVo.create({
        successes: 1,
        attempts: 1,
        cost: 1000,
        inventory: forgeInventoryWith({ bag: [fangInBag] }),
      }),
    ),
  })
  await openMissionPage(api)
  const reads = boardReads(api)

  await press("配方", missionPage())
  const recipePage = shown("region", "獠牙")
  await press("合成", recipePage)
  await pressShown("合成")
  await settle(1000)
  expect(api.synthesize).toHaveBeenCalledTimes(1)
  await pressShown("好了")
  await pressShown("任務板")

  expectSamePage(api, reads)
})

// 缺陷：回來時任務板還在讀就問，確認卡停在舊的數量
test("asking right after coming back shows the count of the board that arrives", async () => {
  const api = createApi()
  await openMissionPage(api)
  await press("黑曜神廟", missionPage())
  let arrive = () => {}
  vi.mocked(api.getMissions).mockReturnValueOnce(
    new Promise((resolve) => {
      arrive = () => resolve(boardWith(1))
    }),
  )
  await pressShown("任務板")
  await pressShown("放棄")
  expect(screen.getByTestId("talk-card")).toHaveTextContent("0 / 1")

  arrive()
  await settle()

  expect(screen.getByTestId("talk-card")).toHaveTextContent("1 / 1")
})

// 缺陷：鐵舖重讀的角色在離開之後才到，不能蓋掉現在的
test("a character the forge read late does not replace the current one", async () => {
  let arrive = () => {}
  const getMyCharacter = vi
    .fn()
    .mockResolvedValueOnce(character)
    .mockReturnValueOnce(
      new Promise((resolve) => {
        arrive = () => resolve({ ...character, money: 1 })
      }),
    )
  const api = createApi({
    getMyCharacter,
    getInventory: vi.fn().mockResolvedValue(forgeInventoryWith({ bag: [ore] })),
    synthesize: vi.fn().mockRejectedValue(new ApiError(409, ["NOT_ENOUGH_MONEY"])),
  })
  await openMissionPage(api)
  await press("配方", missionPage())
  await press("合成", shown("region", "獠牙"))
  await pressShown("合成")
  await settle(1000)
  await pressShown("繼續")
  await pressShown("取消")
  await pressShown("任務板")

  arrive()
  await settle()
  await pressShown("任務板")
  await pressShown("公會前")
  await settle(RevealMilliseconds)

  expect(getMyCharacter).toHaveBeenCalledTimes(2)
  expect(screen.getByLabelText("金錢")).toHaveTextContent("100,000")
})
