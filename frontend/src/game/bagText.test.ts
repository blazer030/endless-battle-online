import { describe, expect, test } from "vitest"
import { emptyBonus, makeCharacter, makeInventory, makeItem } from "../test/fixtures"
import { bonusDifferences, detailRequirements, effectRow, noticeText } from "./bagText"
import { BuffVo } from "./buffs"
import { ItemUseVo, type InventoryItem, type StatBonus } from "./inventory"

const zero = makeItem().refineBonus
const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })
const consumable = (overrides: Partial<InventoryItem>) =>
  makeItem({ category: "Consumable", consumable: "Supply", ...overrides })

describe("effectRow", () => {
  test.each([
    ["補給", consumable({ supplyHealthPoints: 50, supplyManaPoints: 0 }), "回復", "HP +50"],
    [
      "補給兩項",
      consumable({ supplyHealthPoints: 50, supplyManaPoints: 25 }),
      "回復",
      "HP +50、SP +25",
    ],
    [
      "補給千分位",
      consumable({ supplyHealthPoints: 1500, supplyManaPoints: 300 }),
      "回復",
      "HP +1,500、SP +300",
    ],
    [
      "能力藥水",
      consumable({ consumable: "StatPotion", bonus: bonusOf({ strength: 3 }) }),
      "效果",
      "力量\u00A0+3",
    ],
    [
      "密藥",
      consumable({
        consumable: "Elixir",
        elixir: { kind: "Attack", multiplier: 1.05, seconds: 7200 },
      }),
      "效果",
      "物理傷害\u00A0×1.05・120 分鐘",
    ],
    [
      "經驗膠囊",
      consumable({ consumable: "ExperienceCapsule", amount: 9000 }),
      "效果",
      "經驗值 +9,000",
    ],
    ["心得書", consumable({ consumable: "ProficiencyBook", amount: 50 }), "效果", "技能點 +50"],
    ["魔石寶箱", consumable({ consumable: "StoneBox", amount: 2 }), "效果", "打開獲得 2 顆魔石"],
    [
      "精鍊寶盒",
      consumable({ consumable: "RefineBox", amount: 3 }),
      "效果",
      "打開獲得 1 顆 Lv 3 精鍊石",
    ],
    [
      "寵物蛋",
      consumable({ consumable: "PetEgg", amount: 280 }),
      "效果",
      "孵出一隻寵物・能力 ×280",
    ],
    ["捕捉器", consumable({ consumable: "Capture", amount: 8 }), "效果", "捕捉寵物・能力 ×8"],
    [
      "背包擴充券",
      consumable({ consumable: "BagExpansion", amount: 5 }),
      "效果",
      "背包任一分類 +5 格",
    ],
    [
      "固定魔石",
      makeItem({
        category: "Stone",
        stone: { random: false, fixed: bonusOf({ attack: 5 }), minimum: null, maximum: null },
      }),
      "鑲嵌效果",
      "物理攻擊\u00A0+5",
    ],
    [
      "固定魔石負值",
      makeItem({
        category: "Stone",
        stone: {
          random: false,
          fixed: bonusOf({ attack: 5, magicDefense: -2 }),
          minimum: null,
          maximum: null,
        },
      }),
      "鑲嵌效果",
      "物理攻擊\u00A0+5、魔法護甲\u00A0-2",
    ],
    [
      "隨機魔石",
      makeItem({
        category: "Stone",
        stone: {
          random: true,
          fixed: zero,
          minimum: bonusOf({ attack: 1, defense: 1 }),
          maximum: bonusOf({ attack: 5, defense: 3 }),
        },
      }),
      "鑲嵌效果",
      "物理攻擊\u00A0+1\u2060～\u20605、物理護甲\u00A0+1\u2060～\u20603",
    ],
    [
      "精鍊石",
      makeItem({
        category: "RefineStone",
        refineStoneLevel: 1,
        refineRanges: [
          { stat: "attack", minimum: 1, maximum: 2 },
          { stat: "defense", minimum: 1, maximum: 2 },
        ],
      }),
      "精鍊",
      "Lv 1：物理攻擊\u00A0+1\u2060～\u20602、物理護甲\u00A0+1\u2060～\u20602",
    ],
    [
      "HP 上限的精鍊石",
      makeItem({
        category: "RefineStone",
        refineStoneLevel: 9,
        refineRanges: [{ stat: "maxHealthPoints", minimum: 25, maximum: 50 }],
      }),
      "精鍊",
      "Lv 9：HP\u00A0上限\u00A0+25\u2060～\u206050",
    ],
    [
      "鑰匙",
      makeItem({ category: "Key", key: { placeName: "洞窟", seconds: 86400 } }),
      "效果",
      "進入 洞窟 停留 24 小時",
    ],
    [
      "鑰匙（不整除小時）",
      makeItem({ category: "Key", key: { placeName: "洞窟", seconds: 5400 } }),
      "效果",
      "進入 洞窟 停留 90 分鐘",
    ],
  ])("%s", (_, item, label, text) => {
    expect(effectRow(item)).toEqual({ label, text })
  })

  test.each([
    ["材料", makeItem({ category: "Material" })],
    ["勳章", makeItem({ category: "Medal" })],
    ["裝備", makeItem()],
  ])("%s 沒有效果列", (_, item) => {
    expect(effectRow(item)).toBeNull()
  })
})

