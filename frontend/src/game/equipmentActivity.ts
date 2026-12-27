import type { CharacterVo } from "./character"
import { combineBonus, equipmentContribution, zeroBonus } from "./equipmentStats"
import type {
  EquipmentRequirement,
  EquipmentSlot,
  InventoryItem,
  InventoryVo,
  ItemCategory,
  StatBonus,
} from "./inventory"
import { adjustedStats, type BonusSources, type JobBonus } from "./jobBonus"

// 有效裝備的判定，同後端 EquipmentBonusCalculator.InactiveReasons 與 EquipmentRules.CanEquip
export type Wearer = Pick<CharacterVo, "baseStats" | "jobId">
export type WornEquipment = { readonly slot: EquipmentSlot; readonly item: InventoryItem }
// 判定用得到的部分：還沒做出來的裝備（配方的成品）也能問
export type PlaceableItem = Pick<
  InventoryItem,
  "category" | "requires" | "jobId" | "bonus" | "refineBonus" | "sockets"
>
type PlacedEquipment = { readonly slot: EquipmentSlot; readonly item: PlaceableItem }

// 不合的項目："job" 是職業限制，其他是能力需求
export type RequirementFailure = "job" | keyof EquipmentRequirement

const requirementStats = ["strength", "intelligence", "agility", "spirit"] as const

// 能力需求比對「裸點＋其他有效裝備」再套職業補正，不算這件自己
const requirementFailures = (
  item: Pick<InventoryItem, "requires" | "jobId">,
  wearer: Wearer,
  bonuses: BonusSources,
  otherEquipment: StatBonus,
): RequirementFailure[] => {
  const stats = adjustedStats(
    {
      strength: wearer.baseStats.strength + otherEquipment.strength,
      intelligence: wearer.baseStats.intelligence + otherEquipment.intelligence,
      agility: wearer.baseStats.agility + otherEquipment.agility,
      spirit: wearer.baseStats.spirit + otherEquipment.spirit,
    },
    bonuses,
  )
  return [
    ...(item.jobId !== null && item.jobId !== wearer.jobId ? (["job"] as const) : []),
    ...requirementStats.filter((stat) => stats[stat] < item.requires[stat]),
  ]
}

const sumOf = (equipment: readonly PlacedEquipment[]) =>
  equipment.reduce(
    (total, worn) => combineBonus(total, equipmentContribution(worn.item), 1),
    zeroBonus,
  )

// 先當全部有效，把不合的全部標成失效，再用剩下有效的重新檢查，直到沒有變化；結果跟穿上的先後無關。
// 回傳每件失效裝備在被標成失效那一輪不合的項目；補給欄不算
export const inactiveReasons = (
  wearer: Wearer,
  equipment: readonly PlacedEquipment[],
  bonuses: BonusSources,
): ReadonlyMap<EquipmentSlot, readonly RequirementFailure[]> => {
  const inactive = new Map<EquipmentSlot, readonly RequirementFailure[]>()
  let active = equipment.filter((worn) => worn.slot !== "Supply")
  for (;;) {
    const failing = active
      .map((candidate) => ({
        candidate,
        failures: requirementFailures(
          candidate.item,
          wearer,
          bonuses,
          sumOf(active.filter((other) => other.slot !== candidate.slot)),
        ),
      }))
      .filter(({ failures }) => failures.length > 0)
    if (failing.length === 0) return inactive
    for (const { candidate, failures } of failing) inactive.set(candidate.slot, failures)
    active = active.filter((worn) => !inactive.has(worn.slot))
  }
}

// 只算有效裝備的加成合計（同後端回應的 bonus）
export const activeEquipmentBonus = (
  wearer: Wearer,
  equipment: readonly WornEquipment[],
  bonuses: BonusSources,
): StatBonus => {
  const inactive = inactiveReasons(wearer, equipment, bonuses)
  return sumOf(equipment.filter((worn) => worn.slot !== "Supply" && !inactive.has(worn.slot)))
}

const equipmentSlotOf = (category: ItemCategory): EquipmentSlot | null => {
  switch (category) {
    case "Weapon":
    case "Head":
    case "Body":
    case "Hand":
    case "Foot":
    case "Accessory":
      return category
    default:
      return null
  }
}

