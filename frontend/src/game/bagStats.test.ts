import { describe, expect, test } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import { statChanges, statsWith, tabMarks } from "./bagStats"
import type { BaseStats, CharacterStats } from "./character"
import type { JobDamage, StatBonus } from "./inventory"

const zero = makeItem().refineBonus
const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })

const baseStats: BaseStats = {
  strength: 20,
  intelligence: 9,
  agility: 12,
  spirit: 8,
}

const base = { baseStats, baseMaxHealthPoints: 412, baseMaxManaPoints: 97 }

// 測試戰士：力量 1.2＋敏捷 0.4，只打物理
const warriorDamage: JobDamage = {
  weights: { strength: 1.2, intelligence: 0, agility: 0.4, spirit: 0 },
  physicalMultiplier: 1,
  magicMultiplier: 0,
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
    { slot: "Weapon", quantity: 1, item: wornSword },
    { slot: "Head", quantity: 1, item: wornHelm },
    { slot: "Supply", quantity: 20, item: supply },
  ],
})

// 同一組資料的角色回應：力量 20、智力 9、敏捷 12、精神 8+1；物理傷害＝(20×1.2＋12×0.4)×(1＋10÷100)＝31.68 → 32，魔法加乘 0 是 0；
// 護甲只看裝備；戰鬥值＝有效能力×10＋裝備：敏捷 12 → 120、精神 9 → 90、異常狀態抵抗再加頭盔 15；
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
  hit: 120,
  evasion: 120,
  physicalCritical: 120,
  magicCritical: 90,
  physicalCriticalResistance: 120,
  magicCriticalResistance: 90,
  magicResistance: 90,
  statusResistance: 105,
  maxHealthPoints: 412 + 100,
  maxManaPoints: 97,
}

describe("statsWith", () => {
  test("目前值等於角色回應的 stats", () => {
    expect(statsWith(base, inventory, null)).toEqual(serverStats)
  })

  // 規格 Example「swap preview」：(20×1.2＋10×0.4)×1.08＝30.24 → 30；換上後 (22×1.2＋10×0.4)×1.12＝34.048 → 34
  test("BagStats_SwapPreviewOfAWarrior", () => {
    const warrior = { ...base, baseStats: { ...baseStats, agility: 10 } }
    const plainWorn = makeItem({ inventoryId: 1, bonus: bonusOf({ attack: 8 }) })
    const plainInventory = makeInventory([], {
      bonus: bonusOf({ attack: 8 }),
      equipment: [{ slot: "Weapon", quantity: 1, item: plainWorn }],
      jobDamage: warriorDamage,
    })
    const newSword = makeItem({ inventoryId: 5, bonus: bonusOf({ attack: 12, strength: 2 }) })

    const current = statsWith(warrior, plainInventory, null)
    const preview = statsWith(warrior, plainInventory, { equip: newSword })

    expect(current.physicalDamage).toBe(30)
    expect(preview.strength).toBe(22)
    expect(preview.physicalDamage).toBe(34)
    expect(statChanges(current, preview)).toMatchObject({
      strength: "up",
      physicalDamage: "up",
      physicalArmor: "same",
      magicArmor: "same",
      hit: "same",
      evasion: "same",
    })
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

  // 規格 Example「armor preview」：基礎 HP 上限 900、沒穿身體裝備，鎧甲物理護甲 25、HP 上限 100
  test("BagStats_ArmorPreview", () => {
    const character = { baseStats, baseMaxHealthPoints: 900, baseMaxManaPoints: 80 }
    const bare = makeInventory([], { bonus: zero, equipment: [], jobDamage: warriorDamage })
    const armor = makeItem({
      inventoryId: 7,
      category: "Body",
      bonus: bonusOf({ defense: 25, maxHealthPoints: 100 }),
    })

    const current = statsWith(character, bare, null)
    const preview = statsWith(character, bare, { equip: armor })

    expect(preview.physicalArmor).toBe(25)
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
    }
    const bare = makeInventory([], { bonus: zero, equipment: [], jobDamage: warriorDamage })
    const ring = makeItem({
      inventoryId: 8,
      category: "Accessory",
      bonus: bonusOf({ agility: 2, statusResistance: 25 }),
    })

    const current = statsWith(character, bare, null)
    const preview = statsWith(character, bare, { equip: ring })

    expect(current).toMatchObject({ hit: 100, statusResistance: 100, magicResistance: 100 })
    expect(preview).toMatchObject({
      hit: 120,
      evasion: 120,
      physicalCritical: 120,
      physicalCriticalResistance: 120,
      statusResistance: 125,
      magicCritical: 100,
      magicCriticalResistance: 100,
      magicResistance: 100,
    })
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
