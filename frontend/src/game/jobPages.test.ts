import { describe, expect, it } from "vitest"
import { makeCharacter, makeJobChoice, proficiencyProgressOf } from "../test/fixtures"
import {
  bustOffset,
  jobChangedPopup,
  jobChangeFailureText,
  jobDetail,
  jobRow,
  jobSealKey,
  jobTiers,
  markCurrentJob,
} from "./jobPages"
import { skillInformation, skillInformationWithAdditions } from "./skillInformation"
import type { JobChoiceVo } from "./skillOverview"

const growth = (values: [number, number][]) => {
  const [strength, intelligence, agility, spirit] = values.map(([minimum, maximum]) => ({
    minimum,
    maximum,
  }))
  return { strength, intelligence, agility, spirit }
}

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

// 戰士、劍士、騎士的主能力都是力量；劍士的成長照 design 的數字。
// 二階的條件是戰士熟練度 Lv 3（正式門檻：19,000 點）
type Situation = { level: number; current: string; warriorPoints: number }

const warriorRequirement = (warriorPoints: number) => {
  const currentLevel = proficiencyProgressOf(warriorPoints).proficiencyLevel
  return { jobId: "job-6", name: "戰士", level: 3, currentLevel, met: currentLevel >= 3 }
}

const jobsFor = ({ current, warriorPoints }: Situation): JobChoiceVo[] => {
  const requirement = warriorRequirement(warriorPoints)
  const advanced = (id: string, name: string, values: [number, number][]) =>
    makeJobChoice({
      id,
      name,
      tier: 2,
      parentId: "job-6",
      parentName: "戰士",
      proficiencyRequirements: [requirement],
      growth: growth(values),
      maxHealthPointsGrowth: { minimum: 45, maximum: 70 },
      maxManaPointsGrowth: { minimum: 2, maximum: 4 },
      current: current === id,
      eligible: current !== id && requirement.met,
    })
  return [
    makeJobChoice({
      id: "job-6",
      name: "戰士",
      growth: growth([
        [2, 3],
        [0, 1],
        [1, 3],
        [0, 1],
      ]),
      current: current === "job-6",
      eligible: current !== "job-6",
      proficiency: warriorPoints,
      ...proficiencyProgressOf(warriorPoints),
      skills: [burst, defence],
    }),
    makeJobChoice({ id: "job-7", name: "術士", current: current === "job-7" }),
    advanced("job-10", "劍士", [
      [3, 5],
      [0, 1],
      [1, 3],
      [1, 2],
    ]),
    advanced("job-11", "騎士", [
      [2, 3],
      [0, 1],
      [0, 1],
      [3, 4],
    ]),
  ]
}

const characterFor = ({ level, current }: Situation) =>
  makeCharacter({ level, jobId: current, sex: 1 })

const rowIn = (situation: Situation, id: string) => {
  const jobs = jobsFor(situation)
  const job = jobs.find((candidate) => candidate.id === id)
  if (job === undefined) throw new Error(id)
  return jobRow(job, jobs, characterFor(situation))
}

const detailIn = (situation: Situation, id: string) => {
  const jobs = jobsFor(situation)
  const job = jobs.find((candidate) => candidate.id === id)
  if (job === undefined) throw new Error(id)
  return jobDetail(job, jobs, characterFor(situation))
}

// 戰士熟練度 Lv 3、Lv 2、Lv 0（術士）
const veteranWarrior = { level: 162, current: "job-6", warriorPoints: 19_000 }
const youngWarrior = { level: 120, current: "job-6", warriorPoints: 10_000 }
const sorcerer = { level: 162, current: "job-7", warriorPoints: 0 }

describe("jobTiers", () => {
  // 規格 character-jobs：Opens on the current tier
  it("Class II 的標題是 CLASS II・正式，列出那一階的職業", () => {
    const tiers = jobTiers(jobsFor(veteranWarrior), 2)

    expect(tiers.heading).toBe("CLASS II・正式")
    expect(tiers.jobs.map((job) => job.id)).toEqual(["job-10", "job-11"])
    expect(tiers.comingSoon).toBe(false)
  })

  // 規格 character-jobs：Higher tiers are not open yet
  it("比內容最高階還高的 Class 敬請期待、沒有職業", () => {
    const tiers = jobTiers(jobsFor(veteranWarrior), 3)

    expect(tiers.comingSoon).toBe(true)
    expect(tiers.jobs).toEqual([])
    expect(tiers.heading).toBe("CLASS III・精英")
  })

  it("I～V 五個籤，開放到內容最高階", () => {
    const tiers = jobTiers(jobsFor(veteranWarrior), 1)

    expect(tiers.tabs.map((tab) => [tab.roman, tab.open, tab.selected])).toEqual([
      ["I", true, true],
      ["II", true, false],
      ["III", false, false],
      ["IV", false, false],
      ["V", false, false],
    ])
    expect(tiers.tabs[2]?.label).toBe("Class III（敬請期待）")
    expect(tiers.tabs[1]?.label).toBe("Class II")
  })
})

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
  return jobRow(job, choices, makeCharacter()).chips.map(({ text }) => text)
}

