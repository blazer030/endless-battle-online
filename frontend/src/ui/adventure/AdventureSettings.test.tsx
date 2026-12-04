import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { AdventureSettings, CharacterVo } from "../../game/character"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import { makeCharacter } from "../../test/fixtures"
import { advanceResponse, createAdventureApi, encounter, hunter, offlineResponse } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-12-05T03:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
})

const renderAdventure = async ({
  api = createAdventureApi(),
  character = hunter,
}: { api?: AdventureApi; character?: CharacterVo } = {}) => {
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureScreen
        api={api}
        character={character}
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

const openSettings = () => {
  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))
  return within(screen.getByRole("dialog", { name: "冒險設定" }))
}

const openSettingsAgain = () => within(screen.getByRole("dialog", { name: "冒險設定" }))

const valueOf = (sheet: ReturnType<typeof within>, group: string, tag: "HP" | "SP") =>
  within(sheet.getByRole("group", { name: group })).getByTestId(`threshold-${tag.toLowerCase()}`)

test("AdventureSettings_ShowsTheAttackMethodsAndFiveThresholds", async () => {
  await renderAdventure()

  const sheet = openSettings()

  const attacks = within(sheet.getByRole("group", { name: "攻擊方式" })).getAllByRole("button")
  expect(attacks.map((button) => button.textContent)).toEqual(["自動", "物理攻擊", "魔法攻擊"])
  expect(attacks[0]).toHaveAttribute("aria-pressed", "true")
  expect(valueOf(sheet, "自動用藥", "HP")).toHaveTextContent("15%")
  expect(valueOf(sheet, "自動用藥", "SP")).toHaveTextContent("未滿")
  expect(valueOf(sheet, "自動住宿", "HP")).toHaveTextContent("15%")
  expect(valueOf(sheet, "自動住宿", "SP")).toHaveTextContent("15%")
  expect(valueOf(sheet, "逃跑", "HP")).toHaveTextContent("不逃跑")
  expect(sheet.queryByRole("button", { name: /儲存/ })).toBeNull()
})

const withSettings = (settings: Partial<CharacterVo["settings"]>) =>
  makeCharacter({ ...hunter, settings: { ...hunter.settings, ...settings } })

// 伺服器回的角色都帶這份設定
const apiFor = (character: CharacterVo, overrides: Partial<AdventureApi> = {}) =>
  createAdventureApi({
    enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character })),
    advance: vi.fn().mockResolvedValue(advanceResponse({ character })),
    ...overrides,
  })

