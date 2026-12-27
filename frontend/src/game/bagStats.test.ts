import { describe, expect, test } from "vitest"
import { agilityAndSpiritCombatWeights, makeInventory, makeItem } from "../test/fixtures"
import { statChanges, statsWith, tabMarks } from "./bagStats"
import type { BaseStats, CharacterStats } from "./character"
import type { CombatWeights, JobDamage, StatBonus } from "./inventory"
import type { JobBonus, JobBonusTarget } from "./jobBonus"

const zero = makeItem().refineBonus
const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })

const baseStats: BaseStats = {
  strength: 20,
  intelligence: 9,
  agility: 12,
  spirit: 8,
}

const flat = (target: JobBonusTarget, value: number): JobBonus => ({ target, kind: "Flat", value })
const percent = (target: JobBonusTarget, value: number): JobBonus => ({
  target,
  kind: "Percent",
  value,
})

const base = { baseStats, baseMaxHealthPoints: 412, baseMaxManaPoints: 97, jobId: "warrior" }

// 測試戰士：力量 1.2＋敏捷 0.4，只打物理
const warriorDamage: JobDamage = {
  physicalWeights: { strength: 1.2, intelligence: 0, agility: 0.4, spirit: 0 },
  magicWeights: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
}

// 規格例子的戰士權重：命中＝力量 0.3＋敏捷 0.7、物理護甲＝力量 0.2、魔法護甲＝精神 0.1，其他同 agilityAndSpiritCombatWeights
const warriorWeights: CombatWeights = {
  ...agilityAndSpiritCombatWeights,
  hit: { strength: 0.3, intelligence: 0, agility: 0.7, spirit: 0 },
  physicalArmor: { strength: 0.2, intelligence: 0, agility: 0, spirit: 0 },
  magicArmor: { strength: 0, intelligence: 0, agility: 0, spirit: 0.1 },
}

const wornSword = makeItem({
  inventoryId: 1,
  name: "舊劍",
  bonus: bonusOf({ attack: 8 }),
  refineBonus: bonusOf({ attack: 2 }),
  sockets: [
    {
      hole: 1,
      stoneId: "s",
      stoneName: "s",
      kind: null,
      rolled: bonusOf({ maxHealthPoints: 100, spirit: 1 }),
    },
  ],
})
const wornHelm = makeItem({
  inventoryId: 2,
  name: "頭盔",
  category: "Head",
  bonus: bonusOf({ defense: 6, statusResistance: 15 }),
})
const supply = makeItem({
  inventoryId: 3,
  category: "Consumable",
  consumable: "Supply",
  quantity: 20,
})

// 後端 bonus：裝備本體＋精鍊＋魔石合計，補給欄不計
const wornBonus = bonusOf({
  attack: 10,
  defense: 6,
  maxHealthPoints: 100,
  spirit: 1,
  statusResistance: 15,
})
const inventory = makeInventory([], {
  bonus: wornBonus,
  jobDamage: warriorDamage,
  equipment: [
    { slot: "Weapon", quantity: 1, item: wornSword, active: true },
    { slot: "Head", quantity: 1, item: wornHelm, active: true },
    { slot: "Supply", quantity: 20, item: supply, active: true },
  ],
})

// 同一組資料的角色回應：力量 20、智力 9、敏捷 12、精神 8+1；物理傷害＝(20×1.2＋12×0.4)×(1＋10÷100)＝31.68 → 32，魔法沒有權重是 0；
// 預設權重沒有基本護甲，護甲只看裝備；戰鬥值＝有效能力×權重＋裝備：敏捷 12 → 12、精神 9 → 9、異常狀態抵抗再加頭盔 15；
// HP 上限＝基礎 412＋魔石 100，SP 上限＝基礎 97
const serverStats: CharacterStats = {
  strength: 20,
  intelligence: 9,
  agility: 12,
  spirit: 9,
  physicalDamage: 32,
  magicDamage: 0,
  physicalArmor: 6,
  magicArmor: 0,
  hit: 12,
  evasion: 12,
  physicalCritical: 12,
  magicCritical: 9,
  physicalCriticalResistance: 12,
  magicCriticalResistance: 9,
  magicResistance: 9,
  statusResistance: 24,
  maxHealthPoints: 412 + 100,
  maxManaPoints: 97,
}

