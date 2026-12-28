import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { AdventureSettings, CharacterVo } from "../../game/character"
import { InvalidPercentMessage } from "../../game/settings"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import { AdventureSettings as AdventureSettingsSheet } from "./AdventureSettings"
import { makeCharacter } from "../../test/fixtures"
import { advanceResponse, createAdventureApi, encounter, hunter, offlineResponse } from "./testing"
import { pressBack } from "../../test/deviceBack"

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
        onAdventureSettled={vi.fn()}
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

// 攻擊方式由職業決定，設定面板只有五個門檻
test("AdventureSettings_ShowsFiveThresholdsAndNoAttackMethod", async () => {
  await renderAdventure()

  const sheet = openSettings()

  expect(sheet.queryByRole("group", { name: "攻擊方式" })).toBeNull()
  expect(valueOf(sheet, "自動用藥", "HP")).toHaveTextContent("15%")
  expect(valueOf(sheet, "自動用藥", "SP")).toHaveTextContent("20%")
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

const answerAfter = (milliseconds: number, character: CharacterVo) =>
  vi.fn(
    () =>
      new Promise<CharacterVo>((resolve) => {
        setTimeout(() => resolve(character), milliseconds)
      }),
  )

// 只掛面板：看它何時結算、送出、關閉
const renderSheet = (
  settings: Partial<CharacterVo["settings"]>,
  updateSettings = vi.fn<AdventureApi["updateSettings"]>(),
) => {
  const character = withSettings(settings)
  const settle = vi.fn(() => Promise.resolve())
  const onCharacterChange = vi.fn()
  const onClose = vi.fn()
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <AdventureSettingsSheet
        api={{ updateSettings }}
        character={character}
        settle={settle}
        onCharacterChange={onCharacterChange}
        onClose={onClose}
      />
    </StageContext>,
  )
  return { character, updateSettings, settle, onCharacterChange, onClose }
}

const press = (group: string, tag: "HP" | "SP", direction: "+" | "−", times = 1) => {
  for (let count = 0; count < times; count++) {
    fireEvent.click(
      within(openSettingsAgain().getByRole("group", { name: group })).getByRole("button", {
        name: `${tag} 門檻${direction === "+" ? "增加" : "減少"}`,
      }),
    )
  }
}

const passTime = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const pressClose = () => fireEvent.click(openSettingsAgain().getByRole("button", { name: "關閉" }))

const pressOutside = () =>
  fireEvent.click(document.querySelector<HTMLElement>(".adventure-sheet__scrim")!)

// 規格「A press sends nothing」
test("AdventureSettings_Press_ChangesTheValueAndSendsNothing", async () => {
  const { settle, updateSettings, onClose } = renderSheet({ restHealthPointsPercent: 30 })

  press("自動住宿", "HP", "+")
  await passTime(5_000)

  expect(valueOf(openSettingsAgain(), "自動住宿", "HP")).toHaveTextContent("35%")
  expect(settle).not.toHaveBeenCalled()
  expect(updateSettings).not.toHaveBeenCalled()
  expect(onClose).not.toHaveBeenCalled()
})

// 規格「Closing saves once」
test("AdventureSettings_Close_SavesOnceWithEveryChange", async () => {
  const saved = withSettings({
    potionHealthPointsPercent: 50,
    restHealthPointsPercent: 30,
    escapeHealthPointsPercent: 15,
  })
  const { character, updateSettings, settle, onCharacterChange, onClose } = renderSheet(
    {
      potionHealthPointsPercent: 15,
      restHealthPointsPercent: 30,
      escapeHealthPointsPercent: 20,
    },
    answerAfter(200, saved),
  )

  press("自動用藥", "HP", "+", 7)
  press("逃跑", "HP", "−")
  pressClose()
  await passTime(100)

  expect(settle).toHaveBeenCalledTimes(1)
  expect(updateSettings).toHaveBeenCalledTimes(1)
  expect(updateSettings).toHaveBeenCalledWith({
    ...character.settings,
    potionHealthPointsPercent: 50,
    restHealthPointsPercent: 30,
    escapeHealthPointsPercent: 15,
  })
  expect(settle.mock.invocationCallOrder[0]).toBeLessThan(
    updateSettings.mock.invocationCallOrder[0],
  )
  expect(onClose).not.toHaveBeenCalled()

  await passTime(200)

  expect(onCharacterChange).toHaveBeenCalledExactlyOnceWith(saved)
  expect(onClose).toHaveBeenCalledTimes(1)
})

// 規格「Closing without a change sends nothing」：改了又改回原值也算沒改
it.each([
  ["點暗處", pressOutside],
  ["按 ×", pressClose],
])("AdventureSettings_CloseWithoutAChange_SendsNothing %s", (_, close) => {
  const { updateSettings, settle, onClose } = renderSheet({ restHealthPointsPercent: 30 })

  press("自動住宿", "HP", "+")
  press("自動住宿", "HP", "−")
  close()

  expect(onClose).toHaveBeenCalledTimes(1)
  expect(settle).not.toHaveBeenCalled()
  expect(updateSettings).not.toHaveBeenCalled()
})

test.each([
  ["點暗處", pressOutside],
  // 規格 device-back-key：等於按 ×
  ["手機返回鍵", pressBack],
])("AdventureSettings_CloseAnotherWay_SavesTheChange %s", async (_, close) => {
  const saved = withSettings({ restHealthPointsPercent: 35 })
  const { updateSettings, onClose } = renderSheet(
    { restHealthPointsPercent: 30 },
    answerAfter(0, saved),
  )

  press("自動住宿", "HP", "+")
  close()
  await passTime()

  expect(updateSettings).toHaveBeenCalledTimes(1)
  expect(onClose).toHaveBeenCalledTimes(1)
})

// 等回應時鍵盤仍按得到按鈕：不改值、也不再送
test("AdventureSettings_WhileSaving_IgnoresPresses", async () => {
  const { updateSettings } = renderSheet(
    { restHealthPointsPercent: 30 },
    answerAfter(200, withSettings({ restHealthPointsPercent: 35 })),
  )
  press("自動住宿", "HP", "+")
  pressClose()
  await passTime(100)

  press("自動住宿", "HP", "−")
  pressClose()

  expect(valueOf(openSettingsAgain(), "自動住宿", "HP")).toHaveTextContent("35%")
  await passTime(500)
  expect(updateSettings).toHaveBeenCalledTimes(1)
})

test("AdventureSettings_CloseAdvancesFirstThenSendsTheWholeSettings", async () => {
  const character = withSettings({ restHealthPointsPercent: 30 })
  const saved = withSettings({ restHealthPointsPercent: 35 })
  const { api } = await renderAdventure({
    api: apiFor(character, { updateSettings: vi.fn().mockResolvedValue(saved) }),
    character,
  })
  openSettings()
  const advancesBefore = vi.mocked(api.advance).mock.calls.length

  press("自動住宿", "HP", "+")
  pressClose()
  await passTime()

  expect(vi.mocked(api.advance).mock.calls.length).toBe(advancesBefore + 1)
  expect(vi.mocked(api.updateSettings)).toHaveBeenCalledWith({
    ...character.settings,
    restHealthPointsPercent: 35,
  })
  expect(vi.mocked(api.advance).mock.invocationCallOrder.at(-1)).toBeLessThan(
    vi.mocked(api.updateSettings).mock.invocationCallOrder[0],
  )
  expect(screen.queryByRole("dialog", { name: "冒險設定" })).toBeNull()
})

// 存設定前推進到的戰鬥照常播出
test("AdventureSettings_PlaysTheBattlesAdvancedBeforeSaving", async () => {
  const character = withSettings({ restHealthPointsPercent: 30 })
  const { api } = await renderAdventure({
    api: apiFor(character, { updateSettings: vi.fn().mockResolvedValue(character) }),
    character,
  })
  openSettings()
  vi.mocked(api.advance).mockResolvedValueOnce(
    advanceResponse({ character, events: [encounter({ monsterName: "毒蜂" })] }),
  )

  press("自動住宿", "HP", "+")
  pressClose()
  await passTime(100)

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
  openSettings()
  vi.mocked(api.advance).mockRejectedValueOnce(new ApiError(409))

  press("自動住宿", "HP", "+")
  pressClose()
  await passTime()

  expect(vi.mocked(api.updateSettings)).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole("dialog", { name: "冒險設定" })).toBeNull()
  expect(screen.queryByRole("alertdialog")).toBeNull()
})

