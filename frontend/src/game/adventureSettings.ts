// 冒險設定頁的純資料（規格 adventure-screen「Adventure settings sheet」）：門檻、選藥水、有沒有改過
import type { AdventureSettings } from "./character"
import { formatNumber } from "./format"

export type ThresholdKey = Exclude<
  keyof AdventureSettings,
  "healthPotionItemId" | "manaPotionItemId"
>

// 可以當 HP 藥水或 SP 藥水的道具（來自 /api/adventure/potions）
export type AdventurePotion = {
  readonly itemId: string
  readonly name: string
  readonly healthPoints: number
  readonly manaPoints: number
  readonly quantity: number
}

export type AdventurePotions = {
  readonly healthPotions: readonly AdventurePotion[]
  readonly manaPotions: readonly AdventurePotion[]
}

export type PotionKind = "health" | "mana"

const zeroTexts: Record<ThresholdKey, string> = {
  potionHealthPointsPercent: "不用",
  potionManaPointsPercent: "不用",
  restHealthPointsPercent: "略過",
  restManaPointsPercent: "略過",
  escapeHealthPointsPercent: "不逃",
}

// 門檻拉到 0 時的說法
export const thresholdOffText = (key: ThresholdKey) => zeroTexts[key]

export const thresholdText = (key: ThresholdKey, value: number) =>
  value === 0 ? zeroTexts[key] : `${value}%`

// 舊的住宿門檻 −1 也是略過：顯示與送出都當成 0
export const settingsDraft = (saved: AdventureSettings): AdventureSettings => ({
  ...saved,
  restHealthPointsPercent: Math.max(0, saved.restHealthPointsPercent),
  restManaPointsPercent: Math.max(0, saved.restManaPointsPercent),
})

export const settingsChanged = (saved: AdventureSettings, draft: AdventureSettings) => {
  const before = settingsDraft(saved)
  return (Object.keys(before) as (keyof AdventureSettings)[]).some(
    (key) => before[key] !== draft[key],
  )
}

const itemIdKeys = { health: "healthPotionItemId", mana: "manaPotionItemId" } as const
const listKeys = { health: "healthPotions", mana: "manaPotions" } as const
const titles: Record<PotionKind, string> = { health: "HP 藥水", mana: "SP 藥水" }

export const potionTitle = (kind: PotionKind) => titles[kind]

export const choosePotion = (
  draft: AdventureSettings,
  kind: PotionKind,
  itemId: string,
): AdventureSettings => ({ ...draft, [itemIdKeys[kind]]: itemId })

const quantityText = (quantity: number) => `×${formatNumber(quantity)}`

export type PotionRow = {
  readonly title: string
  readonly itemId: string | null
  readonly name: string
  readonly quantity: string | null
  // 清單是空的就不能按
  readonly pressable: boolean
}

export const potionRow = (
  draft: AdventureSettings,
  potions: AdventurePotions,
  kind: PotionKind,
): PotionRow => {
  const list = potions[listKeys[kind]]
  const chosen = list.find(({ itemId }) => itemId === draft[itemIdKeys[kind]])
  return {
    title: titles[kind],
    itemId: chosen?.itemId ?? null,
    name: chosen?.name ?? "沒有藥水",
    quantity: chosen === undefined ? null : quantityText(chosen.quantity),
    pressable: list.length > 0,
  }
}

export type PotionChoice = {
  readonly itemId: string
  readonly name: string
  readonly quantity: string
  readonly restores: readonly { readonly name: string; readonly value: string }[]
  readonly chosen: boolean
}

// 使用中的排第一個，其他照伺服器給的順序
export const potionList = (
  draft: AdventureSettings,
  potions: AdventurePotions,
  kind: PotionKind,
): PotionChoice[] => {
  const chosenId = draft[itemIdKeys[kind]]
  const choices = potions[listKeys[kind]].map((potion) => ({
    itemId: potion.itemId,
    name: potion.name,
    quantity: quantityText(potion.quantity),
    restores: [
      { name: "HP", amount: potion.healthPoints },
      { name: "SP", amount: potion.manaPoints },
    ]
      .filter(({ amount }) => amount > 0)
      .map(({ name, amount }) => ({ name, value: `+${formatNumber(amount)}` })),
    chosen: potion.itemId === chosenId,
  }))
  return [...choices.filter(({ chosen }) => chosen), ...choices.filter(({ chosen }) => !chosen)]
}
