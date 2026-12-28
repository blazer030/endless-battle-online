import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { AdventureSettings, CharacterVo } from "../../game/character"
import type { AdventurePotion } from "../../game/adventureSettings"
import { CapsuleMilliseconds } from "../../motion/timings"
import { StageContext } from "../stage/stageContext"
import { AdventureScreen, type AdventureApi } from "./AdventureScreen"
import { makeCharacter } from "../../test/fixtures"
import {
  advanceResponse,
  createAdventureApi,
  encounter,
  goOn,
  heroTalk,
  hunter,
  offlineResponse,
  saying,
} from "./testing"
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

const openSettings = async () => {
  fireEvent.click(screen.getByRole("button", { name: "冒險設定" }))
  await passTime()
}

const passTime = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const isOpen = () => screen.queryByRole("heading", { name: "冒險設定" }) !== null
const confirmButton = () => screen.getByRole("button", { name: "確認" })
const back = () => fireEvent.click(screen.getByRole("button", { name: "冒險" }))
const press = (threshold: string, direction: "增加" | "減少", times = 1) => {
  for (let count = 0; count < times; count++)
    fireEvent.click(screen.getByRole("button", { name: `${threshold}${direction}` }))
}
const valueOf = (key: keyof AdventureSettings) => screen.getByTestId(`threshold-${key}`)

const withSettings = (settings: Partial<AdventureSettings>) =>
  makeCharacter({ ...hunter, settings: { ...hunter.settings, ...settings } })

const potion = (itemId: string, healthPoints: number, quantity: number): AdventurePotion => ({
  itemId,
  name: `${healthPoints}HP回復劑`,
  healthPoints,
  manaPoints: 0,
  quantity,
})
const potions = {
  healthPotions: [potion("small", 50, 12), potion("middle", 300, 23), potion("large", 1500, 5)],
  manaPotions: [],
}

// 伺服器回的角色都帶這份設定；存檔回送出的那一份
const apiFor = (character: CharacterVo, overrides: Partial<AdventureApi> = {}) =>
  createAdventureApi({
    enterAdventure: vi.fn().mockResolvedValue(offlineResponse({ character })),
    advance: vi.fn().mockResolvedValue(advanceResponse({ character })),
    getAdventurePotions: vi.fn().mockResolvedValue(potions),
    updateSettings: vi.fn(async (settings) => withSettings(settings)),
    ...overrides,
  })

const renderWith = async (
  settings: Partial<AdventureSettings> = {},
  overrides: Partial<AdventureApi> = {},
) => {
  const character = withSettings(settings)
  const { api } = await renderAdventure({ api: apiFor(character, overrides), character })
  return { api, character }
}

const answerAfter = (milliseconds: number, character: CharacterVo) =>
  vi.fn(
    () =>
      new Promise<CharacterVo>((resolve) => {
        setTimeout(() => resolve(character), milliseconds)
      }),
  )

// 規格 Nothing changed；攻擊方式由職業決定，這一頁沒有
test("AdventureSettings_ShowsFiveThresholds_AndConfirmIsDisabled", async () => {
  await renderWith()
  await openSettings()

  expect(valueOf("potionHealthPointsPercent")).toHaveTextContent("15%")
  expect(valueOf("potionManaPointsPercent")).toHaveTextContent("20%")
  expect(valueOf("restHealthPointsPercent")).toHaveTextContent("15%")
  expect(valueOf("restManaPointsPercent")).toHaveTextContent("15%")
  expect(valueOf("escapeHealthPointsPercent")).toHaveTextContent("不逃")
  expect(screen.queryByText("攻擊方式")).toBeNull()
  expect(confirmButton()).toBeDisabled()
})

// 改了又改回原值也算沒改
test("AdventureSettings_PutBack_DisablesConfirmAgain", async () => {
  const { api } = await renderWith({ restHealthPointsPercent: 30 })
  await openSettings()
  const advances = vi.mocked(api.advance).mock.calls.length

  press("自動住宿 HP", "增加")
  expect(valueOf("restHealthPointsPercent")).toHaveTextContent("35%")
  expect(confirmButton()).toBeEnabled()

  press("自動住宿 HP", "減少")
  expect(confirmButton()).toBeDisabled()
  expect(api.updateSettings).not.toHaveBeenCalled()
  expect(vi.mocked(api.advance).mock.calls.length).toBe(advances)
})