describe("statsWith", () => {
  test("目前值等於角色回應的 stats", () => {
    expect(statsWith(base, inventory, null)).toEqual(serverStats)
  })

  // 規格 Example「swap preview」：(20×1.2＋10×0.4)×1.08＝30.24 → 30；換上後 (22×1.2＋10×0.4)×1.12＝34.048 → 34；
  // 命中 20×0.3＋10×0.7＝13 → 22×0.3＋7＝13.6 → 14；物理護甲 20×0.2＝4、22×0.2＝4.4 → 4 不變
  test("BagStats_SwapPreviewOfAWarrior", () => {
    const warrior = { ...base, baseStats: { ...baseStats, agility: 10 } }
    const plainWorn = makeItem({ inventoryId: 1, bonus: bonusOf({ attack: 8 }) })
    const plainInventory = makeInventory([], {
      bonus: bonusOf({ attack: 8 }),
      equipment: [{ slot: "Weapon", quantity: 1, item: plainWorn, active: true }],
      jobDamage: warriorDamage,
      combatWeights: warriorWeights,
    })
    const newSword = makeItem({ inventoryId: 5, bonus: bonusOf({ attack: 12, strength: 2 }) })

    const current = statsWith(warrior, plainInventory, null)
    const preview = statsWith(warrior, plainInventory, { equip: newSword })

    expect([current.physicalDamage, current.hit, current.physicalArmor]).toEqual([30, 13, 4])
    expect([preview.strength, preview.physicalDamage, preview.hit]).toEqual([22, 34, 14])
    expect(statChanges(current, preview)).toMatchObject({
      strength: "up",
      physicalDamage: "up",
      physicalArmor: "same",
      magicArmor: "same",
      hit: "up",
      evasion: "same",
    })
  })

  // 規格 combat-formulas「Strength does not raise magic damage」：物理、魔法各用自己的權重。
  // 智力 9×0.6＋精神 9×0.2＝7.2 → 7；力量 +10 只動物理
  test("BagStats_EachSideUsesItsOwnWeights", () => {
    const bothSides = makeInventory([], {
      ...inventory,
      jobDamage: {
        ...warriorDamage,
        magicWeights: { strength: 0, intelligence: 0.6, agility: 0, spirit: 0.2 },
      },
    })
    const ring = makeItem({
      inventoryId: 6,
      category: "Accessory",
      bonus: bonusOf({ strength: 10 }),
    })

    const current = statsWith(base, bothSides, null)
    const preview = statsWith(base, bothSides, { equip: ring })

    expect(current.magicDamage).toBe(7)
    expect(preview.magicDamage).toBe(7)
    expect(preview.physicalDamage).toBeGreaterThan(current.physicalDamage)
  })

  test("換上空欄位的裝備只加不減", () => {
    const boots = makeItem({ inventoryId: 6, category: "Foot", bonus: bonusOf({ defense: 4 }) })

    expect(statsWith(base, inventory, { equip: boots }).physicalArmor).toBe(
      serverStats.physicalArmor + 4,
    )
  })

  test("卸下後減掉那件的本體、精鍊與魔石", () => {
    const after = statsWith(base, inventory, { unequip: wornSword })

    // (20×1.2＋12×0.4)×1＝28.8 → 29
    expect(after.physicalDamage).toBe(29)
    expect(after.spirit).toBe(8)
    expect(after.maxHealthPoints).toBe(412)
  })

  // 規格 Example「armor preview」：基礎 HP 上限 900、基本物理護甲 4（力量 20×0.2）、沒穿身體裝備，鎧甲物理護甲 25、HP 上限 100
  test("BagStats_ArmorPreview", () => {
    const character = {
      baseStats,
      baseMaxHealthPoints: 900,
      baseMaxManaPoints: 80,
      jobId: "warrior",
    }
    const bare = makeInventory([], {
      bonus: zero,
      equipment: [],
      jobDamage: warriorDamage,
      combatWeights: warriorWeights,
    })
    const armor = makeItem({
      inventoryId: 7,
      category: "Body",
      bonus: bonusOf({ defense: 25, maxHealthPoints: 100 }),
    })

    const current = statsWith(character, bare, null)
    const preview = statsWith(character, bare, { equip: armor })

    expect(current.physicalArmor).toBe(4)
    expect(preview.physicalArmor).toBe(29)
    expect(preview.maxHealthPoints).toBe(1000)
    expect(statChanges(current, preview)).toMatchObject({
      physicalArmor: "up",
      maxHealthPoints: "up",
    })
  })

  // 規格 Example「rating preview」：敏捷、精神 10，沒穿裝備，戒指敏捷 +2、異常狀態抵抗 +25
  test("BagStats_RatingPreview", () => {
    const character = {
      baseStats: { strength: 10, intelligence: 10, agility: 10, spirit: 10 },
      baseMaxHealthPoints: 300,
      baseMaxManaPoints: 80,
      jobId: "warrior",
    }
    const bare = makeInventory([], { bonus: zero, equipment: [], jobDamage: warriorDamage })
    const ring = makeItem({
      inventoryId: 8,
      category: "Accessory",
      bonus: bonusOf({ agility: 2, statusResistance: 25 }),
    })

    const current = statsWith(character, bare, null)
    const preview = statsWith(character, bare, { equip: ring })

    expect(current).toMatchObject({ hit: 10, statusResistance: 10, magicResistance: 10 })
    expect(preview).toMatchObject({
      hit: 12,
      evasion: 12,
      physicalCritical: 12,
      physicalCriticalResistance: 12,
      statusResistance: 35,
      magicCritical: 10,
      magicCriticalResistance: 10,
      magicResistance: 10,
    })
  })

  // 同後端 BattleRatingsTests：加權和先修掉浮點誤差（12.3＋32.2＝44.49999999999999 → 45）；
  // 規格 Example「ratings with and without equipment」第三列：整個和進位一次是 15，不是每項各自進位的 16
  test.each([
    { strength: 41, agility: 46, hit: 45 },
    { strength: 15, agility: 15, hit: 15 },
  ])(
    "BagStats_WeightedHitRoundsTheExactSum 力量 $strength 敏捷 $agility",
    ({ strength, agility, hit }) => {
      const character = {
        baseStats: { strength, intelligence: 0, agility, spirit: 0 },
        baseMaxHealthPoints: 300,
        baseMaxManaPoints: 80,
        jobId: "warrior",
      }
      const bare = makeInventory([], {
        bonus: zero,
        equipment: [],
        jobDamage: warriorDamage,
        combatWeights: warriorWeights,
      })

      expect(statsWith(character, bare, null).hit).toBe(hit)
    },
  )

  // 規格 Example「job bonus in the preview」：力量 +10%、裸點力量 40、沒穿裝備；換上力量 +2 的劍
  test("BagStats_JobBonusInThePreview", () => {
    const character = { ...base, baseStats: { ...baseStats, strength: 40 } }
    const strengthened = makeInventory([], {
      bonus: zero,
      jobDamage: warriorDamage,
      jobBonuses: [{ target: "Strength", kind: "Percent", value: 10 }],
    })
    const sword = makeItem({ inventoryId: 9, bonus: bonusOf({ strength: 2 }) })

    const current = statsWith(character, strengthened, null)
    const preview = statsWith(character, strengthened, { equip: sword })

    expect([current.strength, preview.strength]).toEqual([44, 46])
  })

  // 規格 Scenario「Preview shows the loss from an item that would become inactive」：
  // 裸點敏捷 48，戒指敏捷 +5，靴子物理護甲 20、需求敏捷 50；卸下戒指後靴子也失效
  test("BagStats_UnequipPreviewMakesTheBootsInactive", () => {
    const character = { ...base, baseStats: { ...baseStats, agility: 48 } }
    const ring = makeItem({
      inventoryId: 21,
      category: "Accessory",
      bonus: bonusOf({ agility: 5 }),
    })
    const boots = makeItem({
      inventoryId: 22,
      category: "Foot",
      bonus: bonusOf({ defense: 20 }),
      requires: { strength: 0, intelligence: 0, agility: 50, spirit: 0 },
    })
    const wearing = makeInventory([], {
      bonus: bonusOf({ agility: 5, defense: 20 }),
      jobDamage: warriorDamage,
      equipment: [
        { slot: "Accessory", quantity: 1, item: ring, active: true },
        { slot: "Foot", quantity: 1, item: boots, active: true },
      ],
    })

    const current = statsWith(character, wearing, null)
    const preview = statsWith(character, wearing, { unequip: ring })

    expect([preview.agility, preview.physicalArmor]).toEqual([48, 0])
    expect(statChanges(current, preview)).toMatchObject({ agility: "down", physicalArmor: "down" })
  })

  // 規格 Example「力量 +10% 帶動傷害和戰鬥值」，與後端 DerivedStats_StatPercentFlowsIntoDamageAndRatings 同一組輸入：
  // 力量 40、敏捷 20，劍物理攻擊 30、力量 +2；補正力量 +10%、迴避 +10%
  test("BagStats_StatPercentFlowsIntoDamageAndRatings", () => {
    const character = {
      ...base,
      baseStats: { strength: 40, intelligence: 12, agility: 20, spirit: 15 },
    }
    const adjusted = makeInventory([], {
      bonus: bonusOf({ strength: 2, attack: 30 }),
      jobDamage: warriorDamage,
      jobBonuses: [
        { target: "Strength", kind: "Percent", value: 10 },
        { target: "Evasion", kind: "Percent", value: 10 },
      ],
    })

    const stats = statsWith(character, adjusted, null)

    expect([stats.strength, stats.physicalDamage, stats.hit, stats.evasion]).toEqual([
      46, 82, 20, 22,
    ])
  })

  // 規格 Example「rounding, flat values and the floor」，與後端 DerivedStatsTests 同一組輸入：
  // 敏捷 20（迴避 20）、精神 15；預設權重沒有基本護甲，護甲來自裝備
  test.each([
    ["PhysicalArmor", "Percent", 10, { defense: 25 }, "physicalArmor", 28],
    ["Spirit", "Percent", -10, {}, "spirit", 14],
    ["Evasion", "Flat", 30, {}, "evasion", 50],
    ["MagicArmor", "Flat", -20, { magicDefense: 12 }, "magicArmor", -8],
    ["PhysicalArmor", "Percent", 20, {}, "physicalArmor", 0],
    ["PhysicalArmor", "Percent", 10, { defense: -250 }, "physicalArmor", -225],
    ["PhysicalArmor", "Percent", -10, { defense: -250 }, "physicalArmor", -275],
  ] as const)("BagStats_JobBonus %s %s %d", (target, kind, value, equipment, stat, expected) => {
    const character = {
      ...base,
      baseStats: { strength: 40, intelligence: 12, agility: 20, spirit: 15 },
    }
    const adjusted = makeInventory([], {
      bonus: bonusOf(equipment),
      jobDamage: warriorDamage,
      jobBonuses: [{ target, kind, value }],
    })

    expect(statsWith(character, adjusted, null)[stat]).toBe(expected)
  })

  // 規格 job-bonuses Example「flat values are added before the summed percent」，同後端 JobBonusRules：
  // 力量 42＝裸點 40＋劍 2、物理護甲 25 來自裝備、迴避 20＝敏捷 20×1、精神 12＝15＋裝備 −3
  const sword: Partial<StatBonus> = { strength: 2 }
  test.each<[string, Partial<StatBonus>, JobBonus[], JobBonus[], keyof CharacterStats, number]>([
    ["strength", sword, [percent("Strength", 10)], [flat("Strength", 30)], "strength", 79],
    [
      "strength",
      sword,
      [percent("Strength", 10)],
      [flat("Strength", 30), percent("Strength", 5)],
      "strength",
      83,
    ],
    ["strength", sword, [], [flat("Strength", 30)], "strength", 72],
    ["strength", sword, [percent("Strength", 10)], [], "strength", 46],
    [
      "physical armor",
      { defense: 25 },
      [percent("PhysicalArmor", 10)],
      Array.from({ length: 5 }, () => percent("PhysicalArmor", 2)),
      "physicalArmor",
      30,
    ],
    ["evasion", {}, [flat("Evasion", 30)], [flat("Evasion", 10)], "evasion", 60],
    ["spirit", { spirit: -3 }, [percent("Spirit", -10)], [flat("Spirit", -20)], "spirit", 0],
  ])(
    "BagStats_ProficiencyLevelBonus %s",
    (_, equipment, jobBonuses, proficiencyLevelBonuses, stat, expected) => {
      const character = {
        ...base,
        baseStats: { strength: 40, intelligence: 12, agility: 20, spirit: 15 },
      }
      const adjusted = makeInventory([], {
        bonus: bonusOf(equipment),
        jobDamage: warriorDamage,
        jobBonuses,
        proficiencyLevelBonuses,
      })

      expect(statsWith(character, adjusted, null)[stat]).toBe(expected)
    },
  )

  // 同一張表：沒有補正時負護甲照舊；精神 12（裝備精神 −3）、Flat −20 → 0
  test("BagStats_NegativeArmorWithoutBonusStays", () => {
    const character = {
      ...base,
      baseStats: { strength: 40, intelligence: 12, agility: 20, spirit: 15 },
    }
    const cursed = makeInventory([], {
      bonus: bonusOf({ defense: -250 }),
      jobDamage: warriorDamage,
    })

    expect(statsWith(character, cursed, null).physicalArmor).toBe(-250)
  })

  test("BagStats_StatBelowZeroIsZero", () => {
    const character = {
      ...base,
      baseStats: { strength: 40, intelligence: 12, agility: 20, spirit: 15 },
    }
    const heavy = makeInventory([], {
      bonus: bonusOf({ spirit: -3 }),
      jobDamage: warriorDamage,
      jobBonuses: [{ target: "Spirit", kind: "Flat", value: -20 }],
    })

    expect(statsWith(character, heavy, null).spirit).toBe(0)
  })

  // 規格「An adjusted base stat or battle rating below 0 SHALL be 0」：沒有那一項補正也一樣，同後端
  test("BagStats_StatBelowZeroWithoutBonusIsZero", () => {
    const character = {
      ...base,
      baseStats: { strength: 40, intelligence: 12, agility: 20, spirit: 15 },
    }
    const heavy = makeInventory([], {
      bonus: bonusOf({ agility: -10000, spirit: -10000, defense: -7 }),
      jobDamage: warriorDamage,
      jobBonuses: [{ target: "Intelligence", kind: "Flat", value: 3 }],
    })

    const stats = statsWith(character, heavy, null)
    expect([stats.agility, stats.spirit, stats.hit, stats.physicalArmor]).toEqual([0, 0, 0, -7])
  })

  test("補給與非裝備不預覽", () => {
    expect(statsWith(base, inventory, { unequip: supply })).toEqual(serverStats)
    expect(statsWith(base, inventory, { equip: supply })).toEqual(serverStats)
  })
})

describe("statChanges", () => {
  test("變多 up、變少 down、不變 same", () => {
    const after = { ...serverStats, strength: 22, physicalArmor: 2 }

    const changes = statChanges(serverStats, after)

    expect(changes.strength).toBe("up")
    expect(changes.physicalArmor).toBe("down")
    expect(changes.physicalDamage).toBe("same")
  })
})

// 能力面板的分頁記號：能力頁＝四項能力＋HP、SP 上限，戰鬥頁＝其他
describe("tabMarks", () => {
  test("各頁有變多、變少的值時分別記下", () => {
    const after = { ...serverStats, agility: 14, physicalArmor: 2, magicResistance: 100 }

    expect(tabMarks(statChanges(serverStats, after))).toEqual({
      abilities: { up: true, down: false },
      combat: { up: true, down: true },
    })
  })

  test("沒有預覽時兩頁都沒有記號", () => {
    expect(tabMarks(null)).toEqual({
      abilities: { up: false, down: false },
      combat: { up: false, down: false },
    })
  })
})
