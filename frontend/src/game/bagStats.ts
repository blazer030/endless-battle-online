import type { BaseStats, CharacterStats, CharacterVo } from "./character"
import {
  isEquipment,
  type ItemCategory,
  type InventoryItem,
  type InventoryVo,
  type StatBonus,
} from "./inventory"

// 背包頁能力面板的目前值與換裝、卸下預覽；公式同後端 DerivedStats.From(character, equipment)
export type StatsBase = Pick<CharacterVo, "baseStats" | "baseMaxHealthPoints" | "baseMaxManaPoints">

const bonusKeys = [
  "strength",
  "intelligence",
  "life",
  "vitality",
  "agility",
  "charisma",
  "faith",
  "attack",
  "magicAttack",
  "defense",
  "magicDefense",
  "maxHealthPoints",
] as const satisfies readonly (keyof StatBonus)[]

const combine = (left: StatBonus, right: StatBonus, sign: 1 | -1): StatBonus =>
  Object.fromEntries(bonusKeys.map((key) => [key, left[key] + sign * right[key]])) as StatBonus

// 一件裝備的貢獻＝本體＋精鍊＋各孔擲出的加成
export const equipmentContribution = (item: InventoryItem): StatBonus =>
  item.sockets.reduce(
    (sum, socket) => combine(sum, socket.rolled, 1),
    combine(item.bonus, item.refineBonus, 1),
  )

// 物攻、魔攻＝有效力量、智力＋裝備；物防、魔防只看裝備；HP 上限＝基礎上限＋裝備，SP 上限＝基礎上限
const statsFrom = (
  { baseStats: base, baseMaxHealthPoints, baseMaxManaPoints }: StatsBase,
  bonus: StatBonus,
): CharacterStats => {
  const effective: BaseStats = {
    strength: base.strength + bonus.strength,
    intelligence: base.intelligence + bonus.intelligence,
    life: base.life + bonus.life,
    vitality: base.vitality + bonus.vitality,
    agility: base.agility + bonus.agility,
    charisma: base.charisma + bonus.charisma,
    faith: base.faith + bonus.faith,
  }
  return {
    ...effective,
    attack: bonus.attack + effective.strength,
    magicAttack: bonus.magicAttack + effective.intelligence,
    defense: bonus.defense,
    magicDefense: bonus.magicDefense,
    maxHealthPoints: baseMaxHealthPoints + bonus.maxHealthPoints,
    maxManaPoints: baseMaxManaPoints,
  }
}

export type StatsPreview =
  { readonly equip: InventoryItem } | { readonly unequip: InventoryItem } | null

const wornIn = (inventory: Pick<InventoryVo, "equipment">, category: ItemCategory) =>
  inventory.equipment.find((entry) => entry.slot === category)?.item ?? null

const previewBonus = (
  inventory: Pick<InventoryVo, "bonus" | "equipment">,
  preview: StatsPreview,
) => {
  if (preview === null) return inventory.bonus
  if ("equip" in preview) {
    const item = preview.equip
    if (!isEquipment(item.category)) return inventory.bonus
    const replaced = wornIn(inventory, item.category)
    const without =
      replaced === null
        ? inventory.bonus
        : combine(inventory.bonus, equipmentContribution(replaced), -1)
    return combine(without, equipmentContribution(item), 1)
  }
  const item = preview.unequip
  const worn = inventory.equipment.some(
    (entry) => entry.slot !== "Supply" && entry.item.inventoryId === item.inventoryId,
  )
  return worn ? combine(inventory.bonus, equipmentContribution(item), -1) : inventory.bonus
}

// preview 為 null 時是目前值；補給欄與非裝備不預覽
export const statsWith = (
  base: StatsBase,
  inventory: Pick<InventoryVo, "bonus" | "equipment">,
  preview: StatsPreview,
): CharacterStats => statsFrom(base, previewBonus(inventory, preview))

export type StatChange = "up" | "down" | "same"

export const statChanges = (
  current: CharacterStats,
  next: CharacterStats,
): Record<keyof CharacterStats, StatChange> =>
  Object.fromEntries(
    (Object.keys(current) as (keyof CharacterStats)[]).map((key) => [
      key,
      next[key] > current[key] ? "up" : next[key] < current[key] ? "down" : "same",
    ]),
  ) as Record<keyof CharacterStats, StatChange>
