import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../api/client"
import type { ApiClient } from "../api/client"
import { BattlePlayback, type PlaybackItem } from "../game/battlePlayback"
import { AdventureOfflineVo, type AdvanceVo, type BattleEvent } from "../game/battleEvents"
import type { CharacterVo } from "../game/character"
import {
  ConflictRetryMilliseconds,
  FailureRetryMilliseconds,
  LongHiddenSeconds,
  PollIntervalMilliseconds,
  RequestTimeoutMilliseconds,
} from "../motion/timings"
import { makeCharacter, makeSummary, oneStar } from "../test/fixtures"
import { useAdventureLoop } from "./useAdventureLoop"

const character: CharacterVo = makeCharacter()

const emptyResponse: AdvanceVo = {
  events: [],
  summary: makeSummary(),
  eventsCoverAll: true,
  character,
  mercenary: null,
  waitSecondsLeft: 0,
  waitEvent: null,
  levelUp: null,
  areaStars: oneStar,
  activeMissions: [],
}

const wolfEncounter: BattleEvent = {
  type: "encounter",
  atSeconds: 0,
  monsterId: "test-wolf",
  monsterName: "測試寒狼",
  monsterLevel: 1,
  monsterHealthPoints: 60,
  monsterMaxHealthPoints: 60,
  playerHealthPoints: 120,
  playerMaxHealthPoints: 120,
  playerManaPoints: 10,
  playerMaxManaPoints: 10,
  petName: null,
  petMonsterId: null,
  petLevel: null,
  petMaxHealthPoints: null,
  petOnField: null,
  monsterElement: 0,
  petElement: null,
}

// 進場時還在等（還要 4 秒）：不會立刻送 advance，由輪詢或時間線決定下一個請求
const offlineResponse = AdventureOfflineVo.create({
  ...emptyResponse,
  events: [],
  waitSecondsLeft: 4,
  offline: {
    awaySeconds: 0,
    capped: false,
    caughtUp: true,
    items: [],
    discardedItems: 0,
    missions: [],
  },
})

const createFakeApi = (
  advance: ApiClient["advance"],
  enterAdventure: ApiClient["enterAdventure"] = vi.fn().mockResolvedValue(offlineResponse),
): ApiClient => ({
  getAdventurePotions: vi.fn(),
  register: vi.fn(),
  login: vi.fn(),
  getMyCharacter: vi.fn(),
  getAccount: vi.fn().mockResolvedValue({ accountId: 1, username: "tester" }),
  createCharacter: vi.fn(),
  advance,
  enterAdventure,
  catchUp: vi.fn(),
  getPublicJobs: vi.fn(),
  getInfoJobs: vi.fn(),
  getInfoMonsters: vi.fn(),
  getInfoItems: vi.fn(),
  getInfoGuide: vi.fn(),
  getCreationOptions: vi.fn(),
  getJobs: vi.fn(),
  changeJob: vi.fn(),
  getSkills: vi.fn(),
  learnSkill: vi.fn(),
  setSkillSlots: vi.fn(),
  getWorld: vi.fn(),
  moveTo: vi.fn(),
  simulateBattle: vi.fn(),
  selectStars: vi.fn(),
  liberate: vi.fn(),
  getInventory: vi.fn(),
  setEquipmentLocked: vi.fn(),
  equip: vi.fn(),
  unequip: vi.fn(),
  useItem: vi.fn(),
  getShopGoods: vi.fn(),
  buy: vi.fn(),
  sell: vi.fn(),
  sellBatch: vi.fn(),
  expandBag: vi.fn(),
  refine: vi.fn(),
  socket: vi.fn(),
  unsocket: vi.fn(),
  drill: vi.fn(),
  getRecipes: vi.fn().mockResolvedValue([]),
  getRefineStones: vi.fn().mockResolvedValue([]),
  getStoneRecipes: vi.fn().mockResolvedValue([]),
  synthesize: vi.fn(),
  getMissions: vi.fn(),
  acceptMission: vi.fn(),
  abandonMission: vi.fn(),
  completeMission: vi.fn(),
  getPets: vi.fn(),
  setPetLocked: vi.fn(),
  carryPet: vi.fn(),
  storePet: vi.fn(),
  releasePet: vi.fn(),
  renamePet: vi.fn(),
  feedPet: vi.fn(),
  absorbPets: vi.fn(),
  getMercenaries: vi.fn(),
  hireMercenary: vi.fn(),
  deployMercenary: vi.fn(),
  restMercenary: vi.fn(),
  renameMercenary: vi.fn(),
  dismissMercenary: vi.fn(),
  getHonourShop: vi.fn(),
  exchangeHonour: vi.fn(),
  updateSettings: vi.fn(),
  getStatBreakdown: vi.fn(),
  getBuffs: vi.fn(),
  getInn: vi.fn(),
  bookInn: vi.fn(),
  getRebirth: vi.fn(),
  rebirth: vi.fn(),
})

