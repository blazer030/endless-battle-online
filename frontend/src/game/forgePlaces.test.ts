import { describe, expect, it } from "vitest"
import { makeCharacter, makeInventory, makeItem, noSources, plainResult } from "../test/fixtures"
import { RecipeVo } from "./forge"
import { backLabel, existingPlaces, type ForgeData, type ForgePlace } from "./forgePlaces"

const staff = makeItem({ inventoryId: 7, name: "木杖", refineLevel: 1, holes: 3 })
const recipe = (id: string) =>
  RecipeVo.create({
    id,
    resultItemId: `${id}-result`,
    resultName: id,
    resultCategory: "Material",
    resultQuantity: 1,
    materials: [{ itemId: "ore", name: "鐵礦", quantity: 1, sources: noSources }],
    result: plainResult,
    successRate: 100,
    costPerAttempt: 0,
    requiredMission: null,
  })
const data: ForgeData = {
  character: makeCharacter(),
  inventory: makeInventory([staff]),
  recipes: [recipe("a"), recipe("b")],
  stoneRecipes: [recipe("stone-combine-sun-2")],
  refineStones: [],
}

const refineList: ForgePlace = { kind: "list", list: "refine" }
const refinePage: ForgePlace = { kind: "equipment", list: "refine", inventoryId: 7 }
const socketList: ForgePlace = { kind: "list", list: "socket" }
const socketPage: ForgePlace = { kind: "equipment", list: "socket", inventoryId: 7 }
const holePage: ForgePlace = { kind: "hole", inventoryId: 7, hole: 2 }
const synthesisList: ForgePlace = { kind: "list", list: "synthesis" }
const recipePage = (recipeId: string): ForgePlace => ({ kind: "recipe", recipeId })

describe("backLabel", () => {
  it.each<[string, readonly ForgePlace[], string]>([
    ["入口", [], "市集"],
    ["清單", [socketList], "鐵舖"],
    ["精鍊頁", [refineList, refinePage], "精鍊"],
    ["鑲嵌頁", [socketList, socketPage], "鑲嵌"],
    ["孔的魔石頁：道具名不帶 +N", [socketList, socketPage, holePage], "木杖"],
    ["從清單開的配方頁", [synthesisList, recipePage("a")], "合成"],
    ["從配方頁開的配方頁", [synthesisList, recipePage("a"), recipePage("b")], "上一張"],
    ["從精鍊頁開的配方頁", [refineList, refinePage, recipePage("stone-combine-sun-2")], "精鍊"],
  ])("%s", (_, places, label) => {
    expect(backLabel(places, data)).toBe(label)
  })

  it.each<[string, readonly ForgePlace[], string]>([
    ["第一張配方頁", [recipePage("a")], "任務板"],
    ["再往下開的配方頁", [recipePage("a"), recipePage("b")], "上一張"],
    ["配方不在清單裡", [], "任務板"],
  ])("從任務板來：%s", (_, places, label) => {
    expect(backLabel(places, data, true)).toBe(label)
  })
})

describe("existingPlaces", () => {
  it("道具或配方不在了就停在它前面那一層", () => {
    const gone = { ...data, inventory: makeInventory([]) }

    expect(existingPlaces([socketList, socketPage, holePage], gone)).toEqual([socketList])
    expect(existingPlaces([synthesisList, recipePage("x")], data)).toEqual([synthesisList])
  })

  it("都還在、或還沒讀到資料時不變", () => {
    const places = [refineList, refinePage, recipePage("stone-combine-sun-2")]

    expect(existingPlaces(places, data)).toBe(places)
    expect(existingPlaces([refineList], null)).toEqual([refineList])
  })
})
