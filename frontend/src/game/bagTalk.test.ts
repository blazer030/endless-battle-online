import { describe, expect, test } from "vitest"
import { makeInventory, makeItem, makeLevelUpReport } from "../test/fixtures"
import {
  actionFailureTalk,
  actionResultTalk,
  batchSaleFailureTalk,
  batchSaleTalk,
  boxTalk,
  entranceTalk,
  expansionTalk,
  hatchTalk,
  inactiveQuestionTalk,
  itemCardTalk,
  levelUpTalk,
  loadFailureTalk,
  saleTalk,
} from "./bagTalk"
import { BuffVo } from "./buffs"
import type { BaseStats } from "./character"
import type { InventoryItem } from "./inventory"

const zero = makeItem().refineBonus
const baseStats: BaseStats = { strength: 20, intelligence: 9, agility: 12, spirit: 8 }
const wearer = { baseStats, jobId: "warrior" }
const sword = makeItem({ inventoryId: 1, name: "鐵劍" })
const smallSupply = (overrides: Partial<InventoryItem> = {}) =>
  makeItem({
    inventoryId: 2,
    itemId: "small-supply",
    name: "小補給藥劑",
    category: "Consumable",
    consumable: "Supply",
    quantity: 30,
    ...overrides,
  })
// 道具欄 15 格放滿別的東西
const fillers = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    makeItem({ inventoryId: 100 + index, category: "Consumable", consumable: "StoneBox" }),
  )

const options = (talk: ReturnType<typeof itemCardTalk>) =>
  talk.options.map(({ label, kind, disabled, sharesRow }) =>
    [label, kind, disabled ? "停用" : null, sharesRow ? "並排" : null].filter(Boolean).join(" "),
  )
const sellAndCancel = ["賣出 secondary 並排", "取消 secondary 並排"]
const cancel = ["取消 secondary 並排"]

