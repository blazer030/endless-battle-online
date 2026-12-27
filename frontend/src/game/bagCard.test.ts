import { describe, expect, test } from "vitest"
import {
  agilityAndSpiritCombatWeights,
  makeInventory,
  makeItem,
  makeLevelUpReport,
} from "../test/fixtures"
import {
  effectBlock,
  equipmentRows,
  fitTags,
  levelUpCard,
  pickListItems,
  rowTags,
  statsAfter,
} from "./bagCard"
import { defaultSort } from "./bag"
import { textTag, type ItemTag } from "./itemTags"
import type { BaseStats } from "./character"
import type { InventoryItem, StatBonus } from "./inventory"

const zero = makeItem().refineBonus
const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })
const requiring = (values: Partial<InventoryItem["requires"]>): InventoryItem["requires"] => ({
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  ...values,
})
const baseOf = (stats: Partial<BaseStats>) => ({
  baseStats: { strength: 0, intelligence: 0, agility: 0, spirit: 0, ...stats },
  baseMaxHealthPoints: 412,
  baseMaxManaPoints: 97,
  jobId: "warrior",
})
const read = (rows: ReturnType<typeof statsAfter>) =>
  rows.map(({ name, result, direction }) => `${name} ${result} ${direction === "up" ? "▲" : "▼"}`)

// 規格 bag-screen「Item card」的 After wearing 四個 Example
describe("statsAfter：換上之後", () => {
  test("swap", () => {
    const worn = makeItem({ inventoryId: 1, bonus: bonusOf({ attack: 8 }) })
    const sword = makeItem({ inventoryId: 2, bonus: bonusOf({ attack: 12, strength: 2 }) })
    const inventory = makeInventory([sword], {
      bonus: worn.bonus,
      equipment: [{ slot: "Weapon", quantity: 1, item: worn, active: true }],
      jobDamage: {
        physicalWeights: { strength: 1.2, intelligence: 0, agility: 0.4, spirit: 0 },
        magicWeights: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
      },
      combatWeights: {
        ...agilityAndSpiritCombatWeights,
        hit: { strength: 0.3, intelligence: 0, agility: 0.7, spirit: 0 },
        physicalArmor: { strength: 0.2, intelligence: 0, agility: 0, spirit: 0 },
      },
    })

    expect(
      read(statsAfter(baseOf({ strength: 20, agility: 10 }), inventory, sword, "bag")),
    ).toEqual(["力量 22 ▲", "物理傷害 34 ▲", "命中 14 ▲"])
  })

  test("ratings", () => {
    const ring = makeItem({
      category: "Accessory",
      bonus: bonusOf({ agility: 2, statusResistance: 25 }),
    })
    const noDamage = { strength: 0, intelligence: 0, agility: 0, spirit: 0 }
    const inventory = makeInventory([ring], {
      jobDamage: { physicalWeights: noDamage, magicWeights: noDamage },
    })

    expect(read(statsAfter(baseOf({ agility: 10, spirit: 10 }), inventory, ring, "bag"))).toEqual([
      "敏捷 12 ▲",
      "物理暴擊 12 ▲",
      "物理暴擊抵抗 12 ▲",
      "命中 12 ▲",
      "迴避 12 ▲",
      "異常狀態抵抗 35 ▲",
    ])
  })

  test("armor", () => {
    const armor = makeItem({
      category: "Body",
      bonus: bonusOf({ defense: 25, maxHealthPoints: 100 }),
    })
    const inventory = makeInventory([armor], {
      combatWeights: {
        ...agilityAndSpiritCombatWeights,
        physicalArmor: { strength: 0.2, intelligence: 0, agility: 0, spirit: 0 },
      },
    })
    const base = { ...baseOf({ strength: 20 }), baseMaxHealthPoints: 900 }

    expect(read(statsAfter(base, inventory, armor, "bag"))).toEqual([
      "HP 上限 1000 ▲",
      "物理護甲 29 ▲",
    ])
  })

  test("job bonus", () => {
    const sword = makeItem({ bonus: bonusOf({ strength: 2 }) })
    const inventory = makeInventory([sword], {
      jobBonuses: [{ target: "Strength", kind: "Percent", value: 10 }],
    })

    expect(read(statsAfter(baseOf({ strength: 40 }), inventory, sword, "bag"))[0]).toBe("力量 46 ▲")
  })

  test("條件不足、沒有值會變、非裝備都是空的", () => {
    const axe = makeItem({ requires: requiring({ strength: 50 }), bonus: bonusOf({ strength: 4 }) })
    const plain = makeItem({ inventoryId: 2, bonus: zero })
    const potion = makeItem({ inventoryId: 3, category: "Consumable", consumable: "Supply" })
    const inventory = makeInventory([axe, plain, potion])
    const base = baseOf({ strength: 46 })

    expect(statsAfter(base, inventory, axe, "bag")).toEqual([])
    expect(statsAfter(base, inventory, plain, "bag")).toEqual([])
    expect(statsAfter(base, inventory, potion, "bag")).toEqual([])
    expect(statsAfter(base, inventory, potion, "Supply")).toEqual([])
  })
})

