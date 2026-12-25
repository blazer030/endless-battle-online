import { expect, test } from "vitest"
import { ParseError } from "./parse"
import { JobChoiceConverter, SkillOverviewConverter, SkillSlotsConverter } from "./skillData"

const range = (minimum: number, maximum: number) => ({ minimum, maximum })

const overviewDto = {
  jobId: "job-6",
  skills: [
    {
      id: "skill-1",
      name: "爆氣",
      slotType: "Active",
      timing: "BeforeAttack",
      description: "提升攻擊",
      icon: null,
      level: 1,
      maxLevel: 5,
      summary: "機率 10%｜自己物理傷害 +5%",
      taughtByCurrentJob: true,
      prerequisite: null,
      next: {
        level: 2,
        money: 100,
        summary: "機率 12%｜自己物理傷害 +7%",
        canLearn: false,
        enoughMoney: true,
      },
    },
    {
      id: "skill-61",
      name: "防禦心得",
      slotType: "Passive",
      timing: "RoundEnd",
      description: "",
      icon: "skill-61",
      level: 0,
      maxLevel: 1,
      summary: null,
      taughtByCurrentJob: false,
      prerequisite: { skillId: "skill-1", name: "爆氣", level: 3, met: false },
      next: null,
    },
  ],
  slots: [{ slot: 1, skillId: "skill-1" }],
  jobs: [
    {
      jobId: "job-7",
      jobName: "術士",
      tier: 1,
      current: false,
      skills: [
        {
          id: "skill-11",
          name: "魔力增幅",
          slotType: "Active",
          timing: "BeforeAttack",
          description: "",
          icon: "skill-11",
          level: 3,
          maxLevel: 10,
          rows: [
            { kind: "Trigger", text: "機率 60%" },
            { kind: "Cost", text: "SP 6" },
            { kind: "Effect", text: "自己魔法傷害 +3%，3 回合" },
          ],
          prerequisite: null,
          next: {
            level: 4,
            money: 9000,
            rows: [{ kind: "Trigger", text: "機率 70%" }],
            canLearn: true,
            enoughMoney: true,
          },
          mastery: false,
        },
        {
          id: "skill-602",
          name: "魔力奔流",
          slotType: "Active",
          timing: "BeforeAttack",
          description: "術士的奧義",
          icon: null,
          level: 1,
          maxLevel: 1,
          rows: [{ kind: "Trigger", text: "機率 90%" }],
          prerequisite: null,
          next: null,
          mastery: true,
        },
      ],
    },
  ],
}

const jobDto = {
  id: "job-14",
  name: "劍士",
  tier: 2,
  parentId: "job-6",
  parentName: "戰士",
  statRequirements: [{ stat: "strength", minimum: 60, met: false }],
  mainStat: "strength",
  growth: {
    strength: range(3, 4),
    intelligence: range(0, 1),
    agility: range(1, 2),
    spirit: range(0, 1),
    maxHealthPoints: range(45, 70),
    maxManaPoints: range(2, 4),
  },
  startingHealthPoints: null,
  startingManaPoints: null,
  current: false,
  eligible: false,
  proficiency: 1400,
  proficiencyLevel: 0,
  proficiencyInLevel: 1400,
  proficiencyForNextLevel: 4000,
  proficiencyRequirements: [
    { jobId: "job-6", name: "戰士", level: 3, currentLevel: 2, met: false },
  ],
  bonuses: [
    { target: "Strength", kind: "Percent", value: 15 },
    { target: "Spirit", kind: "Flat", value: -10 },
  ],
  proficiencyLevelBonuses: [
    { level: 1, target: "Strength", kind: "Flat", value: 10, reached: false },
    { level: 2, target: "PhysicalArmor", kind: "Percent", value: 2, reached: false },
  ],
  masterySkill: {
    id: "skill-610",
    name: "血怒",
    slotType: "Active",
    timing: "BeforeAttack",
    description: "劍士的奧義",
    icon: null,
    rows: [{ kind: "Cost", text: "SP 207" }],
    mastered: false,
  },
  skills: [
    {
      id: "skill-1",
      name: "爆氣",
      description: "提升攻擊",
      slotType: "Active",
      icon: null,
      maxLevel: 2,
      level: 1,
      prerequisite: null,
      levels: [
        { level: 1, rows: [{ kind: "Trigger", text: "10%" }] },
        { level: 2, rows: [{ kind: "Effect", text: "物理傷害 +7%" }] },
      ],
    },
    {
      id: "skill-61",
      name: "防禦心得",
      description: "",
      slotType: "Passive",
      icon: "skill-61",
      maxLevel: 1,
      level: 0,
      prerequisite: { skillId: "skill-1", name: "爆氣", level: 3 },
      levels: [{ level: 1, rows: [{ kind: "Cooldown", text: "3 回合" }] }],
    },
  ],
}

