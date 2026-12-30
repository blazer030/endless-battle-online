import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import { makeLevelUpReport } from "../../test/fixtures"
import { FailureRetryMilliseconds } from "../../motion/timings"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import {
  advanceResponse,
  createAdventureApi,
  encounter,
  goOn,
  heroTalk,
  hunter,
  levelUp,
  offlineResponse,
} from "./testing"
import { pressBack } from "../../test/deviceBack"

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-05T03:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
  // setVisibility 蓋在 document 上的值拿掉，回到原本的 visibilityState
  Reflect.deleteProperty(document, "visibilityState")
})

const renderAdventure = async (
  overrides: Partial<AdventureApi> = {},
  keptOffline: AdventureOfflineVo | null = null,
  onBack = vi.fn(),
) => {
  const api = createAdventureApi(overrides)
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureScreen
        api={api}
        character={hunter}
        keptOffline={keptOffline}
        onCharacterChange={vi.fn()}
        onAdventureSettled={vi.fn()}
        onBack={onBack}
      />
    </StageContext>,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  return { api }
}

const awayCard = () => within(screen.getByTestId("talk-card"))

const rowOf = (label: string) => awayCard().getByText(label).parentElement

const isReporting = () => heroTalk()?.textContent?.includes("收穫還不錯") === true
const isLevelUp = () => heroTalk()?.textContent?.includes("感覺力氣變大了") === true

// 規格情境「Twelve minutes away」
test("AwayTalk_TwelveMinutesAway", async () => {
  await renderAdventure({
    enterAdventure: vi.fn().mockResolvedValue(
      offlineResponse(
        { summary: { fights: 5, wins: 5, experience: 70, money: 35, proficiency: 10 } },
        {
          awaySeconds: 720,
          items: [
            { itemId: "item-1", name: "鐵礦石", quantity: 1 },
            { itemId: "item-2", name: "毒蜂的針", quantity: 1 },
          ],
        },
      ),
    ),
  })

  expect(heroTalk()).toHaveTextContent("打了 5 場， 收穫還不錯！")
  expect(heroTalk()).toHaveTextContent(hunter.name)
  const card = screen.getByTestId("talk-card")
  expect(card).toHaveTextContent("12 分")
  for (const [label, value] of [
    ["勝", "5"],
    ["敗", "0"],
    ["膠著", "0"],
    ["逃跑", "0"],
  ])
    expect(rowOf(label)).toHaveTextContent(value)
  expect(rowOf("經驗")).toHaveTextContent("+70")
  expect(rowOf("金錢")).toHaveTextContent("+35")
  expect(rowOf("鐵礦石")).toHaveTextContent("×1")
  expect(rowOf("毒蜂的針")).toHaveTextContent("×1")
  for (const absent of ["花費", "任務", "捕捉", "傭兵", "Lv", "熟練度"])
    expect(card).not.toHaveTextContent(absent)
})

const away = (awaySeconds: number, fights: number) =>
  offlineResponse({ summary: { fights, wins: fights } }, { awaySeconds })

test.each([
  ["Short absences show nothing", 599, 4],
  ["Nothing happened while away", 7_200, 0],
])("AwayTalk_%s", async (_, awaySeconds, fights) => {
  await renderAdventure({ enterAdventure: vi.fn().mockResolvedValue(away(awaySeconds, fights)) })

  expect(heroTalk()).toBeNull()
})

test("AwayTalk_APressGoesOn", async () => {
  await renderAdventure({ enterAdventure: vi.fn().mockResolvedValue(away(720, 5)) })

  goOn()

  expect(heroTalk()).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))
  expect(screen.getByRole("heading", { name: "冒險設定" })).toBeInTheDocument()
})

const setVisibility = async (state: DocumentVisibilityState) => {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: state })
  document.dispatchEvent(new Event("visibilitychange"))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

// 回到前景再結算一次，離開夠久就再跳
test("AwayTalk_ComingBackSettlesAgainAndShowsAgain", async () => {
  const enterAdventure = vi
    .fn()
    .mockResolvedValueOnce(away(720, 5))
    .mockResolvedValueOnce(away(1_800, 9))
  await renderAdventure({ enterAdventure })
  goOn()

  await setVisibility("hidden")
  await setVisibility("visible")

  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(heroTalk()).toHaveTextContent("打了 9 場")
})

