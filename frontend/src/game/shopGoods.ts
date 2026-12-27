import { consumableEffect, effectRow, type ConsumableDetail, type EffectRow } from "./bagText"
import { isEquipment, MaxStackQuantity, type InventoryItem } from "./inventory"
import { bonusTags, textTag, type ItemTag } from "./itemTags"

// 商品在清單與確認卡上的樣子，以及一次最多買幾個（規格 shop-screen）

type Priced = Pick<InventoryItem, "category" | "price">

// 裝備一次一件；其餘是買得起的數量，至少 1、最多 99
export const quantityLimit = ({ category, price }: Priced, money: number) =>
  isEquipment(category)
    ? 1
    : Math.min(MaxStackQuantity, Math.max(1, Math.floor(money / Math.max(1, price))))

export const clampQuantity = (item: Priced, money: number, quantity: number) =>
  Math.min(quantityLimit(item, money), Math.max(1, quantity))

// 「名稱 +數值」的一段，例如「HP +300」「背包任一分類 +5 格」
const signedEffect = /^(.+)\s([+-]\d.*)$/

const effectTag = (text: string): ItemTag => {
  const [, name, value] = signedEffect.exec(text) ?? []
  return name === undefined
    ? textTag(text)
    : { kind: "stat", name, value, negative: value.startsWith("-") }
}

const effectTags = (effect: EffectRow | null): ItemTag[] =>
  effect?.text.split("、").map(effectTag) ?? []

export const consumableTags = (item: ConsumableDetail) => effectTags(consumableEffect(item))

// 裝備是能力加成，消耗品是背包效果文字的每一段，材料沒有
export const goodsTags = (item: InventoryItem): ItemTag[] =>
  isEquipment(item.category) ? bonusTags(item.bonus) : effectTags(effectRow(item))
