import {
  combatWeightKeys,
  consumableKinds,
  equipmentSlotIds,
  InventoryVo,
  itemCategoryIds,
  ItemUseVo,
  type BagCategory,
  type CombatWeights,
  type EquipmentRequirement,
  type EquippedItem,
  type HatchedPet,
  type InventoryItem,
  type ItemElixir,
  type ItemStone,
  type JobDamage,
  type ObtainedItem,
  type RefineRange,
  type RefineStat,
  type Socket,
  type StatBonus,
  type WeaponSkill,
} from "../game/inventory"
import { buffKinds } from "../game/buffs"
import { monsterRarities } from "../game/infoMonsters"
import { petPersonalities } from "../game/pets"
import { jobBonusKinds, jobBonusTargets, type JobBonus } from "../game/jobBonus"
import { AdventureOfflineConverter, LevelUpReportConverter } from "./adventureData"
import { toBaseStats } from "./characterData"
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
    agility: stat("agility"),
    spirit: stat("spirit"),
    // 畫面還用舊的顯示欄位
    attack: stat("physicalAttack"),
    magicAttack: stat("magicAttack"),
    defense: stat("physicalArmor"),
    magicDefense: stat("magicArmor"),
    maxHealthPoints: stat("maxHealthPoints"),
    armorPenetration: stat("armorPenetration"),
    hit: stat("hit"),
    evasion: stat("evasion"),
    physicalCritical: stat("physicalCritical"),
    magicCritical: stat("magicCritical"),
    physicalCriticalResistance: stat("physicalCriticalResistance"),
    magicCriticalResistance: stat("magicCriticalResistance"),
    magicResistance: stat("magicResistance"),
    statusResistance: stat("statusResistance"),
  }
}

export const toRequirement = (value: unknown, path: string): EquipmentRequirement => {
  const dto = parseObject(value, path)
  return {
    strength: parseNumber(dto.strength, `${path}.strength`),
    intelligence: parseNumber(dto.intelligence, `${path}.intelligence`),
    agility: parseNumber(dto.agility, `${path}.agility`),
    spirit: parseNumber(dto.spirit, `${path}.spirit`),
  }
}

const toSocket = (value: unknown, path: string): Socket => {
  const dto = parseObject(value, path)
  return {
    hole: parseNumber(dto.hole, `${path}.hole`),
    stoneId: parseString(dto.stoneId, `${path}.stoneId`),
    stoneName: parseString(dto.stoneName, `${path}.stoneName`),
    kind: parseNullableString(dto.kind, `${path}.kind`),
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

export const toElixir = (value: unknown, path: string): ItemElixir | null => {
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

export const toStone = (value: unknown, path: string): ItemStone | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    kind: parseNullableString(dto.kind, `${path}.kind`),
    random: parseBoolean(dto.random, `${path}.random`),
    fixed: toStatBonus(dto.fixed, `${path}.fixed`),
    minimum: toNullableStatBonus(dto.minimum, `${path}.minimum`),
    maximum: toNullableStatBonus(dto.maximum, `${path}.maximum`),
  }
}

// API 的能力名對應到畫面的顯示欄位
const refineStatNames = {
  physicalAttack: "attack",
  magicAttack: "magicAttack",
  physicalArmor: "defense",
  magicArmor: "magicDefense",
  armorPenetration: "armorPenetration",
  maxHealthPoints: "maxHealthPoints",
  strength: "strength",
  intelligence: "intelligence",
  agility: "agility",
  spirit: "spirit",
  hit: "hit",
  evasion: "evasion",
  physicalCritical: "physicalCritical",
  magicCritical: "magicCritical",
  physicalCriticalResistance: "physicalCriticalResistance",
  magicCriticalResistance: "magicCriticalResistance",
  magicResistance: "magicResistance",
  statusResistance: "statusResistance",
} as const satisfies Record<string, RefineStat>

const apiRefineStats = Object.keys(refineStatNames) as (keyof typeof refineStatNames)[]

const toRefineRange = (value: unknown, path: string): RefineRange => {
  const dto = parseObject(value, path)
  return {
    stat: refineStatNames[parseOneOf(dto.stat, apiRefineStats, `${path}.stat`)],
    minimum: parseNumber(dto.minimum, `${path}.minimum`),
    maximum: parseNumber(dto.maximum, `${path}.maximum`),
  }
}

export const toRefineRanges = (value: unknown, path: string): RefineRange[] =>
  parseArray(value, path, toRefineRange)

export const toInventoryItem = (value: unknown, path: string): InventoryItem => {
  const dto = parseObject(value, path)
  return {
    inventoryId: parseNumber(dto.inventoryId, `${path}.inventoryId`),
    locked: parseBoolean(dto.locked, `${path}.locked`),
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
    refineRanges: toRefineRanges(dto.refineRanges, `${path}.refineRanges`),
    eggPlaceName: parseNullableString(dto.eggPlaceName, `${path}.eggPlaceName`),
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
    item: toInventoryItem(dto.item, `${path}.item`),
    active: parseBoolean(dto.active, `${path}.active`),
  }
}

// 職業補正；背包回應的 jobBonuses、proficiencyLevelBonuses 與職業清單的 bonuses 共用
export const toJobBonus = (value: unknown, path: string): JobBonus => {
  const dto = parseObject(value, path)
  return {
    target: parseOneOf(dto.target, jobBonusTargets, `${path}.target`),
    kind: parseOneOf(dto.kind, jobBonusKinds, `${path}.kind`),
    value: parseNumber(dto.value, `${path}.value`),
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
      jobDamage: toJobDamage(dto.jobDamage, `${path}.jobDamage`),
      combatWeights: toCombatWeights(dto.combatWeights, `${path}.combatWeights`),
      jobBonuses: parseArray(dto.jobBonuses, `${path}.jobBonuses`, toJobBonus),
      proficiencyLevelBonuses: parseArray(
        dto.proficiencyLevelBonuses,
        `${path}.proficiencyLevelBonuses`,
        toJobBonus,
      ),
    })
  },
}