test("AwayTalk_BattlesPlayBehindTheTalk", async () => {
  await renderAdventure({
    enterAdventure: vi
      .fn()
      .mockResolvedValue(
        offlineResponse(
          { summary: { fights: 5, wins: 5 }, events: [encounter({ monsterName: "毒蜂" })] },
          { awaySeconds: 720 },
        ),
      ),
  })

  await act(async () => {
    await vi.advanceTimersByTimeAsync(100)
  })

  expect(isReporting()).toBe(true)
  expect(screen.getByRole("region", { name: "戰報" })).toHaveTextContent("遭遇 毒蜂！")
})

// 規格情境「Elixir after two hours away」的冒險頁這一半；保存的那段戰鬥不上舞台
test("AwayTalk_KeptReport_ShowsOnEntering", async () => {
  const kept = offlineResponse(
    { summary: { fights: 40, wins: 40 }, events: [encounter({ monsterName: "毒蜂" })] },
    { awaySeconds: 7_200 },
  )
  await renderAdventure({ enterAdventure: vi.fn().mockResolvedValue(away(0, 0)) }, kept)

  expect(heroTalk()).toHaveTextContent("打了 40 場")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(100)
  })
  // 保存的那段戰鬥不上舞台
  expect(screen.getByRole("region", { name: "戰報" })).not.toHaveTextContent("毒蜂")

  goOn()

  expect(heroTalk()).toBeNull()
})

// 規格情境「Both reports qualify」
test("AwayTalk_KeptAndEntryReports_ShowOneAfterTheOther", async () => {
  await renderAdventure(
    { enterAdventure: vi.fn().mockResolvedValue(away(1_800, 9)) },
    away(7_200, 40),
  )

  expect(heroTalk()).toHaveTextContent("打了 40 場")
  goOn()
  expect(heroTalk()).toHaveTextContent("打了 9 場")
  goOn()
  expect(heroTalk()).toBeNull()
})

// 規格 level-up-popup「After the summary」
test("LevelUp_OpensAfterTheSummary", async () => {
  await renderAdventure({
    enterAdventure: vi
      .fn()
      .mockResolvedValue(
        offlineResponse(
          { summary: { fights: 300, wins: 300 }, levelUp: makeLevelUpReport() },
          { awaySeconds: 29_520 },
        ),
      ),
  })
  expect(isLevelUp()).toBe(false)

  goOn()

  expect(isLevelUp()).toBe(true)
  expect(screen.getByTestId("talk-card")).toHaveTextContent("Lv 9 → 12")
  goOn()
  expect(isLevelUp()).toBe(false)
  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))
  expect(screen.getByRole("heading", { name: "冒險設定" })).toBeInTheDocument()
})

// 規格「A summary without a level」
test("LevelUp_NoReportNoStep", async () => {
  await renderAdventure({ enterAdventure: vi.fn().mockResolvedValue(away(720, 5)) })

  goOn()

  expect(isLevelUp()).toBe(false)
})

// 規格「A short absence with a level」
test("LevelUp_ShortAbsenceShowsNothing", async () => {
  await renderAdventure({
    enterAdventure: vi.fn().mockResolvedValue(
      offlineResponse(
        {
          summary: { fights: 2, wins: 2 },
          levelUp: makeLevelUpReport({ levelBefore: 9, levelAfter: 10 }),
        },
        { awaySeconds: 120 },
      ),
    ),
  })

  expect(heroTalk()).toBeNull()
  expect(isLevelUp()).toBe(false)
})

// 規格「A level gained while watching」：舞台演出、戰報加一筆，主角不說話
test("LevelUp_WhileWatchingSaysNothing", async () => {
  await renderAdventure({
    enterAdventure: vi.fn().mockResolvedValue(away(0, 0)),
    advance: vi.fn().mockResolvedValue(
      advanceResponse({
        events: [encounter(), levelUp({ atSeconds: 1, newLevel: 10 })],
        summary: { fights: 1, wins: 1 },
        levelUp: makeLevelUpReport({ levelBefore: 9, levelAfter: 10 }),
      }),
    ),
  })

  await act(async () => {
    await vi.advanceTimersByTimeAsync(12_000)
  })

  expect(screen.getByRole("region", { name: "戰報" })).toHaveTextContent("升級！Lv 10")
  expect(isLevelUp()).toBe(false)
})

