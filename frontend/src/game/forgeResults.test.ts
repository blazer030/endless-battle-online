import { describe, expect, it } from "vitest"
import { emptyBonus, makeInventory, makeItem, noSources, plainResult } from "../test/fixtures"
import { refineCard, socketCard } from "./forgeCards"
import { RecipeVo } from "./forge"
import { mergeCard, recipeCard } from "./forgeRecipes"
import {
  crossMergeResult,
  drillAgain,
  drillResult,
  findForgeItem,
  forgeFailureText,
  mergeAgain,
  refineAgain,
  refineResult,
  sameMergeResult,
  socketResult,
  synthesisAgain,
  synthesisResult,
  unsocketResult,
} from "./forgeResults"
import { ForgeTools } from "./inventory"

const sword = makeItem({
  inventoryId: 1,
  itemId: "sword",
  name: "彎刀",
  refineLevel: 1,
  refineMax: 3,
  refineBonus: { ...emptyBonus, attack: 3 },
})
const refined = makeItem({
  ...sword,
  refineLevel: 2,
  refineBonus: { ...emptyBonus, attack: 3, spirit: 7 },
})

describe("findForgeItem", () => {
  it("身上與背包都找得到", () => {
    const inventory = makeInventory([makeItem({ inventoryId: 2 })], {
      equipment: [{ slot: "Weapon", quantity: 1, item: sword, active: true }],
    })

    expect(findForgeItem(inventory, 1)?.name).toBe("彎刀")
    expect(findForgeItem(inventory, 2)?.inventoryId).toBe(2)
    expect(findForgeItem(inventory, 3)).toBeNull()
  })
})

describe("refineResult", () => {
  it("成功：擲出的是前後加成差值，加成合計、用掉的精鍊石，蓋「成」", () => {
    const popup = refineResult({
      before: sword,
      after: refined,
      success: true,
      stoneName: "紅精鍊石LV2",
      usedSafeStone: false,
    })

    expect([popup.title, popup.success, popup.stamp]).toEqual(["精鍊成功", true, "成"])
    expect(popup.hero).toEqual({ itemId: "sword", name: "彎刀", category: "Weapon" })
    expect(popup.step).toEqual({ from: "+1", to: "+2", note: null })
    expect(popup.rows).toEqual([
      { label: "擲出", value: "精神\u00A0+7", tone: "gain" },
      { label: "加成合計", value: "物理攻擊\u00A0+3、精神\u00A0+7", tone: null },
      { label: "用掉", value: "紅精鍊石LV2", tone: null },
    ])
  })

  it("身上的那件也一樣算差值", () => {
    const inventory = makeInventory([], {
      equipment: [{ slot: "Weapon", quantity: 1, item: refined, active: true }],
    })

    const popup = refineResult({
      before: sword,
      after: findForgeItem(inventory, 1)!,
      success: true,
      stoneName: "紅精鍊石LV2",
      usedSafeStone: false,
    })

    expect(popup.rows[0].value).toBe("精神\u00A0+7")
  })

  it("失敗：+N 維持、碎了精鍊石，蓋「碎」", () => {
    const popup = refineResult({
      before: sword,
      after: sword,
      success: false,
      stoneName: "紅精鍊石LV2",
      usedSafeStone: false,
    })

    expect([popup.title, popup.success, popup.stamp]).toEqual(["精鍊失敗", false, "碎"])
    expect(popup.step).toEqual({ from: "+1", to: "+1", note: "維持" })
    expect(popup.rows).toEqual([{ label: "碎了", value: "紅精鍊石LV2", tone: "loss" }])
  })

  it("用安全精鍊石失敗：碎了安全精鍊石、精鍊石還在", () => {
    const popup = refineResult({
      before: sword,
      after: sword,
      success: false,
      stoneName: "紅精鍊石LV2",
      usedSafeStone: true,
    })

    expect(popup.rows).toEqual([
      { label: "碎了", value: "安全精鍊石", tone: "loss" },
      { label: "還在", value: "紅精鍊石LV2", tone: "gain" },
    ])
  })
})