// 規格 Zero reads as off，與每按一次 5、不是 5 的倍數先對齊
it.each<[string, keyof AdventureSettings, number, "增加" | "減少", string, boolean]>([
  ["自動用藥 HP", "potionHealthPointsPercent", 5, "減少", "不用", true],
  ["自動用藥 HP", "potionHealthPointsPercent", 33, "增加", "35%", false],
  ["自動用藥 HP", "potionHealthPointsPercent", 33, "減少", "30%", false],
  ["自動用藥 SP", "potionManaPointsPercent", 95, "增加", "100%", true],
  ["自動住宿 SP", "restManaPointsPercent", 5, "減少", "略過", true],
  ["逃跑 HP", "escapeHealthPointsPercent", 5, "減少", "不逃", true],
])("AdventureSettings_Steps %s %s %i %s", async (name, key, before, direction, text, atEnd) => {
  await renderWith({ [key]: before })
  await openSettings()

  press(name, direction)

  expect(valueOf(key)).toHaveTextContent(text)
  const button = screen.getByRole("button", { name: `${name}${direction}` })
  if (atEnd) expect(button).toBeDisabled()
  else expect(button).toBeEnabled()
})

// 規格 Choosing a potion
test("AdventureSettings_ChoosingAPotion_ReturnsToTheSettingsWithoutSending", async () => {
  const { api } = await renderWith({ healthPotionItemId: "middle" })
  await openSettings()

  fireEvent.click(screen.getByRole("button", { name: /^HP 藥水/ }))

  const rows = within(screen.getByRole("list", { name: "HP 藥水" })).getAllByRole("listitem")
  expect(rows.map((row) => row.textContent)).toEqual([
    "300HP回復劑使用中×23HP+300",
    "50HP回復劑×12HP+50",
    "1500HP回復劑×5HP+1,500",
  ])

  fireEvent.click(within(rows[2]).getByRole("button"))

  expect(screen.getByRole("button", { name: /^HP 藥水/ })).toHaveTextContent("1500HP回復劑×5")
  expect(confirmButton()).toBeEnabled()
  expect(api.updateSettings).not.toHaveBeenCalled()
})

// 規格 No potion of a kind
test("AdventureSettings_NoPotionOfAKind_CannotBePressed", async () => {
  await renderWith({ manaPotionItemId: null })
  await openSettings()

  const row = screen.getByRole("button", { name: /^SP 藥水/ })
  expect(row).toHaveTextContent("沒有藥水")
  expect(row).toBeDisabled()
  press("自動用藥 SP", "增加")
  expect(valueOf("potionManaPointsPercent")).toHaveTextContent("25%")
})

// 規格 The potions list cannot be read：再試一次重讀，改到一半的設定還在
test("AdventureSettings_PotionsCannotBeRead_TheHeroSaysSoAndRetries", async () => {
  const getAdventurePotions = vi
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValue(potions)
  await renderWith({ healthPotionItemId: "middle" }, { getAdventurePotions })
  await openSettings()

  expect(saying().getByRole("alert")).toHaveTextContent("讀取失敗奇怪，藥水找不到……")
  expect(
    saying()
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["再試一次", "返回"])

  fireEvent.click(saying().getByRole("button", { name: "再試一次" }))
  await passTime()

  expect(getAdventurePotions).toHaveBeenCalledTimes(2)
  expect(heroTalk()).toBeNull()
  expect(screen.getByRole("button", { name: /^HP 藥水/ })).toHaveTextContent("300HP回復劑")
})

test.each([
  ["返回", () => fireEvent.click(saying().getByRole("button", { name: "返回" }))],
  ["手機返回鍵", () => pressBack()],
])("AdventureSettings_PotionsCannotBeRead_GoingBackClosesThePage %s", async (_, goBack) => {
  await renderWith({}, { getAdventurePotions: vi.fn().mockRejectedValue(new Error("offline")) })
  await openSettings()

  goBack()
  await passTime()

  expect(heroTalk()).toBeNull()
  expect(isOpen()).toBe(false)
})

// 讀取中兩列不顯示道具、不能按，門檻照常可調
test("AdventureSettings_WhilePotionsLoad_OnlyTheThresholdsWork", async () => {
  await renderWith(
    { healthPotionItemId: "middle" },
    { getAdventurePotions: vi.fn(() => new Promise<never>(() => {})) },
  )
  await openSettings()

  const row = screen.getByRole("button", { name: /^HP 藥水/ })
  expect(row).toHaveTextContent(/^HP 藥水$/)
  expect(row).toBeDisabled()
  press("自動用藥 SP", "增加")
  expect(valueOf("potionManaPointsPercent")).toHaveTextContent("25%")
})

