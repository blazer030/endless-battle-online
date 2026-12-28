import { describe, expect, it } from "vitest"
import { makeJobChoice } from "../test/fixtures"
import {
  advancedJobsOf,
  chipStatsOf,
  jobChangeFailureReason,
  markCurrentJob,
  masteryCardOf,
  previousJobsOf,
  proficiencyRewardCells,
  skillCardOf,
} from "./jobPages"
import { skillInformation, skillInformationWithAdditions } from "./skillInformation"
import type { JobChoiceVo } from "./skillOverview"
import { statLabel } from "./stats"

const burst = {
  id: "skill-1",
  name: "爆氣",
  description: "提升攻擊",
  slotType: "Active" as const,
  icon: "skill-1",
  maxLevel: 10,
  level: 6,
  prerequisite: null,
  levels: Array.from({ length: 10 }, (_, index) => ({
    level: index + 1,
    rows: [
      { kind: "Trigger" as const, text: `機率 ${10 + index}%` },
      { kind: "Effect" as const, text: `物理傷害 +${5 + index}%` },
    ],
  })),
}

const defence = {
  id: "skill-61",
  name: "防禦心得",
  description: "",
  slotType: "Passive" as const,
  icon: null,
  maxLevel: 5,
  level: 0,
  prerequisite: { skillId: "skill-1", name: "爆氣", level: 3 },
  levels: [{ level: 1, rows: [{ kind: "Effect" as const, text: "物理護甲 +5%" }] }],
}

// 假資料：id、主能力、熟練度條件要的職業
const chipsAmong = (
  jobs: readonly (readonly [id: string, mainStat: JobChoiceVo["mainStat"], requires: string[]])[],
  id: string,
) => {
  const choices = jobs.map(([jobId, mainStat, requires]) =>
    makeJobChoice({
      id: jobId,
      mainStat,
      eligible: true,
      proficiencyRequirements: requires.map((required) => ({
        jobId: required,
        name: required,
        level: 3,
        currentLevel: 3,
        met: true,
      })),
    }),
  )
  const job = choices.find((candidate) => candidate.id === id)!
  return chipStatsOf(job, choices).map(statLabel)
}

// 自己的主能力，再來是熟練度條件裡各職業的能力，不重複、最多兩個
describe("chipStatsOf", () => {
  const firstTier = [
    ["warrior", "strength", []],
    ["sorcerer", "intelligence", []],
    ["minstrel", "spirit", []],
  ] as const satisfies Parameters<typeof chipsAmong>[0]
  const knight = ["knight", "strength", ["warrior", "minstrel"]] as [string, "strength", string[]]

  it("條件要求兩個一階職業：主能力加另一個職業的", () => {
    expect(chipsAmong([...firstTier, knight], "knight")).toEqual(["力量", "精神"])
  })

  it("單線職業只有一個", () => {
    expect(chipsAmong([...firstTier, ["sword", "strength", ["warrior"]]], "sword")).toEqual([
      "力量",
    ])
  })

  it("只要求一個複合職業的上階職業沿用它的兩個", () => {
    const jobs = [...firstTier, knight, ["paladin", "strength", ["knight"]] as typeof knight]

    expect(chipsAmong(jobs, "paladin")).toEqual(["力量", "精神"])
  })

  it("最多兩個", () => {
    expect(
      chipsAmong([...firstTier, ["all", "strength", ["sorcerer", "minstrel"]]], "all"),
    ).toEqual(["力量", "智力"])
  })

  it("條件指到不存在的職業時略過，互相指向時不會無限遞迴", () => {
    const jobs = [
      ["one", "strength", ["missing", "two"]],
      ["two", "agility", ["one"]],
    ] as const satisfies Parameters<typeof chipsAmong>[0]

    expect(chipsAmong(jobs, "one")).toEqual(["力量", "敏捷"])
    expect(chipsAmong(jobs, "two")).toEqual(["敏捷", "力量"])
  })
})

