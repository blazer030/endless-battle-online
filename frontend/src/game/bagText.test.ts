import { describe, expect, test } from "vitest"
import { emptyBonus, makeCharacter, makeInventory, makeItem } from "../test/fixtures"
import { bonusDifferences, detailRequirements, effectRow } from "./bagText"
import { type InventoryItem, type StatBonus } from "./inventory"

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
    ["魔石寶箱", consumable({ consumable: "StoneBox", amount: 2 }), "效果", "打開獲得 2 顆魔石"],
    [
      "精鍊寶盒",
      consumable({ consumable: "RefineBox", amount: 3 }),
      "效果",
      "打開獲得 1 顆 Lv 3 精鍊石",
    ],
    [
      "地區蛋",
      consumable({ consumable: "PetEgg", amount: 1, eggPlaceName: "中央平原" }),
      "效果",
      "孵出一隻「中央平原」的寵物",
    ],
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
        stone: {
          kind: null,
          random: false,
          fixed: bonusOf({ attack: 5 }),
          minimum: null,
          maximum: null,
        },
      }),
      "鑲嵌效果",
      "物理攻擊\u00A0+5",
    ],
    [
      "固定魔石負值",
      makeItem({
        category: "Stone",
        stone: {
          kind: null,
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
          kind: null,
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
  ])("%s", (_, item, label, text) => {
    expect(effectRow(item)).toEqual({ label, text })
  })

  test.each([
    ["材料", makeItem({ category: "Material" })],
    ["勳章", makeItem({ category: "Medal" })],
    ["裝備", makeItem()],
    ["鑰匙", makeItem({ category: "Key" })],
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
    sockets: [
      { hole: 1, stoneId: "s", stoneName: "s", kind: null, rolled: bonusOf({ strength: 2 }) },
    ],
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

  test("BonusDifferences_ListArmorPenetrationAfterMaximumHealth", () => {
    const spear = makeItem({
      inventoryId: 4,
      bonus: bonusOf({ strength: 1, armorPenetration: 12, maxHealthPoints: 30 }),
    })

    expect(bonusDifferences(spear, makeItem({ bonus: bonusOf({ armorPenetration: 5 }) }))).toEqual([
      { key: "maxHealthPoints", label: "HP\u00A0上限", value: 30, difference: 30 },
      { key: "armorPenetration", label: "穿甲", value: 12, difference: 7 },
      { key: "strength", label: "力量", value: 1, difference: 1 },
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

describe("detailRequirements", () => {
  const character = makeCharacter({
    jobId: "job-6",
    baseStats: { ...makeCharacter().baseStats, strength: 20, agility: 12 },
  })

  test("NoRequirements", () => {
    expect(detailRequirements(makeItem(), character, makeInventory())).toEqual([])
  })

  const jobNames = new Map([
    ["job-6", "劍士"],
    ["job-7", "法師"],
  ])

  test("JobFirstThenStats", () => {
    const item = makeItem({
      jobId: "job-7",
      requires: { strength: 30, intelligence: 0, agility: 12, spirit: 0 },
    })

    expect(detailRequirements(item, character, makeInventory(), jobNames)).toEqual([
      { label: "職業", value: "法師", met: false },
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
    expect(
      detailRequirements(makeItem({ jobId: "job-6" }), character, makeInventory(), jobNames),
    ).toEqual([{ label: "職業", value: "劍士", met: true }])
  })

  test("AJobWhoseNameIsUnknown_NeverShowsItsId", () => {
    expect(
      detailRequirements(makeItem({ jobId: "job-7" }), character, makeInventory(), new Map()),
    ).toEqual([{ label: "職業", value: "—", met: false }])
  })
})
