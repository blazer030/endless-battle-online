import { describe, expect, test } from "vitest"
import { emptyBonus, makeInfoItem, makeInfoItems } from "../test/fixtures"
import {
  abilityTags,
  categoryName,
  extraRows,
  headLine,
  itemCounts,
  listedItems,
  requirementTags,
  resolveItemRoute,
  sourceGroups,
  sourceLine,
} from "./infoItemPage"
import type { InfoItem, InfoItemSources } from "./infoItems"
import type { ItemRoute } from "./infoPath"

const route = (overrides: Partial<ItemRoute> = {}): ItemRoute => ({
  section: "items",
  category: null,
  source: null,
  itemId: null,
  ...overrides,
})
const shop = { level: 1, price: 6 }
const monsterDrop = {
  monsterId: "monster-1",
  monsterName: "史萊姆",
  placeName: "中央平原",
  denominator: 3,
  stars: null,
}
const placeDrop = {
  placeName: "中央平原",
  areaId: "central",
  areaName: "中央大陸",
  denominator: 100,
}
const recipe = {
  id: "recipe-1",
  resultQuantity: 1,
  successRate: 100,
  cost: 0,
  materials: [],
  requiredMissionTitle: null,
}
const bonus = (values: Partial<InfoItem["bonus"]>) => ({ ...emptyBonus, ...values })

describe("the ability tags", () => {
  // 規格「Ability tags」的例子表
  test.each<[string, Partial<InfoItem>, string[]]>([
    ["裝備", { bonus: bonus({ attack: 15, agility: -5 }) }, ["物理攻擊 +15", "敏捷 -5"]],
    [
      "固定的魔石",
      {
        stone: {
          kind: null,
          random: false,
          fixed: bonus({ strength: 3 }),
          minimum: null,
          maximum: null,
        },
      },
      ["力量 +3"],
    ],
    [
      "隨機的魔石",
      {
        stone: {
          kind: null,
          random: true,
          fixed: emptyBonus,
          minimum: bonus({ strength: 1 }),
          maximum: bonus({ strength: 5 }),
        },
      },
      ["力量 +1～5"],
    ],
    ["精鍊石", { refineRanges: [{ stat: "defense", minimum: 2, maximum: 4 }] }, ["物理護甲 +2～4"]],
    [
      "穿甲",
      {
        bonus: bonus({ armorPenetration: 7 }),
        refineRanges: [{ stat: "armorPenetration", minimum: 1, maximum: 3 }],
      },
      ["穿甲 +7", "穿甲 +1～3"],
    ],
    ["補給", { consumable: "Supply", supplyHealthPoints: 1200 }, ["回復 HP 1,200"]],
    ["補給 SP", { consumable: "Supply", supplyManaPoints: 300 }, ["回復 SP 300"]],
    ["經驗膠囊", { consumable: "ExperienceCapsule", amount: 5000 }, ["經驗 +5,000"]],
    ["背包擴充券", { consumable: "BagExpansion", amount: 5 }, ["背包格數 +5"]],
    ["魔石寶箱", { consumable: "StoneBox", amount: 3 }, ["開出魔石 3 顆"]],
    ["精鍊寶盒", { consumable: "RefineBox", amount: 2 }, ["開出精鍊石 LV2 1 顆"]],
    ["寵物蛋", { consumable: "PetEgg", eggPlaceName: "中央平原" }, ["孵化 中央平原的怪物"]],
    [
      "密藥",
      { consumable: "Elixir", elixir: { kind: "Experience", multiplier: 1.5, seconds: 7200 } },
      ["經驗 ×1.5", "時間 2 小時"],
    ],
    ["沒有能力", {}, []],
  ])("%s", (_, overrides, tags) => {
    expect(
      abilityTags(makeInfoItem(overrides)).map(({ name, value }) => `${name} ${value}`),
    ).toEqual(tags)
  })

  test("mark the values that are against the player", () => {
    const tags = abilityTags(makeInfoItem({ bonus: bonus({ attack: 15, agility: -5 }) }))

    expect(tags.map(({ isNegative = false }) => isNegative)).toEqual([false, true])
  })

  test("the holes, the refine maximum and the requirements are kept apart", () => {
    const item = makeInfoItem({
      holes: 1,
      refineMax: 3,
      requires: { strength: 20, intelligence: 0, agility: 0, spirit: 0 },
    })
    expect(extraRows(item)).toEqual([
      { label: "魔石孔", text: "1" },
      { label: "精鍊上限", text: "+3" },
    ])
    expect(requirementTags(item)).toEqual([{ name: "力量", value: "20" }])
    expect(extraRows(makeInfoItem())).toEqual([])
    expect(requirementTags(makeInfoItem())).toEqual([])
  })
})

