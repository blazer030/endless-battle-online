import { describe, expect, it } from "vitest"
import {
  emptyBonus,
  makeCharacter,
  makeInventory,
  makeItem,
  noSources,
  plainResult,
} from "../test/fixtures"
import { ForgeResultVo, RecipeVo, SynthesisVo, UnsocketVo } from "./forge"
import type { ForgeData } from "./forgePlaces"
import {
  confirmationTalk,
  drillOutcome,
  failureTalk,
  outcomeTalk,
  refineOutcome,
  removeOutcome,
  socketOutcome,
  synthesisOutcome,
  type ForgeStep,
} from "./forgeTalk"
import { ForgeTools, type InventoryItem } from "./inventory"

const sword = (level: number, overrides: Partial<InventoryItem> = {}) =>
  makeItem({
    inventoryId: 1,
    itemId: "sword",
    name: "鐵劍",
    refineLevel: level,
    refineMax: 9,
    refineBonus: { ...emptyBonus, attack: 3 },
    ...overrides,
  })
const refineStone = (id: number, name: string, level: number) =>
  makeItem({
    inventoryId: id,
    itemId: name,
    name,
    category: "RefineStone",
    refineStoneLevel: level,
    refineRanges: [{ stat: "spirit", minimum: 6, maximum: 7 }],
  })
const tool = (itemId: string, quantity: number) =>
  makeItem({ inventoryId: 90, itemId, category: "Material", quantity })
const lifeStone = makeItem({
  inventoryId: 41,
  itemId: "life-1",
  name: "生命魔石LV1",
  category: "Stone",
  stone: {
    kind: "maxHealthPoints",
    random: false,
    fixed: { ...emptyBonus, maxHealthPoints: 300 },
    minimum: null,
    maximum: null,
  },
})
const socketed = (hole: number) => ({
  hole,
  stoneId: "attack-1",
  stoneName: "物理攻擊魔石LV1",
  kind: "physicalAttack",
  rolled: { ...emptyBonus, attack: 10 },
})
const recipe = (overrides: Partial<Parameters<typeof RecipeVo.create>[0]> = {}) =>
  RecipeVo.create({
    id: "shield",
    resultItemId: "shield",
    resultName: "鐵盾",
    resultCategory: "Hand",
    resultQuantity: 1,
    materials: [{ itemId: "ore", name: "鐵礦", quantity: 1, sources: noSources }],
    result: plainResult,
    successRate: 60,
    costPerAttempt: 1000,
    requiredMission: null,
    ...overrides,
  })
const ore = (quantity: number) =>
  makeItem({ inventoryId: 60, itemId: "ore", category: "Material", quantity })

const dataWith = (items: InventoryItem[], overrides: Partial<ForgeData> = {}): ForgeData => ({
  character: makeCharacter({ money: 100_000 }),
  inventory: makeInventory(items),
  recipes: [recipe()],
  stoneRecipes: [],
  refineStones: [],
  ...overrides,
})
const refineStep = (stoneId: string, useSafeStone = false): ForgeStep & { kind: "refine" } => ({
  kind: "refine",
  inventoryId: 1,
  stoneId,
  useSafeStone,
})

describe("精鍊確認", () => {
  it("寫道具、箭頭、選的石頭、成功率與安全精鍊石", () => {
    const data = dataWith([sword(1), refineStone(20, "紅精鍊石LV2", 2)])

    const talk = confirmationTalk(refineStep("紅精鍊石LV2"), data)

    expect(talk).toMatchObject({
      line: "要敲上去了。\n準備好了嗎？",
      card: {
        heading: { title: "鐵劍 +1", subtitle: "武器" },
        arrow: ["+1", "+2"],
        sections: [{ title: "紅精鍊石LV2", tags: [{ name: "精神" }] }],
        lines: [{ label: "成功率", value: "81%", tone: "good" }],
        safeStone: { owned: 0, on: false },
      },
      action: { label: "精鍊", step: refineStep("紅精鍊石LV2") },
      close: "取消",
    })
  })

  it("身上的寫「裝備中」，低於 50% 換台詞、成功率警示", () => {
    const inventory = makeInventory([refineStone(20, "紅精鍊石LV6", 6)], {
      equipment: [{ slot: "Weapon", quantity: 1, item: sword(5), active: true }],
    })

    expect(
      confirmationTalk(refineStep("紅精鍊石LV6"), { ...dataWith([]), inventory }),
    ).toMatchObject({
      line: "這一級不好敲，\n碎了可別怪我。",
      card: {
        heading: { subtitle: "武器・裝備中" },
        lines: [{ value: "41%", tone: "bad" }],
      },
    })
  })
})

