import type { AdventureSettings } from "./character"

// 旅館的自動住宿門檻，畫面上的值 0～100。0 就是略過：
// 規則是「低於」門檻才住，存 0 跟存 −1 的效果一樣（冒險頁的設定仍分開寫，見 settings.ts）
export type RestThresholds = { readonly hp: number; readonly sp: number }

export const SkipLabel = "略過"
const SavedSkip = -1

export const restThresholdsOf = (settings: AdventureSettings): RestThresholds => ({
  hp: Math.max(0, settings.restHealthPointsPercent),
  sp: Math.max(0, settings.restManaPointsPercent),
})

const savedValue = (value: number) => (value === 0 ? SavedSkip : value)

export const settingsWithRestThresholds = (
  settings: AdventureSettings,
  { hp, sp }: RestThresholds,
): AdventureSettings => ({
  ...settings,
  restHealthPointsPercent: savedValue(hp),
  restManaPointsPercent: savedValue(sp),
})

export const sameRestThresholds = (one: RestThresholds, other: RestThresholds) =>
  one.hp === other.hp && one.sp === other.sp

export const thresholdLabel = (value: number) => (value === 0 ? SkipLabel : `${value}%`)
