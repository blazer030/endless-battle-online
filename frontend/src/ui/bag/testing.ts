import { vi } from "vitest"
import type { InventoryItem, InventoryVo, StatBonus } from "../../game/inventory"
import { makeCharacter, makeInventory, makeItem } from "../../test/fixtures"
import type { BagScreenApi } from "./BagScreen"

export const makeBagItem = makeItem
const zero = makeItem().refineBonus
export const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })

// 裸點力量 20、基礎上限 400／76 的戰士；stats 是背包回應 bonus（物攻 8）算出來的同一組值（沒穿防具，物防、魔防 0）
export const fighter = makeCharacter({
  name: "收尾者",
  money: 128_400,
  baseStats: {
    strength: 20,
    intelligence: 9,
    life: 14,
    vitality: 18,
    agility: 12,
    charisma: 9,
    faith: 8,
  },
  baseMaxHealthPoints: 400,
  baseMaxManaPoints: 76,
  stats: {
    strength: 20,
    intelligence: 9,
    life: 14,
    vitality: 18,
    agility: 12,
    charisma: 9,
    faith: 8,
    attack: 28,
    magicAttack: 9,
    defense: 0,
    magicDefense: 0,
    maxHealthPoints: 400,
    maxManaPoints: 76,
  },
})

export const wornSword = makeItem({
  inventoryId: 1,
  itemId: "iron-sword",
  name: "鐵劍",
  contentOrder: 10,
  bonus: bonusOf({ attack: 8 }),
  refineLevel: 2,
})
export const steelSword = makeItem({
  inventoryId: 2,
  itemId: "steel-sword",
  name: "鋼劍",
  contentOrder: 11,
  bonus: bonusOf({ attack: 12, strength: 2 }),
})
export const smallSupply = makeItem({
  inventoryId: 3,
  itemId: "small-supply",
  name: "小補給藥劑",
  category: "Consumable",
  consumable: "Supply",
  quantity: 30,
  contentOrder: 40,
  supplyHealthPoints: 50,
  supplyManaPoints: 25,
  price: 20,
})
export const ironOre = makeItem({
  inventoryId: 4,
  itemId: "iron-ore",
  name: "鐵礦石",
  category: "Material",
  quantity: 12,
  contentOrder: 60,
})

export const bagWith = (items: InventoryItem[], overrides: Partial<InventoryVo> = {}) =>
  makeInventory(items, {
    bonus: bonusOf({ attack: 8 }),
    equipment: [{ slot: "Weapon", quantity: 1, item: wornSword }],
    ...overrides,
  })

export const demoBag = () => bagWith([steelSword, smallSupply, ironOre])

export const createBagApi = (overrides: Partial<BagScreenApi> = {}): BagScreenApi => ({
  getInventory: vi.fn().mockResolvedValue(demoBag()),
  getMyCharacter: vi.fn().mockResolvedValue(fighter),
  equip: vi.fn(),
  unequip: vi.fn(),
  useItem: vi.fn(),
  sell: vi.fn(),
  expandBag: vi.fn(),
  ...overrides,
})