describe("bonusDifferences", () => {
  const worn = makeItem({ inventoryId: 1, bonus: bonusOf({ attack: 8, agility: 2 }) })
  const candidate = makeItem({
    inventoryId: 2,
    bonus: bonusOf({ attack: 12 }),
    refineBonus: bonusOf({ attack: 1 }),
    sockets: [{ hole: 1, stoneId: "s", stoneName: "s", rolled: bonusOf({ strength: 2 }) }],
  })

  test("背包裡的裝備與同部位比：兩件有的加成都列出", () => {
    expect(bonusDifferences(candidate, worn)).toEqual([
      { key: "attack", label: "物理攻擊", value: 13, difference: 5 },
      { key: "strength", label: "力量", value: 2, difference: 2 },
      { key: "agility", label: "敏捷", value: 0, difference: -2 },
    ])
  })

  test("同部位空著：差值就是數值", () => {
    expect(bonusDifferences(worn, null)).toEqual([
      { key: "attack", label: "物理攻擊", value: 8, difference: 8 },
      { key: "agility", label: "敏捷", value: 2, difference: 2 },
    ])
  })

  // 規格「A ring with a rating bonus」：戰鬥值排在其他加成後面
  test("BonusDifferences_ListRatingsByNameAfterTheOtherBonuses", () => {
    const ring = makeItem({
      inventoryId: 3,
      category: "Accessory",
      bonus: bonusOf({ agility: 2, statusResistance: 25 }),
    })

    expect(bonusDifferences(ring, "worn").map(({ label, value }) => [label, value])).toEqual([
      ["敏捷", 2],
      ["異常狀態抵抗", 25],
    ])
  })

  // 規格「Items without rating bonuses are unchanged」
  test("BonusDifferences_LeaveOutZeroRatings", () => {
    expect(bonusDifferences(candidate, "worn").map(({ label }) => label)).toEqual([
      "物理攻擊",
      "力量",
    ])
  })

  test("身上那件沒有差值", () => {
    expect(bonusDifferences(worn, "worn")).toEqual([
      { key: "attack", label: "物理攻擊", value: 8, difference: null },
      { key: "agility", label: "敏捷", value: 2, difference: null },
    ])
  })
})