// 規格 bag-screen「Item card actions」的表
describe("itemCardTalk", () => {
  const strong = { strength: 50, intelligence: 0, agility: 0, spirit: 0 }
  const inBag = (item: InventoryItem) =>
    itemCardTalk(item, "bag", "bag", { inventory: makeInventory([item]), character: wearer })

  test.each([
    ["能裝備的", sword, "我要換上這件嗎？", ["裝備 primary", ...sellAndCancel]],
    [
      "條件不足的裝備",
      makeItem({ requires: strong }),
      "條件還不夠，\n我現在用不了。",
      ["裝備 primary 停用", ...sellAndCancel],
    ],
    ["補給品", smallSupply(), "我要帶這個上路嗎？", ["放進補給欄 primary", ...sellAndCancel]],
    [
      "能直接用的消耗品",
      makeItem({ category: "Consumable", consumable: "Elixir" }),
      "我要現在用掉嗎？",
      ["使用 primary", ...sellAndCancel],
    ],
    [
      "背包擴充券",
      makeItem({ category: "Consumable", consumable: "BagExpansion" }),
      "格子不夠的時候，\n我會需要它。",
      sellAndCancel,
    ],
    ["材料", makeItem({ category: "Material" }), "先留著吧，\n我之後用得到。", sellAndCancel],
    ["魔石", makeItem({ category: "Stone" }), "先留著吧，\n我之後用得到。", sellAndCancel],
    ["勳章", makeItem({ category: "Medal" }), "拿去勳章所，\n我能換些好東西。", cancel],
  ] as const)("背包裡%s", (_, item, line, expected) => {
    const talk = inBag(item)

    expect(talk.line).toBe(line)
    expect(talk.result).toBeUndefined()
    expect(options(talk)).toEqual(expected)
  })

  test("從換裝清單開的沒有賣出", () => {
    const talk = itemCardTalk(sword, "bag", "pickList", {
      inventory: makeInventory([sword]),
      character: wearer,
    })

    expect(options(talk)).toEqual(["裝備 primary", ...cancel])
  })

  const worn = (active: boolean, items: InventoryItem[] = []) =>
    itemCardTalk(sword, "Weapon", "pickList", {
      inventory: makeInventory(items, {
        equipment: [{ slot: "Weapon", quantity: 1, item: sword, active }],
      }),
      character: wearer,
    })
  const fullWeapons = Array.from({ length: 15 }, (_, index) =>
    makeItem({ inventoryId: 200 + index }),
  )
  const noRoom = {
    line: "我得先騰出位置，\n才能拿下來。",
    result: { kind: "failure", text: "背包這一類滿了" },
  }

  test("身上那件可以卸下", () => {
    expect(worn(true)).toMatchObject({ line: "要拿下來嗎？\n我會收進背包。" })
    expect(worn(true).result).toBeUndefined()
    expect(options(worn(true))).toEqual(["卸下 danger", ...cancel])
  })

  test("身上那件失效時提醒", () => {
    expect(worn(false)).toMatchObject({
      line: "條件不夠，\n它現在幫不上我。",
      result: { kind: "warning", text: "失效中" },
    })
    expect(options(worn(false))).toEqual(["卸下 danger", ...cancel])
  })

  test("放不回背包時停用卸下，失效的也先寫放不回", () => {
    for (const active of [true, false]) {
      const talk = worn(active, fullWeapons)
      expect(talk).toMatchObject(noRoom)
      expect(options(talk)).toEqual(["卸下 danger 停用", ...cancel])
    }
  })

  const wornSupply = (quantity: number, bag: InventoryItem[]) => {
    const item = smallSupply({ inventoryId: 9, quantity })
    return itemCardTalk(item, "Supply", "pickList", {
      inventory: makeInventory(bag, {
        equipment: [{ slot: "Supply", quantity, item, active: true }],
      }),
      character: wearer,
    })
  }

  // 規格「A worn item that does not fit back」「Supply unequip fills a matching stack」
  test("補給欄放得進同一種的那一疊就能卸下", () => {
    expect(wornSupply(24, fillers(15))).toMatchObject(noRoom)

    const fits = wornSupply(30, [...fillers(14), smallSupply({ quantity: 51 })])
    expect(options(fits)).toEqual(["卸下 danger", ...cancel])
  })

  // 規格「The equip action follows the adjusted stat」：46 ×1.1 ＝ 50.6 → 51
  test("條件用補正後的能力判斷", () => {
    const axe = makeItem({ requires: strong, bonus: zero })
    const talk = itemCardTalk(axe, "bag", "bag", {
      inventory: makeInventory([axe], {
        jobBonuses: [{ target: "Strength", kind: "Percent", value: 10 }],
      }),
      character: { ...wearer, baseStats: { ...baseStats, strength: 46 } },
    })

    expect(talk.line).toBe("我要換上這件嗎？")
    expect(talk.options[0]).toMatchObject({ label: "裝備", disabled: false })
  })
})

const optionTexts = (talk: {
  options: readonly { label: string; kind: string; amount?: number }[]
}) =>
  talk.options.map(({ label, kind, amount }) =>
    [label, kind, amount].filter((x) => x !== undefined),
  )

// 規格 bag-screen「Entrance and places」「Loading the bag screen」
test("入口與讀取失敗的台詞", () => {
  expect(entranceTalk.line).toBe("出發前，\n我該先整理哪邊？")
  expect(optionTexts(entranceTalk)).toEqual([
    ["裝備", "secondary"],
    ["背包", "secondary"],
  ])
  expect(loadFailureTalk).toMatchObject({
    line: "奇怪，我的背包打不開……",
    result: { kind: "failure", text: "讀取失敗" },
  })
  expect(optionTexts(loadFailureTalk)).toEqual([
    ["再試一次", "primary"],
    ["回城鎮", "secondary"],
  ])
})

