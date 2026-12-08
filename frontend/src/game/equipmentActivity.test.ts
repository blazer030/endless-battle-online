import { describe, expect, test } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import { statsWith } from "./bagStats"
import {
  activeEquipmentBonus,
  inactiveReasons,
  newlyInactiveEquipment,
  type WornEquipment,
} from "./equipmentActivity"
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
  // 熟練度獎勵的固定值先加、再和職業補正一起乘（同後端 JobBonusRules）：
  // (28＋手套 3＋獎勵 3)×0.9＝30.6 → 31 ≥ 30，戒指有效、靴子跟著有效
  test("EquipmentActivity_ProficiencyLevelBonusMeetsARequirement", () => {
    const inactive = inactiveReasons(wearer, glovesRingBoots, {
      jobBonuses: weakened,
      proficiencyLevelBonuses: [{ target: "Strength", kind: "Flat", value: 3 }],
    })

    expect(inactive.size).toBe(0)
  })

  // Example「before the job change all three are active」
  test("EquipmentActivity_AllActiveBeforeTheJobChange", () => {
    expect(
      inactiveReasons(wearer, glovesRingBoots, { jobBonuses: [], proficiencyLevelBonuses: [] })
        .size,
    ).toBe(0)
    expect(
      activeEquipmentBonus(wearer, glovesRingBoots, {
        jobBonuses: [],
        proficiencyLevelBonuses: [],
      }),
    ).toEqual(bonusOf({ strength: 3, agility: 5, defense: 20 }))
  })

  // Example「a job change makes one item inactive, which makes another inactive」：
  // 不算戒指自己時力量 31×0.9＝27.9 → 28 < 30，戒指失效；少了戒指敏捷 48 < 50，靴子失效
  test("EquipmentActivity_AJobChangeMakesItemsInactiveInAChain", () => {
    const inactive = inactiveReasons(wearer, glovesRingBoots, {
      jobBonuses: weakened,
      proficiencyLevelBonuses: [],
    })

    expect([...inactive.entries()]).toEqual([
      ["Accessory", ["strength"]],
      ["Foot", ["agility"]],
    ])
    expect(
      activeEquipmentBonus(wearer, glovesRingBoots, {
        jobBonuses: weakened,
        proficiencyLevelBonuses: [],
      }),
    ).toEqual(bonusOf({ strength: 3 }))
  })

  test("EquipmentActivity_AnItemOfAnotherJobIsInactive", () => {
    const staff = makeItem({ inventoryId: 4, jobId: "mage", bonus: bonusOf({ attack: 30 }) })

    expect([
      ...inactiveReasons(wearer, [{ slot: "Weapon", item: staff }], {
        jobBonuses: [],
        proficiencyLevelBonuses: [],
      }).entries(),
    ]).toEqual([["Weapon", ["job"]]])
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

// 規格 action-feedback「Confirmation before equipment becomes inactive」：動作前有效、動作後失效、而且還在身上的裝備
describe("newlyInactiveEquipment", () => {
  const strongWearer = { ...wearer, baseStats: { ...wearer.baseStats, strength: 30 } }
  const wearing = (
    equipment: WornEquipment[],
    jobBonuses: JobBonus[] = [],
    proficiencyLevelBonuses: JobBonus[] = [],
  ) => ({ equipment, jobBonuses, proficiencyLevelBonuses })

  // Scenario「Unequipping asks first」：敏捷 48＋戒指 5、靴子需求 50 → 卸下戒指後靴子失效
  test("NewlyInactive_UnequippingTheRingListsTheBoots", () => {
    const listed = newlyInactiveEquipment(
      strongWearer,
      wearing([
        { slot: "Accessory", item: ring },
        { slot: "Foot", item: boots },
      ]),
      { unequip: ring },
    )

    expect(listed.map((worn) => worn.item.inventoryId)).toEqual([boots.inventoryId])
  })

  // 換上沒有敏捷的戒指：靴子失效；被換下的戒指不列
  test("NewlyInactive_SwappingAwayTheRingListsTheBootsButNotTheRing", () => {
    const plainRing = makeItem({ inventoryId: 9, category: "Accessory" })

    const listed = newlyInactiveEquipment(
      strongWearer,
      wearing([
        { slot: "Accessory", item: ring },
        { slot: "Foot", item: boots },
      ]),
      { equip: plainRing },
    )

    expect(listed.map((worn) => worn.item.inventoryId)).toEqual([boots.inventoryId])
  })

  // Example「a chain is listed in doll order」：轉成力量 −10% 的職業 → 靴子（腳部）再戒指（飾品）
  test("NewlyInactive_AJobChangeListsTheChainInDollOrder", () => {
    const listed = newlyInactiveEquipment(wearer, wearing(glovesRingBoots), {
      changeJob: { jobId: "sorcerer", bonuses: weakened },
    })

    expect(listed.map((worn) => worn.slot)).toEqual(["Foot", "Accessory"])
  })

  // 轉職只換職業補正，熟練度獎勵不變：(28＋3＋3)×0.9＝30.6 → 31，戒指與靴子都還有效
  test("NewlyInactive_AJobChangeKeepsProficiencyLevelBonuses", () => {
    const listed = newlyInactiveEquipment(
      wearer,
      wearing(glovesRingBoots, [], [{ target: "Strength", kind: "Flat", value: 3 }]),
      { changeJob: { jobId: "sorcerer", bonuses: weakened } },
    )

    expect(listed).toEqual([])
  })

  // Scenario「Already inactive equipment is not listed」：力量 28 時戒指與靴子原本就失效，卸下手套不列它們
  test("NewlyInactive_AlreadyInactiveEquipmentIsNotListed", () => {
    const weak = { ...wearer, baseStats: { ...wearer.baseStats, strength: 26 } }

    expect(newlyInactiveEquipment(weak, wearing(glovesRingBoots), { unequip: gloves })).toEqual([])
  })

  // Scenario「No newly inactive equipment, no question」：卸下靴子不影響其他裝備
  test("NewlyInactive_NothingChangesGivesAnEmptyList", () => {
    expect(newlyInactiveEquipment(wearer, wearing(glovesRingBoots), { unequip: boots })).toEqual([])
  })
})
