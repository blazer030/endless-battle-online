import { describe, expect, test } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import { statChanges, statsWith } from "./bagStats"
import type { BaseStats, CharacterStats } from "./character"
import type { StatBonus } from "./inventory"

const zero = makeItem().refineBonus
const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })

const baseStats: BaseStats = {
  strength: 20,
  intelligence: 9,
  agility: 12,
  spirit: 8,
}

const base = { baseStats, baseMaxHealthPoints: 412, baseMaxManaPoints: 97 }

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
  bonus: bonusOf({ defense: 6 }),
})
const supply = makeItem({
  inventoryId: 3,
  category: "Consumable",
  consumable: "Supply",
  quantity: 20,
})

// 後端 bonus：裝備本體＋精鍊＋魔石合計，補給欄不計
const wornBonus = bonusOf({ attack: 10, defense: 6, maxHealthPoints: 100, spirit: 1 })
const inventory = makeInventory([], {
  bonus: wornBonus,
  equipment: [
    { slot: "Weapon", quantity: 1, item: wornSword },
    { slot: "Head", quantity: 1, item: wornHelm },
    { slot: "Supply", quantity: 20, item: supply },
  ],
})

// 同一組資料的角色回應：力量 20、智力 9、敏捷 12、精神 8+1；物防、魔防只看裝備，HP 上限＝基礎 412＋魔石 100，SP 上限＝基礎 97
const serverStats: CharacterStats = {
  strength: 20,
  intelligence: 9,
  agility: 12,
  spirit: 9,
  physicalDamage: 30,
  magicDamage: 9,
  physicalArmor: 6,
  magicArmor: 0,
  hit: 12,
  evasion: 12,
  maxHealthPoints: 412 + 100,
  maxManaPoints: 97,
}

describe("statsWith", () => {
  test("目前值等於角色回應的 stats", () => {
    expect(statsWith(base, inventory, null)).toEqual(serverStats)
  })

  test("swap preview：力量 20、舊劍物攻 8、新劍物攻 12 力量 2", () => {
    const plainBase = { ...base, baseStats: { ...baseStats } }
    const plainWorn = makeItem({ inventoryId: 1, bonus: bonusOf({ attack: 8 }) })
    const plainInventory = makeInventory([], {
      bonus: bonusOf({ attack: 8 }),
      equipment: [{ slot: "Weapon", quantity: 1, item: plainWorn }],
    })
    const newSword = makeItem({ inventoryId: 5, bonus: bonusOf({ attack: 12, strength: 2 }) })

    const current = statsWith(plainBase, plainInventory, null)
    const preview = statsWith(plainBase, plainInventory, { equip: newSword })

    expect(current.physicalDamage).toBe(28)
    expect(preview.strength).toBe(22)
    expect(preview.physicalDamage).toBe(34)
    expect(preview.physicalArmor).toBe(current.physicalArmor)
  })

  test("換上空欄位的裝備只加不減", () => {
    const boots = makeItem({ inventoryId: 6, category: "Foot", bonus: bonusOf({ defense: 4 }) })

    expect(statsWith(base, inventory, { equip: boots }).physicalArmor).toBe(
      serverStats.physicalArmor + 4,
    )
  })

  test("卸下後減掉那件的本體、精鍊與魔石", () => {
    const after = statsWith(base, inventory, { unequip: wornSword })

    expect(after.physicalDamage).toBe(20)
    expect(after.spirit).toBe(8)
    expect(after.maxHealthPoints).toBe(412)
  })

  // 規格 Example「armor preview」
  test("armor preview：基礎 HP 上限 900、沒穿身體裝備，鎧甲物防 25、HP 上限 100", () => {
    const character = { baseStats, baseMaxHealthPoints: 900, baseMaxManaPoints: 80 }
    const bare = makeInventory([], { bonus: zero, equipment: [] })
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
