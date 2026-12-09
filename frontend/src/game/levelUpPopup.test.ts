import { describe, expect, test } from "vitest"
import type { LevelUpReport } from "./battleEvents"
import { levelUpPopup } from "./levelUpPopup"

const report = (overrides: Partial<LevelUpReport> = {}): LevelUpReport => ({
  levelBefore: 9,
  levelAfter: 12,
  growth: { strength: 6, intelligence: 1, agility: 4, spirit: 2 },
  maxHealthPointsGrowth: 126,
  maxManaPointsGrowth: 18,
  jobId: "job-6",
  jobName: "戰士",
  proficiency: 1200,
  proficiencyLevelBefore: 1,
  proficiencyLevelAfter: 2,
  masterySkillName: null,
  ...overrides,
})

// 規格 level-up-popup「Three levels that cross a proficiency level」
test("levelUpPopup_LevelsAndSixCells", () => {
  const popup = levelUpPopup(report())

  expect(popup.level).toEqual({ from: 9, to: 12 })
  expect(popup.cells).toEqual([
    { label: "力量", value: "+6", faded: false },
    { label: "智力", value: "+1", faded: false },
    { label: "敏捷", value: "+4", faded: false },
    { label: "精神", value: "+2", faded: false },
    { label: "HP 上限", value: "+126", faded: false },
    { label: "SP 上限", value: "+18", faded: false },
  ])
})

// 規格「A stat that did not grow」：0 也列、標成淡色；千分位
test("levelUpPopup_ZeroGrowthIsFadedAndKeptInPlace", () => {
  const popup = levelUpPopup(
    report({
      growth: { strength: 3, intelligence: 0, agility: 1, spirit: 1 },
      maxHealthPointsGrowth: 1250,
    }),
  )

  expect(popup.cells[1]).toEqual({ label: "智力", value: "+0", faded: true })
  expect(popup.cells[4]).toEqual({ label: "HP 上限", value: "+1,250", faded: false })
})

// 規格例子「proficiency section」
describe("levelUpPopup_ProficiencySection", () => {
  test.each([
    [400, 1, 1, null, { title: "戰士熟練度", gained: "+400", level: null, masterySkillName: null }],
    [600, 0, 0, null, { title: "戰士熟練度", gained: "+600", level: null, masterySkillName: null }],
    [
      1200,
      1,
      2,
      null,
      { title: "戰士熟練度", gained: "+1,200", level: "Lv 1 → Lv 2", masterySkillName: null },
    ],
    [
      400,
      4,
      5,
      "不屈",
      { title: "戰士熟練度", gained: "+400", level: "Lv 4 → Max", masterySkillName: "不屈" },
    ],
    [
      300,
      4,
      5,
      null,
      { title: "戰士熟練度", gained: "+300", level: "Lv 4 → Max", masterySkillName: null },
    ],
    [0, 5, 5, null, null],
  ])("熟練度 %i、Lv %i → %i、奧義 %s", (proficiency, before, after, masterySkillName, expected) => {
    const popup = levelUpPopup(
      report({
        proficiency,
        proficiencyLevelBefore: before,
        proficiencyLevelAfter: after,
        masterySkillName,
      }),
    )

    expect(popup.proficiency).toEqual(expected)
  })
})
