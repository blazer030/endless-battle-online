import { describe, expect, it, test } from "vitest"
import { makeInfoJob, makeInfoJobs, makeInfoSkill } from "../test/fixtures"
import {
  computationRows,
  conditionText,
  infoGrowthCells,
  jobBasics,
  jobLinks,
  jobsByTier,
  proficiencyCells,
  skillAtLevel,
} from "./infoJobPage"

const none = { strength: 0, intelligence: 0, agility: 0, spirit: 0 }
const requirement = (jobId: string, name: string, level: number) => ({ jobId, name, level })
const named = (jobs: ReturnType<typeof makeInfoJobs>, name: string) =>
  jobs.find((job) => job.name === name)!

describe("the job list", () => {
  it("groups the jobs by tier and keeps the content's order", () => {
    expect(
      jobsByTier(makeInfoJobs()).map(({ name, jobs }) => [name, jobs.map((job) => job.name)]),
    ).toEqual([
      ["一階", ["戰士", "樂手"]],
      ["二階", ["騎士", "劍士", "吟遊詩人"]],
    ])
  })

  // 規格「Conditions on a card」的例子表
  test.each([
    { proficiency: [], stats: [], text: null },
    { proficiency: [requirement("job-6", "戰士", 3)], stats: [], text: "戰士熟練度 Lv 3" },
    {
      proficiency: [requirement("job-6", "戰士", 3), requirement("job-9", "樂手", 3)],
      stats: [],
      text: "戰士熟練度 Lv 3、樂手熟練度 Lv 3",
    },
    {
      proficiency: [requirement("job-10", "劍士", 5)],
      stats: [{ stat: "strength", minimum: 1200 }],
      text: "劍士熟練度 Lv 5、力量 1,200",
    },
  ])("the condition line reads $text", ({ proficiency, stats, text }) => {
    const job = makeInfoJob({ proficiencyRequirements: proficiency, statRequirements: stats })
    expect(conditionText(job)).toBe(text)
  })

  it("the growth of a level is a range, or one number when both ends are equal", () => {
    const job = makeInfoJob()
    expect(infoGrowthCells(job, [job])).toEqual([
      { label: "力量", text: "3～5", main: true },
      { label: "智力", text: "0～1", main: false },
      { label: "敏捷", text: "1", main: false },
      { label: "精神", text: "1～2", main: false },
      { label: "HP", text: "40～60", main: false },
      { label: "SP", text: "2～4", main: false },
    ])
  })
})