describe("socketResult", () => {
  it("孔位一排、新的那顆發光；鑲上與效果", () => {
    const staff = makeItem({
      inventoryId: 1,
      itemId: "staff",
      name: "木杖",
      holes: 3,
      sockets: [
        {
          hole: 1,
          stoneId: "a",
          stoneName: "力之石",
          kind: null,
          rolled: { ...emptyBonus, strength: 2 },
        },
        {
          hole: 2,
          stoneId: "b",
          stoneName: "傷害魔石",
          kind: null,
          rolled: { ...emptyBonus, attack: 5 },
        },
      ],
    })

    const popup = socketResult({ after: staff, hole: 2 })

    expect([popup.title, popup.success, popup.stamp]).toEqual(["鑲嵌完成", true, "成"])
    expect(popup.holes).toEqual([
      { stoneId: "a", glowing: false },
      { stoneId: "b", glowing: true },
      { stoneId: null, glowing: false },
    ])
    expect(popup.rows).toEqual([
      { label: "鑲上", value: "傷害魔石", tone: null },
      { label: "效果", value: "物理攻擊\u00A0+5", tone: "gain" },
    ])
  })
})

describe("unsocketResult", () => {
  it("回收：魔石回到背包、用掉分離魔石", () => {
    const popup = unsocketResult({ stoneId: "b", stoneName: "傷害魔石", recovered: true })

    expect([popup.title, popup.success, popup.stamp]).toEqual(["魔石回收了", true, "成"])
    expect(popup.hero).toEqual({ itemId: "b", name: "傷害魔石", category: "Stone" })
    expect(popup.rows).toEqual([
      { label: "回收", value: "回到背包", tone: "gain" },
      { label: "用掉", value: "分離魔石LV1", tone: null },
    ])
  })

  it("沒回收：魔石碎了", () => {
    const popup = unsocketResult({ stoneId: "b", stoneName: "傷害魔石", recovered: false })

    expect([popup.title, popup.success, popup.stamp]).toEqual(["魔石碎了", false, "碎"])
    expect(popup.rows[0]).toEqual({ label: "碎了", value: "傷害魔石", tone: "loss" })
  })
})

describe("drillResult", () => {
  const ring = makeItem({
    inventoryId: 2,
    itemId: "ring",
    name: "銅戒",
    category: "Accessory",
    holes: 0,
  })

  it("成功：孔 N → 孔 N+1、用掉劣質打孔石", () => {
    const popup = drillResult({ before: ring, success: true })

    expect([popup.title, popup.success, popup.stamp, popup.step]).toEqual([
      "鑽孔成功",
      true,
      "成",
      { from: "孔 0", to: "孔 1", note: null },
    ])
    expect(popup.rows).toEqual([{ label: "用掉", value: "劣質打孔石", tone: null }])
  })

  it("失敗：孔 N 維持、碎了劣質打孔石", () => {
    const popup = drillResult({ before: ring, success: false })

    expect([popup.title, popup.success, popup.stamp, popup.step]).toEqual([
      "鑽孔失敗",
      false,
      "碎",
      { from: "孔 0", to: "孔 0", note: "維持" },
    ])
    expect(popup.rows).toEqual([{ label: "碎了", value: "劣質打孔石", tone: "loss" }])
  })
})

const recipe = (overrides: Partial<Parameters<typeof RecipeVo.create>[0]> = {}) =>
  RecipeVo.create({
    id: "axe",
    resultItemId: "axe-item",
    resultName: "戰斧",
    resultCategory: "Weapon",
    resultQuantity: 1,
    materials: [
      { itemId: "ore", name: "鐵礦", quantity: 3, sources: noSources },
      { itemId: "wood", name: "木材", quantity: 1, sources: noSources },
    ],
    result: plainResult,
    successRate: 70,
    costPerAttempt: 1000,
    requiredMission: null,
    ...overrides,
  })

