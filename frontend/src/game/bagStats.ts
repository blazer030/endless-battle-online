import type { BaseStats, CharacterStats, CharacterVo } from "./character"
import {
  isEquipment,
  ratingStats,
  type ItemCategory,
  type InventoryItem,
  type InventoryVo,
  type JobDamage,
  type StatBonus,
} from "./inventory"

// 背包頁能力面板的目前值與換裝、卸下預覽；公式同後端 DerivedStats.From(character, job, equipment)
export type StatsBase = Pick<CharacterVo, "baseStats" | "baseMaxHealthPoints" | "baseMaxManaPoints">

const bonusKeys = [
  "strength",
  "intelligence",
  "agility",
  "spirit",
  "attack",
  "magicAttack",
  "defense",
  "magicDefense",
  "maxHealthPoints",
  ...ratingStats,
] as const satisfies readonly (keyof StatBonus)[]

const combine = (left: StatBonus, right: StatBonus, sign: 1 | -1): StatBonus =>
  Object.fromEntries(bonusKeys.map((key) => [key, left[key] + sign * right[key]])) as StatBonus

// 一件裝備的貢獻＝本體＋精鍊＋各孔擲出的加成
export const equipmentContribution = (item: InventoryItem): StatBonus =>
  item.sockets.reduce(
    (sum, socket) => combine(sum, socket.rolled, 1),
    combine(item.bonus, item.refineBonus, 1),
  )

// 同後端：先取到小數 6 位，再 .5 遠離零進位
const roundLikeServer = (value: number) => {
  const trimmed = Number(value.toFixed(6))
  return Math.sign(trimmed) * Math.round(Math.abs(trimmed))
}

// 傷害上限＝(各能力×權重的和)×加乘×(1＋裝備攻擊÷100)，加乘是 0 的那一份是 0
const damageMaximum = (baseDamage: number, multiplier: number, equipmentAttack: number) =>
  multiplier <= 0 ? 0 : roundLikeServer(baseDamage * multiplier * (1 + equipmentAttack / 100))

// 護甲只看裝備；戰鬥值＝有效能力×ratingPerStat＋裝備（敏捷管命中、迴避、物理暴擊與暴擊抵抗，精神管其他四個）；
// HP 上限＝基礎上限＋裝備，SP 上限＝基礎上限
const statsFrom = (
  { baseStats: base, baseMaxHealthPoints, baseMaxManaPoints }: StatsBase,
  { weights, physicalMultiplier, magicMultiplier }: JobDamage,
  ratingPerStat: number,
  bonus: StatBonus,
): CharacterStats => {
  const effective: BaseStats = {
    strength: base.strength + bonus.strength,
    intelligence: base.intelligence + bonus.intelligence,
    agility: base.agility + bonus.agility,
    spirit: base.spirit + bonus.spirit,
  }
  const baseDamage =
    effective.strength * weights.strength +
    effective.intelligence * weights.intelligence +
    effective.agility * weights.agility +
    effective.spirit * weights.spirit
  const agilityRating = effective.agility * ratingPerStat
  const spiritRating = effective.spirit * ratingPerStat
  return {
    ...effective,
    physicalDamage: damageMaximum(baseDamage, physicalMultiplier, bonus.attack),
    magicDamage: damageMaximum(baseDamage, magicMultiplier, bonus.magicAttack),
    physicalArmor: bonus.defense,
    magicArmor: bonus.magicDefense,
    hit: agilityRating + bonus.hit,
    evasion: agilityRating + bonus.evasion,
    physicalCritical: agilityRating + bonus.physicalCritical,
    magicCritical: spiritRating + bonus.magicCritical,
    physicalCriticalResistance: agilityRating + bonus.physicalCriticalResistance,
    magicCriticalResistance: spiritRating + bonus.magicCriticalResistance,
    magicResistance: spiritRating + bonus.magicResistance,
    statusResistance: spiritRating + bonus.statusResistance,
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
  inventory: Pick<InventoryVo, "bonus" | "equipment" | "jobDamage" | "ratingPerStat">,
  preview: StatsPreview,
): CharacterStats =>
  statsFrom(base, inventory.jobDamage, inventory.ratingPerStat, previewBonus(inventory, preview))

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

// 背包能力面板的兩頁：能力頁是四項能力與 HP、SP 上限，其他都在戰鬥頁
export type StatsTab = "abilities" | "combat"

const abilityTabStats: readonly (keyof CharacterStats)[] = [
  "strength",
  "intelligence",
  "agility",
  "spirit",
  "maxHealthPoints",
  "maxManaPoints",
]

export const statsTabOf = (key: keyof CharacterStats): StatsTab =>
  abilityTabStats.includes(key) ? "abilities" : "combat"

export type TabMark = { readonly up: boolean; readonly down: boolean }

// 預覽時每一頁有沒有變多、變少的值；沒有預覽時都沒有
export const tabMarks = (
  changes: Record<keyof CharacterStats, StatChange> | null,
): Record<StatsTab, TabMark> => {
  const entries =
    changes === null ? [] : (Object.entries(changes) as [keyof CharacterStats, StatChange][])
  const markOf = (tab: StatsTab): TabMark => {
    const inTab = entries.filter(([key]) => statsTabOf(key) === tab).map(([, change]) => change)
    return { up: inTab.includes("up"), down: inTab.includes("down") }
  }
  return { abilities: markOf("abilities"), combat: markOf("combat") }
}
