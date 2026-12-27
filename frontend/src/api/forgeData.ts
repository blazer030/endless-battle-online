import { itemCategoryIds } from "../game/inventory"
import {
  ForgeResultVo,
  MergeCrossVo,
  RecipeVo,
  SynthesisVo,
  UnsocketVo,
  type BoxSource,
  type DropPlace,
  type ItemSources,
  type ObtainedItemVo,
  type RecipeMaterial,
  type RecipeRequiredMission,
  type RecipeResult,
  type RefineStoneSource,
} from "../game/forge"
import {
  InventoryConverter,
  toRefineRanges,
  toRequirement,
  toStatBonus,
  toStone,
} from "./inventoryData"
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

export const ForgeResultConverter = {
  toVo(value: unknown, path = "forge"): ForgeResultVo {
    const dto = parseObject(value, path)
    return ForgeResultVo.create({
      success: parseBoolean(dto.success, `${path}.success`),
      inventory: InventoryConverter.toVo(dto.inventory, `${path}.inventory`),
    })
  },
}

export const UnsocketConverter = {
  toVo(value: unknown, path = "unsocket"): UnsocketVo {
    const dto = parseObject(value, path)
    return UnsocketVo.create({
      success: parseBoolean(dto.success, `${path}.success`),
      recovered: parseBoolean(dto.recovered, `${path}.recovered`),
      inventory: InventoryConverter.toVo(dto.inventory, `${path}.inventory`),
    })
  },
}

const toObtained = (value: unknown, path: string): ObtainedItemVo => {
  const dto = parseObject(value, path)
  return {
    itemId: parseString(dto.itemId, `${path}.itemId`),
    name: parseString(dto.name, `${path}.name`),
    quantity: parseNumber(dto.quantity, `${path}.quantity`),
  }
}

export const MergeCrossConverter = {
  toVo(value: unknown, path = "mergeCross"): MergeCrossVo {
    const dto = parseObject(value, path)
    return MergeCrossVo.create({
      obtained: parseArray(dto.obtained, `${path}.obtained`, toObtained),
      inventory: InventoryConverter.toVo(dto.inventory, `${path}.inventory`),
    })
  },
}

const toDropPlace = (value: unknown, path: string): DropPlace => {
  const dto = parseObject(value, path)
  return {
    placeId: parseNumber(dto.placeId, `${path}.placeId`),
    placeName: parseString(dto.placeName, `${path}.placeName`),
    areaId: parseString(dto.areaId, `${path}.areaId`),
    subPlace: parseNullableNumber(dto.subPlace, `${path}.subPlace`),
    recommendedMinimum: parseNumber(dto.recommendedMinimum, `${path}.recommendedMinimum`),
  }
}

const toShopSource = (value: unknown, path: string): ItemSources["shop"] => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    level: parseNumber(dto.level, `${path}.level`),
    price: parseNumber(dto.price, `${path}.price`),
  }
}

const toHonourSource = (value: unknown, path: string): ItemSources["honour"] => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return { exchangeId: parseString(dto.exchangeId, `${path}.exchangeId`) }
}

const toBoxSource = (value: unknown, path: string): BoxSource => {
  const dto = parseObject(value, path)
  return {
    itemId: parseString(dto.itemId, `${path}.itemId`),
    name: parseString(dto.name, `${path}.name`),
    honour: toHonourSource(dto.honour, `${path}.honour`),
  }
}

const toSources = (value: unknown, path: string): ItemSources => {
  const dto = parseObject(value, path)
  return {
    drops: parseArray(dto.drops, `${path}.drops`, toDropPlace),
    shop: toShopSource(dto.shop, `${path}.shop`),
    honour: toHonourSource(dto.honour, `${path}.honour`),
    recipeId: parseNullableString(dto.recipeId, `${path}.recipeId`),
    recipeIds: parseArray(dto.recipeIds, `${path}.recipeIds`, parseString),
    boxes: parseArray(dto.boxes, `${path}.boxes`, toBoxSource),
  }
}