// 換上後的裝備：把道具放進它的欄位，取代原本那件；非裝備不變
export const equipmentWith = <T extends PlaceableItem>(
  equipment: readonly WornEquipment[],
  item: T,
): readonly { readonly slot: EquipmentSlot; readonly item: InventoryItem | T }[] => {
  const slot = equipmentSlotOf(item.category)
  if (slot === null) return equipment
  return [...equipment.filter((worn) => worn.slot !== slot), { slot, item }]
}

export const equipmentWithout = (
  equipment: readonly WornEquipment[],
  item: Pick<InventoryItem, "inventoryId">,
): readonly WornEquipment[] =>
  equipment.filter((worn) => worn.slot === "Supply" || worn.item.inventoryId !== item.inventoryId)

// 換上這件後它自己不合的項目（同後端 EquipmentRules.CanEquip：放進它的欄位、取代原本那件，再判斷它有沒有效）；
// 背包、商店顯示需求夠不夠都用這個；非裝備沒有
export const placedFailures = (
  item: PlaceableItem,
  wearer: Wearer,
  inventory: Pick<InventoryVo, "equipment"> & BonusSources,
): readonly RequirementFailure[] => {
  const slot = equipmentSlotOf(item.category)
  if (slot === null) return []
  const placed = equipmentWith(inventory.equipment, item)
  return inactiveReasons(wearer, placed, inventory).get(slot) ?? []
}

// 轉職用目標職業的編號（職業限制）與補正；轉生用轉生後的四項能力
export type EquipmentAction =
  | { readonly unequip: InventoryItem }
  | { readonly equip: InventoryItem }
  | { readonly changeJob: { readonly jobId: string; readonly bonuses: readonly JobBonus[] } }
  | { readonly rebirth: { readonly baseStats: Wearer["baseStats"] } }

// 人偶順序，確認彈窗的清單照這個排
const dollOrder: readonly EquipmentSlot[] = ["Weapon", "Head", "Body", "Hand", "Foot", "Accessory"]

// 身上的裝備與補正來源（背包回應的 equipment、jobBonuses、proficiencyLevelBonuses）
export type EquipmentState<T extends WornEquipment = WornEquipment> = {
  readonly equipment: readonly T[]
} & BonusSources

const afterAction = (wearer: Wearer, inventory: EquipmentState, action: EquipmentAction) => {
  if ("rebirth" in action) {
    return { ...inventory, wearer: { ...wearer, baseStats: action.rebirth.baseStats } }
  }
  if ("changeJob" in action) {
    return {
      wearer: { ...wearer, jobId: action.changeJob.jobId },
      equipment: inventory.equipment,
      // 轉職只換職業補正，熟練度獎勵不變
      jobBonuses: action.changeJob.bonuses,
      proficiencyLevelBonuses: inventory.proficiencyLevelBonuses,
    }
  }
  const equipment =
    "unequip" in action
      ? equipmentWithout(inventory.equipment, action.unequip)
      : equipmentWith(inventory.equipment, action.equip)
  return {
    wearer,
    equipment,
    jobBonuses: inventory.jobBonuses,
    proficiencyLevelBonuses: inventory.proficiencyLevelBonuses,
  }
}

// 動作前有效、動作後失效、而且動作後還在同一欄的裝備，照人偶順序；被卸下或換下的那件不列
export const newlyInactiveEquipment = <T extends WornEquipment>(
  wearer: Wearer,
  inventory: EquipmentState<T>,
  action: EquipmentAction,
): readonly T[] => {
  const after = afterAction(wearer, inventory, action)
  const inactiveBefore = inactiveReasons(wearer, inventory.equipment, inventory)
  const inactiveAfter = inactiveReasons(after.wearer, after.equipment, after)
  return dollOrder.flatMap((slot) => {
    const worn = inventory.equipment.find((candidate) => candidate.slot === slot)
    const kept = after.equipment.some(
      (candidate) =>
        candidate.slot === slot && candidate.item.inventoryId === worn?.item.inventoryId,
    )
    return worn !== undefined && kept && !inactiveBefore.has(slot) && inactiveAfter.has(slot)
      ? [worn]
      : []
  })
}