// 畫面上的播放器整頁只有一個；每次 render 都新建會把時間線丟掉
const renderLoop = (api: ApiClient) => {
  const playback = new BattlePlayback(character)
  return renderHook(() => useAdventureLoop({ api, playback, onItems: vi.fn() }))
}

const advanceTime = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-10-21T00:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(document, "visibilityState")
})

const setVisibility = (state: DocumentVisibilityState) =>
  act(async () => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state })
    document.dispatchEvent(new Event("visibilitychange"))
  })

test("adventureLoop_SendsOfflineOnceOnMount_AndNoAdvanceBeforeItSettles", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const enterAdventure = vi.fn(() => new Promise<AdventureOfflineVo>(() => {}))
  renderLoop(createFakeApi(advance, enterAdventure))

  await advanceTime(30_000)

  expect(enterAdventure).toHaveBeenCalledTimes(1)
  expect(advance).not.toHaveBeenCalled()
})

test("adventureLoop_AdvancesEveryIntervalAfterOfflineSettles", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const enterAdventure = vi.fn().mockResolvedValue(offlineResponse)
  renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(0)
  expect(enterAdventure).toHaveBeenCalledTimes(1)
  expect(advance).not.toHaveBeenCalled()

  await advanceTime(10_000)
  expect(advance).toHaveBeenCalledTimes(1)

  await advanceTime(20_000)
  expect(advance).toHaveBeenCalledTimes(3)
  expect(enterAdventure).toHaveBeenCalledTimes(1)
})

// 規格 Another request restarts the polling interval：輪詢從上一次送出起算滿 10 秒才送
test("another request restarts the polling interval", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const { result } = renderLoop(createFakeApi(advance))
  await advanceTime(4_000)

  await act(() => result.current.settle())
  expect(advance).toHaveBeenCalledTimes(1)

  await advanceTime(6_000)
  expect(advance).toHaveBeenCalledTimes(1)
  await advanceTime(4_000)
  expect(advance).toHaveBeenCalledTimes(2)
})

test("adventureLoop_IgnoresConflictAndKeepsPolling", async () => {
  const advance = vi.fn().mockRejectedValueOnce(new ApiError(409)).mockResolvedValue(emptyResponse)
  const { result } = renderLoop(createFakeApi(advance))
  await advanceTime(10_000)
  expect(advance).toHaveBeenCalledTimes(1)
  expect(result.current.error).toBeNull()

  await advanceTime(10_000)

  expect(advance).toHaveBeenCalledTimes(2)
  expect(result.current.error).toBeNull()
})

test("adventureLoop_ShowsRetryMessage_OnNetworkError_AndClearsOnSuccess", async () => {
  const advance = vi
    .fn()
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValue(emptyResponse)
  const { result } = renderLoop(createFakeApi(advance))
  await advanceTime(10_000)
  expect(result.current.error).toBe("連線不穩，稍後自動重試")

  await advanceTime(10_000)

  expect(result.current.error).toBeNull()
})

