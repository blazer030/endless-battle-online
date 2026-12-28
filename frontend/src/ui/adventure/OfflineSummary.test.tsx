import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import { makeLevelUpReport } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import { PopupOutSeconds } from "../../motion/timings"
import {
  advanceResponse,
  createAdventureApi,
  encounter,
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

const popup = () => within(screen.getByRole("dialog", { name: "離開期間" }))

const rowOf = (label: string) => popup().getByText(label).parentElement

// 規格情境「Twelve minutes away」
test("OfflineSummary_TwelveMinutesAway", async () => {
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

  const dialog = screen.getByRole("dialog", { name: "離開期間" })
  expect(dialog).toHaveTextContent("12 分")
  expect(dialog).toHaveTextContent("戰鬥 5 場")
  expect(popup().getByText("勝")).toHaveTextContent("勝5")
  expect(popup().getByText("敗")).toHaveTextContent("敗0")
  expect(popup().getByText("膠著")).toHaveTextContent("膠著0")
  expect(popup().getByText("逃跑")).toHaveTextContent("逃跑0")
  expect(rowOf("經驗")).toHaveTextContent("+70")
  expect(rowOf("金錢")).toHaveTextContent("+35")
  expect(rowOf("鐵礦石")).toHaveTextContent("×1")
  expect(rowOf("毒蜂的針")).toHaveTextContent("×1")
  for (const absent of ["花費", "任務", "捕捉", "傭兵", "Lv", "熟練度"])
    expect(dialog).not.toHaveTextContent(absent)
})

const away = (awaySeconds: number, fights: number) =>
  offlineResponse({ summary: { fights, wins: fights } }, { awaySeconds })

test.each([
  ["Short absences show nothing", 599, 4],
  ["Nothing happened while away", 7_200, 0],
])("OfflineSummary_%s", async (_, awaySeconds, fights) => {
  await renderAdventure({ enterAdventure: vi.fn().mockResolvedValue(away(awaySeconds, fights)) })

  expect(screen.queryByRole("dialog", { name: "離開期間" })).toBeNull()
})

const confirm = async () => {
  fireEvent.click(popup().getByRole("button", { name: "確定" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(PopupOutSeconds * 1000)
  })
}

test("OfflineSummary_ConfirmClosesThePopup", async () => {
  await renderAdventure({ enterAdventure: vi.fn().mockResolvedValue(away(720, 5)) })

  await confirm()

  expect(screen.queryByRole("dialog", { name: "離開期間" })).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))
  expect(screen.getByRole("dialog", { name: "冒險設定" })).toBeInTheDocument()
})

const setVisibility = async (state: DocumentVisibilityState) => {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: state })
  document.dispatchEvent(new Event("visibilitychange"))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

// 回到前景再結算一次，離開夠久就再跳
test("OfflineSummary_ComingBackSettlesAgainAndShowsAgain", async () => {
  const enterAdventure = vi
    .fn()
    .mockResolvedValueOnce(away(720, 5))
    .mockResolvedValueOnce(away(1_800, 9))
  await renderAdventure({ enterAdventure })
  await confirm()

  await setVisibility("hidden")
  await setVisibility("visible")

  expect(enterAdventure).toHaveBeenCalledTimes(2)
  expect(screen.getByRole("dialog", { name: "離開期間" })).toHaveTextContent("戰鬥 9 場")
})

test("OfflineSummary_BattlesPlayBehindThePopup", async () => {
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

  expect(screen.getByRole("dialog", { name: "離開期間" })).toBeInTheDocument()
  expect(screen.getByRole("region", { name: "戰報" })).toHaveTextContent("遭遇 毒蜂！")
})