export const toCombatWeights = (value: unknown, path: string): CombatWeights => {
  const dto = parseObject(value, path)
  return Object.fromEntries(
    combatWeightKeys.map((key) => [key, toBaseStats(dto[key], `${path}.${key}`)]),
  ) as CombatWeights
}

export const toJobDamage = (value: unknown, path: string): JobDamage => {
  const dto = parseObject(value, path)
  return {
    physicalWeights: toBaseStats(dto.physicalWeights, `${path}.physicalWeights`),
    magicWeights: toBaseStats(dto.magicWeights, `${path}.magicWeights`),
  }
}

const zeroBonus: StatBonus = {
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  attack: 0,
  magicAttack: 0,
  defense: 0,
  magicDefense: 0,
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
}

// 商店商品不在背包裡：背包編號 0、數量 1，沒有精鍊、魔石與附加資訊
export const ShopGoodsConverter = {
  toVo(value: unknown, path = "shopGoods"): InventoryItem {
    const dto = parseObject(value, path)
    return {
      inventoryId: 0,
      locked: false,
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
      eggPlaceName: null,
    }
  },
}

const toObtainedItem = (value: unknown, path: string): ObtainedItem => {
  const dto = parseObject(value, path)
  return {
    itemId: parseString(dto.itemId, `${path}.itemId`),
    name: parseString(dto.name, `${path}.name`),
    category: parseOneOf(dto.category, itemCategoryIds, `${path}.category`),
    quantity: parseNumber(dto.quantity, `${path}.quantity`),
  }
}

const toHatchedPet = (value: unknown, path: string): HatchedPet => {
  const dto = parseObject(value, path)
  return {
    monsterId: parseString(dto.monsterId, `${path}.monsterId`),
    name: parseString(dto.name, `${path}.name`),
    level: parseNumber(dto.level, `${path}.level`),
    personality: parseOneOf(dto.personality, petPersonalities, `${path}.personality`),
    rarity: parseOneOf(dto.rarity, monsterRarities, `${path}.rarity`),
  }
}

export const ItemUseConverter = {
  toVo(value: unknown, path = "itemUse"): ItemUseVo {
    const dto = parseObject(value, path)
    return ItemUseVo.create({
      inventory: InventoryConverter.toVo(dto.inventory, `${path}.inventory`),
      obtained: parseArray(dto.obtained, `${path}.obtained`, toObtainedItem),
      hatchedPet:
        dto.hatchedPet === null ? null : toHatchedPet(dto.hatchedPet, `${path}.hatchedPet`),
      buff: dto.buff === null ? null : BuffConverter.toVo(dto.buff, `${path}.buff`),
      offline:
        dto.offline === null
          ? null
          : AdventureOfflineConverter.toVo(dto.offline, `${path}.offline`),
      levelUp: LevelUpReportConverter.toVo(dto.levelUp, `${path}.levelUp`),
    })
  },
}