// 規格「Action results」的表與 Example
describe("actionResultTalk", () => {
  const now = new Date("2026-12-28T00:00:00Z")
  const nothing = { obtained: [], hatchedPet: null, buff: null }
  const elixir = makeItem({ name: "神力秘藥", category: "Consumable", consumable: "Elixir" })
  const capsule = makeItem({
    name: "經驗膠囊",
    category: "Consumable",
    consumable: "ExperienceCapsule",
    amount: 9000,
  })
  const attackBuff = BuffVo.create({
    kind: "Attack",
    multiplier: 1.05,
    startsAt: now,
    endsAt: new Date(now.getTime() + 7200 * 1000),
    itemId: "elixir",
    itemName: "神力秘藥",
  })

  test.each([
    [{ kind: "equip", item: sword }, "已裝備 鐵劍", "嗯，我準備好了。"],
    [{ kind: "unequip", item: sword }, "已卸下 鐵劍", "我先收進背包。"],
    [
      { kind: "supply", item: smallSupply(), quantity: 30 },
      "小補給藥劑 ×30 放進補給欄",
      "這樣我就能安心上路了。",
    ],
    [
      { kind: "sell", item: smallSupply(), quantity: 3, money: 30 },
      "賣出 小補給藥劑 ×3",
      "獲得 30 金錢。",
    ],
    [{ kind: "sell", item: sword, quantity: 1, money: 3010 }, "賣出 鐵劍", "獲得 3,010 金錢。"],
    [
      { kind: "sell", item: makeItem({ name: "劍，盾" }), quantity: 1, money: 100 },
      "賣出 劍，盾",
      "獲得 100 金錢。",
    ],
    [{ kind: "sellBatch", quantity: 1200, money: 307 }, "賣出 1,200 件", "獲得 307 金錢。"],
    [
      { kind: "use", item: elixir, result: { ...nothing, buff: attackBuff }, now },
      "神力秘藥 生效",
      "物理傷害 ×1.05，持續 120 分鐘。",
    ],
    [{ kind: "use", item: capsule, result: nothing, now }, "使用了 經驗膠囊", "經驗值 +9,000。"],
    [
      {
        kind: "use",
        item: { ...capsule, name: "力量之水", consumable: "StatPotion" },
        result: nothing,
        now,
      },
      "使用了 力量之水",
      "嗯，我準備好了。",
    ],
  ] as [Parameters<typeof actionResultTalk>[0], string, string][])(
    "%#：%s",
    (outcome, text, line) => {
      expect(actionResultTalk(outcome)).toEqual({ line, result: { kind: "success", text } })
    },
  )

  test("失敗：背包已滿一句，其他一句", () => {
    const failure = (text: string, line: string) => ({ line, result: { kind: "failure", text } })
    const later = "我等一下再試試看吧。"

    expect(actionFailureTalk(["BAG_FULL"])).toEqual(failure("背包已滿", "我得先騰出一些位置。"))
    expect(actionFailureTalk(["PETS_FULL"])).toEqual(failure("獸欄已滿，放不下新的寵物了", later))
    expect(actionFailureTalk(null)).toEqual(failure("連線失敗", later))
    expect(actionFailureTalk(["SOMETHING_NEW"])).toEqual(failure("連線失敗", later))
    expect(batchSaleFailureTalk(["INVALID_QUANTITY"])).toEqual(failure("道具數量已變動", later))
    expect(batchSaleFailureTalk(null)).toEqual(failure("連線失敗", later))
  })
})

// 規格「Question before equipment becomes inactive」
test("會失效的提問", () => {
  const result = { kind: "warning", text: "有裝備會失效" }

  expect(inactiveQuestionTalk("equip")).toMatchObject({
    line: "換上的話，\n我就用不了這些了。",
    result,
  })
  expect(optionTexts(inactiveQuestionTalk("equip"))).toEqual([
    ["裝備", "primary"],
    ["取消", "secondary"],
  ])
  expect(inactiveQuestionTalk("unequip")).toMatchObject({
    line: "拿下來的話，\n我就用不了這些了。",
    result,
  })
  expect(optionTexts(inactiveQuestionTalk("unequip"))[0]).toEqual(["卸下", "danger"])
})

// 規格「Selling from the item card」
test("賣出：金額跟著數量，強化過的有警告", () => {
  const potion = smallSupply({ price: 20 })
  const plain = saleTalk(potion, 30)
  expect(plain.line).toBe("我真的\n不需要它了嗎？")
  expect(plain.result).toBeUndefined()
  expect(optionTexts(plain)).toEqual([
    ["賣出", "primary", 300],
    ["取消", "secondary"],
  ])

  const refined = saleTalk(makeItem({ price: 201, enhanced: true }), 1)
  expect(refined.result).toEqual({ kind: "warning", text: "精鍊與鑲嵌不會補償" })
  expect(optionTexts(refined)[0]).toEqual(["賣出", "danger", 100])
})

