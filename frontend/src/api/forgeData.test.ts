import { expect, test } from "vitest"
import { ForgeResultVo, RecipeVo } from "../game/forge"
import { makeInventory, makeItem } from "../test/fixtures"
import {
  ForgeResultConverter,
  RecipeConverter,
  RefineStonesConverter,
  StoneRecipesConverter,
  SynthesisConverter,
  UnsocketConverter,
} from "./forgeData"
import { ParseError } from "./parse"
import { asApiDto } from "../test/apiDto"

const asDto = asApiDto

const inventory = makeInventory([makeItem({ inventoryId: 7, refineLevel: 3 })])
const inventoryDto = asDto(inventory)

const parseFailure = (convert: () => unknown) => {
  try {
    convert()
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error("沒有丟出 ParseError")
}

test("ForgeResultConverter_ConvertsTheWholeResponse", () => {
  const result = ForgeResultConverter.toVo({ success: true, inventory: inventoryDto })

  expect(result).toBeInstanceOf(ForgeResultVo)
  expect(result.success).toBe(true)
  expect(result.inventory).toEqual(inventory)
})

// 規格 Missing field in an embedded inventory names its path
test("ForgeResultConverter_MissingCapacityInTheInventoryNamesThePath", () => {
  const dto = asDto(inventoryDto)
  delete (dto.bag as Record<string, unknown>[])[0].capacity

  expect(
    parseFailure(() => ForgeResultConverter.toVo({ success: true, inventory: dto })).path,
  ).toBe("forge.inventory.bag[0].capacity")
})

test("ForgeResultConverter_IgnoresUnknownFields", () => {
  expect(
    ForgeResultConverter.toVo({ success: false, inventory: inventoryDto, sparks: 3 }),
  ).not.toHaveProperty("sparks")
})

test("UnsocketConverter_ConvertsTheWholeResponse", () => {
  const result = UnsocketConverter.toVo({ success: true, recovered: true, inventory: inventoryDto })

  expect([result.success, result.recovered]).toEqual([true, true])
  expect(result.inventory).toEqual(inventory)
})

test("UnsocketConverter_MissingRecoveredNamesThePath", () => {
  expect(
    parseFailure(() => UnsocketConverter.toVo({ success: true, inventory: inventoryDto })).path,
  ).toBe("unsocket.recovered")
})

test("UnsocketConverter_IgnoresUnknownFields", () => {
  expect(
    UnsocketConverter.toVo({ success: true, recovered: false, inventory: inventoryDto, dust: 1 }),
  ).not.toHaveProperty("dust")
})

const forest = {
  placeId: 2,
  placeName: "黑松林",
  areaId: "central",
  subPlace: 3,
  recommendedMinimum: 18,
}
const sources = {
  drops: [{ ...forest, placeId: 1, placeName: "平原", subPlace: null }, forest],
  shop: { level: 6, price: 64_348 },
  honour: { exchangeId: "honour-3" },
  recipeId: "recipe-7",
  recipeIds: ["recipe-7", "recipe-8"],
  boxes: [
    { itemId: "box-1", name: "精鍊寶盒", honour: { exchangeId: "honour-9" } },
    { itemId: "box-2", name: "舊寶盒", honour: null },
  ],
}
const sword = makeItem({ holes: 1, refineMax: 3 })
const result = {
  bonus: sword.bonus,
  requires: sword.requires,
  holes: 1,
  refineMax: 3,
  stone: null,
  refine: null,
}

const recipeDto = {
  id: "iron-ingot",
  resultItemId: "item-iron-ingot",
  resultName: "鐵錠",
  resultCategory: "Material" as const,
  resultQuantity: 1,
  materials: [{ itemId: "iron-ore", name: "鐵礦", quantity: 3, sources }],
  result,
  successRate: 80,
  costPerAttempt: 100,
  requiredMission: { id: "smith-1", title: "鐵匠的請託", completed: false },
}

test("RecipeConverter_ConvertsTheWholeResponse", () => {
  const recipe = RecipeConverter.toVo({ ...recipeDto, result: asDto(result) })

  expect(recipe).toBeInstanceOf(RecipeVo)
  expect(recipe).toEqual(RecipeVo.create(recipeDto))
})

test("RecipeConverter_MissingMaterialQuantityNamesThePath", () => {
  const dto = {
    ...recipeDto,
    result: asDto(result),
    materials: [{ itemId: "iron-ore", name: "鐵礦" }],
  }

  expect(parseFailure(() => RecipeConverter.toVo(dto, "recipes[1]")).path).toBe(
    "recipes[1].materials[0].quantity",
  )
})

test("RecipeConverter_IgnoresUnknownFields", () => {
  expect(
    RecipeConverter.toVo({ ...recipeDto, result: asDto(result), hidden: true }),
  ).not.toHaveProperty("hidden")
})

test("RecipeConverter_KeepsAMissingShopHonourAndRecipeAsNull", () => {
  const none = {
    drops: [],
    shop: null,
    honour: null,
    recipeId: null,
    recipeIds: [],
    boxes: [],
  }

  const recipe = RecipeConverter.toVo({
    ...recipeDto,
    result: asDto(result),
    materials: [{ itemId: "relic", name: "遺物", quantity: 1, sources: none }],
  })

  expect(recipe.materials[0].sources).toEqual(none)
})

test("RecipeConverter_CarriesTheRefineRangesOfAStoneResult", () => {
  const refine = {
    level: 2,
    kind: 7,
    refineRanges: [{ stat: "physicalAttack", minimum: 6, maximum: 7 }],
  }

  const recipe = RecipeConverter.toVo({ ...recipeDto, result: { ...asDto(result), refine } })

  expect(recipe.result.refine).toEqual({
    level: 2,
    kind: 7,
    refineRanges: [{ stat: "attack", minimum: 6, maximum: 7 }],
  })
})

test("StoneRecipesConverter_ConvertsEveryRecipeAndNamesThePath", () => {
  const dto = { ...recipeDto, result: asDto(result) }

  expect(StoneRecipesConverter.toVo({ recipes: [dto] })).toEqual([RecipeVo.create(recipeDto)])
  expect(
    parseFailure(() => StoneRecipesConverter.toVo({ recipes: [{ ...dto, id: 1 }] })).path,
  ).toBe("stoneRecipes.recipes[0].id")
})

test("RefineStonesConverter_ConvertsEveryStone", () => {
  const stone = {
    itemId: "item-1884",
    name: "白精鍊石LV1",
    level: 1,
    kind: 1,
    drops: [forest],
    sources,
  }

  const stones = RefineStonesConverter.toVo({
    stones: [{ ...stone, refineRanges: [{ stat: "physicalAttack", minimum: 1, maximum: 2 }] }],
  })

  expect(stones).toEqual([{ ...stone, refineRanges: [{ stat: "attack", minimum: 1, maximum: 2 }] }])
})

test("SynthesisConverter_ConvertsTheWholeResponse", () => {
  const result = SynthesisConverter.toVo({
    successes: 4,
    attempts: 5,
    cost: 500,
    inventory: inventoryDto,
  })

  expect([result.successes, result.attempts, result.cost]).toEqual([4, 5, 500])
  expect(result.inventory).toEqual(inventory)
})

test("SynthesisConverter_MissingCostNamesThePath", () => {
  expect(
    parseFailure(() =>
      SynthesisConverter.toVo({ successes: 4, attempts: 5, inventory: inventoryDto }),
    ).path,
  ).toBe("synthesis.cost")
})

test("SynthesisConverter_IgnoresUnknownFields", () => {
  expect(
    SynthesisConverter.toVo({
      successes: 0,
      attempts: 1,
      cost: 100,
      inventory: inventoryDto,
      x: 1,
    }),
  ).not.toHaveProperty("x")
})
