import { errorTextOf } from "./errorText"
import { stepThreshold } from "./inn"
import { translateReasons } from "./reasons"
import type { AdventureSettings } from "./character"

export const InvalidPercentMessage = "門檻必須是 -1～100 的整數（用藥與逃跑 0～100）"

const reasonTexts: Record<string, string> = {
  INVALID_PERCENT: InvalidPercentMessage,
}

export const settingsErrorMessage = (reasons: string[]) =>
  translateReasons(reasonTexts, reasons, errorTextOf(reasons))

export type ThresholdKey = Exclude<
  keyof AdventureSettings,
  "healthPotionItemId" | "manaPotionItemId"
>

const restKeys: readonly ThresholdKey[] = ["restHealthPointsPercent", "restManaPointsPercent"]

// 每按一次 ±5（不是 5 的倍數先對齊）；住宿 −1～100（0 再減是略過），用藥與逃跑 0～100；不能按時回 null
export const stepSetting = (
  settings: AdventureSettings,
  key: ThresholdKey,
  direction: 1 | -1,
): AdventureSettings | null => {
  const value = settings[key]
  if (!restKeys.includes(key) && direction === -1 && value <= 0) return null
  const next = stepThreshold(value, direction)
  return next === null ? null : { ...settings, [key]: next }
}

const potionKeys: readonly ThresholdKey[] = ["potionHealthPointsPercent", "potionManaPointsPercent"]

export const thresholdText = (key: ThresholdKey, value: number) => {
  if (value < 0) return "略過"
  if (key === "escapeHealthPointsPercent" && value === 0) return "不逃跑"
  if (potionKeys.includes(key) && value === 0) return "不用藥"
  if (potionKeys.includes(key) && value === 100) return "未滿"
  return `${value}%`
}
