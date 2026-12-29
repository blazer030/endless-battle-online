import { expect, test } from "vitest"
import { makePublicJob, makePublicJobs } from "../test/fixtures"
import { jobIntroduction, startingCells } from "./jobIntroduction"

const cellsOf = (cells: readonly { label: string; text: string; main: boolean }[]) =>
  cells.map(({ label, text, main }) => `${label} ${text}${main ? " 主" : ""}`)

// 規格「Stats of 戰士 at the confirmation」：四項各 10、主能力 15，HP、SP 是職業的起始值
test("StartingCells_RaiseOnlyTheMainStat", () => {
  const [warrior, sorcerer] = makePublicJobs()

  expect(cellsOf(startingCells(warrior))).toEqual([
    "HP 350",
    "SP 60",
    "力量 15 主",
    "智力 10",
    "敏捷 10",
    "精神 10",
  ])
  expect(cellsOf(startingCells(sorcerer))).toContain("智力 15 主")
})

// 規格「Job introduction panel」：成長 +minimum～maximum，兩端一樣只寫一個
test("JobIntroduction_ListsTheGrowthPerLevel", () => {
  expect(cellsOf(jobIntroduction(makePublicJob(), 1).growth)).toEqual([
    "HP +40～60",
    "SP +2～4",
    "力量 +2～3 主",
    "智力 +0～1",
    "敏捷 +1",
    "精神 +1",
  ])
})

// 規格「Female portrait」；還沒選性別用男性的
test.each([
  [2, "job-6-female"],
  [1, "job-6-male"],
  [null, "job-6-male"],
])("JobIntroduction_PortraitFollowsTheSex (%s)", (sex, expected) => {
  expect(jobIntroduction(makePublicJob(), sex).portraitKey).toBe(expected)
})

// 規格「A skill with and without a prerequisite」
test("JobIntroduction_SkillsSayWhatTheyNeed", () => {
  expect(
    jobIntroduction(makePublicJob(), 1).skills.map(({ name, typeLabel, prerequisite }) => [
      name,
      typeLabel,
      prerequisite,
    ]),
  ).toEqual([
    ["爆氣", "主動", null],
    ["防禦心得", "被動", "需要 爆氣 Lv3"],
  ])
})
