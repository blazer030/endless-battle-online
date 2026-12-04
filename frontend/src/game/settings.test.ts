import { describe, expect, test } from "vitest"
import { makeCharacter } from "../test/fixtures"
import {
  InvalidPercentMessage,
  stepSetting,
  withAttack,
  thresholdText,
  parseSettings,
  settingsErrorMessage,
  settingsForm,
} from "./settings"
import type { SettingsForm } from "./settings"

const form = (overrides: Partial<SettingsForm> = {}): SettingsForm => ({
  attack: "auto",
  potionHealthPointsPercent: "15",
  potionManaPointsPercent: "100",
  restHealthPointsPercent: "15",
  restManaPointsPercent: "15",
  escapeHealthPointsPercent: "0",
  ...overrides,
})

describe("settingsForm", () => {
  test("settingsForm_ConvertsCharacterSettingsToStrings", () => {
    const character = makeCharacter({
      settings: {
        attack: "Magic",
        potionHealthPointsPercent: 30,
        potionManaPointsPercent: -1,
        restHealthPointsPercent: 20,
        restManaPointsPercent: -1,
        escapeHealthPointsPercent: 10,
      },
    })

    expect(settingsForm(character)).toEqual({
      attack: "Magic",
      potionHealthPointsPercent: "30",
      potionManaPointsPercent: "-1",
      restHealthPointsPercent: "20",
      restManaPointsPercent: "-1",
      escapeHealthPointsPercent: "10",
    })
  })

  test("settingsForm_AutomaticAttackIsAuto", () => {
    expect(settingsForm(makeCharacter()).attack).toBe("auto")
  })
})

describe("parseSettings", () => {
  test("parseSettings_ReturnsCommandWhenValid", () => {
    expect(
      parseSettings(
        form({
          attack: "Physical",
          potionManaPointsPercent: " -1 ",
          escapeHealthPointsPercent: "100",
        }),
      ),
    ).toEqual({
      ok: true,
      command: {
        attack: "Physical",
        potionHealthPointsPercent: 15,
        potionManaPointsPercent: -1,
        restHealthPointsPercent: 15,
        restManaPointsPercent: 15,
        escapeHealthPointsPercent: 100,
      },
    })
  })

  test("parseSettings_AutoAttackIsNull", () => {
    const parsed = parseSettings(form())
    expect(parsed.ok && parsed.command.attack).toBeNull()
  })

  test.each<[string, Partial<SettingsForm>]>([
    ["empty", { potionHealthPointsPercent: "" }],
    ["decimal", { restHealthPointsPercent: "12.5" }],
    ["not a number", { restManaPointsPercent: "abc" }],
    ["below -1", { potionManaPointsPercent: "-2" }],
    ["above 100", { potionHealthPointsPercent: "101" }],
    ["escape below 0", { escapeHealthPointsPercent: "-1" }],
    ["escape above 100", { escapeHealthPointsPercent: "101" }],
  ])("parseSettings_RejectsInvalidPercent_%s", (_name, overrides) => {
    expect(parseSettings(form(overrides))).toEqual({ ok: false, error: InvalidPercentMessage })
  })

  test("InvalidPercentMessage_MatchesCopy", () => {
    expect(InvalidPercentMessage).toBe("門檻必須是 -1～100 的整數（逃跑 0～100）")
  })
})

describe("settingsErrorMessage", () => {
  test("settingsErrorMessage_TranslatesKnownReasons", () => {
    expect(settingsErrorMessage(["INVALID_PERCENT"])).toBe(InvalidPercentMessage)
    expect(settingsErrorMessage(["INVALID_ATTACK"])).toBe("設定無效")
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
    ["potionHealthPointsPercent", 0, -1, -1, "略過"],
    ["potionHealthPointsPercent", -1, 1, 0, "不用藥"],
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
      stepSetting({ ...settings, potionHealthPointsPercent: -1 }, "potionHealthPointsPercent", -1),
    ).toBeNull()
  })

  test("changes only the pressed threshold", () => {
    expect(stepSetting(settings, "restManaPointsPercent", -1)).toEqual({
      ...settings,
      restManaPointsPercent: 95,
    })
  })
})

describe("withAttack", () => {
  test("sends auto as no attack and keeps the thresholds", () => {
    const settings = { ...makeCharacter().settings, attack: "Physical" as const }

    expect(withAttack(settings, "Magic")).toEqual({ ...settings, attack: "Magic" })
    expect(withAttack(settings, "auto")).toEqual({ ...settings, attack: null })
  })
})