// 規格「A failed save reverts」：面板不關，每個門檻都回到上次存好的值
it.each([
  ["沒到伺服器", new TypeError("Failed to fetch"), "連線失敗"],
  ["帶原因代碼", new ApiError(400, ["INVALID_PERCENT"]), InvalidPercentMessage],
])("AdventureSettings_FailedSave_RevertsAndShowsTheFailure %s", async (_, error, text) => {
  const { onCharacterChange, onClose } = renderSheet(
    { potionHealthPointsPercent: 15, escapeHealthPointsPercent: 20 },
    vi.fn<AdventureApi["updateSettings"]>().mockRejectedValue(error),
  )

  press("逃跑", "HP", "+", 2)
  press("自動用藥", "HP", "+", 2)
  pressClose()
  await passTime()

  expect(valueOf(openSettingsAgain(), "逃跑", "HP")).toHaveTextContent("20%")
  expect(valueOf(openSettingsAgain(), "自動用藥", "HP")).toHaveTextContent("15%")
  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent(text)
  expect(onClose).not.toHaveBeenCalled()
  expect(onCharacterChange).not.toHaveBeenCalled()
})

type StepKey = keyof AdventureSettings

// 規格範例「Steps」：門檻、按之前、按哪顆、按完的字，關閉時送出的值
it.each<[string, StepKey, string, "HP" | "SP", number, "+" | "−", number, string]>([
  ["自動用藥 HP 30 +", "potionHealthPointsPercent", "自動用藥", "HP", 30, "+", 35, "35%"],
  ["自動用藥 HP 33 +", "potionHealthPointsPercent", "自動用藥", "HP", 33, "+", 35, "35%"],
  ["自動用藥 HP 33 −", "potionHealthPointsPercent", "自動用藥", "HP", 33, "−", 30, "30%"],
  ["自動用藥 HP 5 −", "potionHealthPointsPercent", "自動用藥", "HP", 5, "−", 0, "不用藥"],
  ["自動住宿 SP −1 +", "restManaPointsPercent", "自動住宿", "SP", -1, "+", 0, "0%"],
  ["自動用藥 SP 95 +", "potionManaPointsPercent", "自動用藥", "SP", 95, "+", 100, "未滿"],
  ["自動住宿 HP 0 −", "restHealthPointsPercent", "自動住宿", "HP", 0, "−", -1, "略過"],
  ["自動住宿 HP 95 +", "restHealthPointsPercent", "自動住宿", "HP", 95, "+", 100, "100%"],
  ["逃跑 HP 5 −", "escapeHealthPointsPercent", "逃跑", "HP", 5, "−", 0, "不逃跑"],
])("AdventureSettings_Steps %s", async (_, key, group, tag, before, direction, after, text) => {
  const character = withSettings({ [key]: before })
  const saved = withSettings({ [key]: after })
  const { api } = await renderAdventure({
    api: apiFor(character, { updateSettings: vi.fn().mockResolvedValue(saved) }),
    character,
  })
  openSettings()

  press(group, tag, direction)
  expect(valueOf(openSettingsAgain(), group, tag)).toHaveTextContent(text)
  pressClose()
  await passTime()

  expect(vi.mocked(api.updateSettings)).toHaveBeenCalledWith({
    ...character.settings,
    [key]: after,
  })
})

