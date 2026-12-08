import type { ItemDto } from "./ItemConverter"

export const itemDto = (overrides: Partial<ItemDto> = {}): ItemDto => ({
  id: "item-2",
  name: "木刀",
  category: "Weapon",
  price: 6,
  shopLevel: 1,
  shopSellable: true,
  bound: false,
  ...overrides,
})

export const stats = (
  overrides: Partial<NonNullable<ItemDto["bonus"]>> = {},
): NonNullable<ItemDto["bonus"]> => ({
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  physicalAttack: 0,
  magicAttack: 0,
  physicalArmor: 0,
  magicArmor: 0,
  maxHealthPoints: 0,
  armorPenetration: 0,
  hit: 0,
  evasion: 0,
  physicalCritical: 0,
  magicCritical: 0,
  physicalCriticalResistance: 0,
  magicCriticalResistance: 0,
  magicResistance: 0,
  statusResistance: 0,
  ...overrides,
})

export const items: ItemDto[] = [
  itemDto({ bonus: stats({ physicalAttack: 15 }), holes: 1, refineMax: 3 }),
  itemDto({
    id: "item-3",
    name: "鐵劍",
    shopLevel: 2,
    bonus: stats({ physicalAttack: 30 }),
    holes: 2,
    refineMax: 3,
  }),
  itemDto({
    id: "item-10",
    name: "布衣",
    category: "Body",
    bonus: stats({ physicalArmor: 5 }),
    holes: 1,
    refineMax: 3,
  }),
  itemDto({
    id: "item-223",
    name: "回復劑",
    category: "Consumable",
    consumableKind: "Supply",
    supplyHitPoints: 50,
  }),
  itemDto({ id: "item-600", name: "鐵礦", category: "Material" }),
  itemDto({ id: "item-1500", name: "護身符", category: "Accessory", bonus: stats({ agility: 2 }) }),
]
