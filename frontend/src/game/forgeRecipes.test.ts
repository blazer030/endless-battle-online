import { describe, expect, it } from "vitest"
import { emptyBonus, makeInventory, makeItem, noSources, plainResult } from "../test/fixtures"
import { effectRow } from "./bagText"
import { RecipeVo } from "./forge"
import {
  findStack,
  makeCount,
  mergeCard,
  recipeBookmarks,
  recipeCard,
  recipeRow,
  recipesOf,
  refineStoneRows,
  resultDetails,
} from "./forgeRecipes"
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
    const row = recipeRow(doubled, makeInventory([ore(3)]), 999_999)
    expect([row.status, row.materials.map((material) => material.short)]).toEqual([
      "材料不足",
      [true, true],
    ])
    expect(
      recipeCard(doubled, makeInventory([ore(3)]), 999_999, 1).materials.map(
        (material) => material.short,
      ),
    ).toEqual([true, true])
  })

  it("最多 99 次", () => {
    expect(makeCount(recipe("a", "Weapon"), makeInventory([ore(99 * 3 + 3)]), 999_999)).toBe(99)
  })
})

describe("recipeRow", () => {
  it("材料寫「名稱 持有/需要」，缺的紅字；可做 N", () => {
    const row = recipeRow(recipe("a", "Weapon"), makeInventory([ore(9)]), 2500)

    expect(row.materials).toEqual([{ text: "鐵礦 9/3", short: false }])
    expect([row.rate, row.status, row.dimmed, row.lockText, row.quantityLabel]).toEqual([
      "70%",
      "可做 2",
      false,
      null,
      null,
    ])
  })

  it("材料不夠寫「材料不足」、只差錢寫「金錢不足」，都變淡", () => {
    const short = recipeRow(recipe("a", "Weapon"), makeInventory([ore(2)]), 0)
    const poor = recipeRow(recipe("a", "Weapon"), makeInventory([ore(3)]), 999)

    expect([short.materials[0], short.status, short.dimmed]).toEqual([
      { text: "鐵礦 2/3", short: true },
      "材料不足",
      true,
    ])
    expect([poor.status, poor.dimmed]).toEqual(["金錢不足", true])
  })

  it("成品不只一個時標 ×q", () => {
    expect(
      recipeRow(recipe("a", "Stone", { resultQuantity: 9 }), makeInventory([]), 0).quantityLabel,
    ).toBe("×9")
  })

  it("要先完成任務的變淡、寫任務名、不寫可做幾次", () => {
    const locked = recipe("a", "Weapon", {
      requiredMission: { id: "jade", title: "玉鋼之力", completed: false },
    })

    const row = recipeRow(locked, makeInventory([ore(9)]), 9000)

    expect([row.dimmed, row.lockText, row.status]).toEqual([true, "需完成「玉鋼之力」", null])
    expect(row.ariaLabel).toBe("a 成品，成功率 70%，需完成「玉鋼之力」")
  })

  it("列的名稱：成品與成功率", () => {
    expect(recipeRow(recipe("a", "Weapon"), makeInventory([]), 0).ariaLabel).toBe(
      "a 成品，成功率 70%",
    )
  })
})

describe("recipeCard", () => {
  it("次數限制在 1～可做次數，不到 100% 的花費從 0 寫起", () => {
    const card = recipeCard(recipe("a", "Weapon"), makeInventory([ore(9)]), 2500, 5)

    expect([card.rate, card.count, card.maximum, card.cost, card.sealDisabled]).toEqual([
      "成功率 70%",
      2,
      2,
      "0～2,000",
      false,
    ])
    expect(card.materials).toEqual([
      { itemId: "ore", name: "鐵礦", count: "9/6", short: false, sources: noSources },
    ])
  })

  it("一定成功的配方花費是確定的數字", () => {
    const card = recipeCard(
      recipe("a", "Weapon", { successRate: 100 }),
      makeInventory([ore(9)]),
      2500,
      2,
    )

    expect(card.cost).toBe("2,000")
  })

  it("做不了時次數停在 1、印章停用、缺的材料紅字", () => {
    const card = recipeCard(recipe("a", "Weapon"), makeInventory([ore(2)]), 5000, 3)

    expect([card.count, card.maximum, card.sealDisabled, card.materials[0].short]).toEqual([
      1,
      0,
      true,
      true,
    ])
  })

  it("要先完成任務時印章停用並寫任務名", () => {
    const locked = recipe("a", "Weapon", {
      requiredMission: { id: "jade", title: "玉鋼之力", completed: false },
    })

    const card = recipeCard(locked, makeInventory([ore(9)]), 9000, 1)

    expect([card.sealDisabled, card.lockText]).toEqual([true, "需完成「玉鋼之力」"])
  })
})

describe("resultDetails", () => {
  const bonus = { ...emptyBonus, attack: 21, hit: -3 }
  const requires = { strength: 19, intelligence: 0, agility: 8, spirit: 0 }

  it("裝備列出每一項能力（含負的）與條件、孔數、精鍊上限", () => {
    const details = resultDetails(
      recipe("a", "Weapon", {
        result: { bonus, requires, holes: 1, refineMax: 3, stone: null, refine: null },
      }),
    )

    expect(details).toEqual({
      stats: [
        { label: "物理攻擊", value: "+21" },
        { label: "命中", value: "-3" },
      ],
      equipment: ["需要 力量 19、敏捷 8", "1 孔", "精鍊上限 +3"],
      effect: null,
    })
  })

  it("沒有條件的裝備寫「需要 無」", () => {
    expect(resultDetails(recipe("a", "Accessory"))?.equipment).toEqual([
      "需要 無",
      "0 孔",
      "精鍊上限 +0",
    ])
  })

  it("魔石寫鑲嵌效果，跟背包詳情同一套", () => {
    const stone = {
      kind: null,
      random: true,
      fixed: emptyBonus,
      minimum: { ...emptyBonus, attack: 2 },
      maximum: { ...emptyBonus, attack: 5 },
    }

    const details = resultDetails(recipe("a", "Stone", { result: { ...plainResult, stone } }))

    expect(details).toEqual({
      stats: [],
      equipment: [],
      effect: effectRow(makeItem({ category: "Stone", stone })),
    })
  })

  it("其他成品什麼都不寫", () => {
    expect(resultDetails(recipe("a", "Material"))).toBeNull()
  })
})