describe("鑲嵌、拆下、鑽孔的確認", () => {
  const item = sword(0, { holes: 3, sockets: [socketed(1)] })

  it("鑲嵌寫魔石與效果", () => {
    const step: ForgeStep = { kind: "socket", inventoryId: 1, hole: 2, stoneId: "life-1" }

    expect(confirmationTalk(step, dataWith([item, lifeStone]))).toMatchObject({
      line: "這顆配得不錯。\n要鑲上去嗎？",
      card: { sections: [{ title: "生命魔石LV1", tags: [{ value: "+300" }] }] },
      action: { label: "鑲嵌", step },
    })
  })

  it("拆下先警告", () => {
    const step: ForgeStep = { kind: "remove", inventoryId: 1, hole: 1 }

    expect(
      confirmationTalk(step, dataWith([item, tool(ForgeTools.stoneRemover, 3)])),
    ).toMatchObject({
      result: { kind: "warning", text: "魔石可能會碎" },
      line: "拆下來的石頭\n大多保不住，要拆嗎？",
      card: {
        heading: { title: "物理攻擊魔石LV1", subtitle: "魔石" },
        sections: [{ title: "拆下後失去", tags: [{ value: "+10" }] }],
        lines: [
          { label: "魔石回收", value: "24%" },
          { label: "分離魔石LV1", value: "持有 3" },
        ],
      },
      action: { label: "拆下", danger: true, step },
    })
  })

  it("沒有分離魔石時不能拆", () => {
    const step: ForgeStep = { kind: "remove", inventoryId: 1, hole: 1 }

    expect(confirmationTalk(step, dataWith([item]))).toMatchObject({
      line: "沒有拆石頭的工具，\n我拆不下來。",
      action: { label: "拆下", step: null },
    })
  })

  it("鑽孔寫孔數變化、成功率與打孔石", () => {
    const step: ForgeStep = { kind: "drill", inventoryId: 1 }

    expect(confirmationTalk(step, dataWith([item, tool(ForgeTools.holeDriller, 2)]))).toMatchObject(
      {
        line: "打孔全看運氣。\n要試試嗎？",
        card: {
          arrow: ["3 孔", "4 孔"],
          lines: [
            { label: "成功率", value: "8%" },
            { label: "劣質打孔石", value: "持有 2" },
          ],
        },
        action: { label: "鑽孔", step },
      },
    )
  })
})

describe("合成確認", () => {
  const step = (count: number): ForgeStep => ({ kind: "synthesis", recipeId: "shield", count })

  it("不到 100% 的花費從 0 寫起；數量最多到可以做的次數", () => {
    expect(confirmationTalk(step(2), dataWith([ore(2)]))).toMatchObject({
      line: "材料給我，\n剩下的交給爐子。",
      card: {
        heading: { title: "鐵盾", subtitle: "手部" },
        lines: [
          { label: "成功率", value: "60%" },
          { label: "花費", value: "0～2,000" },
        ],
        count: { value: 2, maximum: 2 },
      },
      action: { label: "合成", step: step(2) },
    })
  })

  it("一定成功的寫總額", () => {
    const data = dataWith([ore(2)], { recipes: [recipe({ successRate: 100 })] })

    expect(confirmationTalk(step(2), data)?.card.lines?.[1]?.value).toBe("2,000")
  })
})