test("adventureLoop_StopsOnUnmount", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const enterAdventure = vi.fn().mockResolvedValue(offlineResponse)
  const { unmount } = renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(10_000)
  const advancesBeforeUnmount = advance.mock.calls.length

  unmount()
  await advanceTime(30_000)
  document.dispatchEvent(new Event("visibilitychange"))

  expect(advance).toHaveBeenCalledTimes(advancesBeforeUnmount)
  expect(enterAdventure).toHaveBeenCalledTimes(1)
})

test("adventureLoop_SettlesOfflineAgainWhenTabBecomesVisible", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const enterAdventure = vi.fn().mockResolvedValue(offlineResponse)
  renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(0)

  await act(async () => {
    document.dispatchEvent(new Event("visibilitychange"))
  })

  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(advance).not.toHaveBeenCalled()
})

test("adventureLoop_SendsNothingWhileHidden_AndSettlesOfflineWhenVisible", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const enterAdventure = vi.fn().mockResolvedValue(offlineResponse)
  renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(10_000)
  expect(advance).toHaveBeenCalledTimes(1)

  await setVisibility("hidden")
  await advanceTime(5 * 60_000)
  expect(advance).toHaveBeenCalledTimes(1)
  expect(enterAdventure).toHaveBeenCalledTimes(1)

  await setVisibility("visible")
  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(advance).toHaveBeenCalledTimes(1)

  await advanceTime(10_000)
  expect(advance).toHaveBeenCalledTimes(2)
})

// 規格 A long time hidden leaves the adventure screen：回到歡迎回來由外層處理，這裡不再送任何請求
test("adventureLoop_SendsNothingAfterALongTimeHidden", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const enterAdventure = vi.fn().mockResolvedValue(offlineResponse)
  renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(10_000)

  await setVisibility("hidden")
  await advanceTime(LongHiddenSeconds * 1000)
  await setVisibility("visible")
  await advanceTime(30_000)

  expect(enterAdventure).toHaveBeenCalledTimes(1)
  expect(advance).toHaveBeenCalledTimes(1)
})

test("adventureLoop_SettlesOffline_WhenTabBecameVisibleDuringAnAdvance", async () => {
  let resolveAdvance: (response: AdvanceVo) => void = () => {}
  const advance = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<AdvanceVo>((resolve) => {
          resolveAdvance = resolve
        }),
    )
    .mockResolvedValue(emptyResponse)
  const enterAdventure = vi.fn().mockResolvedValue(offlineResponse)
  renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(10_000)
  expect(advance).toHaveBeenCalledTimes(1)

  await setVisibility("hidden")
  await setVisibility("visible")
  await act(async () => {
    resolveAdvance(emptyResponse)
  })
  await advanceTime(10_000)

  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(advance).toHaveBeenCalledTimes(1)
})

test("adventureLoop_RetriesOffline_AfterItFails", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const enterAdventure = vi
    .fn()
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValue(offlineResponse)
  const { result } = renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(0)
  expect(result.current.error).toBe("連線不穩，稍後自動重試")

  await advanceTime(10_000)

  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(advance).not.toHaveBeenCalled()
  expect(result.current.error).toBeNull()
})

test("adventureLoop_IgnoresOfflineConflict_AndSettlesAgain", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const enterAdventure = vi
    .fn()
    .mockRejectedValueOnce(new ApiError(409))
    .mockResolvedValue(offlineResponse)
  const { result } = renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(0)
  expect(result.current.error).toBeNull()

  await advanceTime(10_000)

  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(advance).not.toHaveBeenCalled()
})

const behindResponse = AdventureOfflineVo.create({
  ...offlineResponse,
  events: [],
  offline: { ...offlineResponse.offline, awaySeconds: 36_000, caughtUp: false },
})

test("adventureLoop_StopsCatchingUpWhileHidden_AndGoesOnWhenVisible", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  let resolveFirst: (response: AdventureOfflineVo) => void = () => {}
  const enterAdventure = vi
    .fn()
    .mockImplementationOnce(() => new Promise((resolve) => (resolveFirst = resolve)))
    .mockResolvedValue(offlineResponse)
  const { result } = renderLoop(createFakeApi(advance, enterAdventure))
  await setVisibility("hidden")

  await act(async () => resolveFirst(behindResponse))
  await advanceTime(30_000)

  expect(enterAdventure).toHaveBeenCalledTimes(1)
  expect(result.current.offline).toBeNull()

  await setVisibility("visible")

  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(result.current.offline).toBe(offlineResponse)
  expect(advance).not.toHaveBeenCalled()
})

