import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { AdventureSettings, CharacterVo } from "../../game/character"
import { makeCharacter } from "../../test/fixtures"
import {
  allShown,
  at,
  buttonTexts,
  click,
  createApi,
  innWith,
  panel,
  renderInn,
  shown,
  wait,
} from "./innScreenTesting"

// 旅館的自動住宿面板與存門檻（規格 inn-screen）

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(8, 1))
})

afterEach(() => {
  vi.useRealTimers()
})

const withThresholds = (hp: number, sp: number) => {
  const base = makeCharacter({ level: 6, money: 1000 })
  return {
    ...base,
    settings: { ...base.settings, restHealthPointsPercent: hp, restManaPointsPercent: sp },
  }
}

const openRest = async (hp: number, sp: number, { restFee = 0 } = {}) => {
  const api = createApi(innWith(null, restFee))
  const character = withThresholds(hp, sp)
  vi.mocked(api.updateSettings).mockImplementation(async (settings: AdventureSettings) => ({
    ...character,
    settings,
  }))
  await renderInn({ api, character })
  await click("自動住宿")
  return { api, settings: character.settings }
}

const value = (label: "HP" | "SP") => screen.getByTestId(`threshold-${label}`).textContent
const stepButton = (label: "HP" | "SP", direction: "增加" | "減少") =>
  shown("button", `${label} 門檻${direction}`)
const confirm = () => shown("button", "確認")

test("打開時顯示存好的值，還沒改過不能確認", async () => {
  await openRest(33, -1)

  expect([value("HP"), value("SP")]).toEqual(["33%", "略過"])
  expect(shown("slider", "SP 門檻")).toHaveAttribute("data-off")
  expect(confirm()).toBeDisabled()
})

// 規格的 threshold steps 例表；null 是停用
test.each([
  [-1, "5%", null],
  [0, "5%", null],
  [5, "10%", "略過"],
  [33, "35%", "30%"],
  [35, "40%", "30%"],
  [100, null, "95%"],
])("存的是 %i 時按 ＋ 與 −", async (saved, up, down) => {
  const { api } = await openRest(saved, 50)
  const steps = [
    ["增加", up],
    ["減少", down],
  ] as const
  for (const [direction, result] of steps) {
    if (result === null) {
      expect(stepButton("HP", direction)).toBeDisabled()
      continue
    }
    await click(`HP 門檻${direction}`)
    expect(value("HP")).toBe(result)
    // 重新打開就是存好的值
    await click("旅館")
    await click("自動住宿")
  }
  expect(api.updateSettings).not.toHaveBeenCalled()
})

test("存的是 0，加了又減回略過，算沒有改過", async () => {
  await openRest(50, 0)

  await click("SP 門檻增加")
  expect(confirm()).toBeEnabled()
  await click("SP 門檻減少")

  expect(value("SP")).toBe("略過")
  expect(confirm()).toBeDisabled()
})

test.each([
  [0, "一次 免費"],
  [1200, "一次 1,200 起"],
])("費用 %i 寫成 %s，不寫等級", async (restFee, text) => {
  await openRest(15, 15, { restFee })

  expect(within(panel()).getByTestId("rest-fee").textContent).toBe(text)
  expect(panel()).not.toHaveTextContent("Lv")
})

test("按確認才送一次，兩個門檻一起送，略過送 −1", async () => {
  const { api, settings } = await openRest(15, 0)
  for (let count = 0; count < 3; count += 1) await click("HP 門檻增加")
  await wait(5000)
  expect(api.updateSettings).not.toHaveBeenCalled()

  await click("確認")

  expect(api.updateSettings).toHaveBeenCalledExactlyOnceWith({
    ...settings,
    restHealthPointsPercent: 30,
    restManaPointsPercent: -1,
  })
  expect(shown("status").textContent).toBe("設定好了好，我記下來了。\n累了就進來躺一下吧。")
  await click("繼續")
  expect(value("HP")).toBe("30%")
  expect(confirm()).toBeDisabled()
})

test("沒有存成功：留著改的值，可以再按", async () => {
  const { api } = await openRest(15, 15)
  vi.mocked(api.updateSettings).mockRejectedValue(new TypeError("Failed to fetch"))
  await click("HP 門檻增加")

  await click("確認")

  expect(shown("alert").textContent).toBe("沒有存成功剛剛那個沒記下來，\n再試一次好嗎？")
  expect(screen.queryByRole("alertdialog")).toBeNull()
  await click("繼續")
  expect(value("HP")).toBe("20%")
  expect(confirm()).toBeEnabled()
})

test("存得慢時出墨點", async () => {
  const { api } = await openRest(15, 15)
  vi.mocked(api.updateSettings).mockReturnValue(new Promise(() => {}))
  await click("HP 門檻增加")
  await click("確認")

  await wait(450)

  expect(shown("status", "等待中")).toBeInTheDocument()
})

test("存門檻等回應時不能改值", async () => {
  const { api } = await openRest(25, 15)
  let answer: () => void = () => {}
  vi.mocked(api.updateSettings).mockImplementation(
    (settings) =>
      new Promise<CharacterVo>((resolve) => {
        answer = () => resolve({ ...withThresholds(25, 15), settings })
      }),
  )
  await click("HP 門檻增加")
  await click("確認")

  fireEvent.keyDown(shown("slider", "HP 門檻"), { key: "ArrowRight" })
  await wait(0)

  expect(value("HP")).toBe("30%")
  answer()
  await wait(0)
  await click("繼續")
  expect(value("HP")).toBe("30%")
  expect(confirm()).toBeDisabled()
})

test("沒按確認就離開，再進來是存好的值", async () => {
  const { api } = await openRest(15, 15)
  for (let count = 0; count < 5; count += 1) await click("HP 門檻增加")
  expect(value("HP")).toBe("40%")

  await click("旅館")
  expect(allShown("region")).toEqual([])
  expect(buttonTexts()).toContain("自動住宿")
  await click("自動住宿")

  expect(value("HP")).toBe("15%")
  expect(api.updateSettings).not.toHaveBeenCalled()
})
