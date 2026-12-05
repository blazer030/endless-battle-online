import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import { PopupOutSeconds } from "../../motion/timings"
import { createAdventureApi, encounter, hunter, offlineResponse } from "./testing"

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
) => {
  const api = createAdventureApi(overrides)
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureScreen
        api={api}
        character={hunter}
        keptOffline={keptOffline}
        onCharacterChange={vi.fn()}
        onBack={vi.fn()}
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
        { summary: { fights: 5, wins: 5, experience: 70, money: 35, jobExperience: 10 } },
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
  expect(rowOf("熟練度")).toHaveTextContent("+10")
  expect(rowOf("鐵礦石")).toHaveTextContent("×1")
  expect(rowOf("毒蜂的針")).toHaveTextContent("×1")
  for (const absent of ["花費", "任務", "捕捉", "傭兵", "Lv"])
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
