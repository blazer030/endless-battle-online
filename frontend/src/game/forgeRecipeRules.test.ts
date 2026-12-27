import { describe, expect, it } from "vitest"
import { makeInventory, makeItem, noSources, plainResult } from "../test/fixtures"
import { RecipeVo } from "./forge"
import { makeCount, recipeBookmarks, recipesOf } from "./forgeRecipeRules"
import type { ItemCategory } from "./inventory"

const recipe = (
  id: string,
  resultCategory: ItemCategory,
  overrides: Partial<Parameters<typeof RecipeVo.create>[0]> = {},
) =>
  RecipeVo.create({
    id,
    resultItemId: `${id}-result`,
    resultName: `${id} 成品`,
    resultCategory,
    resultQuantity: 1,
    materials: [{ itemId: "ore", name: "鐵礦", quantity: 3, sources: noSources }],
    result: plainResult,
    successRate: 70,
    costPerAttempt: 1000,
    requiredMission: null,
    ...overrides,
  })
const ore = (quantity: number) =>
  makeItem({ inventoryId: 50, itemId: "ore", name: "鐵礦", category: "Material", quantity })

describe("recipeBookmarks", () => {
  it("六個文字書籤，最後一個是精鍊石", () => {
    expect(recipeBookmarks.map((bookmark) => bookmark.label)).toEqual([
      "魔石",
      "武器",
      "防具",
      "飾品",
      "其他",
      "精鍊石",
    ])
  })

  it("防具含頭身手腳、其他含其餘分類，照內容順序", () => {
    const recipes = [
      recipe("a", "Hand"),
      recipe("b", "Weapon"),
      recipe("c", "Head"),
      recipe("d", "Material"),
      recipe("e", "Foot"),
      recipe("f", "Consumable"),
      recipe("g", "Stone"),
      recipe("h", "Body"),
      recipe("i", "Accessory"),
    ]

    expect(recipesOf(recipes, "armor").map((entry) => entry.id)).toEqual(["a", "c", "e", "h"])
    expect(recipesOf(recipes, "other").map((entry) => entry.id)).toEqual(["d", "f"])
    expect(recipesOf(recipes, "stone").map((entry) => entry.id)).toEqual(["g"])
    expect(recipesOf(recipes, "weapon").map((entry) => entry.id)).toEqual(["b"])
    expect(recipesOf(recipes, "accessory").map((entry) => entry.id)).toEqual(["i"])
  })
})

describe("makeCount", () => {
  it("取金錢與各材料能做的次數較少者，只算背包", () => {
    expect(makeCount(recipe("a", "Weapon"), makeInventory([ore(9)]), 2500)).toBe(2)
    expect(makeCount(recipe("a", "Weapon"), makeInventory([ore(9)]), 9000)).toBe(3)
  })

  it("身上裝著的不算材料", () => {
    const worn = makeItem({ inventoryId: 60, itemId: "ore", category: "Weapon" })
    const inventory = makeInventory([ore(2)], {
      equipment: [{ slot: "Weapon", quantity: 1, item: worn, active: true }],
    })

    expect(makeCount(recipe("a", "Weapon"), inventory, 5000)).toBe(0)
  })

  it("同一種材料寫兩條時加總", () => {
    const doubled = recipe("a", "Weapon", {
      materials: [
        { itemId: "ore", name: "鐵礦", quantity: 2, sources: noSources },
        { itemId: "ore", name: "鐵礦", quantity: 2, sources: noSources },
      ],
    })

    expect(makeCount(doubled, makeInventory([ore(9)]), 999_999)).toBe(2)
  })

  it("沒有次數上限；不收錢的不看金錢", () => {
    const free = recipe("a", "Weapon", { costPerAttempt: 0 })

    expect(makeCount(free, makeInventory([ore(300)]), 0)).toBe(100)
  })
})