const parseFailure = (convert: () => unknown): ParseError => {
  try {
    convert()
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error("沒有丟出 ParseError")
}

// 規格 battle-turn-flow「Skill level detail rows」：明細列多了類型
test("SkillOverviewConverter_AcceptsTheRoleRow", () => {
  const roleRow = { kind: "Role", text: "攻擊" } as const
  const [job] = overviewDto.jobs
  const dto = {
    ...overviewDto,
    jobs: [{ ...job, skills: [{ ...job.skills[0], rows: [roleRow] }] }],
  }

  expect(SkillOverviewConverter.toVo(dto).jobs[0].skills[0].rows).toEqual([roleRow])
})

test("SkillOverviewConverter_ConvertsTheWholeResponse", () => {
  const overview = SkillOverviewConverter.toVo(overviewDto)

  expect(overview.jobId).toBe("job-6")
  expect(overview).not.toHaveProperty("skillPoints")
  expect(overview.skills).toEqual(overviewDto.skills)
  expect(overview.slots).toEqual([{ slot: 1, skillId: "skill-1" }])
})

test("SkillOverviewConverter_ReadsJobs", () => {
  const overview = SkillOverviewConverter.toVo(overviewDto)

  expect(overview.jobs).toEqual(overviewDto.jobs)
})

test("SkillOverviewConverter_RejectsUnknownRowKind", () => {
  const [job] = overviewDto.jobs
  const [skill] = job.skills
  const jobs = [{ ...job, skills: [{ ...skill, rows: [{ kind: "Flavor", text: "?" }] }] }]

  expect(parseFailure(() => SkillOverviewConverter.toVo({ ...overviewDto, jobs })).path).toBe(
    "skills.jobs[0].skills[0].rows[0].kind",
  )
})

test("SkillOverviewConverter_RejectsAnUnknownTiming", () => {
  const skills = [{ ...overviewDto.skills[0], timing: "Sometimes" }]

  expect(parseFailure(() => SkillOverviewConverter.toVo({ ...overviewDto, skills })).path).toBe(
    "skills.skills[0].timing",
  )
})

// 缺陷：魔法命中後、普通攻擊命中後兩種時機在技能清單、職業的技能、奧義都要讀得進來
test.each(["AfterMagicHit", "AfterNormalAttackHit"])(
  "SkillConverters_ReadTheHitTiming_%s",
  (timing) => {
    const [job] = overviewDto.jobs
    const overview = SkillOverviewConverter.toVo({
      ...overviewDto,
      skills: [{ ...overviewDto.skills[0], timing }],
      jobs: [{ ...job, skills: [{ ...job.skills[0], timing }] }],
    })
    const choice = JobChoiceConverter.toVo({
      ...jobDto,
      masterySkill: { ...jobDto.masterySkill, timing },
    })

    expect([
      overview.skills[0].timing,
      overview.jobs[0].skills[0].timing,
      choice.masterySkill?.timing,
    ]).toEqual([timing, timing, timing])
  },
)

test("SkillOverviewConverter_MissingMoneyNamesThePath", () => {
  const { money: _removed, ...next } = overviewDto.skills[0].next!
  void _removed
  const skills = [{ ...overviewDto.skills[0], next }]

  expect(parseFailure(() => SkillOverviewConverter.toVo({ ...overviewDto, skills })).path).toBe(
    "skills.skills[0].next.money",
  )
})

test("SkillOverviewConverter_IgnoresUnknownFields", () => {
  const overview = SkillOverviewConverter.toVo({ ...overviewDto, rank: "S" })

  expect(overview).not.toHaveProperty("rank")
})

test("JobChoiceConverter_ConvertsGrowthAndConditions", () => {
  const job = JobChoiceConverter.toVo(jobDto)

  expect(job.growth.strength).toEqual({ minimum: 3, maximum: 4 })
  expect(job.statRequirements).toEqual([{ stat: "strength", minimum: 60, met: false }])
  expect(job.parentName).toBe("戰士")
})

// 規格「Job list reports every job with its proficiency」：主能力與 HP、SP 每級成長
test("JobChoiceConverter_ReadsMainStatAndHealthManaGrowth", () => {
  const job = JobChoiceConverter.toVo(jobDto)

  expect(job.mainStat).toBe("strength")
  expect(job.maxHealthPointsGrowth).toEqual({ minimum: 45, maximum: 70 })
  expect(job.maxManaPointsGrowth).toEqual({ minimum: 2, maximum: 4 })
})

// 規格 character-jobs：Job list reports every job with its proficiency
test("JobChoiceConverter_ReadsBonuses", () => {
  expect(JobChoiceConverter.toVo(jobDto).bonuses).toEqual([
    { target: "Strength", kind: "Percent", value: 15 },
    { target: "Spirit", kind: "Flat", value: -10 },
  ])
})

// 規格 job-mastery-rewards「APIs report level bonuses and mastery skills」：等級獎勵（含 reached）與奧義（含 mastered），沒有奧義時 null
test("JobChoiceConverter_ReadsLevelBonusesAndMasterySkill", () => {
  const job = JobChoiceConverter.toVo(jobDto)

  expect(job.proficiencyLevelBonuses).toEqual(jobDto.proficiencyLevelBonuses)
  expect(job.masterySkill).toEqual(jobDto.masterySkill)
  expect(JobChoiceConverter.toVo({ ...jobDto, masterySkill: null }).masterySkill).toBeNull()
})

// 規格 skill-learning「Skill overview includes mastered mastery skills」：職業技能清單的 mastery
test("SkillOverviewConverter_ReadsMastery", () => {
  const overview = SkillOverviewConverter.toVo(overviewDto)

  expect(overview.jobs[0].skills.map((skill) => [skill.id, skill.mastery])).toEqual([
    ["skill-11", false],
    ["skill-602", true],
  ])
})

test("JobChoiceConverter_ReadsProficiency", () => {
  expect(JobChoiceConverter.toVo(jobDto).proficiency).toBe(1400)
})

// 規格 character-jobs：Job list carries each job's skills
// 規格 job-change「Job list reports every job with its proficiency」：等級、這一級的進度、下一級要的點數與條件清單
test("JobChoiceConverter_ReadsProficiencyLevelAndRequirements", () => {
  const job = JobChoiceConverter.toVo({
    ...jobDto,
    proficiency: 12450,
    proficiencyLevel: 2,
    proficiencyInLevel: 2450,
    proficiencyForNextLevel: 9000,
  })

  expect([
    job.proficiency,
    job.proficiencyLevel,
    job.proficiencyInLevel,
    job.proficiencyForNextLevel,
  ]).toEqual([12450, 2, 2450, 9000])
  expect(job.proficiencyRequirements).toEqual([
    { jobId: "job-6", name: "戰士", level: 3, currentLevel: 2, met: false },
  ])
})

// Lv 5 時下一級是 null
test("JobChoiceConverter_LevelFiveHasNoNextLevel", () => {
  const job = JobChoiceConverter.toVo({
    ...jobDto,
    proficiency: 50000,
    proficiencyLevel: 5,
    proficiencyInLevel: 0,
    proficiencyForNextLevel: null,
  })

  expect(job.proficiencyForNextLevel).toBeNull()
})

test("JobChoiceConverter_MissingProficiencyFieldsNameThePath", () => {
  const withoutLevel: Record<string, unknown> = { ...jobDto }
  delete withoutLevel.proficiencyLevel
  const requirements = [{ jobId: "job-6", name: "戰士", level: "3", currentLevel: 2, met: false }]

  expect(parseFailure(() => JobChoiceConverter.toVo(withoutLevel)).path).toBe(
    "job.proficiencyLevel",
  )
  expect(
    parseFailure(() =>
      JobChoiceConverter.toVo({ ...jobDto, proficiencyRequirements: requirements }),
    ).path,
  ).toBe("job.proficiencyRequirements[0].level")
})

test("JobChoiceConverter_ReadsJobSkills", () => {
  const job = JobChoiceConverter.toVo(jobDto)

  expect(job.skills).toEqual(jobDto.skills)
})

test("JobChoiceConverter_RejectsUnknownSkillRowKind", () => {
  const [skill] = jobDto.skills
  const skills = [{ ...skill, levels: [{ level: 1, rows: [{ kind: "Flavor", text: "?" }] }] }]

  expect(parseFailure(() => JobChoiceConverter.toVo({ ...jobDto, skills })).path).toBe(
    "job.skills[0].levels[0].rows[0].kind",
  )
})

test("JobChoiceConverter_IgnoresUnknownFields", () => {
  const job = JobChoiceConverter.toVo({ ...jobDto, rank: "S" })

  expect(job).not.toHaveProperty("rank")
})

test("SkillSlotsConverter_SendsTheSlotsAsTheRequestBody", () => {
  const commands = [{ slot: 1, skillId: "skill-1" }]

  expect(SkillSlotsConverter.toDto(commands)).toEqual({ slots: [{ slot: 1, skillId: "skill-1" }] })
})

test("JobChoiceConverter_MissingGrowthNamesThePath", () => {
  const growth: Record<string, unknown> = { ...jobDto.growth }
  delete growth.spirit

  expect(parseFailure(() => JobChoiceConverter.toVo({ ...jobDto, growth })).path).toBe(
    "job.growth.spirit",
  )
})

// 規格 skill-learning「Skill level detail rows」：整招的時機獨立一列
test("SkillOverviewConverter_AcceptsTheTimingRow", () => {
  const job = overviewDto.jobs[0]
  const rows = [
    { kind: "Timing", text: "魔法命中後" },
    { kind: "Trigger", text: "常駐" },
  ]
  const dto = { ...overviewDto, jobs: [{ ...job, skills: [{ ...job.skills[0], rows }] }] }

  expect(SkillOverviewConverter.toVo(dto).jobs[0].skills[0].rows).toEqual(rows)
})