describe("synthesisResult", () => {
  it("每次一顆圓點、成功與失敗次數、得到、用掉每種材料、花費", () => {
    const popup = synthesisResult({ recipe: recipe(), successes: 1, attempts: 2, cost: 1000 })

    expect([popup.title, popup.success, popup.stamp]).toEqual(["合成結果", true, "成"])
    expect(popup.dots).toEqual(["success", "failure"])
    expect(popup.tally).toBe("成功 1　失敗 1")
    expect(popup.gains).toEqual([
      { itemId: "axe-item", name: "戰斧", category: "Weapon", quantity: "×1" },
    ])
    expect(popup.rows).toEqual([
      { label: "用掉", value: "鐵礦 ×6", tone: null },
      { label: "", value: "木材 ×2", tone: null },
      { label: "花費", value: "1,000", tone: null },
    ])
  })

  it("全部失敗：標題「合成失敗」、灰點、花費 0、蓋「敗」", () => {
    const popup = synthesisResult({ recipe: recipe(), successes: 0, attempts: 3, cost: 0 })

    expect([popup.title, popup.success, popup.stamp]).toEqual(["合成失敗", false, "敗"])
    expect(popup.dots).toEqual(["failure", "failure", "failure"])
    expect(popup.tally).toBe("成功 0　失敗 3")
    expect(popup.gains).toEqual([])
    expect(popup.hero).toEqual({ itemId: "axe-item", name: "戰斧", category: "Weapon" })
    expect(popup.rows.at(-1)).toEqual({ label: "花費", value: "0", tone: null })
  })

  it("得到的數量是成功次數 × 每次成品數", () => {
    const popup = synthesisResult({
      recipe: recipe({ resultQuantity: 9 }),
      successes: 2,
      attempts: 2,
      cost: 2000,
    })

    expect(popup.gains[0].quantity).toBe("×18")
  })

  it("超過 20 次不畫圓點，只寫次數", () => {
    const popup = synthesisResult({ recipe: recipe(), successes: 15, attempts: 21, cost: 15000 })

    expect(popup.dots).toBeNull()
    expect(popup.tally).toBe("成功 15　失敗 6")
  })
})

const refineStone = (
  inventoryId: number,
  itemId: string,
  name: string,
  level: number,
  quantity: number,
) =>
  makeItem({
    inventoryId,
    itemId,
    name,
    category: "RefineStone",
    refineStoneLevel: level,
    quantity,
    refineRanges: [{ stat: "strength", minimum: 6, maximum: 7 }],
  })

describe("sameMergeResult", () => {
  it("得到高一級 ×組數、用掉 2×組數、效果寫新那顆的範圍", () => {
    const before = refineStone(1, "white-1", "白精鍊石LV1", 1, 5)
    const after = makeInventory([
      refineStone(1, "white-1", "白精鍊石LV1", 1, 1),
      refineStone(2, "white-2", "白精鍊石LV2", 2, 2),
    ])

    const popup = sameMergeResult({ stone: before, pairs: 2, after })

    expect([popup.title, popup.success, popup.stamp, popup.hero]).toEqual([
      "合成完成",
      true,
      "成",
      null,
    ])
    expect(popup.gains).toEqual([
      { itemId: "white-2", name: "白精鍊石LV2", category: "RefineStone", quantity: "×2" },
    ])
    expect(popup.rows).toEqual([
      { label: "用掉", value: "白精鍊石LV1 ×4", tone: null },
      { label: "效果", value: "力量\u00A0+6\u2060～\u20607", tone: "gain" },
    ])
  })

  it("新背包找不到那顆時用原本那顆的圖、不寫效果", () => {
    const before = refineStone(1, "white-1", "白精鍊石LV1", 1, 2)

    const popup = sameMergeResult({ stone: before, pairs: 1, after: makeInventory([]) })

    expect(popup.gains).toEqual([
      { itemId: "white-1", name: "白精鍊石LV2", category: "RefineStone", quantity: "×1" },
    ])
    expect(popup.rows).toEqual([{ label: "用掉", value: "白精鍊石LV1 ×2", tone: null }])
  })
})

