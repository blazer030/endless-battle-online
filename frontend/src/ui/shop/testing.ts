import { vi } from "vitest"
import type { InventoryItem, StatBonus } from "../../game/inventory"
import { makeCharacter, makeInventory, makeItem } from "../../test/fixtures"
import type { ShopScreenApi } from "./ShopScreen"

const zero = makeItem().refineBonus
export const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })

// 示範角色：錢 52,300、裸點力量 48（同 ShopFit）
export const buyer = makeCharacter({
  name: "收尾者",
  money: 52_300,
  baseStats: {
    strength: 48,
    intelligence: 12,
    life: 14,
    vitality: 18,
    agility: 30,
    charisma: 10,
    faith: 8,
  },
})

export const goods = (overrides: Partial<InventoryItem>): InventoryItem =>
  makeItem({ inventoryId: 0, ...overrides })

export const ironSword = goods({
  itemId: "item-10",
  name: "鐵劍",
  bonus: bonusOf({ attack: 50 }),
  requires: { strength: 30, intelligence: 0, agility: 0, charisma: 0 },
  holes: 1,
  price: 1200,
  contentOrder: 10,
})
export const heavyBlade = goods({
  itemId: "item-250",
  name: "末日之劍",
  bonus: bonusOf({ attack: 2800 }),
  requires: { strength: 470, intelligence: 0, agility: 0, charisma: 0 },
  price: 54_760,
  contentOrder: 250,
})
export const leatherCap = goods({
  itemId: "item-102",
  name: "皮帽",
  category: "Head",
  bonus: bonusOf({ defense: 6 }),
  price: 300,
  contentOrder: 102,
})
export const potion = goods({
  itemId: "item-224",
  name: "300HP回復劑",
  category: "Consumable",
  consumable: "Supply",
  bonus: zero,
  refineMax: 0,
  supplyHealthPoints: 300,
  price: 14,
  contentOrder: 218,
})
export const ore = goods({
  itemId: "item-657",
  name: "鐵礦",
  category: "Material",
  bonus: zero,
  refineMax: 0,
  price: 40,
  contentOrder: 600,
})

// 身上穿著物攻 +37 的劍
export const wornBlade = makeItem({
  inventoryId: 5,
  itemId: "item-9",
  name: "短劍",
  bonus: bonusOf({ attack: 37 }),
})

export const wearing = () =>
  makeInventory([], { equipment: [{ slot: "Weapon", quantity: 1, item: wornBlade }] })

export const createShopApi = (overrides: Partial<ShopScreenApi> = {}): ShopScreenApi => ({
  getMyCharacter: vi.fn().mockResolvedValue(buyer),
  getInventory: vi.fn().mockResolvedValue(wearing()),
  getShopGoods: vi.fn().mockResolvedValue([ironSword, leatherCap, potion, ore]),
  buy: vi.fn().mockResolvedValue(wearing()),
  ...overrides,
})

// 翻書動畫的替身：open／close／turn 掛著，finish() 才播完
export const fakeMenuBook = () => {
  const pending: (() => void)[] = []
  const play = () => new Promise<void>((resolve) => pending.push(resolve))
  const book = { open: vi.fn(play), close: vi.fn(play), turn: vi.fn(play), dispose: vi.fn() }
  return {
    book,
    create: vi.fn(async () => book),
    finish: () => pending.shift()?.(),
  }
}