describe("noticeText", () => {
  const now = new Date(Date.UTC(2026, 11, 2, 12))
  const used = (values: Partial<Parameters<typeof ItemUseVo.create>[0]>) =>
    ItemUseVo.create({
      inventory: makeInventory(),
      obtained: [],
      petName: null,
      skillPoints: 0,
      levelsGained: 0,
      buff: null,
      offline: null,
      ...values,
    })

  test.each([
    [
      "魔石寶箱",
      {
        kind: "use" as const,
        item: consumable({ name: "魔石寶箱", consumable: "StoneBox" }),
        result: used({
          obtained: [
            { itemId: "a", name: "A", category: "Stone" as const, quantity: 1 },
            { itemId: "b", name: "B", category: "Stone" as const, quantity: 1 },
          ],
        }),
        now,
      },
      "使用了 魔石寶箱：獲得 A、B",
    ],
    [
      "經驗膠囊升級",
      {
        kind: "use" as const,
        item: consumable({ name: "經驗膠囊", consumable: "ExperienceCapsule", amount: 9000 }),
        result: used({ levelsGained: 1 }),
        now,
      },
      "使用了 經驗膠囊：經驗值 +9,000，升級了！",
    ],
    [
      "密藥",
      {
        kind: "use" as const,
        item: consumable({ name: "力量密藥", consumable: "Elixir" }),
        result: used({
          buff: BuffVo.create({
            kind: "Attack",
            multiplier: 1.05,
            startsAt: now,
            endsAt: new Date(now.getTime() + 7200 * 1000),
            itemId: "x",
            itemName: "力量密藥",
          }),
        }),
        now,
      },
      "力量密藥 生效：物理傷害 ×1.05，持續 120 分鐘",
    ],
    [
      "能力藥水沒有結果行",
      {
        kind: "use" as const,
        item: consumable({ name: "力量藥水", consumable: "StatPotion" }),
        result: used({}),
        now,
      },
      "使用了 力量藥水",
    ],
    [
      "放進補給欄",
      { kind: "supply" as const, item: consumable({ name: "小補給藥劑" }), quantity: 30 },
      "小補給藥劑 ×30 放進補給欄",
    ],
    ["裝備", { kind: "equip" as const, item: makeItem({ name: "鐵劍" }) }, "已裝備 鐵劍"],
    ["卸下", { kind: "unequip" as const, item: makeItem({ name: "頭盔" }) }, "已卸下 頭盔"],
    [
      "賣出一疊",
      { kind: "sell" as const, item: consumable({ name: "小補給藥劑" }), quantity: 3, money: 30 },
      "賣出 小補給藥劑 ×3，獲得 30 金錢",
    ],
    [
      "賣出一件（規格範例）",
      { kind: "sell" as const, item: makeItem({ name: "鐵劍" }), quantity: 1, money: 100 },
      "賣出 鐵劍，獲得 100 金錢",
    ],
    [
      "賣出一件（千分位）",
      { kind: "sell" as const, item: makeItem({ name: "鐵劍" }), quantity: 1, money: 1000 },
      "賣出 鐵劍，獲得 1,000 金錢",
    ],
    [
      "擴充",
      { kind: "expand" as const, category: "Consumable" as const, added: 5, capacity: 25 },
      "道具欄 +5 格，共 25 格",
    ],
  ])("%s", (_, notice, text) => {
    expect(noticeText(notice)).toBe(text)
  })
})

// 詳情卡的裝備條件：職業在前，能力比對裸點；沒有條件時是空陣列（畫面寫「無」）
describe("detailRequirements", () => {
  const character = makeCharacter({
    jobId: "job-6",
    baseStats: { ...makeCharacter().baseStats, strength: 20, agility: 12 },
  })

  test("NoRequirements", () => {
    expect(detailRequirements(makeItem(), character, makeInventory())).toEqual([])
  })

  test("JobFirstThenStats", () => {
    const item = makeItem({
      jobId: "job-7",
      requires: { strength: 30, intelligence: 0, agility: 12, spirit: 0 },
    })

    expect(detailRequirements(item, character, makeInventory())).toEqual([
      { label: "職業", value: "job-7", met: false },
      { label: "力量", value: "30", met: false },
      { label: "敏捷", value: "12", met: true },
    ])
  })

  // 規格「the check ignores the replaced item」：其他欄有效裝備的力量算進去，同一欄被換下的那件不算
  test("CountsOtherEquipmentButNotTheReplacedItem", () => {
    const ring = makeItem({
      inventoryId: 31,
      category: "Accessory",
      bonus: { ...emptyBonus, strength: 10 },
    })
    const oldSword = makeItem({ inventoryId: 32, bonus: { ...emptyBonus, strength: 10 } })
    const greatSword = makeItem({
      inventoryId: 33,
      requires: { strength: 30, intelligence: 0, agility: 0, spirit: 0 },
    })
    const wearing = (worn: InventoryItem) =>
      makeInventory([], {
        equipment: [
          {
            slot: worn.category === "Weapon" ? "Weapon" : "Accessory",
            quantity: 1,
            item: worn,
            active: true,
          },
        ],
      })

    expect(detailRequirements(greatSword, character, wearing(ring))).toEqual([
      { label: "力量", value: "30", met: true },
    ])
    expect(detailRequirements(greatSword, character, wearing(oldSword))).toEqual([
      { label: "力量", value: "30", met: false },
    ])
  })

  test("MatchingJob", () => {
    expect(detailRequirements(makeItem({ jobId: "job-6" }), character, makeInventory())).toEqual([
      { label: "職業", value: "job-6", met: true },
    ])
  })
})