// 規格 character-screen「Job list」：自己的主能力，再來是熟練度條件裡各職業的能力，不重複、最多兩個
describe("jobRow 的能力標籤", () => {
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

describe("jobRow", () => {
  // 規格 character-screen「Job list」例子表 row tags and chips
  it.each([
    [veteranWarrior, "job-6", "現職", ["力量"]],
    [veteranWarrior, "job-10", null, ["力量"]],
    [sorcerer, "job-11", "條件未達", ["戰士 Lv 3"]],
    [youngWarrior, "job-10", "條件未達", ["戰士 Lv 3"]],
  ] as const)("%o 的 %s：標籤 %s、小籤 %o", (situation, id, tag, chips) => {
    const row = rowIn(situation, id)

    expect(row.tag?.text ?? null).toBe(tag)
    expect(row.chips.map((chip) => chip.text)).toEqual(chips)
  })

  // 規格「Locked Class II job」
  it("條件未達的職業鎖定，小籤標成未達", () => {
    const row = rowIn(youngWarrior, "job-10")

    expect(row.locked).toBe(true)
    expect(row.tag).toEqual({ text: "條件未達", kind: "locked" })
    expect(row.chips.every((chip) => chip.unmet)).toBe(true)
  })

  // 規格「Two unmet proficiency requirements」：照條件順序，熟練度條件在能力需求前面，最多兩張
  it("兩個熟練度條件都沒達成時兩張小籤", () => {
    const jobs = [
      makeJobChoice({ id: "job-6", current: true }),
      makeJobChoice({
        id: "dual",
        tier: 2,
        parentId: "job-7",
        parentName: "術士",
        proficiencyRequirements: [
          { jobId: "job-7", name: "術士", level: 3, currentLevel: 0, met: false },
          { jobId: "job-6", name: "戰士", level: 3, currentLevel: 1, met: false },
        ],
        statRequirements: [{ stat: "strength", minimum: 60, met: false }],
        eligible: false,
      }),
    ]
    const [, dual] = jobs
    if (dual === undefined) throw new Error("dual")

    expect(jobRow(dual, jobs, makeCharacter()).chips.map((chip) => chip.text)).toEqual([
      "術士 Lv 3",
      "戰士 Lv 3",
    ])
  })

  it("現職不鎖定、標籤是 current", () => {
    const row = rowIn(veteranWarrior, "job-6")

    expect(row.locked).toBe(false)
    expect(row.current).toBe(true)
    expect(row.tag?.kind).toBe("current")
  })

  // 每列只有 Lv 與這一級的進度條，沒有數字
  it("熟練度寫等級，條是這一級的進度", () => {
    const row = rowIn(youngWarrior, "job-6")

    expect(row.proficiency).toEqual({ level: "Lv 2", progress: "0 / 9,000", ratio: 0, max: false })
  })

  // 規格「A row at level 5」
  it("練滿的職業寫 Lv Max、整條滿", () => {
    const row = rowIn({ ...veteranWarrior, warriorPoints: 50_000 }, "job-6")

    expect(row.proficiency).toEqual({ level: "Lv Max", progress: "", ratio: 1, max: true })
  })

  it("英文名、立繪鍵、大頭位移照性別", () => {
    const jobs = jobsFor(veteranWarrior)
    const [warrior] = jobs
    if (warrior === undefined) throw new Error("warrior")
    const row = jobRow(warrior, jobs, makeCharacter({ level: 162, jobId: "job-6", sex: 2 }))

    expect(row.english).toBe("Warrior")
    expect(row.portraitKey).toBe("job-6-female")
    expect(row.bustOffset).toBeCloseTo(60 - 330 * 0.207)
  })

  it("能力需求未達時小籤寫能力名", () => {
    const jobs = [
      makeJobChoice({ id: "job-6", current: true }),
      makeJobChoice({
        id: "job-10",
        tier: 2,
        parentId: "job-6",
        parentName: "戰士",
        statRequirements: [{ stat: "strength", minimum: 60, met: false }],
        eligible: false,
      }),
    ]
    const [, berserker] = jobs
    if (berserker === undefined) throw new Error("berserker")

    expect(jobRow(berserker, jobs, makeCharacter()).chips.map((chip) => chip.text)).toEqual([
      "力量",
    ])
  })
})

describe("jobDetail", () => {
  // 規格 character-jobs：Current job
  it("目前職業：按鈕「目前職業」停用，進階路線列出劍士與騎士", () => {
    const detail = detailIn(veteranWarrior, "job-6")

    expect(detail.button).toEqual({ text: "目前職業", disabled: true, unmet: [] })
    expect(detail.path.title).toBe("進階路線")
    expect(detail.path.kind === "advance" && detail.path.rows.map((row) => row.name)).toEqual([
      "劍士",
      "騎士",
    ])
  })

  // 規格 character-screen「A job reached from two first-tier jobs is on both routes」：熟練度條件裡有術士的職業也列在術士的進階路線，
  // 在前一階是術士的職業之後；戰士那邊同一個職業只有一列
  it("兩個一階職業的條件：戰士與術士的進階路線各列一次", () => {
    const jobs = [
      ...jobsFor(veteranWarrior),
      makeJobChoice({
        id: "job-12",
        name: "魔導師",
        tier: 2,
        parentId: "job-7",
        parentName: "術士",
      }),
      makeJobChoice({
        id: "job-18",
        name: "元素劍士",
        tier: 2,
        parentId: "job-6",
        parentName: "戰士",
        proficiencyRequirements: [
          { jobId: "job-6", name: "戰士", level: 3, currentLevel: 3, met: true },
          { jobId: "job-7", name: "術士", level: 3, currentLevel: 0, met: false },
        ],
        eligible: false,
      }),
    ]
    const routeOf = (id: string) => {
      const job = jobs.find((candidate) => candidate.id === id)
      if (job === undefined) throw new Error(id)
      const { path } = jobDetail(job, jobs, characterFor(veteranWarrior))
      return path.kind === "advance" && path.rows.map((row) => row.name)
    }

    expect(routeOf("job-6")).toEqual(["劍士", "騎士", "元素劍士"])
    expect(routeOf("job-7")).toEqual(["魔導師", "元素劍士"])
  })

  // 規格 character-screen「Locked advanced job」：戰士熟練度 Lv 2，沒有角色等級那列
  it("鎖定的二階：鈕下列沒達成的條件，條件寫需要的等級與目前的等級", () => {
    const detail = detailIn(youngWarrior, "job-10")

    expect(detail.button).toEqual({
      text: "轉職",
      disabled: true,
      unmet: [{ label: "戰士熟練度 Lv 3", value: "目前 Lv 2", met: false }],
    })
    expect(detail.locked).toBe(true)
    expect(detail.path.title).toBe("轉職條件")
    if (detail.path.kind !== "conditions") throw new Error("conditions")
    expect(detail.path.conditions).toEqual([
      { label: "戰士熟練度 Lv 3", value: "目前 Lv 2", met: false },
    ])
    expect(detail.path.previous.map(({ name }) => name)).toEqual(["戰士"])
  })

  // 規格「A met requirement at level 5」：要求的等級照寫數字，只有角色自己的 5 級寫 Lv Max
  it("達成的條件在 5 級時寫目前 Lv Max", () => {
    const detail = detailIn({ ...veteranWarrior, warriorPoints: 50_000 }, "job-11")

    if (detail.path.kind !== "conditions") throw new Error("conditions")
    expect(detail.path.conditions).toEqual([
      { label: "戰士熟練度 Lv 3", value: "目前 Lv Max", met: true },
    ])
  })

  // 規格「Two requirements, one met」
  it("兩個條件一個達成：一條 ✕ 一條 ✓，鈕下只列 ✕ 的", () => {
    const jobs = [
      ...jobsFor(veteranWarrior),
      makeJobChoice({
        id: "job-dual",
        name: "魔劍士",
        tier: 2,
        parentId: "job-7",
        parentName: "術士",
        proficiencyRequirements: [
          { jobId: "job-7", name: "術士", level: 3, currentLevel: 0, met: false },
          { jobId: "job-6", name: "戰士", level: 3, currentLevel: 3, met: true },
        ],
        eligible: false,
      }),
    ]
    const dual = jobs.at(-1)
    if (dual === undefined) throw new Error("dual")

    const detail = jobDetail(dual, jobs, characterFor(veteranWarrior))

    if (detail.path.kind !== "conditions") throw new Error("conditions")
    expect(detail.path.conditions).toEqual([
      { label: "術士熟練度 Lv 3", value: "目前 Lv 0", met: false },
      { label: "戰士熟練度 Lv 3", value: "目前 Lv 3", met: true },
    ])
    expect(detail.button.unmet).toEqual([
      { label: "術士熟練度 Lv 3", value: "目前 Lv 0", met: false },
    ])
    expect(detail.path.previous.map(({ name }) => name)).toEqual(["術士", "戰士"])
  })

  // 規格「A job with two previous-tier jobs」：父職業第一，再來是條件裡的其他職業（照內容順序）
  it("前一階職業：父職業排第一、每個職業一次、找不到的職業略過", () => {
    const requirement = (jobId: string) => ({
      jobId,
      name: jobId,
      level: 3,
      currentLevel: 3,
      met: true,
    })
    const jobs = [
      ...jobsFor(veteranWarrior),
      makeJobChoice({
        id: "job-dual",
        tier: 2,
        parentId: "job-7",
        proficiencyRequirements: ["job-missing", "job-6", "job-7", "job-6"].map(requirement),
      }),
    ]

    const { path } = jobDetail(jobs.at(-1)!, jobs, characterFor(veteranWarrior))

    if (path.kind !== "conditions") throw new Error("conditions")
    expect(path.previous.map(({ name }) => name)).toEqual(["術士", "戰士"])
  })

  // 規格「Detail proficiency at level 5」
  it("資訊框的熟練度練滿時寫 Lv Max、沒有數字、整條滿", () => {
    const detail = detailIn({ ...veteranWarrior, warriorPoints: 50_000 }, "job-6")

    expect(detail.proficiency).toEqual({ level: "Lv Max", progress: "", ratio: 1, max: true })
  })

  it("條件都達成的職業可以轉", () => {
    const detail = detailIn(veteranWarrior, "job-10")

    expect(detail.button).toEqual({ text: "轉職", disabled: false, unmet: [] })
    expect(detail.locked).toBe(false)
  })

  // 和伺服器打勾用的同一個值：調整後的能力（角色回應的 stats：裸點＋有效裝備＋熟練度獎勵，再套現職補正），不是裸點
  it("能力需求的條件寫調整後的能力 / 需求", () => {
    const jobs = [
      makeJobChoice({ id: "job-6", current: true }),
      makeJobChoice({
        id: "job-10",
        tier: 2,
        parentId: "job-6",
        parentName: "戰士",
        statRequirements: [{ stat: "strength", minimum: 60, met: false }],
        eligible: false,
      }),
    ]
    const [, berserker] = jobs
    if (berserker === undefined) throw new Error("berserker")
    const character = makeCharacter({
      baseStats: { ...makeCharacter().baseStats, strength: 36 },
      stats: { ...makeCharacter().stats, strength: 45 },
    })

    const detail = jobDetail(berserker, jobs, character)

    if (detail.path.kind !== "conditions") throw new Error("conditions")
    expect(detail.path.conditions.at(-1)).toEqual({ label: "力量", value: "45 / 60", met: false })
    expect(detail.button.unmet).toEqual([{ label: "力量", value: "45 / 60", met: false }])
  })

  // 規格「Growth of 劍士」：六格依 HP、SP、力量、智力、敏捷、精神，主能力力量強調
  it("成長六格寫成 +min–max，主能力標出來", () => {
    const detail = detailIn(veteranWarrior, "job-10")

    expect(detail.growth).toEqual([
      { label: "HP", text: "+45–70", main: false },
      { label: "SP", text: "+2–4", main: false },
      { label: "力量", text: "+3–5", main: true },
      { label: "智力", text: "+0–1", main: false },
      { label: "敏捷", text: "+1–3", main: false },
      { label: "精神", text: "+1–2", main: false },
    ])
  })

  it("Class 寫成 Class <roman> <rank>，熟練度寫等級與這一級的進度", () => {
    const detail = detailIn({ ...youngWarrior, warriorPoints: 12_450 }, "job-6")

    expect(detail.tierText).toBe("Class I 見習")
    expect(detail.proficiency).toEqual({
      level: "Lv 2",
      progress: "2,450 / 9,000",
      ratio: 0.27,
      max: false,
    })
    expect(detail.english).toBe("Warrior")
    expect(detail.description).not.toBe("")
  })

  // 規格「Job detail」：等級條從目前等級開始，每一級只標比前一級多的
  it("技能每一級一份資訊，從目前等級開始", () => {
    const [card] = detailIn(veteranWarrior, "job-6").skills

    expect(card?.levelText).toBe("Lv 6 / 10")
    expect(card?.startLevel).toBe(6)
    expect(card?.levels).toEqual(
      burst.levels.map(({ rows }, index) =>
        skillInformationWithAdditions(rows, burst.levels[Math.max(0, index - 1)].rows),
      ),
    )
    expect(card?.milestones).toEqual([])
    expect(card?.typeLabel).toBe("主動")
    expect(card?.prerequisite).toBeNull()
  })

  // 內容把上限調低後，角色存的等級可能比上限高
  it("等級條的起始等級不超過技能的級數", () => {
    const lowered = { ...burst, maxLevel: 5, level: 6, levels: burst.levels.slice(0, 5) }
    const job = makeJobChoice({ skills: [lowered] })

    expect(jobDetail(job, [job], makeCharacter()).skills[0].startLevel).toBe(5)
  })

  it("沒學的技能寫未學・最高 Lv M，前置技能寫在最上面", () => {
    const [, card] = detailIn(veteranWarrior, "job-6").skills

    expect(card?.levelText).toBe("未學・最高 Lv 5")
    expect(card?.prerequisite).toBe("前置技能：爆氣 Lv 3")
    expect(card?.typeLabel).toBe("被動")
    expect(card?.description).toBe("（說明待補）")
    expect(card?.startLevel).toBe(1)
  })

  it("浮水印章用一階祖先的章、背景用自己的", () => {
    const detail = detailIn(veteranWarrior, "job-10")

    expect(detail.sealKey).toBe("job-6")
    expect(detail.backgroundKey).toBe("job-10")
  })

  it("詳細立繪的 left 照設計表（男／女），沒有的職業 0", () => {
    const jobs = jobsFor(veteranWarrior)
    const [warrior] = jobs
    if (warrior === undefined) throw new Error("warrior")

    expect(jobDetail(warrior, jobs, makeCharacter({ sex: 1 })).portraitLeft).toBe(-34)
    expect(jobDetail(warrior, jobs, makeCharacter({ sex: 2 })).portraitLeft).toBe(18)
    const unknown = makeJobChoice({ id: "job-404", current: true })
    expect(jobDetail(unknown, [unknown], makeCharacter()).portraitLeft).toBe(0)
  })

  it("找不到英文名與介紹的職業留空", () => {
    const jobs = [makeJobChoice({ id: "job-99", current: true })]
    const [job] = jobs
    if (job === undefined) throw new Error("job")

    const detail = jobDetail(job, jobs, makeCharacter())

    expect(detail.english).toBe("")
    expect(detail.description).toBe("")
  })
})

// 規格 character-screen「Job detail shows proficiency rewards and the mastery skill」
describe("jobDetail 熟練度獎勵", () => {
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

  const detailOf = (job: JobChoiceVo) => jobDetail(job, [job], makeCharacter())

  it("Lv 3／5：五格 Lv 1～5、前三格達到，奧義未習得", () => {
    const detail = detailOf(
      makeJobChoice({ proficiencyLevelBonuses: strengthTen(3), masterySkill: unyielding(false) }),
    )

    expect(detail.proficiencyRewards).toEqual(
      [1, 2, 3, 4, 5].map((level) => ({
        level: `Lv ${level}`,
        reached: level <= 3,
        bonuses: [{ nameLines: ["力量"], value: "+10", positive: true }],
      })),
    )
    expect(detail.mastery).toEqual({
      id: "skill-601",
      name: "不屈",
      icon: "skill-601",
      slotType: "Passive",
      typeLabel: "被動",
      statusText: "未習得・熟練度 Lv Max",
      mastered: false,
      description: "練到極致的戰士",
      information: skillInformation([{ kind: "Effect", text: "物理傷害 +15%" }]),
    })
  })

  it("練滿：五格都達到，奧義已習得", () => {
    const detail = detailOf(
      makeJobChoice({ proficiencyLevelBonuses: strengthTen(5), masterySkill: unyielding(true) }),
    )

    expect(detail.proficiencyRewards.every((cell) => cell.reached)).toBe(true)
    expect(detail.mastery?.statusText).toBe("已習得")
    expect(detail.mastery?.mastered).toBe(true)
  })

  it("沒有奧義的職業只有五格", () => {
    const detail = detailOf(
      makeJobChoice({ proficiencyLevelBonuses: strengthTen(0), masterySkill: null }),
    )

    expect(detail.proficiencyRewards).toHaveLength(5)
    expect(detail.mastery).toBeNull()
  })

  // 規格「A level with two bonuses」：仍是五格，Lv 5 那格照回應的順序有兩組名稱與值
  it("一級兩筆：同一格列出兩筆", () => {
    const detail = detailOf(
      makeJobChoice({
        proficiencyLevelBonuses: [
          ...strengthTen(5).slice(0, 4),
          { target: "Strength", kind: "Percent", value: 2, level: 5, reached: true },
          { target: "Intelligence", kind: "Percent", value: 2, level: 5, reached: true },
        ],
      }),
    )

    expect(detail.proficiencyRewards).toHaveLength(5)
    expect(detail.proficiencyRewards[4]).toEqual({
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
    const detail = detailOf(
      makeJobChoice({
        proficiencyLevelBonuses: [{ target, kind, value, level: 1, reached: false }],
      }),
    )

    expect(detail.proficiencyRewards[0]).toEqual({
      level: "Lv 1",
      reached: false,
      bonuses: [{ nameLines, value: text, positive }],
    })
  })
})

describe("jobSealKey", () => {
  it("一階用自己，二階沿 parentId 找到一階", () => {
    const jobs = jobsFor(veteranWarrior)

    expect(jobs.map((job) => jobSealKey(job, jobs))).toEqual(["job-6", "job-7", "job-6", "job-6"])
  })

  it("parentId 指向不存在的職業時停在最後找到的", () => {
    const orphan = makeJobChoice({ id: "job-30", tier: 2, parentId: "job-404" })

    expect(jobSealKey(orphan, [orphan])).toBe("job-30")
  })
})

describe("bustOffset", () => {
  it("left = 60 − 330 × 頭中心；沒有表的職業 0", () => {
    expect(bustOffset("job-6", 1)).toBeCloseTo(60 - 330 * 0.315)
    expect(bustOffset("job-9", 2)).toBeCloseTo(60 - 330 * 0.183)
    expect(bustOffset("job-404", 1)).toBe(0)
  })
})

describe("jobChangedPopup", () => {
  // 規格 character-jobs：Successful change
  it("轉職成功彈窗：名字、英文名、Class II・正式、場景與立繪鍵", () => {
    const [, , berserker] = jobsFor(veteranWarrior)
    if (berserker === undefined) throw new Error("berserker")

    expect(jobChangedPopup(berserker, 2)).toEqual({
      name: "劍士",
      english: "Swordsman",
      tierText: "Class II・正式",
      sceneKey: "job-10",
      portraitKey: "job-10-female",
      feetOffset: 0.091,
    })
  })
})

describe("jobChangeFailureText", () => {
  const berserkerRequirements = [
    { jobId: "job-6", name: "戰士", level: 3, currentLevel: 2, met: false },
  ]
  // 規格 character-screen：Server rejection、No response
  it.each([
    [["PROFICIENCY_LEVEL_TOO_LOW:job-6"], "戰士熟練度未達 Lv 3"],
    [["SAME_JOB"], "已是目前職業"],
    [["STAT_TOO_LOW:strength"], "力量不足"],
    [["SOMETHING_NEW", "PROFICIENCY_LEVEL_TOO_LOW:job-6"], "戰士熟練度未達 Lv 3"],
    [["PROFICIENCY_LEVEL_TOO_LOW:job-7"], "連線失敗"],
    [["LEVEL_TOO_LOW"], "連線失敗"],
    [["PARENT_PROFICIENCY_TOO_LOW"], "連線失敗"],
    [["SOMETHING_NEW"], "連線失敗"],
    [[], "連線失敗"],
    [null, "連線失敗"],
  ] as const)("%o → %s", (reasons, text) => {
    expect(jobChangeFailureText(reasons, berserkerRequirements)).toBe(text)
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