test("adventureLoop_ReturnsTheOfflineResponse", async () => {
  const { result } = renderLoop(createFakeApi(vi.fn().mockResolvedValue(emptyResponse)))
  expect(result.current.offline).toBeNull()

  await advanceTime(0)

  expect(result.current.offline).toBe(offlineResponse)
})

test("adventureLoop_HandsDueItemsToOnItems", async () => {
  const response: AdvanceVo = {
    ...emptyResponse,
    events: [wolfEncounter],
  }
  const onItems = vi.fn()
  const api = createFakeApi(
    vi.fn().mockResolvedValue(emptyResponse),
    vi.fn().mockResolvedValue(
      AdventureOfflineVo.create({
        ...response,
        events: [wolfEncounter],
        offline: offlineResponse.offline,
      }),
    ),
  )
  renderHook(() => useAdventureLoop({ api, playback: new BattlePlayback(character), onItems }))

  await advanceTime(100)

  expect(onItems).toHaveBeenCalledTimes(1)
  expect(onItems).toHaveBeenCalledWith([{ kind: "event", event: response.events[0] }])
})

test("adventureLoop_DropsAResponseSentBeforeAMove", async () => {
  let resolveAdvance: (response: AdvanceVo) => void = () => {}
  const advance = vi.fn(
    () =>
      new Promise<AdvanceVo>((resolve) => {
        resolveAdvance = resolve
      }),
  )
  const onItems = vi.fn()
  const onResponse = vi.fn()
  const api = createFakeApi(advance)
  const { result } = renderHook(() =>
    useAdventureLoop({ api, playback: new BattlePlayback(character), onItems, onResponse }),
  )
  await advanceTime(10_000)
  expect(advance).toHaveBeenCalledTimes(1)
  onResponse.mockClear()

  act(() => result.current.onMoved(0))
  await act(async () => {
    resolveAdvance({ ...emptyResponse, events: [wolfEncounter] })
  })
  await advanceTime(100)

  expect(onResponse).not.toHaveBeenCalled()
  expect(onItems).not.toHaveBeenCalled()
})

// 打完一場、間隔 5 秒（1 秒的戰鬥＋5 秒＝第 6 秒走完）
const fightThenInterval = AdventureOfflineVo.create({
  ...offlineResponse,
  events: [wolfEncounter, { type: "interval", atSeconds: 1, waitSeconds: 5 }],
})

// 規格 The next fight is fetched when the countdown ends：不等第 10 秒的輪詢
test("sends an advance when the played timeline runs out", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  renderLoop(createFakeApi(advance, vi.fn().mockResolvedValue(fightThenInterval)))
  await advanceTime(0)

  await advanceTime(5_900)
  expect(advance).not.toHaveBeenCalled()
  await advanceTime(200)
  expect(advance).toHaveBeenCalledTimes(1)
})

// 規格 Entering with the wait already over：進場回應沒有事件、也不用等（有沒有摘要都一樣），立刻要第一場
test.each([
  ["without a summary", makeSummary()],
  ["with a summary", makeSummary({ fights: 13, wins: 13, experience: 390, money: 130 })],
])(
  "sends an advance at once when entering has nothing left to wait (%s)",
  async (_name, summary) => {
    const advance = vi.fn().mockResolvedValue({ ...emptyResponse, events: [wolfEncounter] })
    const entering = AdventureOfflineVo.create({
      ...offlineResponse,
      events: [],
      waitSecondsLeft: 0,
      summary,
      eventsCoverAll: summary.fights === 0,
    })
    renderLoop(createFakeApi(advance, vi.fn().mockResolvedValue(entering)))

    await advanceTime(0)

    expect(advance).toHaveBeenCalledTimes(1)
  },
)

