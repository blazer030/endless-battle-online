import { sortItems, type SortPreference } from "./bag"
import { statChanges, statsWith, type StatsBase } from "./bagStats"
import type { LevelUpReport } from "./battleEvents"
import type { CharacterStats } from "./character"
import { personalityBonus } from "./companions"
import { equipmentContribution } from "./equipmentStats"
import { formatNumber } from "./format"
import {
  bagSlotsOf,
  categoryLabel,
  equipmentSlotIds,
  equippedIn,
  isEquipment,
  isSupply,
  meetsRequirements,
  refinedName,
  type EquipmentSlot,
  type EquippedItem,
  type HatchedPet,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
  type ObtainedItem,
} from "./inventory"
import { bonusTags, rangeTags, textTag, type ItemTag } from "./itemTags"
import { levelUpPopup } from "./levelUpPopup"
import { personalityLabel } from "./pets"
import { goodsTags } from "./shopGoods"

// 道具卡、裝備列與清單列上的資料（規格 bag-screen「Item card」）

// 「換上之後／拿下來之後」的順序與名稱
const statRows: readonly { readonly key: keyof CharacterStats; readonly name: string }[] = [
  { key: "strength", name: "力量" },
  { key: "intelligence", name: "智力" },
  { key: "agility", name: "敏捷" },
  { key: "spirit", name: "精神" },
  { key: "maxHealthPoints", name: "HP 上限" },
  { key: "maxManaPoints", name: "SP 上限" },
  { key: "physicalDamage", name: "物理傷害" },
  { key: "magicDamage", name: "魔法傷害" },
  { key: "physicalArmor", name: "物理護甲" },
  { key: "magicArmor", name: "魔法護甲" },
  { key: "physicalCritical", name: "物理暴擊" },
  { key: "magicCritical", name: "魔法暴擊" },
  { key: "physicalCriticalResistance", name: "物理暴擊抵抗" },
  { key: "magicCriticalResistance", name: "魔法暴擊抵抗" },
  { key: "hit", name: "命中" },
  { key: "evasion", name: "迴避" },
  { key: "magicResistance", name: "魔法抵抗" },
  { key: "statusResistance", name: "異常狀態抵抗" },
]

export type StatAfter = {
  readonly name: string
  readonly result: number
  readonly direction: "up" | "down"
}

// 換上（背包裡的）或拿下（身上的）之後會變的值；不能裝備、非裝備與補給欄沒有
export const statsAfter = (
  base: StatsBase,
  inventory: InventoryVo,
  item: InventoryItem,
  location: "bag" | EquipmentSlot,
): StatAfter[] => {
  if (!isEquipment(item.category)) return []
  if (location === "bag" && !meetsRequirements(item, base, inventory)) return []
  const next = statsWith(base, inventory, location === "bag" ? { equip: item } : { unequip: item })
  const changes = statChanges(statsWith(base, inventory, null), next)
  return statRows.flatMap(({ key, name }) => {
    const direction = changes[key]
    return direction === "same" ? [] : [{ name, result: next[key], direction }]
  })
}

// 部位對應的背包分類；補給欄放的是道具類
export const slotCategory = (slot: EquipmentSlot): ItemCategory =>
  slot === "Supply" ? "Consumable" : slot

export const slotName = (slot: EquipmentSlot) => (slot === "Supply" ? "補給" : categoryLabel(slot))

// 裝備是合計的能力（跟道具卡的「能力」同一組），其他是效果文字的每一段
export const rowTags = (item: InventoryItem): ItemTag[] =>
  isEquipment(item.category) ? bonusTags(equipmentContribution(item)) : goodsTags(item)

export type EquipmentRow = {
  readonly slot: EquipmentSlot
  readonly slotName: string
  readonly title: string
  readonly tags: readonly ItemTag[]
  // 空的部位是 null
  readonly worn: EquippedItem | null
}