describe("精鍊結果", () => {
  const before = sword(1)
  const stones = [refineStone(20, "紅精鍊石LV2", 2)]

  it("成功：這次加上的、合計，箭頭與下一次是下一次要做的", () => {
    const after = sword(2, { refineBonus: { ...emptyBonus, attack: 3, spirit: 7 } })
    const data = dataWith([after, refineStone(30, "紅精鍊石LV3", 3)])
    const outcome = refineOutcome(
      refineStep("紅精鍊石LV2"),
      dataWith([before, ...stones]),
      ForgeResultVo.create({ success: true, inventory: data.inventory }),
    )

    expect(outcomeTalk(outcome, data)).toMatchObject({
      result: { kind: "success", text: "精鍊成功" },
      line: "成了！\n這把更利了。",
      card: {
        arrow: ["+2", "+3"],
        sections: [
          { title: "剛才加上", tags: [{ name: "精神", value: "+7" }] },
          { title: "精鍊加成合計", tags: [{ name: "物理攻擊" }, { name: "精神" }] },
        ],
        next: [
          { kind: "text", text: "紅精鍊石LV3" },
          { kind: "stat", name: "成功率", value: "71%", negative: false },
        ],
      },
      action: { label: "再精鍊", step: refineStep("紅精鍊石LV3") },
      close: "好了",
    })
  })

  it("防具成功換台詞", () => {
    const helmet = sword(1, { category: "Head" })
    const inventory = makeInventory([{ ...helmet, refineLevel: 2 }])
    const outcome = refineOutcome(
      refineStep("紅精鍊石LV2"),
      dataWith([helmet, ...stones]),
      ForgeResultVo.create({ success: true, inventory }),
    )

    expect(outcomeTalk(outcome, { ...dataWith([]), inventory })?.line).toBe(
      "成了！\n這件更結實了。",
    )
  })

  const failed = (items: InventoryItem[], useSafeStone = false) => {
    const data = dataWith([before, ...items])
    const outcome = refineOutcome(
      refineStep("白精鍊石LV2", useSafeStone),
      dataWith([before, refineStone(20, "白精鍊石LV2", 2)]),
      ForgeResultVo.create({ success: false, inventory: data.inventory }),
    )
    return outcomeTalk(outcome, data)
  }

  it("失敗：碎了精鍊石；同一種用完了改用別種", () => {
    expect(failed([refineStone(21, "紅精鍊石LV2", 2)])).toMatchObject({
      result: { kind: "failure", text: "精鍊失敗" },
      line: "石頭碎了。\n裝備沒事，放心。",
      card: {
        sections: [{ title: "碎了", tags: [{ kind: "text", text: "白精鍊石LV2" }] }],
        next: [{ text: "改用 紅精鍊石LV2" }, {}],
      },
      action: { step: refineStep("紅精鍊石LV2") },
    })
  })

  it("用安全精鍊石失敗：還有的話下一次也用", () => {
    const talk = failed(
      [refineStone(20, "白精鍊石LV2", 2), tool(ForgeTools.safeRefineStone, 1)],
      true,
    )

    expect(talk).toMatchObject({
      line: "安全石替它擋下了，\n精鍊石還在。",
      card: {
        sections: [{ tags: [{ text: "安全精鍊石" }] }],
        next: [{ text: "白精鍊石LV2" }, { text: "安全精鍊石" }, { name: "成功率" }],
      },
      action: { step: refineStep("白精鍊石LV2", true) },
    })
  })

  it("安全精鍊石用完了：寫出來，下一次不用", () => {
    const talk = failed([refineStone(20, "白精鍊石LV2", 2)], true)

    expect(talk?.card.next).toContainEqual({
      kind: "note",
      text: "安全精鍊石用完了",
    })
    expect(talk?.action?.step).toEqual(refineStep("白精鍊石LV2"))
  })

  it.each([
    ["到上限", sword(3, { refineMax: 3 }), "已達上限 +3"],
    ["沒有下一級的石頭", sword(2), "背包裡沒有 Lv 3 精鍊石"],
  ])("%s：沒有箭頭、不能再做", (_, after, reason) => {
    const data = dataWith([after])
    const outcome = refineOutcome(
      refineStep("紅精鍊石LV2"),
      dataWith([before, ...stones]),
      ForgeResultVo.create({ success: true, inventory: data.inventory }),
    )

    const talk = outcomeTalk(outcome, data)

    expect(talk?.card.arrow).toBeUndefined()
    expect(talk?.card.next).toEqual([{ kind: "note", text: reason }])
    expect(talk?.action).toEqual({ label: "再精鍊", step: null })
  })
})

describe("鑲嵌與拆下的結果", () => {
  it("鑲嵌：寫魔石與擲出的效果，沒有選項", () => {
    const after = sword(0, { holes: 2, sockets: [socketed(2)] })
    const data = dataWith([after])
    const outcome = socketOutcome(
      { kind: "socket", inventoryId: 1, hole: 2, stoneId: "attack-1" },
      data.inventory,
    )

    expect(outcomeTalk(outcome, data)).toMatchObject({
      result: { kind: "success", text: "鑲嵌完成" },
      line: "嵌得剛剛好。",
      card: {
        heading: { stones: [null, "attack-1"] },
        sections: [{ title: "物理攻擊魔石LV1", tags: [{ value: "+10" }] }],
      },
      action: null,
      close: null,
    })
  })

  it.each([
    [true, "success", "魔石回收了", "運氣不錯，\n石頭完好無缺。", "回到背包"],
    [false, "failure", "魔石碎了", "石頭碎了，\n不過孔空出來了。", "碎了"],
  ])("拆下：回收 %s", (recovered, kind, text, line, subtitle) => {
    const before = dataWith([sword(0, { holes: 1, sockets: [socketed(1)] })])
    const after = dataWith([sword(0, { holes: 1 })])
    const outcome = removeOutcome(
      { kind: "remove", inventoryId: 1, hole: 1 },
      before,
      UnsocketVo.create({ success: true, recovered, inventory: after.inventory }),
    )

    expect(outcomeTalk(outcome, after)).toMatchObject({
      result: { kind, text },
      line,
      card: { heading: { title: "物理攻擊魔石LV1", subtitle } },
      close: null,
    })
  })
})

