import type { BaseStats, CharacterStats, CharacterVo } from "./character"
import { roundLikeServer } from "./equipmentStats"
import { activeEquipmentBonus, equipmentWith, equipmentWithout } from "./equipmentActivity"
import { adjustedStats, applyJobBonus, type BonusSources, type JobBonusTarget } from "./jobBonus"
import {
  isEquipment,
  type CombatWeightKey,
  type InventoryItem,
  type InventoryVo,
  type StatBonus,
} from "./inventory"

// 背包頁能力面板的目前值與換裝、卸下預覽；公式同後端 DerivedStats.From(character, job, equipment)
export type StatsBase = Pick<
  CharacterVo,
  "baseStats" | "baseMaxHealthPoints" | "baseMaxManaPoints" | "jobId"
>

// 傷害上限＝(各能力×權重的和)×加乘×(1＋裝備攻擊÷100)，加乘是 0 的那一份是 0
const damageMaximum = (baseDamage: number, multiplier: number, equipmentAttack: number) =>
  multiplier <= 0 ? 0 : roundLikeServer(baseDamage * multiplier * (1 + equipmentAttack / 100))

type StatsRules = Pick<InventoryVo, "jobDamage" | "combatWeights"> & BonusSources

// 四項能力各乘權重的和，整個和四捨五入一次（同後端 BattleRatings.FromStats、DerivedStats.BaseArmorOf）
const weighted = (stats: BaseStats, weights: BaseStats) =>
  roundLikeServer(
    stats.strength * weights.strength +
      stats.intelligence * weights.intelligence +
      stats.agility * weights.agility +
      stats.spirit * weights.spirit,
  )

// 同後端：能力＝裸點＋有效裝備，再套職業補正；傷害、戰鬥值與基本護甲用補正後的能力。
// 戰鬥值＝能力×現職權重＋裝備，再套該項補正；護甲＝基本護甲（能力×護甲權重）＋裝備，再套補正；
// HP 上限＝基礎上限＋裝備，SP 上限＝基礎上限，兩者不受補正影響
const statsFrom = (
  { baseStats: base, baseMaxHealthPoints, baseMaxManaPoints }: StatsBase,
  rules: StatsRules,
  bonus: StatBonus,
): CharacterStats => {
  const {
    jobDamage: { weights, physicalMultiplier, magicMultiplier },
    combatWeights,
  } = rules
  const effective = adjustedStats(
    {
      strength: base.strength + bonus.strength,
      intelligence: base.intelligence + bonus.intelligence,
      agility: base.agility + bonus.agility,
      spirit: base.spirit + bonus.spirit,
    },
    rules,
  )
  const baseDamage =
    effective.strength * weights.strength +
    effective.intelligence * weights.intelligence +
    effective.agility * weights.agility +
    effective.spirit * weights.spirit
  const fromStats = (key: CombatWeightKey) => weighted(effective, combatWeights[key])
  const adjust = (value: number, target: JobBonusTarget) => applyJobBonus(value, target, rules)
  return {
    ...effective,
    physicalDamage: damageMaximum(baseDamage, physicalMultiplier, bonus.attack),
    magicDamage: damageMaximum(baseDamage, magicMultiplier, bonus.magicAttack),
    physicalArmor: adjust(fromStats("physicalArmor") + bonus.defense, "PhysicalArmor"),
    magicArmor: adjust(fromStats("magicArmor") + bonus.magicDefense, "MagicArmor"),
    hit: adjust(fromStats("hit") + bonus.hit, "Hit"),
    evasion: adjust(fromStats("evasion") + bonus.evasion, "Evasion"),
    physicalCritical: adjust(
      fromStats("physicalCritical") + bonus.physicalCritical,
      "PhysicalCritical",
    ),
    magicCritical: adjust(fromStats("magicCritical") + bonus.magicCritical, "MagicCritical"),
    physicalCriticalResistance: adjust(
      fromStats("physicalCriticalResistance") + bonus.physicalCriticalResistance,
      "PhysicalCriticalResistance",
    ),
    magicCriticalResistance: adjust(
      fromStats("magicCriticalResistance") + bonus.magicCriticalResistance,
      "MagicCriticalResistance",
    ),
    magicResistance: adjust(
      fromStats("magicResistance") + bonus.magicResistance,
      "MagicResistance",
    ),
    statusResistance: adjust(
      fromStats("statusResistance") + bonus.statusResistance,
      "StatusResistance",
    ),
    maxHealthPoints: baseMaxHealthPoints + bonus.maxHealthPoints,
    maxManaPoints: baseMaxManaPoints,
  }
}

export type StatsPreview =
  { readonly equip: InventoryItem } | { readonly unequip: InventoryItem } | null

// 預覽重算換上或卸下後哪些裝備有效；目前值用伺服器的合計（只含有效裝備）
const previewBonus = (
  base: StatsBase,
  inventory: Pick<InventoryVo, "bonus" | "equipment"> & BonusSources,
  preview: StatsPreview,
) => {
  if (preview === null) return inventory.bonus
  const changed =
    "equip" in preview
      ? isEquipment(preview.equip.category)
        ? equipmentWith(inventory.equipment, preview.equip)
        : null
      : inventory.equipment.some(
            (entry) =>
              entry.slot !== "Supply" && entry.item.inventoryId === preview.unequip.inventoryId,
          )
        ? equipmentWithout(inventory.equipment, preview.unequip)
        : null
  return changed === null ? inventory.bonus : activeEquipmentBonus(base, changed, inventory)
}

// preview 為 null 時是目前值；補給欄與非裝備不預覽
export const statsWith = (
  base: StatsBase,
  inventory: Pick<InventoryVo, "bonus" | "equipment"> & StatsRules,
  preview: StatsPreview,
): CharacterStats => statsFrom(base, inventory, previewBonus(base, inventory, preview))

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