test("AdventureSettings_PressAdvancesFirstThenSendsTheWholeSettings", async () => {
  const character = withSettings({ restHealthPointsPercent: 30 })
  const saved = withSettings({ restHealthPointsPercent: 35 })
  const { api } = await renderAdventure({
    api: apiFor(character, { updateSettings: vi.fn().mockResolvedValue(saved) }),
    character,
  })
  const sheet = openSettings()
  const advancesBefore = vi.mocked(api.advance).mock.calls.length

  fireEvent.click(
    within(sheet.getByRole("group", { name: "自動住宿" })).getByRole("button", {
      name: "HP 門檻增加",
    }),
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(vi.mocked(api.advance).mock.calls.length).toBe(advancesBefore + 1)
  expect(vi.mocked(api.updateSettings)).toHaveBeenCalledWith({
    ...character.settings,
    restHealthPointsPercent: 35,
  })
  expect(vi.mocked(api.advance).mock.invocationCallOrder.at(-1)).toBeLessThan(
    vi.mocked(api.updateSettings).mock.invocationCallOrder[0],
  )
  expect(screen.getByRole("dialog", { name: "冒險設定" })).toBeInTheDocument()
  expect(valueOf(openSettingsAgain(), "自動住宿", "HP")).toHaveTextContent("35%")
})

const pressRestHealthPlus = (sheet: ReturnType<typeof within>) =>
  fireEvent.click(
    within(sheet.getByRole("group", { name: "自動住宿" })).getByRole("button", {
      name: "HP 門檻增加",
    }),
  )

// 存設定前推進到的戰鬥照常播出
test("AdventureSettings_PlaysTheBattlesAdvancedBeforeSaving", async () => {
  const character = withSettings({ restHealthPointsPercent: 30 })
  const { api } = await renderAdventure({
    api: apiFor(character, { updateSettings: vi.fn().mockResolvedValue(character) }),
    character,
  })
  const sheet = openSettings()
  vi.mocked(api.advance).mockResolvedValueOnce(
    advanceResponse({ character, events: [encounter({ monsterName: "毒蜂" })] }),
  )

  pressRestHealthPlus(sheet)
  await act(async () => {
    await vi.advanceTimersByTimeAsync(100)
  })

  expect(screen.getByRole("region", { name: "戰報" })).toHaveTextContent("遭遇 毒蜂！")
})

// 409：另一個推進正在結算，照樣存
test("AdventureSettings_AdvanceConflict_StillSaves", async () => {
  const character = withSettings({ restHealthPointsPercent: 30 })
  const saved = withSettings({ restHealthPointsPercent: 35 })
  const { api } = await renderAdventure({
    api: apiFor(character, { updateSettings: vi.fn().mockResolvedValue(saved) }),
    character,
  })
  const sheet = openSettings()
  vi.mocked(api.advance).mockRejectedValueOnce(new ApiError(409))

  pressRestHealthPlus(sheet)
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(vi.mocked(api.updateSettings)).toHaveBeenCalledTimes(1)
  expect(valueOf(openSettingsAgain(), "自動住宿", "HP")).toHaveTextContent("35%")
  expect(screen.queryByRole("alertdialog")).toBeNull()
})

test("AdventureSettings_FailedSave_RevertsAndShowsTheFailure", async () => {
  await renderAdventure({
    api: apiFor(hunter, {
      updateSettings: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    }),
  })
  const sheet = openSettings()

  fireEvent.click(sheet.getByRole("button", { name: "魔法攻擊" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("連線失敗")
  expect(openSettingsAgain().getByRole("button", { name: "自動" })).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  expect(openSettingsAgain().getByRole("button", { name: "魔法攻擊" })).toHaveAttribute(
    "aria-pressed",
    "false",
  )
})

type StepKey = Exclude<keyof AdventureSettings, "attack">

// 規格範例「Steps」：門檻、按之前、按哪顆、送出的值、按完的字
it.each<[string, StepKey, string, "HP" | "SP", number, "+" | "−", number, string]>([
  ["自動用藥 HP 30 +", "potionHealthPointsPercent", "自動用藥", "HP", 30, "+", 35, "35%"],
  ["自動用藥 HP 33 +", "potionHealthPointsPercent", "自動用藥", "HP", 33, "+", 35, "35%"],
  ["自動用藥 HP 33 −", "potionHealthPointsPercent", "自動用藥", "HP", 33, "−", 30, "30%"],
  ["自動用藥 HP 5 −", "potionHealthPointsPercent", "自動用藥", "HP", 5, "−", 0, "不用藥"],
  ["自動用藥 HP 0 −", "potionHealthPointsPercent", "自動用藥", "HP", 0, "−", -1, "略過"],
  ["自動用藥 HP −1 +", "potionHealthPointsPercent", "自動用藥", "HP", -1, "+", 0, "不用藥"],
  ["自動用藥 SP 95 +", "potionManaPointsPercent", "自動用藥", "SP", 95, "+", 100, "未滿"],
  ["自動住宿 HP 0 −", "restHealthPointsPercent", "自動住宿", "HP", 0, "−", -1, "略過"],
  ["自動住宿 HP 95 +", "restHealthPointsPercent", "自動住宿", "HP", 95, "+", 100, "100%"],
  ["逃跑 HP 5 −", "escapeHealthPointsPercent", "逃跑", "HP", 5, "−", 0, "不逃跑"],
])("AdventureSettings_Steps %s", async (_, key, group, tag, before, press, after, text) => {
  const character = withSettings({ [key]: before })
  const saved = withSettings({ [key]: after })
  const { api } = await renderAdventure({
    api: apiFor(character, { updateSettings: vi.fn().mockResolvedValue(saved) }),
    character,
  })
  const sheet = openSettings()

  fireEvent.click(
    within(sheet.getByRole("group", { name: group })).getByRole("button", {
      name: `${tag} 門檻${press === "+" ? "增加" : "減少"}`,
    }),
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(vi.mocked(api.updateSettings)).toHaveBeenCalledWith({
    ...character.settings,
    [key]: after,
  })
  expect(valueOf(openSettingsAgain(), group, tag)).toHaveTextContent(text)
})

test("AdventureSettings_LimitsDisableTheButtons", async () => {
  const character = withSettings({ escapeHealthPointsPercent: 0, restManaPointsPercent: 100 })
  await renderAdventure({ api: apiFor(character), character })

  const sheet = openSettings()

  const escape = within(sheet.getByRole("group", { name: "逃跑" }))
  const rest = within(sheet.getByRole("group", { name: "自動住宿" }))
  expect(escape.getByRole("button", { name: "HP 門檻減少" })).toBeDisabled()
  expect(escape.getByRole("button", { name: "HP 門檻增加" })).toBeEnabled()
  expect(rest.getByRole("button", { name: "SP 門檻增加" })).toBeDisabled()
  expect(rest.getByRole("button", { name: "SP 門檻減少" })).toBeEnabled()
})

const answerAfter = (milliseconds: number, character: CharacterVo) =>
  vi.fn(
    () =>
      new Promise<CharacterVo>((resolve) => {
        setTimeout(() => resolve(character), milliseconds)
      }),
  )

it.each([
  ["0.2 秒回來不出墨點", 200, false],
  ["1.5 秒回來出墨點", 1_500, true],
])("AdventureSettings_Waiting %s", async (_, milliseconds, dots) => {
  const character = withSettings({ restHealthPointsPercent: 30 })
  await renderAdventure({
    api: apiFor(character, { updateSettings: answerAfter(milliseconds, character) }),
    character,
  })
  let shown = false

  pressRestHealthPlus(openSettings())
  for (let elapsed = 0; elapsed < milliseconds + 100; elapsed += 50) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50)
    })
    shown ||= screen.queryByRole("status", { name: "等待中" }) !== null
  }

  expect(shown).toBe(dots)
})

// 存好的設定要留在畫面上：關掉再打開仍是新值，下一次存檔送出的整份設定也帶著它
test("AdventureSettings_SavedValueSurvivesReopeningAndTheNextSave", async () => {
  const magic = withSettings({ attack: "Magic" })
  const { api } = await renderAdventure({
    api: apiFor(hunter, { updateSettings: vi.fn().mockResolvedValue(magic) }),
  })
  fireEvent.click(openSettings().getByRole("button", { name: "魔法攻擊" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  fireEvent.click(screen.getByRole("button", { name: "關閉" }))
  const sheet = openSettings()
  expect(sheet.getByRole("button", { name: "魔法攻擊" })).toHaveAttribute("aria-pressed", "true")
  pressRestHealthPlus(sheet)
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(vi.mocked(api.updateSettings)).toHaveBeenLastCalledWith(
    expect.objectContaining({ attack: "Magic" }),
  )
})

// 進頁的離開期間結算還沒回來前不送 advance：等結算回來才存，摘要照常跳出
test("AdventureSettings_BeforeOfflineSettles_WaitsForItInsteadOfAdvancing", async () => {
  let settleOffline: (response: AdventureOfflineVo) => void = () => {}
  const character = withSettings({ restHealthPointsPercent: 30 })
  const saved = withSettings({ restHealthPointsPercent: 35 })
  const { api } = await renderAdventure({
    api: apiFor(character, {
      enterAdventure: vi.fn(
        () =>
          new Promise<AdventureOfflineVo>((resolve) => {
            settleOffline = resolve
          }),
      ),
      updateSettings: vi.fn().mockResolvedValue(saved),
    }),
    character,
  })

  pressRestHealthPlus(openSettings())
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  expect(vi.mocked(api.advance)).not.toHaveBeenCalled()
  expect(vi.mocked(api.updateSettings)).not.toHaveBeenCalled()

  await act(async () => {
    settleOffline(
      offlineResponse({ character, summary: { fights: 5, wins: 5 } }, { awaySeconds: 720 }),
    )
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(vi.mocked(api.advance)).not.toHaveBeenCalled()
  expect(vi.mocked(api.updateSettings)).toHaveBeenCalledWith({
    ...character.settings,
    restHealthPointsPercent: 35,
  })
  expect(screen.getByRole("dialog", { name: "離開期間" })).toBeInTheDocument()
})