const toRecipeRefine = (value: unknown, path: string): RecipeResult["refine"] => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    level: parseNumber(dto.level, `${path}.level`),
    kind: parseNumber(dto.kind, `${path}.kind`),
    refineRanges: toRefineRanges(dto.refineRanges, `${path}.refineRanges`),
  }
}

const toRecipeResult = (value: unknown, path: string): RecipeResult => {
  const dto = parseObject(value, path)
  return {
    bonus: toStatBonus(dto.bonus, `${path}.bonus`),
    requires: toRequirement(dto.requires, `${path}.requires`),
    holes: parseNumber(dto.holes, `${path}.holes`),
    refineMax: parseNumber(dto.refineMax, `${path}.refineMax`),
    stone: toStone(dto.stone, `${path}.stone`),
    refine: toRecipeRefine(dto.refine, `${path}.refine`),
  }
}

const toMaterial = (value: unknown, path: string): RecipeMaterial => {
  const dto = parseObject(value, path)
  return {
    itemId: parseString(dto.itemId, `${path}.itemId`),
    name: parseString(dto.name, `${path}.name`),
    quantity: parseNumber(dto.quantity, `${path}.quantity`),
    sources: toSources(dto.sources, `${path}.sources`),
  }
}

const toRequiredMission = (value: unknown, path: string): RecipeRequiredMission | null => {
  if (value === null) return null
  const dto = parseObject(value, path)
  return {
    id: parseString(dto.id, `${path}.id`),
    title: parseString(dto.title, `${path}.title`),
    completed: parseBoolean(dto.completed, `${path}.completed`),
  }
}

export const RecipeConverter = {
  toVo(value: unknown, path = "recipes"): RecipeVo {
    const dto = parseObject(value, path)
    return RecipeVo.create({
      id: parseString(dto.id, `${path}.id`),
      resultItemId: parseString(dto.resultItemId, `${path}.resultItemId`),
      resultName: parseString(dto.resultName, `${path}.resultName`),
      resultCategory: parseOneOf(dto.resultCategory, itemCategoryIds, `${path}.resultCategory`),
      resultQuantity: parseNumber(dto.resultQuantity, `${path}.resultQuantity`),
      materials: parseArray(dto.materials, `${path}.materials`, toMaterial),
      result: toRecipeResult(dto.result, `${path}.result`),
      successRate: parseNumber(dto.successRate, `${path}.successRate`),
      costPerAttempt: parseNumber(dto.costPerAttempt, `${path}.costPerAttempt`),
      requiredMission: toRequiredMission(dto.requiredMission, `${path}.requiredMission`),
    })
  },
}

export const StoneRecipesConverter = {
  toVo(value: unknown, path = "stoneRecipes"): RecipeVo[] {
    const dto = parseObject(value, path)
    return parseArray(dto.recipes, `${path}.recipes`, RecipeConverter.toVo)
  },
}

const toRefineStoneSource = (value: unknown, path: string): RefineStoneSource => {
  const dto = parseObject(value, path)
  return {
    itemId: parseString(dto.itemId, `${path}.itemId`),
    name: parseString(dto.name, `${path}.name`),
    level: parseNumber(dto.level, `${path}.level`),
    kind: parseNumber(dto.kind, `${path}.kind`),
    refineRanges: toRefineRanges(dto.refineRanges, `${path}.refineRanges`),
    drops: parseArray(dto.drops, `${path}.drops`, toDropPlace),
    sources: toSources(dto.sources, `${path}.sources`),
  }
}

export const RefineStonesConverter = {
  toVo(value: unknown, path = "refineStones"): RefineStoneSource[] {
    const dto = parseObject(value, path)
    return parseArray(dto.stones, `${path}.stones`, toRefineStoneSource)
  },
}

export const SynthesisConverter = {
  toVo(value: unknown, path = "synthesis"): SynthesisVo {
    const dto = parseObject(value, path)
    return SynthesisVo.create({
      successes: parseNumber(dto.successes, `${path}.successes`),
      attempts: parseNumber(dto.attempts, `${path}.attempts`),
      cost: parseNumber(dto.cost, `${path}.cost`),
      inventory: InventoryConverter.toVo(dto.inventory, `${path}.inventory`),
    })
  },
}