// 規格 Nothing to fight：advance 也沒有事件、不用等時交回輪詢，10 秒內不再送
test("leaves an advance with nothing to fight to the polling interval", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const entering = AdventureOfflineVo.create({ ...offlineResponse, events: [], waitSecondsLeft: 0 })
  renderLoop(createFakeApi(advance, vi.fn().mockResolvedValue(entering)))
  await advanceTime(0)
  expect(advance).toHaveBeenCalledTimes(1)

  await advanceTime(PollIntervalMilliseconds - 100)
  expect(advance).toHaveBeenCalledTimes(1)
  await advanceTime(200)
  expect(advance).toHaveBeenCalledTimes(2)
})

// 規格 A conflict is retried after a second：時間線走完送出的 advance 回 409，不顯示錯誤，1 秒後再送一次
test("retries an advance answered with a conflict after a second", async () => {
  const advance = vi.fn().mockRejectedValueOnce(new ApiError(409)).mockResolvedValue(emptyResponse)
  const { result } = renderLoop(
    createFakeApi(advance, vi.fn().mockResolvedValue(fightThenInterval)),
  )
  await advanceTime(6_100)
  expect(advance).toHaveBeenCalledTimes(1)

  await advanceTime(ConflictRetryMilliseconds - 200)
  expect(advance).toHaveBeenCalledTimes(1)
  await advanceTime(300)
  expect(advance).toHaveBeenCalledTimes(2)
  expect(result.current.error).toBeNull()
})

// 規格 A failed advance is retried once after two seconds：顯示連線不穩、2 秒後重試一次；那次也失敗就交回輪詢
test("retries a failed advance once after two seconds, then leaves it to polling", async () => {
  const advance = vi
    .fn()
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValue(emptyResponse)
  const { result } = renderLoop(
    createFakeApi(advance, vi.fn().mockResolvedValue(fightThenInterval)),
  )
  await advanceTime(6_100)
  expect(advance).toHaveBeenCalledTimes(1)
  expect(result.current.error).toBe("連線不穩，稍後自動重試")

  await advanceTime(FailureRetryMilliseconds - 200)
  expect(advance).toHaveBeenCalledTimes(1)
  await advanceTime(300)
  expect(advance).toHaveBeenCalledTimes(2)

  // 重試從第 8 秒左右送出：之後只等輪詢（從那次送出起算 10 秒）
  await advanceTime(PollIntervalMilliseconds - 600)
  expect(advance).toHaveBeenCalledTimes(2)
  await advanceTime(500)
  expect(advance).toHaveBeenCalledTimes(3)
  expect(result.current.error).toBeNull()
})

// 規格 One request, one fight：回應在 T 收到（遭遇 0、攻擊 1、打倒 1.5、間隔 1.5 等 5 秒）：
// 遭遇在 T 播、攻擊在 T + 1 秒播，T + 6.5 秒之前不送請求，T + 6.5 秒送一次
test("asks for the next fight only when the received one and its wait are played", async () => {
  const fight: AdvanceVo = {
    ...emptyResponse,
    events: [
      wolfEncounter,
      {
        type: "attack",
        atSeconds: 1,
        attacker: "Player",
        target: "Monster",
        parts: [],
        damage: 60,
        elementMultiplier: 1,
        targetHealthPointsAfter: 0,
        targetManaPointsLoss: 0,
        stunned: false,
        skillId: null,
        nextHit: false,
      },
      { type: "defeat", atSeconds: 1.5, loser: "Monster" },
      { type: "interval", atSeconds: 1.5, waitSeconds: 5 },
    ],
  }
  const advance = vi.fn().mockResolvedValueOnce(fight).mockResolvedValue(emptyResponse)
  const onItems = vi.fn()
  const entering = AdventureOfflineVo.create({ ...offlineResponse, events: [], waitSecondsLeft: 0 })
  const api = createFakeApi(advance, vi.fn().mockResolvedValue(entering))
  const playback = new BattlePlayback(character)
  renderHook(() => useAdventureLoop({ api, playback, onItems }))
  await advanceTime(0)
  expect(advance).toHaveBeenCalledTimes(1)
  const played = () =>
    onItems.mock.calls.flatMap((call: unknown[]) =>
      (call[0] as PlaybackItem[]).map((item) =>
        item.kind === "event" ? item.event.type : item.kind,
      ),
    )
  await advanceTime(100)
  expect(played()).toEqual(["encounter"])

  await advanceTime(1_000)
  expect(played()).toEqual(["encounter", "attack"])
  await advanceTime(5_300)
  expect(advance).toHaveBeenCalledTimes(1)
  await advanceTime(200)
  expect(advance).toHaveBeenCalledTimes(2)
})

