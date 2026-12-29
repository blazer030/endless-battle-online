import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { MercenaryHireVo } from "../../game/mercenaries"
import { makeCharacter, makeMercenaryOverview, makePet, makePets } from "../../test/fixtures"
import { PollIntervalMilliseconds } from "../../motion/timings"
import {
  click,
  isPanelShown,
  money,
  pressBackground,
  renderCompanions,
  shown,
  speech,
  wait,
} from "./companionsScreenTesting"
import { createCompanionsApi, fighting } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const unreachable = () => new TypeError("Failed to fetch")

// 規格 companions-screen「Entrance statuses」
test("Entrance_ShowsTheStatuses", async () => {
  const pets = Array.from({ length: 36 }, (_, index) =>
    makePet({ id: index + 1, name: index === 0 ? "小風" : "夜影", carried: index === 0 }),
  )
  await renderCompanions({ api: createCompanionsApi(makePets(pets)) })

  expect(isPanelShown("同伴")).toBe(true)
  expect(shown("button", "獸欄")).toHaveAccessibleDescription("寵物 36 / 50・小風 攜帶中")
  expect(shown("button", "傭兵所")).toHaveAccessibleDescription("葛雷・戰鬥中")
  expect(speech()).toBe("")
})

test("Entrance_WithoutPetsOrContract", async () => {
  await renderCompanions({
    api: createCompanionsApi(makePets([]), makeMercenaryOverview({ contract: null })),
  })

  expect(shown("button", "獸欄")).toHaveAccessibleDescription("寵物 0 / 50")
  expect(shown("button", "傭兵所")).toHaveAccessibleDescription("沒有契約")
})

test("Entrance_RestingMercenary", async () => {
  const contract = { ...fighting, fighting: false, placeId: null, placeName: null }
  await renderCompanions({
    api: createCompanionsApi(undefined, makeMercenaryOverview({ contract })),
  })

  expect(shown("button", "傭兵所")).toHaveAccessibleDescription("葛雷・休息中")
})

// 規格「A status that could not be loaded」（獸欄那一半）
test("Entrance_StatusThatCouldNotBeLoaded_LeavesTheCardOpen", async () => {
  const api = createCompanionsApi()
  vi.mocked(api.getPets).mockRejectedValueOnce(unreachable())
  await renderCompanions({ api })

  expect(shown("button", "獸欄")).not.toHaveAccessibleDescription()
  expect(shown("button", "傭兵所")).toHaveAccessibleDescription("葛雷・戰鬥中")
  expect(speech()).toBe("")

  await click("獸欄")
  expect(api.getPets).toHaveBeenCalledTimes(2)
  expect(speech()).toContain("小風今天也很有精神喔！")
})

// 規格「Back from the entrance」
test("Entrance_Back_Leaves", async () => {
  const { onBack } = await renderCompanions()

  await click("城門")
  expect(onBack).toHaveBeenCalledOnce()
})

// 規格「Greeting with a carried pet」「Back from the pet list」
test("Stable_GreetsThenShowsTheListAndBackReturns", async () => {
  const { api } = await renderCompanions()

  await click("獸欄")
  expect(speech()).toBe("小風今天也很有精神喔！\n要來看看牠們嗎？")
  expect(isPanelShown("寵物")).toBe(false)
  await pressBackground()
  expect(speech()).toBe("")
  expect(isPanelShown("寵物")).toBe(true)

  await click("同伴")
  expect(isPanelShown("寵物")).toBe(false)
  expect(isPanelShown("同伴")).toBe(true)
  // 入口重讀，狀態才是最新的
  expect(api.getMercenaries).toHaveBeenCalledTimes(2)
})

// 離開的那一間留著淡出、疊在入口上面：不能擋住入口的點擊
test.each(["獸欄", "傭兵所"])("LeftRoom_%s_DoesNotCoverTheEntrance", async (room) => {
  await renderCompanions()

  await click(room)
  await click("同伴")

  const pictures = [...document.querySelectorAll(".kit-scene")]
  expect(pictures).toHaveLength(2)
  expect(pictures[1].closest("[inert]")).not.toBeNull()
})