// 規格「After taking off shows the loss from an item that would become inactive」
test("statsAfter：拿下戒指時，跟著失效的靴子也算進去", () => {
  const ring = makeItem({ inventoryId: 1, category: "Accessory", bonus: bonusOf({ agility: 5 }) })
  const boots = makeItem({
    inventoryId: 2,
    category: "Foot",
    bonus: bonusOf({ defense: 20 }),
    requires: requiring({ agility: 50 }),
  })
  const inventory = makeInventory([], {
    bonus: bonusOf({ agility: 5, defense: 20 }),
    equipment: [
      { slot: "Accessory", quantity: 1, item: ring, active: true },
      { slot: "Foot", quantity: 1, item: boots, active: true },
    ],
  })

  expect(read(statsAfter(baseOf({ agility: 48 }), inventory, ring, "Accessory"))).toEqual(
    expect.arrayContaining(["敏捷 48 ▼", "物理護甲 0 ▼"]),
  )
})

// 標籤的字；名稱與數值之間的不斷行空白當成一般空白比
const tagTexts = (tags: readonly ItemTag[]) =>
  tags.map((tag) =>
    (tag.kind === "stat" ? `${tag.name} ${tag.value}` : tag.text)
      .replaceAll("\u00a0", " ")
      .replaceAll("\u2060", ""),
  )

const supply = (overrides: Partial<InventoryItem> = {}) =>
  makeItem({
    inventoryId: 50,
    itemId: "small-supply",
    name: "小補給藥劑",
    category: "Consumable",
    consumable: "Supply",
    supplyHealthPoints: 50,
    supplyManaPoints: 25,
    bonus: zero,
    ...overrides,
  })

// 規格「Equipment page」的 Seven rows、「Inactive boots on the equipment page」
describe("equipmentRows", () => {
  const sword = makeItem({ name: "鋼劍", refineLevel: 2, bonus: bonusOf({ attack: 28 }) })
  const potions = supply({ quantity: 24 })

  test("七列依部位順序，補給寫數量", () => {
    const inventory = makeInventory([], {
      equipment: [
        { slot: "Supply", quantity: 24, item: potions, active: true },
        { slot: "Weapon", quantity: 1, item: sword, active: true },
      ],
    })

    expect(
      equipmentRows(inventory).map(({ slot, slotName, title, tags, worn }) => [
        slot,
        slotName,
        title,
        tagTexts(tags),
        worn !== null,
      ]),
    ).toEqual([
      ["Weapon", "武器", "鋼劍 +2", ["物理攻擊 +28"], true],
      ["Head", "頭部", "沒有頭部裝備", [], false],
      ["Body", "身體", "沒有身體裝備", [], false],
      ["Hand", "手部", "沒有手部裝備", [], false],
      ["Foot", "腳部", "沒有腳部裝備", [], false],
      ["Accessory", "飾品", "沒有飾品裝備", [], false],
      ["Supply", "補給", "小補給藥劑 ×24", ["HP +50", "SP +25"], true],
    ])
  })

  test("補給欄空著寫沒有補給", () => {
    expect(equipmentRows(makeInventory()).at(-1)?.title).toBe("沒有補給")
  })
})

// 跟道具卡的「能力」同一組值：本體＋精鍊＋魔石
test("rowTags：裝備每項能力一個，戰鬥值在後", () => {
  const boots = makeItem({
    category: "Foot",
    bonus: bonusOf({ evasion: 120, defense: 3 }),
    refineBonus: bonusOf({ defense: 2 }),
  })

  expect(tagTexts(rowTags(boots))).toEqual(["物理護甲 +5", "迴避 +120"])
})

describe("fitTags：一行放不下的收成「另 N 項」", () => {
  const stat = (name: string, value: string): ItemTag => ({
    kind: "stat",
    name,
    value,
    negative: false,
  })

  test("放得下就全部列", () => {
    const tags = [stat("物理攻擊", "+5"), stat("敏捷", "+7")]
    expect(fitTags(tags)).toEqual(tags)
  })

  test("放不下的數量算在最後一個裡", () => {
    const tags = ["物理攻擊", "物理護甲", "魔法護甲", "智力", "敏捷"].map((name) =>
      stat(name, "+15"),
    )
    expect(fitTags(tags)).toEqual([...tags.slice(0, 2), textTag("另 3 項")])
  })
})