describe("the words of an item", () => {
  // 規格「A row without abilities」的例子表
  test.each<[string, Partial<InfoItemSources>]>([
    ["掉落、配方", { monsterDrops: [monsterDrop], recipes: [recipe] }],
    ["商店", { shop }],
    ["掉落、勳章所", { placeDrops: [placeDrop], honour: [{ quantity: 1, cost: [] }] }],
    ["寶箱", { boxes: ["box"] }],
    ["尚未開放的地區", { unreleasedDrop: true }],
    ["目前沒有取得方式", {}],
  ])("how it is obtained reads %s", (line, sources) => {
    expect(sourceLine(makeInfoItem({ sources }))).toBe(line)
  })

  // 規格「Head of the detail」
  test("the line under the name", () => {
    expect(headLine(makeInfoItem({ sellPrice: 3 }))).toBe("武器\u3000賣出 3 金錢")
    expect(headLine(makeInfoItem({ category: "Medal", sellPrice: null }))).toBe("勳章")
    expect(categoryName("Consumable")).toBe("消耗品")
  })
})

describe("the list", () => {
  const items = [
    makeInfoItem({ sources: { shop } }),
    makeInfoItem({ id: "item-3", name: "木刀", sources: { recipes: [recipe] } }),
    makeInfoItem({
      id: "item-2",
      name: "鐵礦",
      category: "Material",
      sources: { monsterDrops: [monsterDrop] },
    }),
    makeInfoItem({
      id: "item-5",
      name: "鐵沙",
      category: "Material",
      sources: { placeDrops: [placeDrop] },
    }),
    makeInfoItem({
      id: "item-6",
      name: "鐵鑰匙",
      category: "Key",
      sources: { honour: [{ quantity: 1, cost: [] }] },
    }),
  ]
  const names = (search: string, overrides: Partial<ItemRoute> = {}) =>
    listedItems(items, route(overrides), search).map(({ name }) => name)

  test("holds the selected category, or every category with search text", () => {
    expect(names("")).toEqual(["鐵劍", "木刀"])
    expect(names("", { category: "Material" })).toEqual(["鐵礦", "鐵沙"])
    expect(names(" 鐵 ")).toEqual(["鐵劍", "鐵礦", "鐵沙", "鐵鑰匙"])
  })

  test("holds the items obtained the selected way", () => {
    expect(names("鐵", { source: "shop" })).toEqual(["鐵劍"])
    expect(names("鐵", { source: "drop" })).toEqual(["鐵礦", "鐵沙"])
    expect(names("", { source: "recipe" })).toEqual(["木刀"])
    expect(names("鐵", { source: "honour" })).toEqual(["鐵鑰匙"])
  })

  test("counts every category for the way of obtaining", () => {
    const all = itemCounts(items, null)
    expect([all.Weapon, all.Material, all.Key, all.Medal]).toEqual([2, 2, 1, 0])
    const sold = itemCounts(items, "shop")
    expect([sold.Weapon, sold.Material]).toEqual([1, 0])
  })
})