describe("skillCardOf", () => {
  it("技能每一級一份資訊，從目前等級開始，只標比前一級多的", () => {
    const card = skillCardOf(burst)

    expect(card).toMatchObject({ levelText: "Lv 6 / 10", startLevel: 6, typeLabel: "主動" })
    expect(card.prerequisite).toBeNull()
    expect(card.levels).toEqual(
      burst.levels.map(({ rows }, index) =>
        skillInformationWithAdditions(rows, burst.levels[Math.max(0, index - 1)].rows),
      ),
    )
  })

  // 內容把上限調低後，角色存的等級可能比上限高
  it("起始等級不超過技能的級數", () => {
    expect(
      skillCardOf({ ...burst, maxLevel: 5, levels: burst.levels.slice(0, 5) }).startLevel,
    ).toBe(5)
  })

  it("沒學的技能寫未習得、從 Lv 1 開始，帶前置技能", () => {
    expect(skillCardOf(defence)).toMatchObject({
      levelText: "未習得",
      prerequisite: "前置技能：爆氣 Lv 3",
      typeLabel: "被動",
      description: "（說明待補）",
      startLevel: 1,
    })
  })
})

describe("職業的路線", () => {
  const requirement = (jobId: string) => ({
    jobId,
    name: jobId,
    level: 3,
    currentLevel: 3,
    met: true,
  })
  const jobs = [
    makeJobChoice({ id: "warrior" }),
    makeJobChoice({ id: "sorcerer" }),
    makeJobChoice({ id: "sword", parentId: "warrior" }),
    makeJobChoice({ id: "mage", parentId: "sorcerer" }),
    makeJobChoice({
      id: "dual",
      parentId: "sorcerer",
      proficiencyRequirements: ["missing", "warrior", "sorcerer", "warrior"].map(requirement),
    }),
  ]
  const ids = (found: readonly JobChoiceVo[]) => found.map(({ id }) => id)

  it("進階路線：前一階是它或條件裡有它，照清單順序各列一次", () => {
    expect(ids(advancedJobsOf(jobs[0], jobs))).toEqual(["sword", "dual"])
    expect(ids(advancedJobsOf(jobs[1], jobs))).toEqual(["mage", "dual"])
  })

  it("前一階職業：父職業排第一、每個職業一次、找不到的職業略過", () => {
    expect(ids(previousJobsOf(jobs[4], jobs))).toEqual(["sorcerer", "warrior"])
  })
})

