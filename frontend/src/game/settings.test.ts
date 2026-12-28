import { describe, expect, test } from "vitest"
import { makeCharacter } from "../test/fixtures"
import { InvalidPercentMessage, stepSetting, thresholdText, settingsErrorMessage } from "./settings"

describe("settingsErrorMessage", () => {
  test("InvalidPercentMessage_MatchesCopy", () => {
    expect(InvalidPercentMessage).toBe("門檻必須是 -1～100 的整數（用藥與逃跑 0～100）")
  })

  test("settingsErrorMessage_TranslatesKnownReasons", () => {
    expect(settingsErrorMessage(["INVALID_PERCENT"])).toBe(InvalidPercentMessage)
    expect(settingsErrorMessage(["REQUEST_INVALID"])).toBe("發生錯誤，請稍後再試")
    expect(settingsErrorMessage(["CHARACTER_NOT_FOUND"])).toBe("尚未建立角色")
  })
})

describe("stepSetting", () => {
  const settings = makeCharacter().settings

  test.each([
    ["potionHealthPointsPercent", 30, 1, 35, "35%"],
    ["potionHealthPointsPercent", 33, 1, 35, "35%"],
    ["potionHealthPointsPercent", 33, -1, 30, "30%"],
    ["potionHealthPointsPercent", 5, -1, 0, "不用藥"],
    ["restManaPointsPercent", -1, 1, 0, "0%"],
    ["potionManaPointsPercent", 95, 1, 100, "未滿"],
    ["restHealthPointsPercent", 0, -1, -1, "略過"],
    ["restHealthPointsPercent", 95, 1, 100, "100%"],
    ["escapeHealthPointsPercent", 5, -1, 0, "不逃跑"],
  ] as const)("%s %i %i → %i", (key, before, direction, after, text) => {
    const next = stepSetting({ ...settings, [key]: before }, key, direction)

    expect(next?.[key]).toBe(after)
    expect(thresholdText(key, after)).toBe(text)
  })
})

describe("stepSetting limits", () => {
  const settings = {
    ...makeCharacter().settings,
    escapeHealthPointsPercent: 0,
    restManaPointsPercent: 100,
  }

  test("cannot step past the limits", () => {
    expect(stepSetting(settings, "escapeHealthPointsPercent", -1)).toBeNull()
    expect(stepSetting(settings, "restManaPointsPercent", 1)).toBeNull()
    expect(
      stepSetting({ ...settings, potionHealthPointsPercent: 0 }, "potionHealthPointsPercent", -1),
    ).toBeNull()
    expect(
      stepSetting({ ...settings, potionManaPointsPercent: 0 }, "potionManaPointsPercent", -1),
    ).toBeNull()
  })

  test("changes only the pressed threshold", () => {
    expect(stepSetting(settings, "restManaPointsPercent", -1)).toEqual({
      ...settings,
      restManaPointsPercent: 95,
    })
  })
})