// 規格情境「Elixir after two hours away」的冒險頁這一半；保存的那段戰鬥不上舞台
test("OfflineSummary_KeptReport_ShowsOnEntering", async () => {
  const kept = offlineResponse(
    { summary: { fights: 40, wins: 40 }, events: [encounter({ monsterName: "毒蜂" })] },
    { awaySeconds: 7_200 },
  )
  await renderAdventure({ enterAdventure: vi.fn().mockResolvedValue(away(0, 0)) }, kept)

  expect(screen.getByRole("dialog", { name: "離開期間" })).toHaveTextContent("戰鬥 40 場")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(100)
  })
  // 保存的那段戰鬥不上舞台
  expect(screen.getByRole("region", { name: "戰報" })).not.toHaveTextContent("毒蜂")

  await confirm()

  expect(screen.queryByRole("dialog", { name: "離開期間" })).toBeNull()
})

// 規格情境「Both reports qualify」
test("OfflineSummary_KeptAndEntryReports_ShowOneAfterTheOther", async () => {
  await renderAdventure(
    { enterAdventure: vi.fn().mockResolvedValue(away(1_800, 9)) },
    away(7_200, 40),
  )

  expect(screen.getByRole("dialog", { name: "離開期間" })).toHaveTextContent("戰鬥 40 場")
  await confirm()
  // 第二張是新的一張，不會跟著第一張的淡出自己關掉
  await act(async () => {
    await vi.advanceTimersByTimeAsync(PopupOutSeconds * 1000)
  })
  expect(screen.getByRole("dialog", { name: "離開期間" })).toHaveTextContent("戰鬥 9 場")
  await confirm()
  expect(screen.queryByRole("dialog", { name: "離開期間" })).toBeNull()
})

const levelUpDialog = () => screen.queryByRole("dialog", { name: "升級" })

const confirmLevelUp = async () => {
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "升級" })).getByRole("button", { name: "確定" }),
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(PopupOutSeconds * 1000)
  })
}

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
  expect(levelUpDialog()).toBeNull()

  await confirm()

  expect(within(levelUpDialog()!).getByLabelText("Lv 9 → 12")).toBeInTheDocument()
  await confirmLevelUp()
  expect(levelUpDialog()).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))
  expect(screen.getByRole("dialog", { name: "冒險設定" })).toBeInTheDocument()
})

// 規格「A summary without a level」
test("LevelUp_NoReportNoPopup", async () => {
  await renderAdventure({ enterAdventure: vi.fn().mockResolvedValue(away(720, 5)) })

  await confirm()

  expect(levelUpDialog()).toBeNull()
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

  expect(screen.queryByRole("dialog", { name: "離開期間" })).toBeNull()
  expect(levelUpDialog()).toBeNull()
})

// 規格「A level gained while watching」：舞台演出、戰報加一筆，不跳彈窗
test("LevelUp_WhileWatchingOpensNoPopup", async () => {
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
  expect(levelUpDialog()).toBeNull()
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

  expect(screen.getByRole("dialog", { name: "離開期間" })).toHaveTextContent("戰鬥 40 場")
  await confirm()
  expect(screen.queryByRole("dialog", { name: "離開期間" })).toBeNull()
  expect(within(levelUpDialog()!).getByLabelText("Lv 9 → 12")).toBeInTheDocument()
  await confirmLevelUp()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(PopupOutSeconds * 1000)
  })
  expect(screen.getByRole("dialog", { name: "離開期間" })).toHaveTextContent("戰鬥 9 場")
  expect(levelUpDialog()).toBeNull()
  await confirm()
  expect(within(levelUpDialog()!).getByLabelText("Lv 12 → 13")).toBeInTheDocument()
  await confirmLevelUp()
  expect(levelUpDialog()).toBeNull()
})

// 規格 device-back-key「A popup closes first」：報告跟畫面一起出現，返回鍵關的是報告
test("OfflineSummary_OpenFromTheStart_TheDeviceBackClosesItFirst", async () => {
  const onBack = vi.fn()
  await renderAdventure({}, away(720, 5), onBack)

  pressBack()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(PopupOutSeconds * 1000)
  })

  expect(screen.queryByRole("dialog", { name: "離開期間" })).toBeNull()
  expect(onBack).not.toHaveBeenCalled()
  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
})
