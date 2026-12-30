import { vi } from "vitest"
import {
  ItemUseVo,
  type InventoryItem,
  type InventoryVo,
  type StatBonus,
} from "../../game/inventory"
import { makeCharacter, makeInventory, makeItem } from "../../test/fixtures"
import type { BagScreenApi } from "./BagScreen"

export const makeBagItem = makeItem
const zero = makeItem().refineBonus
export const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })

// 裸點力量 20、基礎上限 400／76 的戰士；stats 是背包回應 bonus（物理攻擊 8）照測試戰士的傷害設定算出來的同一組值：
// 物理傷害 (20×1.2＋12×0.4)×1.08＝31.104 → 31，不打魔法；沒穿防具、預設權重沒有基本護甲，護甲 0；戰鬥值＝敏捷或精神×1
export const fighter = makeCharacter({
  name: "收尾者",
  money: 128_400,
  baseStats: {
    strength: 20,
    intelligence: 9,
    agility: 12,
    spirit: 9,
  },
  baseMaxHealthPoints: 400,
  baseMaxManaPoints: 76,
  stats: {
    strength: 20,
    intelligence: 9,
    agility: 12,
    spirit: 9,
    physicalDamage: 31,
    magicDamage: 0,
    physicalArmor: 0,
    magicArmor: 0,
    hit: 12,
    evasion: 12,
    physicalCritical: 12,
    magicCritical: 9,
    physicalCriticalResistance: 12,
    magicCriticalResistance: 9,
    magicResistance: 9,
    statusResistance: 9,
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
    equipment: [{ slot: "Weapon", item: wornSword, active: true }],
    ...overrides,
  })

export const demoBag = () => bagWith([steelSword, smallSupply, ironOre])

export const createBagApi = (overrides: Partial<BagScreenApi> = {}): BagScreenApi => ({
  getInventory: vi.fn().mockResolvedValue(demoBag()),
  getMyCharacter: vi.fn().mockResolvedValue(fighter),
  getJobs: vi.fn().mockResolvedValue([]),
  equip: vi.fn(),
  unequip: vi.fn(),
  useItem: vi.fn(),
  sell: vi.fn(),
  sellBatch: vi.fn(),
  setEquipmentLocked: vi.fn(),
  expandBag: vi.fn(),
  ...overrides,
})

export const usedResult = (
  inventory: InventoryVo,
  values: Partial<Parameters<typeof ItemUseVo.create>[0]> = {},
) =>
  ItemUseVo.create({
    inventory,
    obtained: [],
    hatchedPet: null,
    buff: null,
    levelUp: null,
    offline: null,
    ...values,
  })