describe("鑽孔結果", () => {
  const drilled = (success: boolean, holes: number, drillers: number) => {
    const data = dataWith([
      sword(0, { holes }),
      ...(drillers > 0 ? [tool(ForgeTools.holeDriller, drillers)] : []),
    ])
    const vo = ForgeResultVo.create({ success, inventory: data.inventory })
    return outcomeTalk(drillOutcome({ kind: "drill", inventoryId: 1 }, vo), data)
  }

  it("成功：下一次寫打孔石與成功率", () => {
    expect(drilled(true, 2, 3)).toMatchObject({
      result: { kind: "success", text: "鑽孔成功" },
      line: "打通了！\n又能多放一顆。",
      card: {
        arrow: ["2 孔", "3 孔"],
        next: [{ text: "持有 3" }, { name: "成功率", value: "8%", negative: true }],
      },
      action: { label: "再鑽孔", step: { kind: "drill", inventoryId: 1 } },
    })
  })

  it.each([
    [false, 2, 0, "劣質打孔石用完了"],
    [true, 4, 1, "孔已滿"],
  ])("不能再鑽", (success, holes, drillers, reason) => {
    const talk = drilled(success, holes, drillers)

    expect(talk?.card.arrow).toBeUndefined()
    expect(talk?.card.next).toEqual([{ kind: "note", text: reason }])
    expect(talk?.action?.step).toBeNull()
  })
})

describe("合成結果", () => {
  const outcomeOf = (data: ForgeData, successes: number, attempts: number) =>
    synthesisOutcome(
      { kind: "synthesis", recipeId: "shield", count: attempts },
      SynthesisVo.create({
        successes,
        attempts,
        cost: successes * 1000,
        inventory: data.inventory,
      }),
    )

  it("至少成功一次：得到的數量、成功與失敗幾次、花費", () => {
    const data = dataWith([ore(5)])

    expect(outcomeTalk(outcomeOf(data, 2, 3), data)).toMatchObject({
      result: { kind: "success", text: "合成成功" },
      line: "出爐了，\n拿去看看。",
      card: {
        gains: [{ name: "鐵盾", quantity: "×2" }],
        lines: [
          { label: "成功", value: "2 次" },
          { label: "失敗", value: "1 次" },
          { label: "花費", value: "2,000" },
        ],
        next: [{ kind: "text", text: "3 次" }],
      },
      action: { label: "再合成", step: { kind: "synthesis", recipeId: "shield", count: 3 } },
    })
  })

  it("沒有失敗就不寫失敗", () => {
    const data = dataWith([ore(5)])

    expect(outcomeTalk(outcomeOf(data, 3, 3), data)?.card.lines?.map(({ label }) => label)).toEqual(
      ["成功", "花費"],
    )
  })

  it("全部失敗", () => {
    const data = dataWith([ore(5)])

    expect(outcomeTalk(outcomeOf(data, 0, 3), data)).toMatchObject({
      result: { kind: "failure", text: "合成失敗" },
      line: "爐子沒給面子，\n材料都燒掉了。",
      card: { gains: [], lines: [{ value: "0 次" }, { value: "3 次" }, { value: "0" }] },
    })
  })

  it("剩下的材料不夠做同樣次數時降下來", () => {
    const data = dataWith([ore(1)])

    expect(outcomeTalk(outcomeOf(data, 1, 3), data)).toMatchObject({
      card: { next: [{ text: "1 次" }] },
      action: { step: { count: 1 } },
    })
  })

  it.each([
    ["材料", dataWith([]), "材料不夠了"],
    ["錢", dataWith([ore(5)], { character: makeCharacter({ money: 10 }) }), "金錢不夠了"],
    [
      "任務",
      dataWith([ore(5)], {
        recipes: [recipe({ requiredMission: { id: "m", title: "玉鋼之力", completed: false } })],
      }),
      "需完成「玉鋼之力」",
    ],
  ])("不能再做：%s", (_, data, reason) => {
    expect(outcomeTalk(outcomeOf(data, 1, 1), data)).toMatchObject({
      card: { next: [{ kind: "note", text: reason }] },
      action: { step: null },
    })
  })
})

describe("failureTalk", () => {
  it.each([
    [["BAG_FULL"], "Stone", "魔石的格子滿了", "先騰出位置，\n我再動手。"],
    [["NOT_ENOUGH_MONEY"], null, "金錢不足", "工錢不夠，\n攢夠了再來。"],
    [["ITEM_NOT_FOUND"], null, "找不到這件道具", "東西不在了？\n再找找看。"],
    [["WHAT_IS_THIS"], null, "連線失敗", "風箱卡住了，\n等一下再來一次。"],
    [null, null, "連線失敗", "風箱卡住了，\n等一下再來一次。"],
  ] as const)("%s", (reasons, category, text, line) => {
    expect(failureTalk(reasons, category)).toEqual({ text, line })
  })
})
