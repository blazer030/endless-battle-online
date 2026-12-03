import {
  consumableKinds,
  equipmentSlotIds,
  InventoryVo,
  itemCategoryIds,
  ItemUseVo,
  refineStats,
  ShopItemVo,
  type BagCategory,
  type EquipmentRequirement,
  type EquippedItem,
  type InventoryItem,
  type ItemElixir,
  type ItemKey,
  type ItemStone,
  type RefineRange,
  type Socket,
  type StatBonus,
  type WeaponSkill,
} from "../game/inventory"
import { buffKinds } from "../game/buffs"
import { BuffConverter } from "./lodgingData"
import {
  parseArray,
  parseBoolean,
  parseNullableNumber,
  parseNullableString,
  parseNumber,
  parseObject,
  parseOneOf,
  parseString,
} from "./parse"

export const toStatBonus = (value: unknown, path: string): StatBonus => {
  const dto = parseObject(value, path)
  const stat = (key: string) => parseNumber(dto[key], `${path}.${key}`)
  return {
    strength: stat("strength"),
    intelligence: stat("intelligence"),
    life: stat("life"),
    vitality: stat("vitality"),
    agility: stat("agility"),
    charisma: stat("charisma"),
    faith: stat("faith"),
    attack: stat("attack"),
    magicAttack: stat("magicAttack"),
    defense: stat("defense"),
    magicDefense: stat("magicDefense"),
    maxHealthPoints: stat("maxHealthPoints"),
  }
}

const toRequirement = (value: unknown, path: string): EquipmentRequirement => {
  const dto = parseObject(value, path)
  return {
    strength: parseNumber(dto.strength, `${path}.strength`),
    intelligence: parseNumber(dto.intelligence, `${path}.intelligence`),
    agility: parseNumber(dto.agility, `${path}.agility`),
    charisma: parseNumber(dto.charisma, `${path}.charisma`),
  }
}

const toSocket = (value: unknown, path: string): Socket => {
  const dto = parseObject(value, path)
  return {
    hole: parseNumber(dto.hole, `${path}.hole`),
    stoneId: parseString(dto.stoneId, `${path}.stoneId`),
    stoneName: parseString(dto.stoneName, `${path}.stoneName`),
    rolled: toStatBonus(dto.rolled, `${path}.rolled`),
  }
}

const toWeaponSkill = (value: unknown, path: string): WeaponSkill | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    skillId: parseString(dto.skillId, `${path}.skillId`),
    name: parseString(dto.name, `${path}.name`),
    level: parseNumber(dto.level, `${path}.level`),
    rate: parseNumber(dto.rate, `${path}.rate`),
  }
}

const toElixir = (value: unknown, path: string): ItemElixir | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    kind: parseOneOf(dto.kind, buffKinds, `${path}.kind`),
    multiplier: parseNumber(dto.multiplier, `${path}.multiplier`),
    seconds: parseNumber(dto.seconds, `${path}.seconds`),
  }
}

const toNullableStatBonus = (value: unknown, path: string): StatBonus | null =>
  value === null ? null : toStatBonus(value, path)

const toStone = (value: unknown, path: string): ItemStone | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    random: parseBoolean(dto.random, `${path}.random`),
    fixed: toStatBonus(dto.fixed, `${path}.fixed`),
    minimum: toNullableStatBonus(dto.minimum, `${path}.minimum`),
    maximum: toNullableStatBonus(dto.maximum, `${path}.maximum`),
  }
}

const toRefineRange = (value: unknown, path: string): RefineRange => {
  const dto = parseObject(value, path)
  return {
    stat: parseOneOf(dto.stat, refineStats, `${path}.stat`),
    minimum: parseNumber(dto.minimum, `${path}.minimum`),
    maximum: parseNumber(dto.maximum, `${path}.maximum`),
  }
}

const toKey = (value: unknown, path: string): ItemKey | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    placeName: parseString(dto.placeName, `${path}.placeName`),
    seconds: parseNumber(dto.seconds, `${path}.seconds`),
  }
}

export const toInventoryItem = (value: unknown, path: string): InventoryItem => {
  const dto = parseObject(value, path)
  return {
    inventoryId: parseNumber(dto.inventoryId, `${path}.inventoryId`),
    itemId: parseString(dto.itemId, `${path}.itemId`),
    name: parseString(dto.name, `${path}.name`),
    category: parseOneOf(dto.category, itemCategoryIds, `${path}.category`),
    consumable: parseOneOf(dto.consumable, consumableKinds, `${path}.consumable`),
    quantity: parseNumber(dto.quantity, `${path}.quantity`),
    bonus: toStatBonus(dto.bonus, `${path}.bonus`),
    requires: toRequirement(dto.requires, `${path}.requires`),
    jobId: parseNullableString(dto.jobId, `${path}.jobId`),
    supplyHealthPoints: parseNumber(dto.supplyHealthPoints, `${path}.supplyHealthPoints`),
    supplyManaPoints: parseNumber(dto.supplyManaPoints, `${path}.supplyManaPoints`),
    amount: parseNumber(dto.amount, `${path}.amount`),
    refineLevel: parseNumber(dto.refineLevel, `${path}.refineLevel`),
    refineMax: parseNumber(dto.refineMax, `${path}.refineMax`),
    refineBonus: toStatBonus(dto.refineBonus, `${path}.refineBonus`),
    holes: parseNumber(dto.holes, `${path}.holes`),
    sockets: parseArray(dto.sockets, `${path}.sockets`, toSocket),
    price: parseNumber(dto.price, `${path}.price`),
    bound: parseBoolean(dto.bound, `${path}.bound`),
    refineStoneLevel: parseNullableNumber(dto.refineStoneLevel, `${path}.refineStoneLevel`),
    enhanced: parseBoolean(dto.enhanced, `${path}.enhanced`),
    weaponSkill: toWeaponSkill(dto.weaponSkill, `${path}.weaponSkill`),
    contentOrder: parseNumber(dto.contentOrder, `${path}.contentOrder`),
    elixir: toElixir(dto.elixir, `${path}.elixir`),
    stone: toStone(dto.stone, `${path}.stone`),
    refineRanges: parseArray(dto.refineRanges, `${path}.refineRanges`, toRefineRange),
    key: toKey(dto.key, `${path}.key`),
  }
}

