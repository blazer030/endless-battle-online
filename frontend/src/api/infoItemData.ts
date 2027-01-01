import type {
  InfoItem,
  InfoItemSources,
  InfoItemsVo,
  InfoWeaponSkill,
  ItemAmount,
} from "../game/infoItems"
import { consumableKinds, itemCategoryIds } from "../game/inventory"
import { toElixir, toRefineRanges, toRequirement, toStatBonus, toStone } from "./inventoryData"
import {
  ParseError,
  parseArray,
  parseBoolean,
  parseNullableNumber,
  parseNullableString,
  parseNumber,
  parseObject,
  parseOneOf,
  parseString,
} from "./parse"
import { toDetailRow } from "./skillData"

const toAmount = (value: unknown, path: string): ItemAmount => {
  const dto = parseObject(value, path)
  return {
    itemId: parseString(dto.itemId, `${path}.itemId`),
    quantity: parseNumber(dto.quantity, `${path}.quantity`),
  }
}

const toShop = (value: unknown, path: string): InfoItemSources["shop"] => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    level: parseNumber(dto.level, `${path}.level`),
    price: parseNumber(dto.price, `${path}.price`),
  }
}

const toSources = (value: unknown, path: string): InfoItemSources => {
  const dto = parseObject(value, path)
  return {
    shop: toShop(dto.shop, `${path}.shop`),
    monsterDrops: parseArray(dto.monsterDrops, `${path}.monsterDrops`, (item, itemPath) => {
      const drop = parseObject(item, itemPath)
      return {
        monsterId: parseString(drop.monsterId, `${itemPath}.monsterId`),
        monsterName: parseString(drop.monsterName, `${itemPath}.monsterName`),
        placeName: parseString(drop.placeName, `${itemPath}.placeName`),
        denominator: parseNumber(drop.denominator, `${itemPath}.denominator`),
        stars:
          drop.stars === null ? null : parseArray(drop.stars, `${itemPath}.stars`, parseNumber),
      }
    }),
    placeDrops: parseArray(dto.placeDrops, `${path}.placeDrops`, (item, itemPath) => {
      const drop = parseObject(item, itemPath)
      return {
        placeName: parseString(drop.placeName, `${itemPath}.placeName`),
        areaId: parseString(drop.areaId, `${itemPath}.areaId`),
        areaName: parseString(drop.areaName, `${itemPath}.areaName`),
        denominator: parseNumber(drop.denominator, `${itemPath}.denominator`),
      }
    }),
    recipes: parseArray(dto.recipes, `${path}.recipes`, (item, itemPath) => {
      const recipe = parseObject(item, itemPath)
      return {
        id: parseString(recipe.id, `${itemPath}.id`),
        resultQuantity: parseNumber(recipe.resultQuantity, `${itemPath}.resultQuantity`),
        successRate: parseNumber(recipe.successRate, `${itemPath}.successRate`),
        cost: parseNumber(recipe.cost, `${itemPath}.cost`),
        materials: parseArray(recipe.materials, `${itemPath}.materials`, toAmount),
        requiredMissionTitle: parseNullableString(
          recipe.requiredMissionTitle,
          `${itemPath}.requiredMissionTitle`,
        ),
      }
    }),
    honour: parseArray(dto.honour, `${path}.honour`, (item, itemPath) => {
      const exchange = parseObject(item, itemPath)
      return {
        quantity: parseNumber(exchange.quantity, `${itemPath}.quantity`),
        cost: parseArray(exchange.cost, `${itemPath}.cost`, toAmount),
      }
    }),
    boxes: parseArray(dto.boxes, `${path}.boxes`, parseString),
    unreleasedDrop: parseBoolean(dto.unreleasedDrop, `${path}.unreleasedDrop`),
  }
}

const toWeaponSkill = (value: unknown, path: string): InfoWeaponSkill | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    name: parseString(dto.name, `${path}.name`),
    level: parseNumber(dto.level, `${path}.level`),
    rate: parseNumber(dto.rate, `${path}.rate`),
    rows: parseArray(dto.rows, `${path}.rows`, toDetailRow),
  }
}

const toItem = (value: unknown, path: string): InfoItem => {
  const dto = parseObject(value, path)
  return {
    id: parseString(dto.id, `${path}.id`),
    name: parseString(dto.name, `${path}.name`),
    category: parseOneOf(dto.category, itemCategoryIds, `${path}.category`),
    sellPrice: parseNullableNumber(dto.sellPrice, `${path}.sellPrice`),
    bonus: toStatBonus(dto.bonus, `${path}.bonus`),
    requires: toRequirement(dto.requires, `${path}.requires`),
    holes: parseNumber(dto.holes, `${path}.holes`),
    refineMax: parseNumber(dto.refineMax, `${path}.refineMax`),
    supplyHealthPoints: parseNumber(dto.supplyHealthPoints, `${path}.supplyHealthPoints`),
    supplyManaPoints: parseNumber(dto.supplyManaPoints, `${path}.supplyManaPoints`),
    consumable: parseOneOf(dto.consumable, consumableKinds, `${path}.consumable`),
    amount: parseNumber(dto.amount, `${path}.amount`),
    elixir: toElixir(dto.elixir, `${path}.elixir`),
    stone: toStone(dto.stone, `${path}.stone`),
    refineRanges: toRefineRanges(dto.refineRanges, `${path}.refineRanges`),
    eggPlaceName: parseNullableString(dto.eggPlaceName, `${path}.eggPlaceName`),
    weaponSkill: toWeaponSkill(dto.weaponSkill, `${path}.weaponSkill`),
    sources: toSources(dto.sources, `${path}.sources`),
    usedIn: parseArray(dto.usedIn, `${path}.usedIn`, parseString),
  }
}

const mentionedIds = ({ sources: { recipes, honour, boxes }, usedIn }: InfoItem) => [
  ...recipes.flatMap(({ materials }) => materials.map(({ itemId }) => itemId)),
  ...honour.flatMap(({ cost }) => cost.map(({ itemId }) => itemId)),
  ...boxes,
  ...usedIn,
]

export const InfoItemsConverter = {
  toVo(value: unknown, path: string): InfoItemsVo {
    const itemsPath = `${path}.items`
    const items = parseArray(parseObject(value, path).items, itemsPath, toItem)
    // 名稱與圖都從同一份清單查
    const ids = new Set(items.map(({ id }) => id))
    items.forEach((item, index) => {
      if (mentionedIds(item).some((id) => !ids.has(id)))
        throw new ParseError(`${itemsPath}[${index}]`, "提到的道具都在 items 裡")
    })
    return items
  },
}