// 同一段等待只送一次：回應沒有新事件時交回輪詢，不每一幀重送
test("does not resend when the advance brings no events", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  renderLoop(createFakeApi(advance, vi.fn().mockResolvedValue(fightThenInterval)))
  await advanceTime(0)

  await advanceTime(6_100)
  expect(advance).toHaveBeenCalledTimes(1)
  await advanceTime(3_800)
  expect(advance).toHaveBeenCalledTimes(1)
})

// 規格 The next fight follows the countdown after a move：等待走完就送，不等輪詢（10 秒）；再移動或離開頁面時取消
test("sends an advance when the wait left after a move runs out", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const { result, unmount } = renderLoop(createFakeApi(advance))
  await advanceTime(1_000)

  act(() => result.current.onMoved(5))
  act(() => result.current.onMoved(3))
  await advanceTime(2_900)
  expect(advance).not.toHaveBeenCalled()
  // 等待結尾由下一幀察覺，最多晚一幀
  await advanceTime(200)
  expect(advance).toHaveBeenCalledTimes(1)
  await advanceTime(2_000)
  expect(advance).toHaveBeenCalledTimes(1)

  act(() => result.current.onMoved(2))
  unmount()
  await advanceTime(3_000)
  expect(advance).toHaveBeenCalledTimes(1)
})

// 移動前送出的離開期間結算：戰鬥不排進佇列，但結算算數、摘要照常給，下一輪送 advance
test("adventureLoop_OfflineResponseSentBeforeAMove_SettlesButQueuesNothing", async () => {
  let resolveOffline: (response: AdventureOfflineVo) => void = () => {}
  const enterAdventure = vi.fn(
    () =>
      new Promise<AdventureOfflineVo>((resolve) => {
        resolveOffline = resolve
      }),
  )
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const onItems = vi.fn()
  const onResponse = vi.fn()
  const api = createFakeApi(advance, enterAdventure)
  const { result } = renderHook(() =>
    useAdventureLoop({ api, playback: new BattlePlayback(character), onItems, onResponse }),
  )
  await advanceTime(0)

  act(() => result.current.onMoved(0))
  await act(async () => {
    resolveOffline(AdventureOfflineVo.create({ ...offlineResponse, events: [wolfEncounter] }))
  })
  await advanceTime(100)

  expect(result.current.offline).not.toBeNull()
  expect(onResponse).not.toHaveBeenCalled()
  expect(onItems).not.toHaveBeenCalled()

  await advanceTime(PollIntervalMilliseconds)
  expect(enterAdventure).toHaveBeenCalledTimes(1)
  expect(advance).toHaveBeenCalledTimes(1)
})

test("adventureLoop_RecoversAfterHungRequest", async () => {
  const advance = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          setTimeout(
            () => reject(new DOMException("signal timed out", "TimeoutError")),
            RequestTimeoutMilliseconds,
          )
        }),
    )
    .mockResolvedValue(emptyResponse)
  const { result } = renderLoop(createFakeApi(advance))
  await advanceTime(PollIntervalMilliseconds)
  expect(result.current.error).toBeNull()

  await advanceTime(RequestTimeoutMilliseconds)
  expect(result.current.error).toBe("連線不穩，稍後自動重試")

  await advanceTime(PollIntervalMilliseconds - RequestTimeoutMilliseconds)
  expect(advance).toHaveBeenCalledTimes(2)
  expect(result.current.error).toBeNull()
})