// 規格 Confirming saves once：先結算再送，成功後關掉、出膠囊
test("AdventureSettings_Confirm_AdvancesThenSavesOnceAndCloses", async () => {
  const { api, character } = await renderWith({ healthPotionItemId: "middle" })
  await openSettings()
  const advances = vi.mocked(api.advance).mock.calls.length
  press("自動用藥 HP", "增加", 3)
  fireEvent.click(screen.getByRole("button", { name: /^HP 藥水/ }))
  fireEvent.click(screen.getByRole("button", { name: /^1500HP/ }))

  fireEvent.click(confirmButton())
  await passTime()

  expect(vi.mocked(api.advance).mock.calls.length).toBe(advances + 1)
  expect(api.updateSettings).toHaveBeenCalledExactlyOnceWith({
    ...character.settings,
    healthPotionItemId: "large",
    potionHealthPointsPercent: 30,
  })
  expect(vi.mocked(api.advance).mock.invocationCallOrder.at(-1)).toBeLessThan(
    vi.mocked(api.updateSettings).mock.invocationCallOrder[0],
  )
  expect(isOpen()).toBe(false)
  expect(screen.getByText("設定好了")).toBeInTheDocument()
  await passTime(CapsuleMilliseconds)
  expect(screen.queryByText("設定好了")).not.toBeInTheDocument()
})

// 規格 Going back discards
it.each([
  ["返回鈕", back],
  ["手機返回鍵", pressBack],
])("AdventureSettings_GoingBack_DiscardsTheChanges %s", async (_, goBack) => {
  const { api } = await renderWith({ escapeHealthPointsPercent: 20 })
  await openSettings()
  press("逃跑 HP", "增加", 4)
  expect(valueOf("escapeHealthPointsPercent")).toHaveTextContent("40%")

  goBack()
  await passTime()
  expect(isOpen()).toBe(false)
  expect(api.updateSettings).not.toHaveBeenCalled()

  await openSettings()
  expect(valueOf("escapeHealthPointsPercent")).toHaveTextContent("20%")
})

// 規格 Back from the potion list
test("AdventureSettings_DeviceBackFromThePotionList_KeepsTheChanges", async () => {
  const { api } = await renderWith({ healthPotionItemId: "middle" })
  await openSettings()
  press("自動用藥 HP", "增加")
  fireEvent.click(screen.getByRole("button", { name: /^HP 藥水/ }))

  pressBack()
  expect(valueOf("potionHealthPointsPercent")).toHaveTextContent("20%")
  expect(screen.getByRole("button", { name: /^HP 藥水/ })).toHaveTextContent("300HP回復劑")

  pressBack()
  expect(isOpen()).toBe(false)
  expect(api.updateSettings).not.toHaveBeenCalled()
})

// 規格 A stored skip
test("AdventureSettings_AStoredSkip_IsSentAsZero", async () => {
  const { api } = await renderWith({ restManaPointsPercent: -1 })
  await openSettings()
  expect(valueOf("restManaPointsPercent")).toHaveTextContent("略過")

  press("逃跑 HP", "增加")
  fireEvent.click(confirmButton())
  await passTime()

  expect(api.updateSettings).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ restManaPointsPercent: 0, escapeHealthPointsPercent: 5 }),
  )
})

// 等回應時鍵盤仍按得到按鈕：不改值、不再送、也不離開
test("AdventureSettings_WhileSaving_IgnoresPresses", async () => {
  const { api } = await renderWith(
    { restHealthPointsPercent: 30 },
    { updateSettings: answerAfter(200, withSettings({ restHealthPointsPercent: 35 })) },
  )
  await openSettings()
  press("自動住宿 HP", "增加")
  fireEvent.click(confirmButton())
  await passTime(100)

  press("自動住宿 HP", "減少")
  fireEvent.click(confirmButton())
  back()
  pressBack()

  expect(valueOf("restHealthPointsPercent")).toHaveTextContent("35%")
  await passTime(500)
  expect(api.updateSettings).toHaveBeenCalledTimes(1)
  expect(isOpen()).toBe(false)
})