// 選好的藥水不在這個面板上改，存門檻時不能把它們洗掉
test("AdventureSettings_KeepsTheChosenPotions", async () => {
  const { updateSettings } = renderSheet({
    healthPotionItemId: "item-226",
    manaPotionItemId: "item-2237",
  })

  press("自動住宿", "HP", "+")
  pressClose()
  await passTime()

  expect(updateSettings).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ healthPotionItemId: "item-226", manaPotionItemId: "item-2237" }),
  )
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

it.each([
  ["0.2 秒回來不出墨點", 200, false],
  ["1.5 秒回來出墨點", 1_500, true],
])("AdventureSettings_WaitingOnClose %s", async (_, milliseconds, dots) => {
  const character = withSettings({ restHealthPointsPercent: 30 })
  await renderAdventure({
    api: apiFor(character, { updateSettings: answerAfter(milliseconds, character) }),
    character,
  })
  let shown = false

  openSettings()
  press("自動住宿", "HP", "+")
  pressClose()
  for (let elapsed = 0; elapsed < milliseconds + 100; elapsed += 50) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50)
    })
    shown ||= screen.queryByRole("status", { name: "等待中" }) !== null
  }

  expect(shown).toBe(dots)
})

// 存好的設定要留在畫面上：關掉再打開仍是新值，下一次關閉送出的其餘欄位仍是存好的值
test("AdventureSettings_SavedValueSurvivesReopeningAndTheNextSave", async () => {
  const saved = withSettings({ restHealthPointsPercent: 20 })
  const { api } = await renderAdventure({
    api: apiFor(hunter, { updateSettings: vi.fn().mockResolvedValue(saved) }),
  })
  openSettings()
  press("自動住宿", "HP", "+")
  pressClose()
  await passTime()

  const sheet = openSettings()
  expect(valueOf(sheet, "自動住宿", "HP")).toHaveTextContent("20%")
  press("逃跑", "HP", "+")
  pressClose()
  await passTime()

  expect(vi.mocked(api.updateSettings)).toHaveBeenLastCalledWith({
    ...saved.settings,
    escapeHealthPointsPercent: 5,
  })
})