const toBagCategory = (value: unknown, path: string): BagCategory => {
  const dto = parseObject(value, path)
  return {
    category: parseOneOf(dto.category, itemCategoryIds, `${path}.category`),
    capacity: parseNumber(dto.capacity, `${path}.capacity`),
    items: parseArray(dto.items, `${path}.items`, toInventoryItem),
  }
}

const toEquippedItem = (value: unknown, path: string): EquippedItem => {
  const dto = parseObject(value, path)
  return {
    slot: parseOneOf(dto.slot, equipmentSlotIds, `${path}.slot`),
    quantity: parseNumber(dto.quantity, `${path}.quantity`),
    item: toInventoryItem(dto.item, `${path}.item`),
  }
}

// 其他回應裡的 inventory 也用這個轉換，路徑接在外層之後（例如 forge.inventory）
export const InventoryConverter = {
  toVo(value: unknown, path = "inventory"): InventoryVo {
    const dto = parseObject(value, path)
    return InventoryVo.create({
      bag: parseArray(dto.bag, `${path}.bag`, toBagCategory),
      equipment: parseArray(dto.equipment, `${path}.equipment`, toEquippedItem),
      bonus: toStatBonus(dto.bonus, `${path}.bonus`),
    })
  },
}

export const ShopItemConverter = {
  toVo(value: unknown, path = "shop"): ShopItemVo {
    const dto = parseObject(value, path)
    return ShopItemVo.create({
      id: parseString(dto.id, `${path}.id`),
      name: parseString(dto.name, `${path}.name`),
      category: parseOneOf(dto.category, itemCategoryIds, `${path}.category`),
      price: parseNumber(dto.price, `${path}.price`),
      bonus: toStatBonus(dto.bonus, `${path}.bonus`),
      requires: toRequirement(dto.requires, `${path}.requires`),
      holes: parseNumber(dto.holes, `${path}.holes`),
      refineMax: parseNumber(dto.refineMax, `${path}.refineMax`),
    })
  },
}

const zeroBonus: StatBonus = {
  strength: 0,
  intelligence: 0,
  life: 0,
  vitality: 0,
  agility: 0,
  charisma: 0,
  faith: 0,
  attack: 0,
  magicAttack: 0,
  defense: 0,
  magicDefense: 0,
  maxHealthPoints: 0,
}

// 商店商品不在背包裡：背包編號 0、數量 1，沒有精鍊、魔石與附加資訊
export const ShopGoodsConverter = {
  toVo(value: unknown, path = "shopGoods"): InventoryItem {
    const dto = parseObject(value, path)
    return {
      inventoryId: 0,
      itemId: parseString(dto.itemId, `${path}.itemId`),
      name: parseString(dto.name, `${path}.name`),
      category: parseOneOf(dto.category, itemCategoryIds, `${path}.category`),
      consumable: parseOneOf(dto.consumable, consumableKinds, `${path}.consumable`),
      quantity: 1,
      bonus: toStatBonus(dto.bonus, `${path}.bonus`),
      requires: toRequirement(dto.requires, `${path}.requires`),
      jobId: null,
      supplyHealthPoints: parseNumber(dto.supplyHealthPoints, `${path}.supplyHealthPoints`),
      supplyManaPoints: parseNumber(dto.supplyManaPoints, `${path}.supplyManaPoints`),
      amount: parseNumber(dto.amount, `${path}.amount`),
      refineLevel: 0,
      refineMax: parseNumber(dto.refineMax, `${path}.refineMax`),
      refineBonus: zeroBonus,
      holes: parseNumber(dto.holes, `${path}.holes`),
      sockets: [],
      price: parseNumber(dto.price, `${path}.price`),
      bound: false,
      refineStoneLevel: null,
      enhanced: false,
      weaponSkill: null,
      contentOrder: parseNumber(dto.contentOrder, `${path}.contentOrder`),
      elixir: null,
      stone: null,
      refineRanges: [],
      key: null,
    }
  },
}

export const ItemUseConverter = {
  toVo(value: unknown, path = "itemUse"): ItemUseVo {
    const dto = parseObject(value, path)
    return ItemUseVo.create({
      inventory: InventoryConverter.toVo(dto.inventory, `${path}.inventory`),
      obtained: parseArray(dto.obtained, `${path}.obtained`, parseString),
      petName: parseNullableString(dto.petName, `${path}.petName`),
      skillPoints: parseNumber(dto.skillPoints, `${path}.skillPoints`),
      levelsGained: parseNumber(dto.levelsGained, `${path}.levelsGained`),
      buff: dto.buff === null ? null : BuffConverter.toVo(dto.buff, `${path}.buff`),
    })
  },
}