test("adventureLoop_SettleWaitsForTheOfflineInFlight_InsteadOfAdvancing", async () => {
  let resolveOffline: (response: AdventureOfflineVo) => void = () => {}
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const enterAdventure = vi.fn(
    () =>
      new Promise<AdventureOfflineVo>((resolve) => {
        resolveOffline = resolve
      }),
  )
  const { result } = renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(0)

  let settled = false
  act(() => {
    void result.current.settle().then(() => {
      settled = true
    })
  })
  await advanceTime(0)
  expect(settled).toBe(false)

  await act(async () => {
    resolveOffline(offlineResponse)
  })
  await advanceTime(0)

  expect(settled).toBe(true)
  expect(enterAdventure).toHaveBeenCalledTimes(1)
  expect(advance).not.toHaveBeenCalled()
})

test("adventureLoop_SettleAdvancesOnceOfflineHasSettled", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const { result } = renderLoop(createFakeApi(advance))
  await advanceTime(0)

  await act(async () => {
    await result.current.settle()
  })

  expect(advance).toHaveBeenCalledTimes(1)
})

const deferred = <T,>() => {
  let resolve: (value: T) => void = () => {}
  let reject: (reason: unknown) => void = () => {}
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

// 卸載時請求還在路上、之後才回 409 或失敗：不再排重試，什麼都不送
test.each([
  ["a conflict", new ApiError(409)],
  ["a failure", new TypeError("Failed to fetch")],
])(
  "sends nothing after unmounting when the request in flight ends in %s",
  async (_name, reason) => {
    const pending = deferred<AdvanceVo>()
    const advance = vi
      .fn()
      .mockImplementationOnce(() => pending.promise)
      .mockRejectedValue(new ApiError(409))
    const { unmount } = renderLoop(createFakeApi(advance))
    await advanceTime(PollIntervalMilliseconds)
    expect(advance).toHaveBeenCalledTimes(1)

    unmount()
    await act(async () => {
      pending.reject(reason)
    })
    await advanceTime(30_000)

    expect(advance).toHaveBeenCalledTimes(1)
  },
)

// 進場回應晚到、不用等：卸載後或分頁已在背景時不接著送 advance（沒人看的戰鬥不照看著的節奏開）
test.each([
  ["after unmounting", "unmount"],
  ["while the tab is hidden", "hide"],
] as const)("sends no advance for a late entering response %s", async (_name, leave) => {
  const pending = deferred<AdventureOfflineVo>()
  const advance = vi.fn().mockResolvedValue({ ...emptyResponse, events: [wolfEncounter] })
  const { unmount } = renderLoop(
    createFakeApi(
      advance,
      vi.fn(() => pending.promise),
    ),
  )
  await advanceTime(0)

  if (leave === "unmount") unmount()
  else await setVisibility("hidden")
  await act(async () => {
    pending.resolve(
      AdventureOfflineVo.create({ ...offlineResponse, events: [], waitSecondsLeft: 0 }),
    )
  })
  await advanceTime(0)

  expect(advance).not.toHaveBeenCalled()
})

// 兩次輪詢等同一個在途請求、它回 409，重試還沒到就卸載：兩個重試都不送
test("sends nothing after unmounting while a conflict shared by two polls waits to retry", async () => {
  const pending = deferred<AdvanceVo>()
  const advance = vi.fn().mockImplementationOnce(() => pending.promise)
  const enterAdventure = vi.fn().mockResolvedValue(offlineResponse)
  const { unmount } = renderLoop(createFakeApi(advance, enterAdventure))
  await advanceTime(PollIntervalMilliseconds)
  expect(advance).toHaveBeenCalledTimes(1)

  // 回到前景再輪詢一次：等的是同一個在途請求
  await setVisibility("visible")
  await act(async () => {
    pending.reject(new ApiError(409))
  })
  unmount()
  await advanceTime(30_000)

  expect(enterAdventure).toHaveBeenCalledTimes(1)
  expect(advance).toHaveBeenCalledTimes(1)
})

// 規格 A conflict is retried after a second：進場結算回 409，1 秒後重送
test("retries a conflicting entering request after a second", async () => {
  const enterAdventure = vi
    .fn()
    .mockRejectedValueOnce(new ApiError(409))
    .mockResolvedValue(offlineResponse)
  renderLoop(createFakeApi(vi.fn().mockResolvedValue(emptyResponse), enterAdventure))
  await advanceTime(0)

  await advanceTime(ConflictRetryMilliseconds - 100)
  expect(enterAdventure).toHaveBeenCalledTimes(1)
  await advanceTime(200)
  expect(enterAdventure).toHaveBeenCalledTimes(2)
})

// 成功過才再給一次 2 秒重試：失敗、重試成功之後再失敗，又會在 2 秒後重試
test("gives another two-second retry once a request has succeeded", async () => {
  const advance = vi
    .fn()
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValueOnce(emptyResponse)
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValue(emptyResponse)
  renderLoop(createFakeApi(advance))
  // 第 10 秒輪詢失敗、第 12 秒重試成功、第 22 秒輪詢又失敗
  await advanceTime(PollIntervalMilliseconds + FailureRetryMilliseconds + PollIntervalMilliseconds)
  expect(advance).toHaveBeenCalledTimes(3)

  await advanceTime(FailureRetryMilliseconds - 100)
  expect(advance).toHaveBeenCalledTimes(3)
  await advanceTime(200)
  expect(advance).toHaveBeenCalledTimes(4)
})

// 卸載時有等著的重試：不送
test("sends nothing after unmounting while a retry waits", async () => {
  const advance = vi
    .fn()
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockResolvedValue(emptyResponse)
  const { unmount } = renderLoop(createFakeApi(advance))
  await advanceTime(PollIntervalMilliseconds)
  expect(advance).toHaveBeenCalledTimes(1)

  unmount()
  await advanceTime(30_000)

  expect(advance).toHaveBeenCalledTimes(1)
})

// 規格 Nothing to fight：進場只帶摘要、不用等，接著送的 advance 也沒有事件：下一輪輪詢之前不再送
test("sends nothing more before polling when entering brings only a summary and the advance nothing", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  const entering = AdventureOfflineVo.create({
    ...offlineResponse,
    events: [],
    waitSecondsLeft: 0,
    summary: makeSummary({ fights: 13, wins: 13, experience: 390, money: 130 }),
    eventsCoverAll: false,
  })
  renderLoop(createFakeApi(advance, vi.fn().mockResolvedValue(entering)))
  await advanceTime(0)
  expect(advance).toHaveBeenCalledTimes(1)

  await advanceTime(PollIntervalMilliseconds - 100)

  expect(advance).toHaveBeenCalledTimes(1)
})

