import { expect, test } from "vitest"
import { makeCharacter } from "../test/fixtures"
import {
  afterPaying,
  characterJobList,
  characterJobRow,
  characterSkillRows,
  withMoney,
} from "./characterSkills"
import type { LearnableSkill, SkillDetailRow, SkillJob } from "./skillOverview"

const role = (text: string): SkillDetailRow[] => [{ kind: "Role", text }]

const skill = (overrides: Partial<LearnableSkill> = {}): LearnableSkill => ({
  id: "skill-1",
  name: "十字斬",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "一縱一橫",
  icon: "skill-1",
  level: 4,
  maxLevel: 10,
  rows: role("攻擊"),
  prerequisite: null,
  next: { level: 5, money: 180_000, rows: role("攻擊"), canLearn: true, enoughMoney: true },
  mastery: false,
  ...overrides,
})

const mastery = skill({
  id: "skill-6",
  name: "不屈",
  slotType: "Passive",
  level: 1,
  maxLevel: 1,
  rows: [],
  next: null,
  mastery: true,
})

const job = (jobId: string, jobName: string, tier: number, levels: number[]): SkillJob => ({
  jobId,
  jobName,
  tier,
  current: false,
  skills: levels.map((level, index) => skill({ id: `${jobId}-${index}`, level })),
})

const swordsman = { ...job("job-10", "劍士", 2, [4, 9, 0]), current: true }
const warrior = job("job-6", "戰士", 1, [5, 4])
const sorcerer = job("job-7", "術士", 1, [2])

// 規格 character-screen「Job row of the current job」
test("characterJobRow_CurrentJob_CountsAgainstAllSkills", () => {
  expect(characterJobRow([swordsman, warrior], "job-10")).toEqual({
    jobId: "job-10",
    name: "劍士",
    current: true,
    caption: "二階・已學 2 / 3 招",
    selected: true,
  })
})

test("characterJobRow_AnotherJob_ShowsTheLearnedCountOnly", () => {
  expect(characterJobRow([swordsman, warrior], "job-6")).toMatchObject({
    name: "戰士",
    current: false,
    caption: "一階・已學 2 招",
  })
})

// 規格「Mastery row」：奧義不算招數
test("characterJobRow_WithAMasterySkill_LeavesItOutOfTheCount", () => {
  const mastered = { ...warrior, current: true, skills: [...warrior.skills, mastery] }

  expect(characterJobRow([mastered], "job-6").caption).toBe("一階・已學 2 / 2 招")
})

// 規格「Job list entries」
test("characterJobList_FixesTheCurrentJobAndDisablesEmptyTiers", () => {
  const list = characterJobList([warrior, sorcerer, swordsman], "job-10", null)

  expect(list.current).toMatchObject({ name: "劍士", current: true, selected: true })
  expect(list.tier).toBe(1)
  expect(list.rows.map(({ name, caption, selected }) => [name, caption, selected])).toEqual([
    ["戰士", "一階・已學 2 招", false],
    ["術士", "一階・已學 1 招", false],
  ])
  expect(list.tabs.map(({ label, empty }) => [label, empty])).toEqual([
    ["一階", false],
    ["二階", true],
    ["三階", true],
    ["四階", true],
    ["五階", true],
  ])
})

// 規格「The list opens on the shown job's tier」
test("characterJobList_OpensOnTheTierOfTheShownJob", () => {
  const jobs = [{ ...warrior, current: true }, sorcerer, { ...swordsman, current: false }]
  const list = characterJobList(jobs, "job-10", null)

  expect(list.tier).toBe(2)
  expect(list.rows).toEqual([expect.objectContaining({ name: "劍士", selected: true })])
  expect(characterJobList(jobs, "job-10", 1).rows.map(({ name }) => name)).toEqual(["術士"])
})

// 規格「Only the current job」
test("characterJobList_OnlyTheCurrentJob_HasNoOtherJobs", () => {
  expect(characterJobList([swordsman], "job-10", null).hasOthers).toBe(false)
  expect(characterJobList([swordsman, warrior], "job-10", null).hasOthers).toBe(true)
})

// 規格「Rows of a job」的表
test("characterSkillRows_ReadAsInTheTable", () => {
  const rows = characterSkillRows([
    skill(),
    skill({
      id: "skill-2",
      name: "戰吼",
      level: 9,
      rows: role("輔助"),
      next: {
        level: 10,
        money: 1_800_000,
        rows: role("輔助"),
        canLearn: false,
        enoughMoney: false,
      },
    }),
    skill({
      id: "skill-3",
      name: "斬鐵",
      slotType: "Passive",
      level: 0,
      maxLevel: 5,
      rows: null,
      prerequisite: { skillId: "skill-1", name: "十字斬", level: 5, met: false },
      next: { level: 1, money: 5000, rows: [], canLearn: false, enoughMoney: true },
    }),
  ])

  expect(rows).toMatchObject([
    {
      name: "十字斬",
      typeLabel: "主動・攻擊",
      status: { kind: "level", text: "Lv 4 / 10" },
      prerequisite: null,
      cost: { amount: 180_000, short: false },
    },
    {
      name: "戰吼",
      typeLabel: "主動・輔助",
      status: { kind: "level", text: "Lv 9 / 10" },
      prerequisite: null,
      cost: { amount: 1_800_000, short: true },
    },
    {
      name: "斬鐵",
      typeLabel: "被動",
      status: { kind: "unlearned", text: "未習得" },
      prerequisite: { name: "十字斬", value: "Lv 5" },
      cost: { amount: 5000, short: false },
    },
  ])
})

// 沒學過的從下一級的數值列讀主動的用途
test("characterSkillRows_AnUnlearnedActiveSkill_ReadsTheRoleFromLevelOne", () => {
  const [row] = characterSkillRows([
    skill({
      level: 0,
      rows: null,
      next: { level: 1, money: 1, rows: role("輔助"), canLearn: true, enoughMoney: true },
    }),
  ])

  expect(row.typeLabel).toBe("主動・輔助")
})

// 規格「A skill at its maximum level」「A skill without a description」
test("characterSkillRows_AtTheMaximumWithoutADescription_HasNoCost", () => {
  const [row] = characterSkillRows([skill({ level: 10, next: null, description: "" })])

  expect(row).toMatchObject({
    status: { kind: "maximum", text: "Lv 10 / 10" },
    description: "（說明待補）",
    cost: null,
  })
})

// 規格「Mastery row」
test("characterSkillRows_Mastery_ShowsItInsteadOfTheLevel", () => {
  const [row] = characterSkillRows([mastery])

  expect(row).toMatchObject({
    frame: "mastery",
    status: { kind: "maximum", text: "奧義" },
    cost: null,
  })
})

// 被拒後重讀的錢不夠了，技能總覽還是舊的
test("withMoney_LessThanTheCost_CannotLearn", () => {
  expect(withMoney(skill(), 3_200).next).toMatchObject({ canLearn: false, enoughMoney: false })
  expect(withMoney(skill(), 180_000)).toEqual(skill())
  expect(withMoney(mastery, 0)).toBe(mastery)
})

test("afterPaying_TakesTheCostOffTheMoney", () => {
  const character = makeCharacter({ money: 186_500 })

  expect(afterPaying(character, skill())).toEqual({ ...character, money: 6_500 })
})

// 錢在別處花掉、手上的比花費少時不寫負的
test("afterPaying_NeverGoesBelowZero", () => {
  expect(afterPaying(makeCharacter({ money: 10 }), skill()).money).toBe(0)
})
