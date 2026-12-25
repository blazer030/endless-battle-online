import { expect, test } from "vitest"
import { applyJobBonus, jobBonusCells, jobBonusText } from "./jobBonus"

// 規格 character-screen「Bonuses of 劍士」：照固定順序排，減號用 U+2212，正負各自標示
test("JobBonusCells_FollowTheFixedOrder", () => {
  const cells = jobBonusCells([
    { target: "PhysicalCritical", kind: "Percent", value: 15 },
    { target: "Spirit", kind: "Percent", value: -10 },
    { target: "Strength", kind: "Percent", value: 15 },
  ])

  expect(cells).toEqual([
    { label: "力量", text: "+15%", positive: true },
    { label: "精神", text: "−10%", positive: false },
    { label: "物理暴擊", text: "+15%", positive: true },
  ])
})

// 規格「A job without bonuses」：沒有補正是空的，畫面寫「無」
test("JobBonusCells_NoBonusIsEmpty", () => {
  expect(jobBonusCells([])).toEqual([])
})

// 規格「A flat bonus has no percent sign」
test("JobBonusCells_FlatBonusHasNoPercentSign", () => {
  expect(jobBonusCells([{ target: "Strength", kind: "Flat", value: 10 }])).toEqual([
    { label: "力量", text: "+10", positive: true },
  ])
  expect(jobBonusCells([{ target: "MagicArmor", kind: "Flat", value: -5 }])).toEqual([
    { label: "魔法護甲", text: "−5", positive: false },
  ])
})

// 規格 job-bonuses「A percent with one decimal is applied as written」例子表，與後端同一組數字
test.each([
  [200, [1, 1.5], 205],
  [100, [2.5], 103],
  [130, [2.5], 133],
  [50, [1.5], 51],
  [200, [10], 220],
])("ApplyJobBonus_KeepsOneDecimal %d %j → %d", (value, percents, expected) => {
  const proficiencyLevelBonuses = percents.map((percent) => ({
    target: "Strength" as const,
    kind: "Percent" as const,
    value: percent,
  }))

  expect(applyJobBonus(value, "Strength", { jobBonuses: [], proficiencyLevelBonuses })).toBe(
    expected,
  )
})

// 有小數才寫小數；暴擊傷害的固定值是百分點，帶 %
test.each([
  ["Strength", "Percent", 1.5, "+1.5%"],
  ["Strength", "Percent", 2, "+2%"],
  ["Strength", "Flat", 10, "+10"],
  ["MagicCriticalDamage", "Flat", 2, "+2%"],
  ["PhysicalCriticalDamage", "Flat", -5, "−5%"],
] as const)("JobBonusText %s %s %d → %s", (target, kind, value, text) => {
  expect(jobBonusText({ target, kind, value })).toBe(text)
})
