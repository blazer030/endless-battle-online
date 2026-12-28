import { describe, expect, test } from "vitest"
import { makeCharacter, makeJobChoice, proficiencyProgressOf } from "../test/fixtures"
import type { JobChoiceSkill, JobChoiceVo } from "./skillOverview"
import { currentTierOf, templeJobDetail, templeJobList } from "./templeJobs"

const requirement = (jobId: string, name: string, currentLevel: number) => ({
  jobId,
  name,
  level: 3,
  currentLevel,
  met: currentLevel >= 3,
})

const skillWithLevels = (maxLevel: number, overrides: Partial<JobChoiceSkill> = {}) => ({
  id: "skill-1",
  name: "重斬",
  description: "用力揮下武器。",
  slotType: "Active" as const,
  icon: "skill-1",
  maxLevel,
  level: 0,
  prerequisite: null,
  levels: Array.from({ length: maxLevel }, (_, index) => ({
    level: index + 1,
    rows: [{ kind: "Effect" as const, text: `造成 ${100 + index * 5}% 物理傷害` }],
  })),
  ...overrides,
})

const mastery = {
  id: "skill-90",
  name: "不屈",
  slotType: "Passive" as const,
  timing: "RoundEnd" as const,
  description: "倒下前再撐一次。",
  icon: null,
  rows: [{ kind: "Effect" as const, text: "物理護甲 +5%" }],
  mastered: false,
}

// 規格「Eligible and locked rows」：戰士熟練度 4、樂手 0
const warrior = makeJobChoice({
  id: "job-6",
  name: "戰士",
  current: true,
  eligible: false,
  ...proficiencyProgressOf(30_000),
  masterySkill: mastery,
})
const minstrel = makeJobChoice({ id: "job-9", name: "樂手" })
const swordsman = makeJobChoice({
  id: "job-10",
  name: "劍士",
  tier: 2,
  parentId: "job-6",
  proficiencyRequirements: [requirement("job-6", "戰士", 4)],
})
const knight = makeJobChoice({
  id: "job-11",
  name: "騎士",
  tier: 2,
  parentId: "job-6",
  eligible: false,
  proficiencyRequirements: [requirement("job-6", "戰士", 4), requirement("job-9", "樂手", 0)],
})
const jobs = [warrior, minstrel, swordsman, knight]
const character = makeCharacter({ jobId: "job-6", sex: 1 })

const detailOf = (job: JobChoiceVo) => templeJobDetail(job, jobs, character)

describe("templeJobList", () => {
  // 規格「Opens on the current tier」
  test("CurrentJobIsFixedAndNotRepeated", () => {
    const list = templeJobList(jobs, currentTierOf(jobs), character)

    expect(currentTierOf(jobs)).toBe(1)
    expect(list.current?.name).toBe("戰士")
    expect(list.current?.tags).toEqual([{ text: "目前", kind: "plain" }])
    expect(list.current?.dimmed).toBe(false)
    expect(list.rows.map(({ name }) => name)).toEqual(["樂手"])
  })

  test("EligibleAndLockedRows", () => {
    const { rows } = templeJobList(jobs, 2, character)

    expect(
      rows.map(({ name, tags, dimmed, requirements }) => ({ name, tags, dimmed, requirements })),
    ).toEqual([
      {
        name: "劍士",
        tags: [{ text: "可轉職", kind: "success" }],
        dimmed: false,
        requirements: [{ name: "戰士", value: "Lv 3", unmet: false }],
      },
      {
        name: "騎士",
        tags: [],
        dimmed: true,
        requirements: [
          { name: "戰士", value: "Lv 3", unmet: false },
          { name: "樂手", value: "Lv 3", unmet: true },
        ],
      },
    ])
  })

  test("TiersWithoutJobsAreEmpty", () => {
    expect(templeJobList(jobs, 1, character).tabs).toEqual([
      { id: "1", label: "一階", empty: false },
      { id: "2", label: "二階", empty: false },
      { id: "3", label: "三階", empty: true },
      { id: "4", label: "四階", empty: true },
      { id: "5", label: "五階", empty: true },
    ])
  })

  test("StatRequirementFollowsTheProficiencyOnes", () => {
    const berserker = makeJobChoice({
      id: "job-10",
      tier: 2,
      eligible: false,
      proficiencyRequirements: [requirement("job-6", "戰士", 4)],
      statRequirements: [{ stat: "strength", minimum: 120, met: false }],
    })

    const [row] = templeJobList([warrior, berserker], 2, character).rows

    expect(row?.requirements).toEqual([
      { name: "戰士", value: "Lv 3", unmet: false },
      { name: "力量", value: "120", unmet: true },
    ])
    expect(row?.dimmed).toBe(true)
  })

  test("PortraitFollowsTheSex", () => {
    const list = templeJobList(jobs, 1, makeCharacter({ sex: 2 }))

    expect(list.current?.portraitKey).toBe("job-6-female")
  })

  // 目前職業那一階只剩它自己時，分頁照樣能點
  test("TierWithOnlyTheCurrentJobIsNotEmpty", () => {
    expect(templeJobList([warrior], 1, character).tabs[0]?.empty).toBe(false)
  })
})

