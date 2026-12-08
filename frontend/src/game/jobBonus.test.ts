import { expect, test } from "vitest"
import { jobBonusCells } from "./jobBonus"

// 規格 character-screen「Bonuses of 狂戰士」：照固定順序排，減號用 U+2212，正負各自標示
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