// 規格「Batch sale confirmation」：7＋200＋230＝437
test("批次賣出確認：件數、總額與警告", () => {
  const row = (item: InventoryItem, quantity: number, money: number) => ({ item, quantity, money })
  const steel = makeItem({ inventoryId: 5, price: 400, enhanced: true })
  const rows = [row(steel, 1, 200), row(sword, 1, 7), row(smallSupply(), 23, 230)]

  const talk = batchSaleTalk(rows)
  expect(talk.line).toBe("一共 25 件，\n我都不需要了嗎？")
  expect(talk.result).toEqual({ kind: "warning", text: "精鍊與鑲嵌不會補償" })
  expect(optionTexts(talk)).toEqual([
    ["賣出", "danger", 437],
    ["取消", "secondary"],
  ])

  const plain = batchSaleTalk(rows.slice(1))
  expect(plain.result).toBeUndefined()
  expect(optionTexts(plain)[0]).toEqual(["賣出", "primary", 237])
})

// 規格「Expanding a category」
describe("expansionTalk", () => {
  const talk = (tickets: number, expanded: boolean) =>
    expansionTalk({ category: "Consumable", tickets, step: 5, expanded })

  test("有券、沒券", () => {
    expect(talk(2, false)).toMatchObject({ line: "用一張擴充券，\n我就能多帶 5 格。" })
    expect(talk(2, false).result).toBeUndefined()
    expect(talk(2, false).options).toMatchObject([
      { label: "擴充", kind: "primary", disabled: false },
      { label: "取消", kind: "secondary" },
    ])
    expect(talk(0, false)).toMatchObject({
      line: "擴充券都用完了，\n我得再找找。",
      options: [{ label: "擴充", disabled: true }, { label: "取消" }],
    })
  })

  test("擴充成功後留在這一步", () => {
    const result = { kind: "success", text: "道具欄 +5 格" }
    expect(talk(1, true)).toMatchObject({
      line: "我又能多帶一些了。",
      result,
      options: [{ label: "擴充", disabled: false }, { label: "好了" }],
    })
    expect(talk(0, true)).toMatchObject({
      line: "擴充券都用完了，\n我得再找找。",
      result,
      options: [{ label: "擴充", disabled: true }, { label: "好了" }],
    })
  })
})

// 規格「Opening a box」
test("開箱：還有同一種時可以再開", () => {
  const more = boxTalk("魔石寶箱", { obtained: 1, left: 2 })
  expect(more).toMatchObject({
    line: "我拿到這個！\n剩 2 個，還要開嗎？",
    result: { kind: "success", text: "打開了 魔石寶箱" },
  })
  expect(optionTexts(more)).toEqual([
    ["再開一個", "primary"],
    ["收好", "secondary"],
  ])
  expect(boxTalk("大魔石寶箱", { obtained: 2, left: 0 })).toMatchObject({
    line: "我拿到這些！",
    options: [],
  })
})

test("孵蛋：還有同一種蛋時可以再孵", () => {
  const more = hatchTalk("香茅史萊姆", 2)
  expect(more).toMatchObject({
    line: "以後請多指教！\n蛋還有 2 顆，要接著孵嗎？",
    result: { kind: "success", text: "孵出了 香茅史萊姆" },
  })
  expect(optionTexts(more)).toEqual([
    ["再孵一個", "primary"],
    ["收好", "secondary"],
  ])
  expect(hatchTalk("香茅史萊姆", 0)).toMatchObject({ line: "以後請多指教！", options: [] })
})

// 規格 level-up-popup「Level-up popup after an item gives levels」
test("升級", () => {
  expect(levelUpTalk(makeLevelUpReport({ levelAfter: 13 }))).toEqual({
    line: "我又變強了！",
    result: { kind: "success", text: "升到 Lv 13" },
  })
})