describe("templeJobDetail", () => {
  test("CurrentJob_HasNoConditionsAndAPlainReason", () => {
    const detail = detailOf(warrior)

    expect(detail.conditions).toEqual([])
    expect(detail.blocked).toEqual({ reason: "目前的職業", tone: "plain" })
    expect(detail.dimmed).toBe(false)
    expect(detail.tierText).toBe("一階職業")
  })

  test("CurrentJobWithRequirements_StillHasNoConditions", () => {
    expect(detailOf({ ...swordsman, current: true, eligible: false }).conditions).toEqual([])
  })

  test("LockedJob_ListsEveryConditionWithTheCurrentLevel", () => {
    const detail = detailOf(knight)

    expect(detail.conditions).toEqual([
      { label: "戰士熟練度 Lv 3", value: "目前 Lv 4", met: true },
      { label: "樂手熟練度 Lv 3", value: "目前 Lv 0", met: false },
    ])
    expect(detail.blocked).toEqual({ reason: "條件未達", tone: "error" })
    expect(detail.dimmed).toBe(true)
    expect(detail.tierText).toBe("二階職業")
  })

  test("EligibleJob_IsNotBlocked", () => {
    expect(detailOf(swordsman).blocked).toBeNull()
  })

  test("ConditionAtLevelFive_ReadsLvMax", () => {
    const met = { ...swordsman, proficiencyRequirements: [requirement("job-6", "戰士", 5)] }

    expect(detailOf(met).conditions[0]?.value).toBe("目前 Lv Max")
  })

  // 和伺服器判斷用的同一個值：調整後的能力，不是裸點
  test("StatCondition_ShowsTheAdjustedCurrentValue", () => {
    const wearer = makeCharacter({
      baseStats: { ...character.baseStats, strength: 1036 },
      stats: { ...character.stats, strength: 1045 },
    })
    const job = {
      ...knight,
      proficiencyRequirements: [],
      statRequirements: [{ stat: "strength" as const, minimum: 1200, met: false }],
    }

    expect(templeJobDetail(job, jobs, wearer).conditions).toEqual([
      { label: "力量 1,200", value: "目前 1,045", met: false },
    ])
  })

  // 規格「Slider marks every fifth level」
  test.each([
    [1, []],
    [4, []],
    [5, [5]],
    [10, [5, 10]],
  ])("SkillWithHighestLevel%i_Marks%j", (maxLevel, marked) => {
    const [skill] = detailOf({ ...warrior, skills: [skillWithLevels(maxLevel)] }).skills

    expect(skill?.marked).toEqual(marked)
    expect(skill?.levels).toHaveLength(maxLevel)
  })

  test("SkillLevels_StartOnTheLearnedOneAndSayWhenNotLearned", () => {
    const { skills } = detailOf({
      ...warrior,
      skills: [
        skillWithLevels(10, { level: 4 }),
        skillWithLevels(5, {
          id: "skill-2",
          slotType: "Passive",
          prerequisite: { skillId: "skill-1", name: "重斬", level: 3 },
        }),
      ],
    })

    expect(skills.map(({ startLevel, levelText }) => [startLevel, levelText])).toEqual([
      [4, "Lv 4 / 10"],
      [1, "未習得"],
    ])
    expect(skills.map(({ typeLabel }) => typeLabel)).toEqual(["主動", "被動"])
    expect(skills.map(({ prerequisite }) => prerequisite)).toEqual([null, "前置技能：重斬 Lv 3"])
  })

  // 規格「Mastery skill not mastered」
  test("MasteryNotMastered_SaysSo", () => {
    const { mastery: card } = detailOf(warrior)

    expect(card?.mastered).toBe(false)
    expect(card?.statusText).toBe("未習得")
  })

  test("Mastered_SaysSo", () => {
    const { mastery: card } = detailOf({
      ...warrior,
      masterySkill: { ...mastery, mastered: true },
    })

    expect(card?.statusText).toBe("已習得")
  })

  // 規格「Routes of a tier I job」「Previous tier jobs」
  test("Routes_TierOne_ListsTheJobsItLeadsTo", () => {
    const { routes } = detailOf(minstrel)

    expect(routes.title).toBe("進階路線")
    expect(routes.rows.map(({ name, requirements }) => [name, requirements.length])).toEqual([
      ["騎士", 2],
    ])
    expect(detailOf(warrior).routes.rows.map(({ name }) => name)).toEqual(["劍士", "騎士"])
  })

  test("Routes_HigherTier_ListsThePreviousJobsWithoutRequirementTags", () => {
    const { routes } = detailOf(knight)

    expect(routes.title).toBe("前一階職業")
    expect(
      routes.rows.map(({ name, tags, requirements }) => [name, tags[0]?.text, requirements]),
    ).toEqual([
      ["戰士", "目前", []],
      ["樂手", "可轉職", []],
    ])
  })

  test("GrowthBonusesAndRewards_AreWrittenForTheSections", () => {
    const detail = detailOf({
      ...warrior,
      bonuses: [
        { target: "Hit", kind: "Percent", value: -10 },
        { target: "Strength", kind: "Percent", value: 10 },
      ],
      proficiencyLevelBonuses: [
        { level: 1, target: "Strength", kind: "Flat", value: 5, reached: true },
        { level: 2, target: "DamageOverTime", kind: "Percent", value: 1.5, reached: false },
      ],
    })

    expect(detail.growth.map(({ label }) => label)).toEqual([
      "HP",
      "SP",
      "力量",
      "智力",
      "敏捷",
      "精神",
    ])
    expect(detail.growth.find(({ main }) => main)?.label).toBe("力量")
    expect(detail.bonuses.map(({ label, text }) => `${label}${text}`)).toEqual([
      "力量+10%",
      "命中−10%",
    ])
    expect(detail.rewards.map(({ level, reached }) => [level, reached])).toEqual([
      ["Lv 1", true],
      ["Lv 2", false],
    ])
  })
})