// 規格「Equipment pick list」的 The supply pick list、「Sorting」
test("pickListItems：補給只列補給品，照該分類的排序", () => {
  const large = supply({ inventoryId: 51, itemId: "large", quantity: 3, contentOrder: 9 })
  const small = supply({ quantity: 37, contentOrder: 1 })
  const others = (["Elixir", "StoneBox"] as const).map((consumable, index) =>
    makeItem({ inventoryId: 60 + index, category: "Consumable", consumable }),
  )
  const swords = [1, 2].map((inventoryId) => makeItem({ inventoryId, contentOrder: -inventoryId }))
  const inventory = makeInventory([large, ...others, small, ...swords])

  expect(pickListItems(inventory, "Supply", defaultSort)).toEqual([small, large])
  expect(
    pickListItems(inventory, "Weapon", { key: "acquired", descending: false }).map(
      ({ inventoryId }) => inventoryId,
    ),
  ).toEqual([1, 2])
  expect(pickListItems(inventory, "Head", defaultSort)).toEqual([])
})

// 規格「Item card」的 Example effect blocks
describe("effectBlock", () => {
  const consumable = (overrides: Partial<InventoryItem>) =>
    makeItem({ category: "Consumable", bonus: zero, ...overrides })
  const stone = (overrides: Partial<NonNullable<InventoryItem["stone"]>>) =>
    makeItem({
      category: "Stone",
      stone: { kind: null, random: false, fixed: zero, minimum: null, maximum: null, ...overrides },
    })

  test.each([
    [supply({ supplyManaPoints: 0 }), "效果", ["HP +50"]],
    [supply({ supplyHealthPoints: 1500, supplyManaPoints: 300 }), "效果", ["HP +1,500", "SP +300"]],
    [
      consumable({ consumable: "StatPotion", bonus: bonusOf({ strength: 3 }) }),
      "效果",
      ["力量 +3"],
    ],
    [
      consumable({
        consumable: "Elixir",
        elixir: { kind: "Attack", multiplier: 1.05, seconds: 7200 },
      }),
      "效果",
      ["物理傷害 ×1.05・120 分鐘"],
    ],
    [consumable({ consumable: "ExperienceCapsule", amount: 9000 }), "效果", ["經驗值 +9,000"]],
    [consumable({ consumable: "StoneBox", amount: 2 }), "效果", ["打開獲得 2 顆魔石"]],
    [consumable({ consumable: "RefineBox", amount: 3 }), "效果", ["打開獲得 1 顆 Lv 3 精鍊石"]],
    [
      consumable({ consumable: "PetEgg", eggPlaceName: "中央平原" }),
      "效果",
      ["孵出一隻「中央平原」的寵物"],
    ],
    [consumable({ consumable: "BagExpansion", amount: 5 }), "效果", ["背包任一分類 +5 格"]],
    [
      stone({ fixed: bonusOf({ attack: 5, magicDefense: -2 }) }),
      "鑲嵌效果",
      ["物理攻擊 +5", "魔法護甲 -2"],
    ],
    [
      stone({
        random: true,
        minimum: bonusOf({ attack: 1, defense: 1 }),
        maximum: bonusOf({ attack: 5, defense: 3 }),
      }),
      "鑲嵌效果",
      ["物理攻擊 +1～5", "物理護甲 +1～3"],
    ],
    [
      makeItem({
        category: "RefineStone",
        refineStoneLevel: 1,
        refineRanges: [
          { stat: "attack", minimum: 1, maximum: 2 },
          { stat: "defense", minimum: 1, maximum: 2 },
        ],
      }),
      "精鍊 Lv 1",
      ["物理攻擊 +1～2", "物理護甲 +1～2"],
    ],
  ])("%#", (item, heading, tags) => {
    const block = effectBlock(item)

    expect(block?.heading).toBe(heading)
    expect(tagTexts(block?.tags ?? [])).toEqual(tags)
  })

  test.each(["Material", "Medal", "Key", "Weapon"] as const)("%s 沒有", (category) => {
    expect(effectBlock(makeItem({ category }))).toBeNull()
  })
})

// 規格 level-up-popup「A capsule that gains two levels」與後兩條
describe("levelUpCard", () => {
  const report = makeLevelUpReport({
    proficiency: 800,
    growth: { strength: 4, intelligence: 0, agility: 2, spirit: 0 },
    maxHealthPointsGrowth: 1200,
    maxManaPointsGrowth: 0,
    proficiencyLevelBefore: 3,
    proficiencyLevelAfter: 3,
  })

  test("只列有成長的，熟練度沒升級就沒有等級那行", () => {
    expect(levelUpCard(report)).toEqual({
      proficiency: { title: "戰士熟練度", gained: "+800", level: null, masterySkillName: null },
      growth: [
        { label: "力量", value: "+4" },
        { label: "敏捷", value: "+2" },
        { label: "HP 上限", value: "+1,200" },
      ],
    })
  })

  test("熟練度升級與奧義", () => {
    expect(
      levelUpCard({ ...report, proficiencyLevelAfter: 4, masterySkillName: "破軍" }).proficiency,
    ).toMatchObject({ level: "等級 Lv 3 → Lv 4", masterySkillName: "破軍" })
  })

  test("沒有加熟練度", () => {
    expect(levelUpCard({ ...report, proficiency: 0 }).proficiency).toBeNull()
  })
})