// 一場加等待共 12 秒（遭遇 0、間隔在 7 秒開始、等 5 秒）
const longFightThenInterval = AdventureOfflineVo.create({
  ...offlineResponse,
  events: [wolfEncounter, { type: "interval", atSeconds: 7, waitSeconds: 5 }],
})

// 規格 One request, one fight：播放還沒結束時，第 10 秒的輪詢不送；第 12 秒時間線走完才送下一個
test("skips the polling round while the received fight and its wait are still playing", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  renderLoop(createFakeApi(advance, vi.fn().mockResolvedValue(longFightThenInterval)))
  await advanceTime(0)

  await advanceTime(PollIntervalMilliseconds + 100)
  expect(advance).not.toHaveBeenCalled()
  await advanceTime(2_000)
  expect(advance).toHaveBeenCalledTimes(1)
})

// 沒東西可打時仍每 10 秒問一次：時間線在第 6 秒走完、那次 advance 沒有事件，之後照輪詢 16、26 秒各送一次
test("keeps polling every interval once the timeline has run out", async () => {
  const advance = vi.fn().mockResolvedValue(emptyResponse)
  renderLoop(createFakeApi(advance, vi.fn().mockResolvedValue(fightThenInterval)))
  await advanceTime(6_100)
  expect(advance).toHaveBeenCalledTimes(1)

  await advanceTime(PollIntervalMilliseconds)
  expect(advance).toHaveBeenCalledTimes(2)
  await advanceTime(PollIntervalMilliseconds)
  expect(advance).toHaveBeenCalledTimes(3)
})
