import { expect, test } from "vitest"
import { makeCharacter } from "../test/fixtures"
import {
  restThresholdsOf,
  sameRestThresholds,
  settingsWithRestThresholds,
  thresholdLabel,
} from "./innThresholds"

const settingsWith = (hp: number, sp: number) => ({
  ...makeCharacter().settings,
  restHealthPointsPercent: hp,
  restManaPointsPercent: sp,
})

// 規格 inn-screen「Automatic rest panel」：−1 與 0 都是最左邊的略過，不是 5 的倍數照原值
test.each([
  [-1, 0, "略過"],
  [0, 0, "略過"],
  [5, 5, "5%"],
  [33, 33, "33%"],
  [100, 100, "100%"],
])("存的門檻 %i 在畫面上是 %i（%s）", (saved, value, label) => {
  expect(restThresholdsOf(settingsWith(saved, 50))).toEqual({ hp: value, sp: 50 })
  expect(restThresholdsOf(settingsWith(50, saved))).toEqual({ hp: 50, sp: value })
  expect(thresholdLabel(value)).toBe(label)
})

test("換回要存的設定時最左邊送 −1，其他設定不變", () => {
  const settings = settingsWith(15, 0)

  expect(settingsWithRestThresholds(settings, { hp: 30, sp: 0 })).toEqual({
    ...settings,
    restHealthPointsPercent: 30,
    restManaPointsPercent: -1,
  })
})

test("兩個門檻都一樣才算沒改過", () => {
  const saved = restThresholdsOf(settingsWith(15, -1))

  expect(sameRestThresholds(saved, restThresholdsOf(settingsWith(15, 0)))).toBe(true)
  expect(sameRestThresholds(saved, { hp: 20, sp: 0 })).toBe(false)
  expect(sameRestThresholds(saved, { hp: 15, sp: 5 })).toBe(false)
})