// 規格 temple-jobs「Job detail in the temple」的熟練度獎勵與奧義
describe("proficiencyRewardCells、masteryCardOf", () => {
  const strengthTen = (reachedLevels: number) =>
    [1, 2, 3, 4, 5].map((level) => ({
      target: "Strength" as const,
      kind: "Flat" as const,
      value: 10,
      level,
      reached: level <= reachedLevels,
    }))

  const unyielding = (mastered: boolean) => ({
    id: "skill-601",
    name: "不屈",
    slotType: "Passive" as const,
    timing: "BeforeAttack" as const,
    description: "練到極致的戰士",
    icon: "skill-601",
    rows: [
      { kind: "Trigger" as const, text: "常駐" },
      { kind: "Effect" as const, text: "物理傷害 +15%" },
    ],
    mastered,
  })

  it("Lv 3／5：五格 Lv 1～5、前三格達到，奧義未習得", () => {
    expect(proficiencyRewardCells(strengthTen(3))).toEqual(
      [1, 2, 3, 4, 5].map((level) => ({
        level: `Lv ${level}`,
        reached: level <= 3,
        bonuses: [{ nameLines: ["力量"], value: "+10", positive: true }],
      })),
    )
    expect(masteryCardOf(unyielding(false))).toEqual({
      id: "skill-601",
      name: "不屈",
      icon: "skill-601",
      slotType: "Passive",
      typeLabel: "被動",
      statusText: "未習得",
      mastered: false,
      description: "練到極致的戰士",
      information: skillInformation([{ kind: "Effect", text: "物理傷害 +15%" }]),
    })
  })

  it("練滿：五格都達到，奧義已習得", () => {
    expect(proficiencyRewardCells(strengthTen(5)).every((cell) => cell.reached)).toBe(true)
    expect(masteryCardOf(unyielding(true))).toMatchObject({ statusText: "已習得", mastered: true })
  })

  // 規格「A level with two bonuses」：仍是五格，Lv 5 那格照回應的順序有兩組名稱與值
  it("一級兩筆：同一格列出兩筆", () => {
    const cells = proficiencyRewardCells([
      ...strengthTen(5).slice(0, 4),
      { target: "Strength", kind: "Percent", value: 2, level: 5, reached: true },
      { target: "Intelligence", kind: "Percent", value: 2, level: 5, reached: true },
    ])

    expect(cells).toHaveLength(5)
    expect(cells[4]).toEqual({
      level: "Lv 5",
      reached: true,
      bonuses: [
        { nameLines: ["力量"], value: "+2%", positive: true },
        { nameLines: ["智力"], value: "+2%", positive: true },
      ],
    })
  })

  // Example「cell text」：超過四個字的名稱四字後折行
  it.each([
    ["Strength", "Flat", 10, ["力量"], "+10", true],
    ["Agility", "Percent", 3, ["敏捷"], "+3%", true],
    ["MagicArmor", "Percent", -5, ["魔法護甲"], "−5%", false],
    ["Strength", "Percent", 1.5, ["力量"], "+1.5%", true],
    ["StatusResistance", "Flat", 100, ["異常狀態", "抵抗"], "+100", true],
    ["MagicCriticalDamage", "Flat", 2, ["魔法暴擊", "傷害"], "+2%", true],
    ["DamageOverTime", "Percent", 4, ["持續傷害"], "+4%", true],
  ] as const)("%s %s %d → %j %s", (target, kind, value, nameLines, text, positive) => {
    const [cell] = proficiencyRewardCells([{ target, kind, value, level: 1, reached: false }])

    expect(cell).toEqual({
      level: "Lv 1",
      reached: false,
      bonuses: [{ nameLines, value: text, positive }],
    })
  })
})

describe("jobChangeFailureReason", () => {
  const berserkerRequirements = [
    { jobId: "job-6", name: "戰士", level: 3, currentLevel: 2, met: false },
  ]
  // 規格 character-screen：Server rejection、No response
  it.each([
    [["PROFICIENCY_LEVEL_TOO_LOW:job-6"], "戰士熟練度未達 Lv 3"],
    [["SAME_JOB"], "已是目前職業"],
    [["STAT_TOO_LOW:strength"], "力量不足"],
    [["SOMETHING_NEW", "PROFICIENCY_LEVEL_TOO_LOW:job-6"], "戰士熟練度未達 Lv 3"],
    [["PROFICIENCY_LEVEL_TOO_LOW:job-7"], null],
    [["LEVEL_TOO_LOW"], null],
    [["PARENT_PROFICIENCY_TOO_LOW"], null],
    [["SOMETHING_NEW"], null],
    [[], null],
    [null, null],
  ] as const)("%o → %s", (reasons, text) => {
    expect(jobChangeFailureReason(reasons, berserkerRequirements)).toBe(text)
  })
})

describe("markCurrentJob", () => {
  // 轉職成功但職業清單重讀失敗：本地把目前職業移到新職業，其他條件沿用上次的判定
  it("目前職業移到新職業，舊職業條件都達成時可以轉回", () => {
    const jobs = [
      makeJobChoice({ id: "job-6", current: true, eligible: false }),
      makeJobChoice({ id: "job-10", tier: 2, parentId: "job-6" }),
      makeJobChoice({
        id: "job-11",
        tier: 2,
        parentId: "job-6",
        proficiencyRequirements: [
          { jobId: "job-6", name: "戰士", level: 3, currentLevel: 2, met: false },
        ],
        eligible: false,
      }),
    ]

    expect(
      markCurrentJob(jobs, "job-10").map(({ id, current, eligible }) => ({
        id,
        current,
        eligible,
      })),
    ).toEqual([
      { id: "job-6", current: false, eligible: true },
      { id: "job-10", current: true, eligible: false },
      { id: "job-11", current: false, eligible: false },
    ])
  })
})