describe("the groups of 取得方式", () => {
  const byId = (items: readonly InfoItem[]) => new Map(items.map((item) => [item.id, item]))

  test("come in a fixed order", () => {
    const box = makeInfoItem({ id: "box", name: "精鍊寶盒" })
    const medal = makeInfoItem({ id: "medal", name: "銅勳章" })
    const item = makeInfoItem({
      sources: {
        shop: { level: 3, price: 1200 },
        monsterDrops: [monsterDrop],
        placeDrops: [placeDrop],
        recipes: [recipe],
        honour: [{ quantity: 1, cost: [{ itemId: "medal", quantity: 13 }] }],
        boxes: ["box"],
      },
    })

    expect(sourceGroups(item, byId([item, box, medal]))).toEqual([
      { title: "商店", rows: [{ kind: "text", name: "Lv 3", value: "1,200 金錢" }] },
      {
        title: "怪物掉落",
        rows: [
          { kind: "monster", id: "monster-1", name: "史萊姆", note: "中央平原", value: "33.3%" },
        ],
      },
      {
        title: "地點掉落",
        rows: [
          { kind: "place", areaId: "central", name: "中央平原", note: "中央大陸", value: "1%" },
        ],
      },
      { title: "配方\u3000成功率 100%\u30000 金錢", rows: [] },
      { title: "勳章所", rows: [{ kind: "item", id: "medal", name: "銅勳章", value: "× 13" }] },
      { title: "寶箱", rows: [{ kind: "item", id: "box", name: "精鍊寶盒" }] },
    ])
  })

  test.each<[string, number[] | null]>([
    ["中央平原", null],
    ["中央平原\u30001 星", [1]],
    ["中央平原\u30002～4 星", [2, 3, 4]],
    ["中央平原\u30001、4、5 星", [1, 4, 5]],
  ])("a monster drop reads %s", (note, stars) => {
    const item = makeInfoItem({ sources: { monsterDrops: [{ ...monsterDrop, stars }] } })

    expect(sourceGroups(item, byId([item]))[0].rows).toMatchObject([{ note }])
  })

  // 規格「Recipes」
  test("a material with no source of its own says so", () => {
    const items = makeInfoItems()

    expect(sourceGroups(items[0], byId(items))).toEqual([
      {
        title: "配方\u3000成功率 80%\u30001,000 金錢",
        rows: [
          { kind: "item", id: "item-2", name: "鐵礦", note: "目前沒有取得方式", value: "× 2" },
          { kind: "item", id: "item-3", name: "木刀", value: "× 1" },
        ],
      },
    ])
  })

  // 規格「A recipe that needs a mission」
  test("a recipe names the mission it needs", () => {
    const item = makeInfoItem({
      sources: { recipes: [{ ...recipe, requiredMissionTitle: "鐵匠的請託" }, recipe] },
    })

    expect(sourceGroups(item, byId([])).map(({ note }) => note)).toEqual([
      "需先完成任務「鐵匠的請託」",
      undefined,
    ])
  })

  test("say when several are made or given at a time", () => {
    const item = makeInfoItem({
      sources: { recipes: [{ ...recipe, resultQuantity: 3 }], honour: [{ quantity: 2, cost: [] }] },
    })

    expect(sourceGroups(item, byId([])).map(({ title }) => title)).toEqual([
      "配方\u3000成功率 100%\u30000 金錢\u3000一次 3 個",
      "勳章所\u3000一次 2 個",
    ])
  })

  test("only unreleased places, or none at all", () => {
    expect(sourceGroups(makeInfoItem({ sources: { unreleasedDrop: true } }), byId([]))).toEqual([
      { title: "掉落", rows: [{ kind: "text", name: "尚未開放的地區" }] },
    ])
    expect(sourceGroups(makeInfoItem(), byId([]))).toEqual([])
  })
})

describe("the address matched with the data", () => {
  // 規格「Item addresses」的例子表；item-1 是武器、item-2 是材料
  test.each<[Partial<ItemRoute>, Partial<ItemRoute>]>([
    [{ itemId: "item-1" }, { itemId: "item-1", category: "Weapon" }],
    [
      { itemId: "item-2", category: "Weapon" },
      { itemId: "item-2", category: "Weapon" },
    ],
    [{ itemId: "item-2" }, { itemId: "item-2", category: "Material" }],
    [
      { itemId: "item-2", category: "Key" },
      { itemId: "item-2", category: "Key" },
    ],
    [{ itemId: "item-999", source: "shop" }, { source: "shop" }],
  ])("%j is shown as %j", (opened, shown) => {
    expect(resolveItemRoute(makeInfoItems(), route(opened), false)).toEqual(route(shown))
  })

  // 規格「A detail opened from a search keeps the list's category」
  test("an item opened over the list of weapons keeps that category", () => {
    expect(resolveItemRoute(makeInfoItems(), route({ itemId: "item-2" }), true)).toEqual(
      route({ itemId: "item-2", category: "Weapon" }),
    )
  })
})