// 規格「Level-up popup follows the offline summary」：兩份連著時 結算一 → 升級一 → 結算二 → 升級二
test("LevelUp_KeptAndEntryReportsEachFollowedByTheirOwn", async () => {
  await renderAdventure(
    {
      enterAdventure: vi.fn().mockResolvedValue(
        offlineResponse(
          {
            summary: { fights: 9, wins: 9 },
            levelUp: makeLevelUpReport({ levelBefore: 12, levelAfter: 13 }),
          },
          { awaySeconds: 1_800 },
        ),
      ),
    },
    offlineResponse(
      { summary: { fights: 40, wins: 40 }, levelUp: makeLevelUpReport() },
      { awaySeconds: 7_200 },
    ),
  )

  expect(heroTalk()).toHaveTextContent("打了 40 場")
  goOn()
  expect(isReporting()).toBe(false)
  expect(isLevelUp()).toBe(true)
  expect(screen.getByTestId("talk-card")).toHaveTextContent("Lv 9 → 12")
  goOn()
  expect(heroTalk()).toHaveTextContent("打了 9 場")
  expect(isLevelUp()).toBe(false)
  goOn()
  expect(isLevelUp()).toBe(true)
  expect(screen.getByTestId("talk-card")).toHaveTextContent("Lv 12 → 13")
  goOn()
  expect(isLevelUp()).toBe(false)
})

// 規格 device-back-key「A popup closes first」：報告跟畫面一起出現，返回鍵關的是報告
test("AwayTalk_OpenFromTheStart_TheDeviceBackClosesItFirst", async () => {
  const onBack = vi.fn()
  await renderAdventure({}, away(720, 5), onBack)

  pressBack()

  expect(heroTalk()).toBeNull()
  expect(onBack).not.toHaveBeenCalled()
  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
})

const answers = <T,>() => {
  const waiting: { resolve: (value: T) => void; reject: (reason: unknown) => void }[] = []
  const request = vi.fn(
    () => new Promise<T>((resolve, reject) => waiting.push({ resolve, reject })),
  )
  const answer = (settle: (next: (typeof waiting)[number]) => void) =>
    act(async () => {
      const next = waiting.shift()
      if (next === undefined) throw new Error("沒有等待中的請求")
      settle(next)
      await vi.advanceTimersByTimeAsync(0)
    })
  return { request, answer }
}

const tenHoursAway = (caughtUp: boolean, fights: number) =>
  offlineResponse(
    {
      summary: { fights, wins: fights },
      levelUp: makeLevelUpReport(),
      character: { ...hunter, money: fights },
    },
    { awaySeconds: 36_000, caughtUp },
  )

const isLoading = () => screen.queryByRole("status", { name: "讀取中" }) !== null
const isSettling = () => screen.queryByText("結算離開期間的冒險") !== null

// 規格情境「Catching up after a long absence」
test("AwayTalk_TenHoursAway_StaysLoadingUntilCaughtUp", async () => {
  const { request, answer } = answers<AdventureOfflineVo>()
  const { api } = await renderAdventure({ enterAdventure: request })
  expect(isLoading()).toBe(true)
  expect(isSettling()).toBe(false)

  await answer(({ resolve }) => resolve(tenHoursAway(false, 1_200)))

  expect(request).toHaveBeenCalledTimes(2)
  expect(isLoading()).toBe(true)
  expect(isSettling()).toBe(true)
  expect(isReporting()).toBe(false)

  await answer(({ resolve }) => resolve(tenHoursAway(true, 3_000)))

  expect(request).toHaveBeenCalledTimes(2)
  expect(isLoading()).toBe(false)
  expect(isSettling()).toBe(false)
  expect(heroTalk()).toHaveTextContent("打了 3,000 場")
  expect(api.advance).toHaveBeenCalledOnce()

  await goOn()
  expect(isLevelUp()).toBe(true)
  await goOn()
  expect(heroTalk()).toBeNull()
})

// 規格情境「A failure while catching up」
test("AwayTalk_AFailureWhileCatchingUp_IsRetried", async () => {
  const { request, answer } = answers<AdventureOfflineVo>()
  await renderAdventure({ enterAdventure: request })
  await answer(({ resolve }) => resolve(tenHoursAway(false, 1_200)))

  await answer(({ reject }) => reject(new TypeError("Failed to fetch")))

  expect(screen.getByText("連線不穩，稍後自動重試")).toBeInTheDocument()
  expect(isLoading()).toBe(true)
  await act(() => vi.advanceTimersByTimeAsync(FailureRetryMilliseconds).then(() => undefined))
  expect(request).toHaveBeenCalledTimes(3)

  await answer(({ resolve }) => resolve(tenHoursAway(true, 3_000)))

  expect(screen.queryByText("連線不穩，稍後自動重試")).toBeNull()
  expect(isLoading()).toBe(false)
  expect(isReporting()).toBe(true)
})
