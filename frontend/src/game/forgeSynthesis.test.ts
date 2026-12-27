import { describe, expect, it } from "vitest"
import {
  emptyBonus,
  makeCharacter,
  makeInventory,
  makeItem,
  noSources,
  plainResult,
} from "../test/fixtures"
import { RecipeVo } from "./forge"
import type { ForgeData } from "./forgePlaces"
import { lowestMakeableLevel, recipePage, recipeRow, recipesInTab } from "./forgeSynthesis"
import type { ItemCategory } from "./inventory"

const recipe = (
  id: string,
  overrides: Partial<Parameters<typeof RecipeVo.create>[0]> = {},
  category: ItemCategory = "Weapon",
) =>
  RecipeVo.create({
    id,
    resultItemId: `${id}-result`,
    resultName: `${id} 成品`,
    resultCategory: category,
    resultQuantity: 1,
    materials: [{ itemId: "ore", name: "鐵礦", quantity: 3, sources: noSources }],
    result: plainResult,
    successRate: 70,
    costPerAttempt: 1000,
    requiredMission: null,
    ...overrides,
  })
const stone = (itemId: string, name: string, quantity: number) =>
  makeItem({ inventoryId: 50, itemId, name, category: "RefineStone", quantity })
const ore = (quantity: number) =>
  makeItem({ inventoryId: 60, itemId: "ore", name: "鐵礦", category: "Material", quantity })
const stoneRecipe = (id: string, level: number, materials: [string, string, number][]) =>
  recipe(
    id,
    {
      materials: materials.map(([itemId, name, quantity]) => ({
        itemId,
        name,
        quantity,
        sources: noSources,
      })),
      result: {
        ...plainResult,
        refine: { level, kind: 1, refineRanges: [{ stat: "spirit", minimum: 6, maximum: 7 }] },
      },
      successRate: 100,
      costPerAttempt: 0,
    },
    "RefineStone",
  )
const white2 = stoneRecipe("stone-merge-white-2", 2, [["white-1", "白精鍊石LV1", 2]])
const sun1 = stoneRecipe("stone-combine-sun-1", 1, [
  ["white-1", "白精鍊石LV1", 1],
  ["yellow-1", "黃精鍊石LV1", 1],
])
const sun2 = stoneRecipe("stone-combine-sun-2", 2, [
  ["white-2", "白精鍊石LV2", 1],
  ["yellow-2", "黃精鍊石LV2", 1],
])
const dataWith = (items = [ore(9)], money = 2500, overrides: Partial<ForgeData> = {}) => ({
  character: makeCharacter({
    money,
    jobId: "warrior",
    baseStats: { strength: 12, intelligence: 1, agility: 20, spirit: 1 },
  }),
  inventory: makeInventory(items),
  recipes: [],
  stoneRecipes: [sun1, white2, sun2],
  refineStones: [],
  ...overrides,
})

describe("recipeRow", () => {
  it("材料寫「持有/需要」，可以做幾次取材料與金錢較少的", () => {
    expect(recipeRow(recipe("a"), dataWith())).toMatchObject({
      name: "a 成品",
      side: "70%",
      low: false,
      makeable: "可以做 2",
      lockText: null,
      materials: [{ name: "鐵礦", amount: "9/3", short: false }],
    })
  })

  it("不收錢的配方不看金錢", () => {
    const data = dataWith([stone("white-1", "白精鍊石LV1", 5)], 0)

    expect(recipeRow(white2, data).makeable).toBe("可以做 2")
  })

  it("缺材料的標出來、不寫可以做幾次；成功率低於 50% 是警示", () => {
    const row = recipeRow(recipe("a", { successRate: 49 }), dataWith([]))

    expect(row).toMatchObject({
      low: true,
      makeable: null,
      materials: [{ name: "鐵礦", amount: "0/3", short: true }],
    })
  })

  it("同一種材料寫兩條時用加總判斷", () => {
    const material = { itemId: "ore", name: "鐵礦", quantity: 2, sources: noSources }
    const row = recipeRow(recipe("a", { materials: [material, material] }), dataWith([ore(3)]))

    expect(row.makeable).toBeNull()
    expect(row.materials.map(({ short }) => short)).toEqual([true, true])
  })

  it("沒完成任務的寫任務名、不寫可以做幾次", () => {
    const requiredMission = { id: "m", title: "玉鋼之力", completed: false }

    expect(recipeRow(recipe("a", { requiredMission }), dataWith())).toMatchObject({
      lockText: "需完成「玉鋼之力」",
      makeable: null,
    })
  })

  it("成品不只一個時標 ×q，精鍊石寫能力範圍", () => {
    expect(recipeRow(recipe("a", { resultQuantity: 3 }), dataWith()).name).toBe("a 成品 ×3")
    expect(recipeRow(white2, dataWith()).tags).toMatchObject([{ name: "精神" }])
  })

  it("用幾種精鍊石合成時材料寫短名，只用一種時照原名", () => {
    expect(recipeRow(sun2, dataWith()).materials.map(({ name }) => name)).toEqual(["白", "黃"])
    expect(recipeRow(white2, dataWith()).materials.map(({ name }) => name)).toEqual(["白精鍊石LV1"])
  })
})