describe("the job detail", () => {
  it("a first-tier job can be chosen at creation and has starting values", () => {
    const job = makeInfoJob({
      bonuses: [
        { target: "PhysicalArmor", kind: "Percent", value: -10 },
        { target: "Strength", kind: "Percent", value: 25 },
      ],
    })
    expect(jobBasics(job, [job])).toEqual([
      { label: "轉職條件", text: "創角時可選" },
      { label: "主要能力", text: "力量" },
      { label: "普通攻擊", text: "物理" },
      { label: "職業補正", text: "力量 +25%、物理護甲 −10%" },
      { label: "起始 HP／SP", text: "350／60" },
    ])
  })

  it("a second-tier job names its condition and has no starting values", () => {
    const jobs = makeInfoJobs()
    const knight = named(jobs, "騎士")
    const basics = jobBasics(knight, jobs)
    expect(basics.slice(0, 2)).toEqual([
      { label: "轉職條件", text: "戰士熟練度 Lv 3、樂手熟練度 Lv 3" },
      { label: "主要能力", text: "力量、精神" },
    ])
    expect(basics.map(({ label }) => label)).not.toContain("起始 HP／SP")
  })

  test.each([
    ["Magic", "魔法"],
    ["Both", "物理＋魔法"],
  ] as const)("a normal attack of %s reads %s", (normalAttack, text) => {
    const job = makeInfoJob({ damage: { ...makeInfoJob().damage, normalAttack } })
    expect(jobBasics(job, [job])).toContainEqual({ label: "普通攻擊", text })
  })

  // 規格「Links between jobs」：要的職業少的排前面
  it("links to the jobs it leads to and the jobs it comes from", () => {
    const jobs = makeInfoJobs()
    const names = (name: string) =>
      jobLinks(named(jobs, name), jobs).map(({ title, jobs: linked }) => [
        title,
        linked.map((job) => job.name),
      ])
    expect(names("戰士")).toEqual([["可轉職", ["劍士", "騎士"]]])
    expect(names("騎士")).toEqual([["轉職自", ["戰士", "樂手"]]])
  })

  // 規格「Rows of 能力計算」的例子表
  test.each([
    {
      physicalWeights: { ...none, strength: 1.5, agility: 0.3 },
      magicWeights: { ...none, intelligence: 0.6, spirit: 0.2 },
      physical: "力量 × 1.5＋敏捷 × 0.3",
      magic: "智力 × 0.6＋精神 × 0.2",
    },
    {
      physicalWeights: { ...none, agility: 1, strength: 0.6 },
      magicWeights: { ...none, intelligence: 0.6, spirit: 0.2 },
      physical: "力量 × 0.6＋敏捷 × 1",
      magic: "智力 × 0.6＋精神 × 0.2",
    },
    {
      physicalWeights: { ...none, strength: 1 },
      magicWeights: none,
      physical: "力量 × 1",
      magic: undefined,
    },
  ])("the damage rows read $physical and $magic", ({ physical, magic, ...weights }) => {
    const { damage } = makeInfoJob()
    const [rows] = computationRows(makeInfoJob({ damage: { ...damage, ...weights } }))
    const row = (label: string) => rows.find((candidate) => candidate.label === label)
    expect(row("物理傷害上限")).toEqual({
      label: "物理傷害上限",
      text: physical,
      note: "裝備物理攻擊每 1 點 +1%",
    })
    expect(row("魔法傷害上限")?.text).toBe(magic)
  })

  it("the other computation rows follow, without the ones that have no weight", () => {
    const [damage, combat] = computationRows(makeInfoJob())
    expect(damage.slice(2)).toEqual([
      { label: "傷害下限", text: "上限的 55%" },
      { label: "暴擊傷害", text: "物理 170%、魔法 130%" },
      { label: "物理護甲", text: "力量 × 0.22" },
      { label: "魔法護甲", text: "精神 × 0.1" },
    ])
    // 假資料的魔法暴擊沒有權重
    expect(combat.map(({ label, text }) => `${label} ${text}`)).toEqual([
      "命中 敏捷 × 1",
      "迴避 敏捷 × 1",
      "物理暴擊 力量 × 0.3＋敏捷 × 0.85",
      "物理暴擊抵抗 力量 × 1",
      "魔法暴擊抵抗 精神 × 1",
      "魔法抵抗 精神 × 1",
      "異常狀態抵抗 精神 × 1",
    ])
  })

  // 規格「Proficiency cells」
  it("each proficiency level shows its bonuses and the total needed", () => {
    expect(proficiencyCells(makeInfoJob())).toEqual([
      { level: "Lv 1", bonuses: "力量 +1%", total: "累計 4,000" },
      { level: "Lv 2", bonuses: "力量 +1.5%", total: "累計 10,000" },
      { level: "Lv 3", bonuses: "力量 +2%", total: "累計 19,000" },
      { level: "Lv 4", bonuses: "力量 +2.5%", total: "累計 32,000" },
      { level: "Lv 5", bonuses: "力量 +3%", total: "累計 50,000" },
    ])
  })
})

describe("a skill at a level", () => {
  it("level 1 shows the cost of learning it", () => {
    expect(skillAtLevel(makeInfoSkill(), 1)).toEqual({
      tag: "攻擊",
      facts: [
        { label: "機率", text: "30%" },
        { label: "消耗", text: "SP 10" },
        { label: "冷卻", text: "3 回合" },
        { label: "習得費用", text: "1,000" },
      ],
      effects: ["造成 100% 物理傷害"],
    })
  })

  it("a higher level shows its own rows and the cost of upgrading", () => {
    const { facts, effects } = skillAtLevel(makeInfoSkill(), 6)
    expect(facts).toContainEqual({ label: "消耗", text: "SP 15" })
    expect(facts.at(-1)).toEqual({ label: "升級費用", text: "6,000" })
    expect(effects).toEqual(["造成 125% 物理傷害"])
  })

  it("the tag is 被動 for a passive skill", () => {
    expect(skillAtLevel(makeInfoSkill({ slotType: "Passive" }), 1).tag).toBe("被動")
  })

  it("the mastery skill is learned at proficiency level 5 instead of for money", () => {
    const { levels } = makeInfoSkill()
    const mastery = makeInfoSkill({ mastery: true, maxLevel: 1, levels: levels.slice(0, 1) })
    const { tag, facts } = skillAtLevel(mastery, 1)
    expect(tag).toBe("奧義")
    expect(facts.at(-1)).toEqual({ label: "習得", text: "熟練度 Lv 5" })
  })
})