// 規格「Keepers speak results」：獸欄失敗後的重讀晚於傭兵所的僱用成功，不能蓋回舊的金錢
test("LateReloadFromTheStable_DoesNotReplaceTheMoneyAfterHiring", async () => {
  const api = createCompanionsApi(
    makePets([makePet({ id: 1, name: "小風", satiety: 20 })]),
    makeMercenaryOverview({ contract: null }),
  )
  await renderCompanions({ api, character: makeCharacter({ money: 5000 }) })
  let answerReload = () => {}
  vi.mocked(api.getMyCharacter).mockReturnValue(
    new Promise((resolve) => {
      answerReload = () => resolve(makeCharacter({ money: 4980 }))
    }),
  )
  vi.mocked(api.feedPet).mockRejectedValue(unreachable())
  vi.mocked(api.hireMercenary).mockResolvedValue(
    MercenaryHireVo.create({
      mercenaries: makeMercenaryOverview({ contract: fighting }),
      character: makeCharacter({ money: 4480 }),
    }),
  )

  await click("獸欄")
  await click("繼續")
  await click(/^小風 Lv/)
  await click("餵果實")
  await click(/，物理傷害 .*，20 金錢$/)
  await click("繼續")
  await click("小風")
  await click("寵物")
  await click("同伴")
  await click("傭兵所")
  await click("傭兵名冊")
  await click(/^F級傭兵/)
  await click(/^僱用/)
  expect(money()).toBe("4,480")

  answerReload()
  await wait()
  expect(money()).toBe("4,480")
})

test("Stable_GreetingBack_ReturnsToTheEntrance", async () => {
  await renderCompanions()

  await click("獸欄")
  await click("同伴")
  expect(speech()).toBe("")
  expect(isPanelShown("同伴")).toBe(true)
})

// 規格「Greeting without pets」
test("Stable_WithoutPets_GreetsThenReturnsToTheEntrance", async () => {
  await renderCompanions({ api: createCompanionsApi(makePets([])) })

  await click("獸欄")
  expect(speech()).toBe("獸欄空蕩蕩的……\n孵出寵物就帶來給我照顧吧！")
  await click("繼續")
  expect(isPanelShown("寵物")).toBe(false)
  expect(isPanelShown("同伴")).toBe(true)
})

// 規格「The pet list opened from the bag」「The pet list opened from the missions screen」
test.each([
  ["bag", "背包"],
  ["missions", "任務板"],
] as const)("Stable_OpenedFrom_%s_ShowsTheListAtOnce", async (origin, label) => {
  const { onBack } = await renderCompanions({ origin })

  expect(speech()).toBe("")
  expect(isPanelShown("寵物")).toBe(true)
  await click(label)
  expect(onBack).toHaveBeenCalledOnce()
})

// 規格「Retry succeeds」；再試又失敗時再說一次
test("Stable_LoadFailure_IsSpokenAndRetried", async () => {
  const api = createCompanionsApi()
  await renderCompanions({ api })
  vi.mocked(api.getPets).mockRejectedValueOnce(unreachable()).mockRejectedValueOnce(unreachable())

  await click("獸欄")
  expect(speech()).toBe("讀取失敗咦，名冊放到哪去了……\n再等我一下喔。")
  await click("再試一次")
  expect(speech()).toContain("讀取失敗")
  await click("再試一次")
  expect(speech()).toBe("小風今天也很有精神喔！\n要來看看牠們嗎？")
})

test("Stable_LoadFailure_LeavesToTheEntrance", async () => {
  const api = createCompanionsApi()
  await renderCompanions({ api })
  vi.mocked(api.getPets).mockRejectedValueOnce(unreachable())

  await click("獸欄")
  await click("回同伴")
  expect(speech()).toBe("")
  expect(shown("button", "獸欄")).toHaveAccessibleDescription(/^寵物 2/)
})

// 規格「Leaving a stable opened from the bag」
test("Stable_OpenedFromTheBag_LoadFailureLeavesToTheBag", async () => {
  const api = createCompanionsApi()
  vi.mocked(api.getPets).mockRejectedValue(unreachable())
  const { onBack } = await renderCompanions({ api, origin: "bag" })

  await click("回背包")
  expect(onBack).toHaveBeenCalledOnce()
})

// 規格「Enter and leave the companions screen」：不呼叫冒險推進
test("MakesNoAdventureRequests", async () => {
  const { api } = await renderCompanions()

  await wait(PollIntervalMilliseconds * 5)
  expect(api.advance).not.toHaveBeenCalled()
})