describe("精鍊石分類", () => {
  it("只列那一級的精鍊石配方，照 API 的順序", () => {
    expect(recipesInTab(dataWith(), "refineStone", 2)).toEqual([white2, sun2])
  })

  it("其他分類照成品分類", () => {
    const armor = recipe("a", {}, "Hand")
    const data = dataWith([], 0, { recipes: [recipe("b"), armor] })

    expect(recipesInTab(data, "armor", 1)).toEqual([armor])
  })

  it("停在做得出來的最低一級，都做不出來停 Lv 1", () => {
    expect(lowestMakeableLevel(dataWith([stone("white-1", "白精鍊石LV1", 2)]))).toBe(2)
    expect(lowestMakeableLevel(dataWith([]))).toBe(1)
  })
})

describe("recipePage", () => {
  it("裝備寫能力、孔、精鍊上限與需要，沒達到的標出來", () => {
    const result = {
      bonus: { ...emptyBonus, attack: 21, hit: -3 },
      requires: { strength: 19, intelligence: 0, agility: 8, spirit: 0 },
      holes: 1,
      refineMax: 3,
      stone: null,
      refine: null,
    }

    const page = recipePage(recipe("a", { result }), dataWith())

    expect(page.tags).toEqual([
      { kind: "stat", name: "物理攻擊", value: "+21", negative: false },
      { kind: "stat", name: "命中", value: "-3", negative: true },
      { kind: "text", text: "1 孔" },
      { kind: "text", text: "精鍊上限 +3" },
    ])
    expect(page.requirements).toEqual([
      { name: "力量", value: 19, unmet: true },
      { name: "敏捷", value: 8, unmet: false },
    ])
  })

  it("魔石寫效果，其他成品不寫", () => {
    const magic = {
      kind: null,
      random: false,
      fixed: { ...emptyBonus, attack: 5 },
      minimum: null,
      maximum: null,
    }
    const stoneRecipe = recipe("a", { result: { ...plainResult, stone: magic } }, "Stone")

    expect(recipePage(stoneRecipe, dataWith()).tags).toMatchObject([{ value: "+5" }])
    expect(recipePage(recipe("b", {}, "Material"), dataWith())).toMatchObject({
      tags: [],
      requirements: [],
    })
  })

  it.each([
    ["可以做", 9, 2500, { text: "可以做 2 次" }],
    ["錢不夠", 9, 400, { reason: "金錢不足" }],
    ["材料不夠先寫", 1, 400, { reason: "材料不足" }],
  ])("底部那一列：%s", (_, quantity, money, bar) => {
    expect(recipePage(recipe("a"), dataWith([ore(quantity)], money)).bar).toEqual(bar)
  })

  it("鎖定的最先寫", () => {
    const requiredMission = { id: "m", title: "玉鋼之力", completed: false }

    expect(recipePage(recipe("a", { requiredMission }), dataWith([])).bar).toEqual({
      reason: "需完成「玉鋼之力」",
    })
  })
})