// 裝備頁的七列
export const equipmentRows = (inventory: Pick<InventoryVo, "equipment">): EquipmentRow[] =>
  equipmentSlotIds.map((slot) => {
    const worn = equippedIn(inventory, slot)
    const name = slotName(slot)
    const emptyTitle = slot === "Supply" ? "沒有補給" : `沒有${name}裝備`
    const wornTitle = (entry: EquippedItem) =>
      slot === "Supply" ? `${entry.item.name} ×${entry.quantity}` : refinedName(entry.item)
    return {
      slot,
      slotName: name,
      title: worn === null ? emptyTitle : wornTitle(worn),
      tags: worn === null ? [] : rowTags(worn.item),
      worn,
    }
  })

// 裝備列的標籤那一行：設計稿的寬度與估算（中文 12、數字 7、標籤內距加間距 23）
const TagLineWidth = 256
const MoreTagWidth = 64
const tagWidth = (tag: ItemTag) => {
  const [name, value] = tag.kind === "stat" ? [tag.name, tag.value] : [tag.text, ""]
  return name.length * 12 + value.length * 7 + 23
}

// 只留一行放得下的，其餘收成一個「另 N 項」
export const fitTags = (tags: readonly ItemTag[]): readonly ItemTag[] => {
  let width = 0
  for (const [index, tag] of tags.entries()) {
    const left = tags.length - index
    width += tagWidth(tag)
    if (width + (left > 1 ? MoreTagWidth : 0) > TagLineWidth)
      return [...tags.slice(0, index), textTag(`另 ${left} 項`)]
  }
  return tags
}

// 換裝清單可以換上的
export const pickListItems = (
  inventory: Pick<InventoryVo, "bag">,
  slot: EquipmentSlot,
  sort: SortPreference,
) => {
  const { items } = bagSlotsOf(inventory, slotCategory(slot))
  return sortItems(slot === "Supply" ? items.filter(isSupply) : items, sort)
}

export type EffectBlock = { readonly heading: string; readonly tags: readonly ItemTag[] }

// 道具卡的效果段；裝備、材料、勳章、鑰匙沒有
export const effectBlock = (item: InventoryItem): EffectBlock | null => {
  if (isEquipment(item.category)) return null
  if (item.category === "RefineStone")
    return { heading: `精鍊 Lv ${item.refineStoneLevel ?? 0}`, tags: rangeTags(item.refineRanges) }
  const tags = goodsTags(item)
  return tags.length === 0
    ? null
    : { heading: item.category === "Stone" ? "鑲嵌效果" : "效果", tags }
}

// 開箱拿到的東西的效果：寶箱只回報是哪一種，內容看它進背包的那一件
export const obtainedTags = (
  inventory: Pick<InventoryVo, "bag">,
  { itemId, category }: Pick<ObtainedItem, "itemId" | "category">,
): readonly ItemTag[] => {
  const item = bagSlotsOf(inventory, category).items.find((item) => item.itemId === itemId)
  return (item && effectBlock(item)?.tags) ?? []
}

// 剛孵出的寵物：等級、個性與它加的那一項
export const hatchedPetTags = ({ level, personality }: HatchedPet): readonly ItemTag[] => {
  const bonus = personalityBonus(personality)
  const valueStart = bonus.lastIndexOf(" ") + 1
  return [
    textTag(`Lv ${formatNumber(level)}`),
    {
      kind: "stat",
      name: `${personalityLabel(personality)}\u3000${bonus.slice(0, valueStart).trimEnd()}`,
      value: bonus.slice(valueStart),
      negative: false,
    },
  ]
}

// 升級卡：熟練度（這次有加才有）與有成長的能力
export const levelUpCard = (report: LevelUpReport) => {
  const { cells, proficiency } = levelUpPopup(report)
  return {
    proficiency: proficiency && {
      ...proficiency,
      level: proficiency.level && `等級 ${proficiency.level}`,
    },
    growth: cells.filter(({ faded }) => !faded).map(({ label, value }) => ({ label, value })),
  }
}