const refineStone = (
  inventoryId: number,
  itemId: string,
  name: string,
  level: number,
  quantity: number,
  contentOrder: number,
) =>
  makeItem({
    inventoryId,
    itemId,
    name,
    category: "RefineStone",
    refineStoneLevel: level,
    quantity,
    contentOrder,
    refineRanges: [{ stat: "strength", minimum: 3, maximum: 4 }],
  })

describe("refineStoneRows", () => {
  it("依等級、再依種類排，寫名稱、能力範圍與持有數", () => {
    const yellow2 = refineStone(1, "yellow-2", "黃精鍊石LV2", 2, 3, 22)
    const white1 = refineStone(2, "white-1", "白精鍊石LV1", 1, 5, 1)
    const white2 = refineStone(3, "white-2", "白精鍊石LV2", 2, 4, 2)

    const rows = refineStoneRows(makeInventory([yellow2, white1, white2]))

    expect(rows.map((row) => [row.stone.name, row.effect, row.owned])).toEqual([
      ["白精鍊石LV1", "力量\u00A0+3\u2060～\u20604", "持有 5"],
      ["白精鍊石LV2", "力量\u00A0+3\u2060～\u20604", "持有 4"],
      ["黃精鍊石LV2", "力量\u00A0+3\u2060～\u20604", "持有 3"],
    ])
    expect(rows[0].ariaLabel).toBe("白精鍊石LV1，持有 5")
  })
})

describe("mergeCard", () => {
  const white1 = refineStone(2, "white-1", "白精鍊石LV1", 1, 5, 1)
  const white3 = refineStone(4, "white-3", "白精鍊石LV3", 3, 6, 3)
  const yellow3 = refineStone(5, "yellow-3", "黃精鍊石LV3", 3, 2, 23)
  const white10 = refineStone(6, "white-10", "白精鍊石LV10", 10, 4, 10)

  it("同類：高一級的同種、組數上限 ⌊持有/2⌋、用掉 2×組數顆、不收錢", () => {
    const card = mergeCard(makeInventory([white1]), white1, {
      mode: "same",
      partnerId: null,
      pairs: 9,
    })

    expect([
      card.result,
      card.resultQuantity,
      card.pairs,
      card.maximum,
      card.used,
      card.sealDisabled,
    ]).toEqual(["白精鍊石LV2", "×2", 2, 2, "用掉 4 顆", false])
  })

  it("Lv 1 的異類停用並寫「Lv 2 起」", () => {
    const card = mergeCard(makeInventory([white1]), white1, {
      mode: "cross",
      partnerId: null,
      pairs: 1,
    })

    expect([card.crossDisabledNote, card.sealDisabled]).toEqual(["Lv 2 起", true])
  })

  it("Lv 10 的同類停用並寫「已是最高級」", () => {
    const card = mergeCard(makeInventory([white10]), white10, {
      mode: "same",
      partnerId: null,
      pairs: 1,
    })

    expect([card.sameDisabledNote, card.sealDisabled]).toEqual(["已是最高級", true])
  })

  it("異類：列同級其他種，結果低一級種類隨機，組數上限取兩者較少", () => {
    const card = mergeCard(makeInventory([white3, yellow3]), white3, {
      mode: "cross",
      partnerId: null,
      pairs: 5,
    })

    expect(card.partners.map((partner) => [partner.stone.name, partner.selected])).toEqual([
      ["黃精鍊石LV3", true],
    ])
    expect([
      card.result,
      card.resultNote,
      card.pairs,
      card.maximum,
      card.used,
      card.sealDisabled,
    ]).toEqual(["Lv 2 精鍊石", "種類隨機（不會是這兩種）", 2, 2, "兩種各用掉 2 顆", false])
  })

  it("異類對象那格不見時，先改選上一次同一種的另一格，沒有才選第一種", () => {
    const blue3 = refineStone(7, "blue-3", "藍精鍊石LV3", 3, 3, 33)
    const inventory = makeInventory([white3, yellow3, blue3])
    const selection = { mode: "cross" as const, partnerId: 99, pairs: 1 }

    expect(mergeCard(inventory, white3, selection, "blue-3").partner?.name).toBe("藍精鍊石LV3")
    expect(mergeCard(inventory, white3, selection, "red-3").partner?.name).toBe(
      mergeCard(inventory, white3, selection).partner?.name,
    )
  })

  it("異類沒有對象時寫句子、印章停用", () => {
    const card = mergeCard(makeInventory([white3]), white3, {
      mode: "cross",
      partnerId: null,
      pairs: 1,
    })

    expect([card.partners, card.noPartnerText, card.sealDisabled]).toEqual([
      [],
      "背包裡沒有其他 Lv 3 精鍊石。",
      true,
    ])
  })
})

describe("findStack", () => {
  it("用完時找不到那一格，卡片就關", () => {
    const white1 = refineStone(2, "white-1", "白精鍊石LV1", 1, 5, 1)

    expect(findStack(makeInventory([white1]), 2)?.quantity).toBe(5)
    expect(findStack(makeInventory([]), 2)).toBeNull()
  })
})