// 規格「The controls behind the sheet cannot discard a change」：面板開著時，背後的控制項滑鼠與鍵盤都碰不到
test("AdventureScreen_SettingsOpen_ControlsBehindAreInert", async () => {
  await renderAdventure()
  const dialog = () => screen.queryByRole("dialog", { name: "冒險設定" })
  const behind = screen.getAllByRole("button")
  const reachable = () => behind.filter((button) => button.closest("[inert]") === null)
  expect(behind.map((button) => button.getAttribute("aria-label") ?? button.textContent)).toEqual(
    expect.arrayContaining(["城鎮", "開啟地圖", "冒險設定"]),
  )
  expect(document.querySelectorAll(".adventure-status button").length).toBeGreaterThan(0)
  expect(reachable()).toEqual(behind)

  openSettings()
  press("自動住宿", "HP", "+")

  expect(reachable()).toEqual([])
  expect(dialog()?.closest("[inert]")).toBeNull()
  expect(valueOf(openSettingsAgain(), "自動住宿", "HP")).toHaveTextContent("20%")

  press("自動住宿", "HP", "−")
  pressClose()

  expect(dialog()).toBeNull()
  expect(reachable()).toEqual(behind)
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

  openSettings()
  press("自動住宿", "HP", "+")
  pressClose()
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  expect(vi.mocked(api.advance)).not.toHaveBeenCalled()
  expect(vi.mocked(api.updateSettings)).not.toHaveBeenCalled()

  await act(async () => {
    settleOffline(
      // 進場時還在等：結算回來後不會立刻送 advance
      offlineResponse(
        { character, summary: { fights: 5, wins: 5 }, waitSecondsLeft: 4 },
        { awaySeconds: 720 },
      ),
    )
    await vi.advanceTimersByTimeAsync(0)
  })

  expect(vi.mocked(api.advance)).not.toHaveBeenCalled()
  expect(vi.mocked(api.updateSettings)).toHaveBeenCalledWith({
    ...character.settings,
    restHealthPointsPercent: 35,
  })
  expect(screen.getByRole("dialog", { name: "離開期間" })).toBeInTheDocument()
  // 面板還開著時跳出的摘要要按得掉，不能跟背後的控制項一起擋住
  expect(screen.getByRole("dialog", { name: "離開期間" }).closest("[inert]")).toBeNull()
})
