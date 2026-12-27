import { fireEvent, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import type { CombatWeightKey, InventoryItem, InventoryVo, StatBonus } from "../../game/inventory"
import { makeCharacter, makeInventory, makeItem, makeJobChoice } from "../../test/fixtures"
import {
  allShown,
  backButton,
  cardHeading,
  cardText,
  chooseCategory,
  click,
  isSpeaking,
  isStruck,
  openBag,
  openEquipment,
  options,
  pages,
  pressBackground,
  renderBag,
  section,
  sectionRows,
  sections,
  shown,
  spoken,
} from "./bagScreenTesting"
import { bagWith, bonusOf, fighter, smallSupply, steelSword } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const needs = (values: Partial<InventoryItem["requires"]>) => ({
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  ...values,
})
const silverSword = makeItem({
  inventoryId: 20,
  name: "銀刃劍",
  refineLevel: 1,
  bonus: bonusOf({ attack: 60 }),
  refineBonus: bonusOf({ attack: 3 }),
})
const wornSteel = { ...steelSword, bonus: bonusOf({ attack: 28 }) }
const wearingSteel = {
  equipment: [{ slot: "Weapon" as const, quantity: 1, item: wornSteel, active: true }],
}

type Options = Parameters<typeof renderBag>[0]

const openCell = async (name: string, category: string, rendering: Options) => {
  const rendered = await renderBag(rendering)
  await openBag()
  await chooseCategory(category)
  await click(name)
  return rendered
}
const openWorn = async (name: string, slot: string, rendering: Options) => {
  const rendered = await renderBag(rendering)
  await openEquipment()
  fireEvent.click(shown("button", new RegExp(`^${slot} `)))
  await click(name)
  return rendered
}

// 規格「Item card」
test("背包裡的裝備跟身上那件比", async () => {
  const { api } = await openCell("銀刃劍 +1", "武器", {
    inventory: bagWith([silverSword], wearingSteel),
  })

  expect(cardHeading()).toEqual(["銀刃劍 +1", "武器"])
  expect(sectionRows("能力")).toEqual([["物理攻擊", "+63", "▲35"]])
  expect(spoken().line).toBe("我要換上這件嗎？")
  expect(options()).toEqual(["裝備", "賣出", "取消"])
  expect(api.equip).not.toHaveBeenCalled()
})

test("卡片開著時返回按不到，點背景沒反應", async () => {
  await openCell("銀刃劍 +1", "武器", { inventory: bagWith([silverSword], wearingSteel) })

  expect(backButton().closest("[inert]")).not.toBeNull()
  await pressBackground()
  expect(cardHeading()).toEqual(["銀刃劍 +1", "武器"])
})

test("差值有千分位", async () => {
  await openCell("魔石甲", "身體", {
    inventory: bagWith([
      makeItem({
        inventoryId: 9,
        name: "魔石甲",
        category: "Body",
        bonus: bonusOf({ maxHealthPoints: 1200 }),
      }),
    ]),
  })

  expect(sectionRows("能力")).toEqual([["HP\u00a0上限", "+1,200", "▲1,200"]])
})

test("身上那件的卡沒有差值", async () => {
  const armor = makeItem({
    name: "鋼甲",
    category: "Body",
    refineLevel: 1,
    bonus: bonusOf({ defense: 14 }),
    refineBonus: bonusOf({ defense: 3 }),
  })
  await openWorn("鋼甲 +1", "身體", {
    inventory: bagWith([], {
      bonus: bonusOf({ defense: 17 }),
      equipment: [{ slot: "Body", quantity: 1, item: armor, active: true }],
    }),
  })

  expect(cardHeading()).toEqual(["鋼甲 +1", "身體・裝備中"])
  expect(sectionRows("能力")).toEqual([["物理護甲", "+17"]])
  expect(sectionRows("拿下來之後")).toEqual([["物理護甲", "0", "▼"]])
  expect(spoken().line).toBe("要拿下來嗎？／我會收進背包。")
  expect(options()).toEqual(["卸下", "取消"])
})

// 規格「Rating bonuses on items are listed by name」：戰鬥值在後，0 的不列
test("戰鬥值照名稱列在其他能力後面", async () => {
  const ring = makeItem({
    name: "戒指",
    category: "Accessory",
    bonus: bonusOf({ agility: 2, statusResistance: 25 }),
  })
  await openCell("戒指", "飾品", { inventory: bagWith([ring]) })

  expect(sectionRows("能力").map(([name, value]) => [name, value])).toEqual([
    ["敏捷", "+2"],
    ["異常狀態抵抗", "+25"],
  ])
})

test("穿甲：裝備的能力與差值、精鍊石的效果", async () => {
  const spear = makeItem({
    inventoryId: 21,
    name: "長槍",
    bonus: bonusOf({ attack: 28, armorPenetration: 12 }),
  })
  const stone = makeItem({
    inventoryId: 22,
    name: "穿甲精鍊石",
    category: "RefineStone",
    refineStoneLevel: 2,
    refineRanges: [{ stat: "armorPenetration", minimum: 1, maximum: 3 }],
  })
  await openCell("長槍", "武器", {
    inventory: bagWith([spear, stone], { ...wearingSteel, bonus: wornSteel.bonus }),
  })
  expect(sectionRows("能力")).toEqual([
    ["物理攻擊", "+28", "—"],
    ["穿甲", "+12", "▲12"],
  ])
  // 能力區沒有穿甲，換上之後也就沒有會變的值
  expect(sections()).toEqual(["能力"])

  await click("取消")
  await chooseCategory("精鍊石")
  await click("穿甲精鍊石")
  expect(section("精鍊 Lv 2")).toHaveTextContent("穿甲+1\u2060～\u20603")
})

describe("換上之後", () => {
  const noWeights = { strength: 0, intelligence: 0, agility: 0, spirit: 0 }
  const weightsOf = (values: Partial<Record<CombatWeightKey, Partial<typeof noWeights>>>) =>
    Object.fromEntries(
      (
        [
          "hit",
          "evasion",
          "physicalCritical",
          "magicCritical",
          "physicalCriticalResistance",
          "magicCriticalResistance",
          "magicResistance",
          "statusResistance",
          "physicalArmor",
          "magicArmor",
        ] as const
      ).map((key) => [key, { ...noWeights, ...values[key] }]),
    ) as InventoryVo["combatWeights"]
  const someone = (stats: Partial<typeof noWeights>, maxHealthPoints = 100) =>
    makeCharacter({
      baseStats: { ...noWeights, ...stats },
      baseMaxHealthPoints: maxHealthPoints,
      baseMaxManaPoints: 10,
    })
  const itemOf = (category: InventoryItem["category"], bonus: Partial<StatBonus>) =>
    makeItem({ inventoryId: 9, name: "新的", category, bonus: bonusOf(bonus) })

  test("規格例 swap", async () => {
    const worn = makeItem({ bonus: bonusOf({ attack: 8 }) })
    await openCell("新的", "武器", {
      character: someone({ strength: 20, agility: 10 }),
      inventory: makeInventory([itemOf("Weapon", { attack: 12, strength: 2 })], {
        bonus: worn.bonus,
        equipment: [{ slot: "Weapon", quantity: 1, item: worn, active: true }],
        combatWeights: weightsOf({
          hit: { strength: 0.3, agility: 0.7 },
          evasion: { agility: 1 },
          physicalArmor: { strength: 0.2 },
        }),
      }),
    })

    expect(sectionRows("換上之後")).toEqual([
      ["力量", "22", "▲"],
      ["物理傷害", "34", "▲"],
      ["命中", "14", "▲"],
    ])
  })

  test("規格例 ratings", async () => {
    await openCell("新的", "飾品", {
      character: someone({ agility: 10, spirit: 10 }),
      inventory: makeInventory([itemOf("Accessory", { agility: 2, statusResistance: 25 })], {
        jobDamage: { physicalWeights: noWeights, magicWeights: noWeights },
        combatWeights: weightsOf({
          hit: { agility: 1 },
          evasion: { agility: 1 },
          physicalCritical: { agility: 1 },
          physicalCriticalResistance: { agility: 1 },
          magicCritical: { spirit: 1 },
          magicCriticalResistance: { spirit: 1 },
          magicResistance: { spirit: 1 },
          statusResistance: { spirit: 1 },
        }),
      }),
    })

    expect(sectionRows("換上之後")).toEqual([
      ["敏捷", "12", "▲"],
      ["物理暴擊", "12", "▲"],
      ["物理暴擊抵抗", "12", "▲"],
      ["命中", "12", "▲"],
      ["迴避", "12", "▲"],
      ["異常狀態抵抗", "35", "▲"],
    ])
  })

  test("規格例 armor with a thousands separator", async () => {
    await openCell("新的", "身體", {
      character: someone({ strength: 4 }, 900),
      inventory: makeInventory([itemOf("Body", { defense: 25, maxHealthPoints: 100 })], {
        combatWeights: weightsOf({ physicalArmor: { strength: 1 } }),
      }),
    })

    expect(sectionRows("換上之後")).toEqual([
      ["HP 上限", "1,000", "▲"],
      ["物理護甲", "29", "▲"],
    ])
  })

  test("規格例 job bonus", async () => {
    await openCell("新的", "武器", {
      character: someone({ strength: 40 }),
      inventory: makeInventory([itemOf("Weapon", { strength: 2 })], {
        jobBonuses: [{ target: "Strength", kind: "Percent", value: 10 }],
      }),
    })

    expect(sectionRows("換上之後")[0]).toEqual(["力量", "46", "▲"])
  })

  test("拿下戒指連帶失效的靴子也算進去，卡上不提靴子", async () => {
    const ring = makeItem({
      inventoryId: 1,
      name: "敏捷戒指",
      category: "Accessory",
      bonus: bonusOf({ agility: 5 }),
    })
    const boots = makeItem({
      inventoryId: 2,
      name: "疾風靴",
      category: "Foot",
      bonus: bonusOf({ defense: 20 }),
      requires: needs({ agility: 50 }),
    })
    await openWorn("敏捷戒指", "飾品", {
      character: someone({ agility: 48 }),
      inventory: makeInventory([], {
        bonus: bonusOf({ agility: 5, defense: 20 }),
        equipment: [
          { slot: "Accessory", quantity: 1, item: ring, active: true },
          { slot: "Foot", quantity: 1, item: boots, active: true },
        ],
        jobDamage: { physicalWeights: noWeights, magicWeights: noWeights },
        combatWeights: weightsOf({}),
      }),
    })

    expect(sectionRows("拿下來之後")).toEqual([
      ["敏捷", "48", "▼"],
      ["物理護甲", "0", "▼"],
    ])
    expect(cardText()).not.toContain("疾風靴")

    // 規格「Opening a card marks nothing on other rows」
    await click("取消")
    await click("裝備")
    expect(shown("button", /^腳部 /)).not.toHaveTextContent("失效")
  })

  // 力量 40＋斧頭 2，再 +10% ＝ 46，不到 50
  test("換上也不夠條件：標出來、沒有換上之後、裝備按不到", async () => {
    const axe = makeItem({
      inventoryId: 9,
      name: "巨斧",
      bonus: bonusOf({ attack: 50, strength: 2 }),
      requires: needs({ strength: 50 }),
      jobId: "job-7",
    })
    await openCell("巨斧", "武器", {
      character: someone({ strength: 40 }),
      inventory: makeInventory([axe], {
        jobBonuses: [{ target: "Strength", kind: "Percent", value: 10 }],
      }),
      api: {
        getJobs: vi.fn().mockResolvedValue([makeJobChoice({ id: "job-7", name: "術士" })]),
      },
    })

    expect(sectionRows("裝備條件")).toEqual([
      ["職業", "術士（未達到）"],
      ["力量", "50（未達到）"],
    ])
    expect(section("裝備條件").querySelectorAll("[data-unmet]")).toHaveLength(2)
    expect(sections()).not.toContain("換上之後")
    expect(shown("button", "裝備")).toBeDisabled()
    expect(spoken().line).toBe("條件還不夠，／我現在用不了。")
  })

  // 規格「The equip action follows the adjusted stat」：46 再 +10% ＝ 50.6
  test("套了職業補正夠了就能裝備", async () => {
    const axe = makeItem({
      inventoryId: 9,
      name: "巨斧",
      requires: needs({ strength: 50 }),
    })
    await openCell("巨斧", "武器", {
      character: someone({ strength: 46 }),
      inventory: makeInventory([axe], {
        jobBonuses: [{ target: "Strength", kind: "Percent", value: 10 }],
      }),
    })

    expect(shown("button", "裝備")).toBeEnabled()
    expect(sectionRows("裝備條件")).toEqual([["力量", "50"]])
    expect(spoken().line).toBe("我要換上這件嗎？")
  })
})

const guardStone = {
  hole: 1,
  stoneId: "guard-stone",
  stoneName: "守護魔石",
  kind: null,
  rolled: bonusOf({ defense: 3 }),
}
const skillfulSword = makeItem({
  name: "爆裂劍",
  bonus: bonusOf({ attack: 30 }),
  requires: needs({ strength: 99 }),
  weaponSkill: { skillId: "skill-1", name: "爆氣", level: 2, rate: 12 },
  holes: 1,
  sockets: [guardStone],
})

test("鑲嵌與附帶技能", async () => {
  const armor = makeItem({
    inventoryId: 8,
    name: "鋼甲",
    category: "Body",
    holes: 2,
    sockets: [guardStone],
  })
  await openCell("鋼甲", "身體", {
    inventory: bagWith([armor, { ...skillfulSword, inventoryId: 7 }]),
  })
  expect(sectionRows("鑲嵌").map((row) => row.join(""))).toEqual(["守護魔石物理護甲+3", "空孔"])
  expect(sections()).not.toContain("附帶技能")

  await click("取消")
  await chooseCategory("武器")
  await click("爆裂劍")
  expect(sectionRows("附帶技能")).toEqual([["爆氣 Lv 2", "發動率 12%"]])
})

// 規格「Inactive equipment is marked in the bag」的「Card of an inactive weapon」
test("失效的武器：警告、整段劃掉，還是可以卸下", async () => {
  await openWorn("爆裂劍", "武器", {
    inventory: bagWith([], {
      bonus: bonusOf({}),
      equipment: [{ slot: "Weapon", quantity: 1, item: skillfulSword, active: false }],
    }),
  })

  expect(spoken()).toMatchObject({
    result: "失效中",
    kind: "warning",
    line: "條件不夠，／它現在幫不上我。",
  })
  expect(["能力", "鑲嵌", "附帶技能"].map(isStruck)).toEqual([true, true, true])
  expect(options()).toEqual(["卸下", "取消"])
})

test("跟失效的那件比等於跟沒穿比", async () => {
  const bootsOf = (inventoryId: number, name: string, defense: number) =>
    makeItem({ inventoryId, name, category: "Foot", bonus: bonusOf({ defense }) })
  await openCell("舊靴", "腳部", {
    inventory: bagWith([bootsOf(9, "舊靴", 15)], {
      equipment: [{ slot: "Foot", quantity: 1, item: bootsOf(1, "新靴", 20), active: false }],
    }),
  })

  expect(sectionRows("能力")).toEqual([["物理護甲", "+15", "▲15"]])
})

// 效果段的十三種寫法在 bagCard.test.ts 的 effectBlock
test("非裝備：持有幾個與效果", async () => {
  await openCell("小補給藥劑", "道具", { inventory: bagWith([smallSupply]) })

  expect(cardHeading()).toEqual(["小補給藥劑", "道具・持有 30"])
  expect(sections()).toEqual(["效果"])
  expect(section("效果")).toHaveTextContent("HP+50SP+25")
  expect(options()).toEqual(["放進補給欄", "賣出", "取消"])
})

test("材料沒有效果段、不能使用；勳章只能取消", async () => {
  await openCell("木材", "材料", {
    inventory: bagWith([
      makeItem({ inventoryId: 8, name: "木材", category: "Material", quantity: 12 }),
      makeItem({ inventoryId: 9, name: "大陸勳章", category: "Medal", quantity: 3 }),
    ]),
  })
  expect(cardHeading()).toEqual(["木材", "材料・持有 12"])
  expect(sections()).toEqual([])
  expect(options()).toEqual(["賣出", "取消"])

  await click("取消")
  await chooseCategory("勳章")
  await click("大陸勳章")
  expect(options()).toEqual(["取消"])
  expect(spoken().line).toBe("拿去勳章所，／我能換些好東西。")
})

// 規格「Item card actions」的「Cancel」
test("取消回到原本的分類與捲動位置，不送請求", async () => {
  const swords = Array.from({ length: 12 }, (_, index) =>
    makeItem({ inventoryId: index + 1, name: `劍${index + 1}`, contentOrder: index }),
  )
  const { api } = await renderBag({ inventory: bagWith(swords) })
  await openBag()
  screen.getByTestId("bag-grid").scrollTop = 90
  await click("劍9")

  await click("取消")

  expect(isSpeaking()).toBe(false)
  expect(pages()).toEqual(["背包"])
  expect(screen.getByTestId("bag-grid").scrollTop).toBe(90)
  expect(api.getInventory).toHaveBeenCalledOnce()
})

// 規格「Equipment pick list」的「No sale from a pick list」
test("從換裝清單開的卡沒有賣出", async () => {
  await openWorn("銀刃劍 +1", "武器", { inventory: bagWith([silverSword], wearingSteel) })

  expect(options()).toEqual(["裝備", "取消"])
  await click("取消")
  expect(pages()).toEqual(["武器"])
})

describe("補給欄放不放得回背包", () => {
  const supplySlot = (quantity: number) => ({
    slot: "Supply" as const,
    quantity,
    item: { ...smallSupply, inventoryId: 90, quantity },
    active: true,
  })
  // 道具類 15 格放滿
  const fullWith = (first: InventoryItem) => [
    first,
    ...Array.from({ length: 14 }, (_, index) =>
      makeItem({
        inventoryId: 100 + index,
        itemId: `elixir-${index}`,
        name: `秘藥${index}`,
        category: "Consumable",
        consumable: "Elixir",
      }),
    ),
  ]

  test("滿了、沒有同一種可以疊", async () => {
    await openWorn("小補給藥劑", "補給", {
      inventory: bagWith(
        fullWith(makeItem({ inventoryId: 99, itemId: "x", category: "Consumable" })),
        { equipment: [supplySlot(24)] },
      ),
    })

    expect(cardHeading()).toEqual(["小補給藥劑", "道具・裝備中・持有 24"])
    expect(sections()).toEqual(["效果"])
    expect(shown("button", "卸下")).toBeDisabled()
    expect(spoken()).toMatchObject({
      result: "背包這一類滿了",
      kind: "failure",
      line: "我得先騰出位置，／才能拿下來。",
    })
  })

  test("滿了但疊得下", async () => {
    await renderBag({
      inventory: bagWith(fullWith({ ...smallSupply, quantity: 51 }), {
        equipment: [supplySlot(30)],
      }),
    })
    await openEquipment()
    fireEvent.click(shown("button", /^補給 /))
    fireEvent.click(allShown("button", { name: "小補給藥劑" })[0])

    expect(shown("button", "卸下")).toBeEnabled()
    expect(fighter.name).toBe(spoken().name)
  })
})