// 存設定前推進到的戰鬥照常播出
test("AdventureSettings_PlaysTheBattlesAdvancedBeforeSaving", async () => {
  const { api, character } = await renderWith()
  await openSettings()
  vi.mocked(api.advance).mockResolvedValueOnce(
    advanceResponse({ character, events: [encounter({ monsterName: "毒蜂" })] }),
  )

  press("自動住宿 HP", "增加")
  fireEvent.click(confirmButton())
  await passTime(100)

  expect(screen.getByRole("region", { name: "戰報" })).toHaveTextContent("遭遇 毒蜂！")
})

// 409：另一個推進正在結算，照樣存
test("AdventureSettings_AdvanceConflict_StillSaves", async () => {
  const { api } = await renderWith()
  await openSettings()
  vi.mocked(api.advance).mockRejectedValueOnce(new ApiError(409))

  press("自動住宿 HP", "增加")
  fireEvent.click(confirmButton())
  await passTime()

  expect(api.updateSettings).toHaveBeenCalledTimes(1)
  expect(isOpen()).toBe(false)
  expect(heroTalk()).toBeNull()
})

// 規格「on failure the page SHALL stay as the player left it」
it.each([
  ["沒到伺服器", new TypeError("Failed to fetch"), "連線失敗"],
  ["帶原因代碼", new ApiError(400, ["INVALID_POTION"]), "這個藥水不能用"],
])("AdventureSettings_FailedSave_KeepsThePage %s", async (_, error, text) => {
  await renderWith(
    { escapeHealthPointsPercent: 20 },
    { updateSettings: vi.fn().mockRejectedValue(error) },
  )
  await openSettings()
  press("逃跑 HP", "增加", 2)

  fireEvent.click(confirmButton())
  await passTime()

  expect(saying().getByRole("alert")).toHaveTextContent(`${text}剛才沒有換好…… 我再試一次。`)
  goOn()
  expect(heroTalk()).toBeNull()
  expect(valueOf("escapeHealthPointsPercent")).toHaveTextContent("30%")
  expect(confirmButton()).toBeEnabled()
})

// 規格 A quick save shows no ink dots
it.each([
  ["0.2 秒回來不出墨點", 200, false],
  ["1.5 秒回來出墨點", 1_500, true],
])("AdventureSettings_Waiting %s", async (_, milliseconds, dots) => {
  await renderWith({}, { updateSettings: answerAfter(milliseconds, hunter) })
  await openSettings()
  let shown = false

  press("自動住宿 HP", "增加")
  fireEvent.click(confirmButton())
  for (let elapsed = 0; elapsed < milliseconds + 100; elapsed += 50) {
    await passTime(50)
    shown ||= screen.queryByRole("status", { name: "等待中" }) !== null
  }

  expect(shown).toBe(dots)
})

// 存好的設定要留在畫面上：再打開仍是新值，下一次送出的其餘欄位仍是存好的值
test("AdventureSettings_SavedValueSurvivesReopeningAndTheNextSave", async () => {
  const { api } = await renderWith()
  await openSettings()
  press("自動住宿 HP", "增加")
  fireEvent.click(confirmButton())
  await passTime()

  await openSettings()
  expect(valueOf("restHealthPointsPercent")).toHaveTextContent("20%")
  press("逃跑 HP", "增加")
  fireEvent.click(confirmButton())
  await passTime()

  expect(api.updateSettings).toHaveBeenLastCalledWith(
    expect.objectContaining({ restHealthPointsPercent: 20, escapeHealthPointsPercent: 5 }),
  )
})

// 規格「While the page is open no control behind it SHALL be operable」
test("AdventureScreen_SettingsOpen_ControlsBehindAreInert", async () => {
  await renderAdventure()
  const behind = screen
    .getAllByRole("button")
    .filter((button) => button.closest("[inert]") === null)
  const reachable = () => behind.filter((button) => button.closest("[inert]") === null)
  expect(behind.map((button) => button.getAttribute("aria-label") ?? button.textContent)).toEqual(
    expect.arrayContaining(["城鎮", "開啟地圖", "冒險設定"]),
  )

  await openSettings()
  expect(reachable()).toEqual([])
  expect(confirmButton().closest("[inert]")).toBeNull()

  back()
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

  await openSettings()
  press("自動住宿 HP", "增加")
  fireEvent.click(confirmButton())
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
  // 設定頁還開著時說的話要按得到
  expect(heroTalk()).toHaveTextContent("打了 5 場")
  goOn()
  expect(heroTalk()).toBeNull()
})