describe("crossMergeResult", () => {
  it("列出 API 回的每一種、用掉兩種各組數顆", () => {
    const popup = crossMergeResult({
      firstName: "白精鍊石LV3",
      secondName: "黃精鍊石LV3",
      pairs: 2,
      obtained: [
        { itemId: "blue-2", name: "藍精鍊石LV2", quantity: 1 },
        { itemId: "red-2", name: "紅精鍊石LV2", quantity: 1 },
      ],
    })

    expect([popup.title, popup.success, popup.stamp]).toEqual(["異類合成", true, "成"])
    expect(popup.gains.map((gain) => [gain.name, gain.quantity])).toEqual([
      ["藍精鍊石LV2", "×1"],
      ["紅精鍊石LV2", "×1"],
    ])
    expect(popup.rows).toEqual([
      { label: "用掉", value: "白精鍊石LV3 ×2", tone: null },
      { label: "", value: "黃精鍊石LV3 ×2", tone: null },
    ])
  })
})

describe("再一次", () => {
  const redLevel3 = refineStone(10, "red-3", "紅精鍊石LV3", 3, 2)

  it("再精鍊：下一次的等級與成功率", () => {
    const card = refineCard(makeInventory([refined, redLevel3]), refined, {
      stoneId: null,
      useSafeStone: false,
    })

    expect(refineAgain(card, refined, { stoneName: "紅精鍊石LV2", safeStone: false })).toEqual({
      label: "再精鍊",
      next: "下一次　+2 → +3・成功率 71%",
      disabled: false,
    })
  })

  it("再精鍊：選的那種用完、下一次改用別種時寫出來", () => {
    const card = refineCard(makeInventory([refined, redLevel3]), refined, {
      stoneId: "white-3",
      useSafeStone: false,
    })

    expect(refineAgain(card, refined, { stoneName: "白精鍊石LV3", safeStone: false }).next).toBe(
      "下一次　+2 → +3・成功率 71%・改用 紅精鍊石LV3",
    )
  })

  it("再精鍊：上一次開著安全精鍊石、這次沒有了時寫出來", () => {
    const card = refineCard(makeInventory([refined, redLevel3]), refined, {
      stoneId: null,
      useSafeStone: true,
    })

    expect(refineAgain(card, refined, { stoneName: "紅精鍊石LV3", safeStone: true }).next).toBe(
      "下一次　+2 → +3・成功率 71%・沒有安全精鍊石了",
    )
  })

  it("再精鍊：安全精鍊石還有時照常寫", () => {
    const safe = makeItem({
      inventoryId: 30,
      itemId: ForgeTools.safeRefineStone,
      category: "Material",
      quantity: 1,
    })
    const card = refineCard(makeInventory([refined, redLevel3, safe]), refined, {
      stoneId: null,
      useSafeStone: true,
    })

    expect(refineAgain(card, refined, { stoneName: "紅精鍊石LV3", safeStone: true }).next).toBe(
      "下一次　+2 → +3・成功率 71%",
    )
  })

  it("再精鍊：到上限或沒有石頭時停用並寫原因", () => {
    const atMax = makeItem({ ...refined, refineLevel: 3 })
    const maxCard = refineCard(makeInventory([atMax]), atMax, {
      stoneId: null,
      useSafeStone: false,
    })
    const noStone = refineCard(makeInventory([refined]), refined, {
      stoneId: null,
      useSafeStone: false,
    })

    expect(refineAgain(maxCard, atMax, { stoneName: "紅精鍊石LV3", safeStone: false })).toEqual({
      label: "再精鍊",
      next: "已達上限 +3",
      disabled: true,
    })
    expect(refineAgain(noStone, refined, { stoneName: "紅精鍊石LV3", safeStone: false })).toEqual({
      label: "再精鍊",
      next: "背包裡沒有 Lv 3 精鍊石。",
      disabled: true,
    })
  })

  it("再鑽孔：持有與成功率；孔已滿或用完時停用", () => {
    const driller = (quantity: number) =>
      makeItem({ inventoryId: 40, itemId: ForgeTools.holeDriller, category: "Material", quantity })
    const ring = makeItem({ inventoryId: 2, category: "Accessory", holes: 1 })
    const full = makeItem({ ...ring, holes: 4 })

    expect(drillAgain(socketCard(makeInventory([driller(2)]), ring, null))).toEqual({
      label: "再鑽孔",
      next: "下一次　持有 2・成功率 8%",
      disabled: false,
    })
    expect(drillAgain(socketCard(makeInventory([driller(2)]), full, null)).next).toBe("孔已滿")
    expect(drillAgain(socketCard(makeInventory([]), ring, null))).toEqual({
      label: "再鑽孔",
      next: "劣質打孔石用完了",
      disabled: true,
    })
  })

  it("再合成：次數與最多花費；材料或錢不夠、任務沒完成時停用", () => {
    const ore = (quantity: number) =>
      makeItem({ inventoryId: 50, itemId: "ore", category: "Material", quantity })
    const wood = (quantity: number) =>
      makeItem({ inventoryId: 51, itemId: "wood", category: "Material", quantity })
    const locked = recipe({ requiredMission: { id: "jade", title: "玉鋼之力", completed: false } })

    expect(synthesisAgain(recipeCard(recipe(), makeInventory([ore(9), wood(9)]), 2500, 2))).toEqual(
      {
        label: "再合成",
        next: "下一次　2 次・花費 0～2,000",
        disabled: false,
      },
    )
    expect(
      synthesisAgain(recipeCard(recipe(), makeInventory([ore(2), wood(9)]), 9000, 1)).next,
    ).toBe("材料不夠了")
    expect(
      synthesisAgain(recipeCard(recipe(), makeInventory([ore(9), wood(9)]), 999, 1)).next,
    ).toBe("金錢不夠了")
    expect(synthesisAgain(recipeCard(locked, makeInventory([ore(9), wood(9)]), 9000, 1))).toEqual({
      label: "再合成",
      next: "需完成「玉鋼之力」",
      disabled: true,
    })
  })

  it("再合成精鍊石：組數與用掉；不夠或用完時停用", () => {
    const white = refineStone(1, "white-1", "白精鍊石LV1", 1, 4)
    const one = refineStone(1, "white-1", "白精鍊石LV1", 1, 1)
    const selection = { mode: "same" as const, partnerId: null, pairs: 2 }

    expect(mergeAgain(mergeCard(makeInventory([white]), white, selection), null)).toEqual({
      label: "再合成",
      next: "下一次　2 組・用掉 4 顆",
      disabled: false,
    })
    expect(mergeAgain(mergeCard(makeInventory([one]), one, selection), null)).toEqual({
      label: "再合成",
      next: "精鍊石不夠了",
      disabled: true,
    })
    expect(mergeAgain(null, null)).toEqual({
      label: "再合成",
      next: "精鍊石不夠了",
      disabled: true,
    })
  })

  it("再異類合成：對象用完、下一次改用別種時寫出來", () => {
    const white = refineStone(1, "white-3", "白精鍊石LV3", 3, 4)
    const blue = refineStone(2, "blue-3", "藍精鍊石LV3", 3, 4)
    const card = mergeCard(makeInventory([white, blue]), white, {
      mode: "cross",
      partnerId: 9,
      pairs: 1,
    })

    expect(mergeAgain(card, "yellow-3").next).toBe(
      "下一次　1 組・兩種各用掉 1 顆・改用 藍精鍊石LV3",
    )
    expect(mergeAgain(card, "blue-3").next).toBe("下一次　1 組・兩種各用掉 1 顆")
  })
})

describe("forgeFailureText", () => {
  it("背包滿時依放進去的分類", () => {
    expect(forgeFailureText(["BAG_FULL"], "Stone")).toBe("哎呀，魔石的格子已經滿了……")
    expect(forgeFailureText(["BAG_FULL"], "Weapon")).toBe("哎呀，武器的格子已經滿了……")
    expect(forgeFailureText(["BAG_FULL"], "RefineStone")).toBe("哎呀，精鍊石的格子已經滿了……")
  })

  it("金錢不足、找不到道具與其他原因用既有文字", () => {
    expect(forgeFailureText(["NOT_ENOUGH_MONEY"], null)).toBe("金錢不足")
    expect(forgeFailureText(["ITEM_NOT_FOUND"], null)).toBe("找不到這件道具")
    expect(forgeFailureText(["HOLE_OCCUPIED"], null)).toBe("這個孔已經鑲嵌了魔石")
  })

  it("沒連到伺服器時寫連線失敗", () => {
    expect(forgeFailureText(null, "Stone")).toBe("連線失敗")
  })
})
