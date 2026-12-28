import { describe, expect, test } from "vitest"
import { makeCharacter, makeItem, makeOffline } from "../test/fixtures"
import {
  RebirthPreviewVo,
  RebirthResultVo,
  abilityRowTexts,
  countdownLevel,
  keptItems,
  levelProgress,
  retainScale,
  rebirthInactiveEquipment,
  retainedTexts,
  templeRevealOrigin,
  type RebirthAbilityRow,
} from "./rebirth"

const tiers = [
  { level: 100, percent: 5 },
  { level: 300, percent: 10 },
  { level: 500, percent: 20 },
]

// 規格 rebirth 的「level 180 warrior at 5 percent」
const warriorRows: RebirthAbilityRow[] = [
  { ability: "strength", current: 498, growth: 448, retained: 23, after: 73 },
  { ability: "intelligence", current: 112, growth: 90, retained: 5, after: 27 },
  { ability: "agility", current: 205, growth: 179, retained: 9, after: 35 },
  { ability: "spirit", current: 214, growth: 179, retained: 9, after: 44 },
  { ability: "maxHealthPoints", current: 9640, growth: 8950, retained: 448, after: 1138 },
  { ability: "maxManaPoints", current: 1205, growth: 537, retained: 27, after: 695 },
]

const preview = (level: number, retainPercent = 5) =>
  RebirthPreviewVo.create({
    level,
    requiredLevel: 100,
    available: level >= 100,
    retainPercent,
    tiers,
    abilities: warriorRows,
  })

describe("retain percent scale", () => {
  // 規格「Retain percent scale」的 marker position and emphasised thresholds 表
  test.each([
    [100, 0, ["Lv100 5%"]],
    [180, 0.2, ["Lv100 5%"]],
    [300, 0.5, ["Lv100 5%", "Lv300 10%"]],
    [500, 1, ["Lv100 5%", "Lv300 10%", "Lv500 20%"]],
    [900, 1, ["Lv100 5%", "Lv300 10%", "Lv500 20%"]],
  ])("level %i puts the marker at %f", (level, marker, emphasised) => {
    const scale = retainScale(preview(level))

    expect(scale.marker).toBeCloseTo(marker)
    expect(scale.thresholds.map((threshold) => threshold.label)).toEqual([
      "Lv100 5%",
      "Lv300 10%",
      "Lv500 20%",
    ])
    expect(
      scale.thresholds
        .filter((threshold) => threshold.emphasised)
        .map((threshold) => threshold.label),
    ).toEqual(emphasised)
  })

  test("thresholds sit at their level along the scale", () => {
    expect(retainScale(preview(180)).thresholds.map((threshold) => threshold.position)).toEqual([
      0, 0.5, 1,
    ])
  })

  test("eligible figure is the percent, below level 100 a dash with no marker", () => {
    expect(retainScale(preview(180)).figure).toBe("5%")
    const below = retainScale(preview(62, 0))
    expect([below.figure, below.marker]).toEqual(["—", null])
    expect(below.thresholds.some((threshold) => threshold.emphasised)).toBe(false)
  })
})

// 規格「Rows for the example warrior」：千分位，力量 498 → 73、HP 9,640 → 1,138
test("ability rows show now, after and the round growth note", () => {
  expect(abilityRowTexts(preview(180))).toEqual([
    { name: "力量", current: "498", after: "73", growth: "+448", retained: "+23" },
    { name: "智力", current: "112", after: "27", growth: "+90", retained: "+5" },
    { name: "敏捷", current: "205", after: "35", growth: "+179", retained: "+9" },
    { name: "精神", current: "214", after: "44", growth: "+179", retained: "+9" },
    { name: "HP", current: "9,640", after: "1,138", growth: "+8,950", retained: "+448" },
    { name: "SP", current: "1,205", after: "695", growth: "+537", retained: "+27" },
  ])
})

// 規格「Level 62」
test("below level 100 shows progress to level 100", () => {
  expect(levelProgress(preview(62, 0))).toEqual({ text: "Lv 62 / 100", ratio: 0.62 })
})

// 規格「Completion for the example warrior」
test("completion lists the six retained amounts", () => {
  const result = RebirthResultVo.create({
    character: makeCharacter({ level: 1 }),
    retainPercent: 5,
    retained: warriorRows.map(({ ability, retained }) => ({ ability, amount: retained })),
    offline: makeOffline(),
  })

  expect(retainedTexts(result)).toEqual([
    { name: "力量", amount: "+23" },
    { name: "智力", amount: "+5" },
    { name: "敏捷", amount: "+9" },
    { name: "精神", amount: "+9" },
    { name: "HP", amount: "+448" },
    { name: "SP", amount: "+27" },
  ])
})

describe("equipment that turns inactive after rebirth", () => {
  // 力量 498 的戰士；轉生後力量 73（預覽的 after）
  const wearer = {
    jobId: "warrior",
    baseStats: { strength: 498, intelligence: 112, agility: 205, spirit: 214 },
  }
  const sword = makeItem({
    inventoryId: 1,
    name: "大劍",
    category: "Weapon",
    requires: { strength: 127, intelligence: 0, agility: 0, spirit: 0 },
  })
  const helmet = makeItem({
    inventoryId: 2,
    name: "鐵盔",
    category: "Head",
    requires: { strength: 131, intelligence: 0, agility: 0, spirit: 0 },
  })
  const boots = makeItem({
    inventoryId: 3,
    name: "疾行靴",
    category: "Foot",
    requires: { strength: 0, intelligence: 0, agility: 999, spirit: 0 },
  })
  const wearing = (...equipment: { slot: "Weapon" | "Head" | "Foot"; item: typeof sword }[]) => ({
    equipment,
    jobBonuses: [],
    proficiencyLevelBonuses: [],
  })

  // 規格「Confirmation lists equipment that turns inactive」：照人偶順序，武器在頭部前面
  test("lists equipment that turns inactive after rebirth", () => {
    const listed = rebirthInactiveEquipment(
      wearer,
      wearing({ slot: "Head", item: helmet }, { slot: "Weapon", item: sword }),
      preview(180),
    )

    expect(listed.map((worn) => worn.item.name)).toEqual(["大劍", "鐵盔"])
  })

  // 規格「Already inactive equipment is not listed」
  test("skips equipment that is already inactive", () => {
    const listed = rebirthInactiveEquipment(
      wearer,
      wearing({ slot: "Foot", item: boots }, { slot: "Weapon", item: sword }),
      preview(180),
    )

    expect(listed.map((worn) => worn.item.name)).toEqual(["大劍"])
  })
})

// 展開圓心＝公會前「神殿」名牌中心（同旅館、商店、鐵舖，不取整）
describe("templeRevealOrigin", () => {
  test.each([
    [624, 305.8, 363.2],
    [780, 284.8, 449.2],
  ])("舞台高 %i → (%f, %f)", (height, x, y) => {
    const origin = templeRevealOrigin(height)
    expect(origin.x).toBeCloseTo(x, 1)
    expect(origin.y).toBeCloseTo(y, 1)
  })
})

test("kept items are nine tags", () => {
  expect(keptItems).toEqual([
    "職業",
    "熟練度",
    "奧義",
    "技能等級",
    "裝備",
    "道具",
    "金錢",
    "同伴",
    "密藥能力",
  ])
})

// 倒數先慢後快再慢，從轉生前的等級到 1
test.each([
  [0, 180],
  [0.5, 91],
  [1, 1],
  [-0.2, 180],
  [1.4, 1],
])("countdown at %f of the way shows level %i", (progress, level) => {
  expect(countdownLevel(180, progress)).toBe(level)
})
