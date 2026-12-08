import { describe, expect, test } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import { statsWith } from "./bagStats"
import { activeEquipmentBonus, inactiveReasons, type WornEquipment } from "./equipmentActivity"
import type { StatBonus } from "./inventory"
import type { JobBonus } from "./jobBonus"

const zero = makeItem().refineBonus
const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })
const requires = (values: Partial<StatBonus>) => ({
  strength: values.strength ?? 0,
  intelligence: values.intelligence ?? 0,
  agility: values.agility ?? 0,
  spirit: values.spirit ?? 0,
})

// 與後端 EquipmentActivityTests 同一組輸入：裸點力量 28、敏捷 48；
// 手套力量 +3、戒指敏捷 +5（需求力量 30）、靴子物理護甲 20（需求敏捷 50）
const wearer = {
  baseStats: { strength: 28, intelligence: 10, agility: 48, spirit: 10 },
  baseMaxHealthPoints: 300,
  baseMaxManaPoints: 80,
  jobId: "warrior",
}
const gloves = makeItem({ inventoryId: 1, category: "Hand", bonus: bonusOf({ strength: 3 }) })
const ring = makeItem({
  inventoryId: 2,
  category: "Accessory",
  bonus: bonusOf({ agility: 5 }),
  requires: requires({ strength: 30 }),
})
const boots = makeItem({
  inventoryId: 3,
  category: "Foot",
  bonus: bonusOf({ defense: 20 }),
  requires: requires({ agility: 50 }),
})
const glovesRingBoots: WornEquipment[] = [
  { slot: "Hand", item: gloves },
  { slot: "Accessory", item: ring },
  { slot: "Foot", item: boots },
]
const weakened: JobBonus[] = [{ target: "Strength", kind: "Percent", value: -10 }]

describe("inactiveReasons", () => {
  // Example「before the job change all three are active」
  test("EquipmentActivity_AllActiveBeforeTheJobChange", () => {
    expect(inactiveReasons(wearer, glovesRingBoots, []).size).toBe(0)
    expect(activeEquipmentBonus(wearer, glovesRingBoots, [])).toEqual(
      bonusOf({ strength: 3, agility: 5, defense: 20 }),
    )
  })

  // Example「a job change makes one item inactive, which makes another inactive」：
  // 不算戒指自己時力量 31×0.9＝27.9 → 28 < 30，戒指失效；少了戒指敏捷 48 < 50，靴子失效
  test("EquipmentActivity_AJobChangeMakesItemsInactiveInAChain", () => {
    const inactive = inactiveReasons(wearer, glovesRingBoots, weakened)

    expect([...inactive.entries()]).toEqual([
      ["Accessory", ["strength"]],
      ["Foot", ["agility"]],
    ])
    expect(activeEquipmentBonus(wearer, glovesRingBoots, weakened)).toEqual(
      bonusOf({ strength: 3 }),
    )
  })

  test("EquipmentActivity_AnItemOfAnotherJobIsInactive", () => {
    const staff = makeItem({ inventoryId: 4, jobId: "mage", bonus: bonusOf({ attack: 30 }) })

    expect([...inactiveReasons(wearer, [{ slot: "Weapon", item: staff }], []).entries()]).toEqual([
      ["Weapon", ["job"]],
    ])
  })
})

// 規格「With no details open, every value SHALL equal the character response's stats」：
// 轉職後的角色回應（後端 DerivedStats）：力量 (28＋3)×0.9＝27.9 → 28、敏捷 48、物理護甲 0
test("BagStats_CurrentValuesEqualTheCharacterResponse", () => {
  const inventory = makeInventory([], {
    bonus: bonusOf({ strength: 3 }),
    jobBonuses: weakened,
    equipment: [
      { slot: "Hand", quantity: 1, item: gloves, active: true },
      { slot: "Accessory", quantity: 1, item: ring, active: false },
      { slot: "Foot", quantity: 1, item: boots, active: false },
    ],
  })

  expect(statsWith(wearer, inventory, null)).toMatchObject({
    strength: 28,
    agility: 48,
    physicalArmor: 0,
    hit: 480,
  })
})
