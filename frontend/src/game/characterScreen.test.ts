import { describe, expect, it } from "vitest"
import { makeCharacter, makeJobChoice } from "../test/fixtures"
import {
  abilityRows,
  characterCard,
  characterLayout,
  characterRevealOrigin,
  combatSingleRows,
  combatTableRows,
  jobSwitcher,
  learnFailureText,
  learnedPopup,
  portraitOffset,
  skillCard,
} from "./characterScreen"
import { CreationOptionsVo } from "./creationOptions"
import { comparedSkillInformation, skillInformation } from "./skillInformation"
import type { LearnableSkill, SkillJob } from "./skillOverview"

const options = CreationOptionsVo.create({
  sexes: [
    { id: 1, name: "男" },
    { id: 2, name: "女" },
  ],
  births: [{ id: 1, name: "中央大陸" }],
})

const rows = (...texts: [string, string, string]) =>
  [
    { kind: "Trigger", text: texts[0] },
    { kind: "Cost", text: texts[1] },
    { kind: "Effect", text: texts[2] },
  ] as const

const skill = (overrides: Partial<LearnableSkill> = {}): LearnableSkill => ({
  id: "skill-1",
  name: "爆氣",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "爆發體內的鬥氣",
  icon: "skill-1",
  level: 6,
  maxLevel: 10,
  rows: rows("機率 90%", "SP 12", "自己物理傷害 +6%，3 回合"),
  prerequisite: null,
  next: {
    level: 7,
    money: 27000,
    rows: rows("機率 100%", "SP 12", "自己物理傷害 +7%，3 回合"),
    canLearn: true,
    enoughMoney: true,
  },
  mastery: false,
  ...overrides,
})

const job = (overrides: Partial<SkillJob> = {}): SkillJob => ({
  jobId: "job-6",
  jobName: "戰士",
  tier: 1,
  current: true,
  skills: [
    skill(),
    skill({ id: "skill-61", level: 3 }),
    skill({ id: "skill-71", level: 1 }),
    skill({ id: "skill-77", level: 0, rows: null }),
  ],
  ...overrides,
})

describe("characterScreen", () => {
  // 規格 character-screen「Card values」：熟練度取職業清單裡現職那一筆
  it("characterCard_ShowsTheRegistration", () => {
    const character = makeCharacter({
      name: "收尾者",
      level: 162,
      jobId: "job-6",
      jobName: "戰士",
      sex: 1,
      birth: 1,
      healthPoints: 6212,
      manaPoints: 980,
      experience: 42000,
      nextLevelExperience: 100000,
      stats: { ...makeCharacter().stats, maxHealthPoints: 9640, maxManaPoints: 1205 },
    })
    const jobs = [
      makeJobChoice({
        id: "job-7",
        proficiencyLevel: 5,
        proficiencyInLevel: 0,
        proficiencyForNextLevel: null,
      }),
      makeJobChoice({
        id: "job-6",
        proficiencyLevel: 2,
        proficiencyInLevel: 2450,
        proficiencyForNextLevel: 9000,
      }),
    ]

    expect(characterCard(character, options, jobs)).toEqual({
      name: "收尾者",
      jobName: "戰士",
      level: "Lv 162",
      proficiency: { level: "Lv 2", progress: "2,450 / 9,000", ratio: 0.27, max: false },
      sexName: "男",
      birthName: "中央大陸",
      healthPoints: { text: "6,212 / 9,640", ratio: 6212 / 9640 },
      manaPoints: { text: "980 / 1,205", ratio: 980 / 1205 },
      experience: { text: "42%", ratio: 0.42 },
    })
  })

  // 規格「Proficiency at level 5」「Proficiency at level 0」；清單裡沒有現職時不寫
  it("characterCard_ProficiencyAtLevelZeroAndFive", () => {
    const character = makeCharacter({ jobId: "job-6" })
    const at = (overrides: Parameters<typeof makeJobChoice>[0]) =>
      characterCard(character, options, [makeJobChoice({ id: "job-6", ...overrides })]).proficiency

    expect(
      at({ proficiencyLevel: 0, proficiencyInLevel: 1260, proficiencyForNextLevel: 4000 }),
    ).toEqual({
      level: "Lv 0",
      progress: "1,260 / 4,000",
      ratio: 0.31,
      max: false,
    })
    expect(
      at({ proficiencyLevel: 5, proficiencyInLevel: 0, proficiencyForNextLevel: null }),
    ).toEqual({
      level: "Lv Max",
      progress: "",
      ratio: 1,
      max: true,
    })
    expect(characterCard(character, options, []).proficiency).toBeNull()
  })

  // 規格「Stat with an equipment bonus」「Stat without a bonus」；負的加成寫 -N
  // 規格「Stat with an equipment bonus」：基礎 412、有效 430 只顯示 430，不另外標 +18
  it("abilityRows_ShowEffectiveValuesOfTheFourStats", () => {
    const base = makeCharacter().baseStats
    const character = makeCharacter({
      baseStats: { ...base, strength: 412, intelligence: 96, agility: 120 },
      stats: { ...makeCharacter().stats, strength: 430, intelligence: 96, agility: 115 },
    })

    expect(abilityRows(character)).toEqual([
      { label: "力量", value: "430" },
      { label: "智力", value: "96" },
      { label: "敏捷", value: "115" },
      { label: "精神", value: String(character.stats.spirit) },
    ])
  })

  it("combatRows_ListTheTableAndFourSingleValues", () => {
    const character = makeCharacter({
      stats: {
        ...makeCharacter().stats,
        physicalDamage: 12345,
        magicDamage: 210,
        physicalArmor: 864,
        magicArmor: 302,
        hit: 3420,
        evasion: 3420,
        physicalCritical: 3460,
        magicCritical: 2560,
        physicalCriticalResistance: 3420,
        magicCriticalResistance: 2560,
        magicResistance: 2560,
        statusResistance: 2585,
      },
    })

    expect(combatTableRows(character)).toEqual([
      { label: "傷害", physical: "12,345", magic: "210" },
      { label: "護甲", physical: "864", magic: "302" },
      { label: "暴擊", physical: "3,460", magic: "2,560" },
      { label: "暴擊抵抗", physical: "3,420", magic: "2,560" },
    ])
    expect(combatSingleRows(character)).toEqual([
      { label: "命中", value: "3,420" },
      { label: "魔法抵抗", value: "2,560" },
      { label: "迴避", value: "3,420" },
      { label: "異常狀態抵抗", value: "2,585" },
    ])
  })

  // 規格 job-bonuses：護甲可以是負的，角色頁照原值顯示、不壓到 0
  it("combatTableRows_ShowsNegativeArmor", () => {
    const character = makeCharacter({
      stats: { ...makeCharacter().stats, physicalArmor: -1250, magicArmor: -8 },
    })

    expect(combatTableRows(character)[1]).toEqual({
      label: "護甲",
      physical: "-1,250",
      magic: "-8",
    })
  })

  // 規格「Skills page job switcher」：戰士＋術士在 I、劍士在 II；奧義不算招數
  const threeJobs = [
    job(),
    job({
      jobId: "job-7",
      jobName: "術士",
      current: false,
      skills: [skill({ id: "skill-11" }), skill({ id: "skill-601", level: 1, mastery: true })],
    }),
    job({
      jobId: "job-10",
      jobName: "劍士",
      tier: 2,
      current: false,
      skills: [],
    }),
  ]

  it("jobSwitcher_Header", () => {
    expect(jobSwitcher(threeJobs, "job-6").header).toEqual({
      name: "戰士",
      current: true,
      subtitle: "Class I・見習・已學 3 / 4 招",
    })
    expect(jobSwitcher(threeJobs, "job-10").header.subtitle).toBe("Class II・正式・已學 0 招")
  })

  it("jobSwitcher_FiveClassesInOverviewOrder", () => {
    expect(jobSwitcher(threeJobs, "job-6").classes).toEqual([
      {
        roman: "I",
        label: "Class I 見習",
        jobs: [
          { jobId: "job-6", name: "戰士", note: "現職", selected: true },
          { jobId: "job-7", name: "術士", note: "已學 1 招", selected: false },
        ],
      },
      {
        roman: "II",
        label: "Class II 正式",
        jobs: [{ jobId: "job-10", name: "劍士", note: "已學 0 招", selected: false }],
      },
      { roman: "III", label: "Class III 精英", jobs: [] },
      { roman: "IV", label: "Class IV 大師", jobs: [] },
      { roman: "V", label: "Class V 傳奇", jobs: [] },
    ])
  })

  // 規格「The list opens on the shown job's class」
  it("jobSwitcher_OpensOnTheClassOfTheShownJob", () => {
    expect(jobSwitcher(threeJobs, "job-6").shownClass).toBe("I")
    expect(jobSwitcher(threeJobs, "job-10").shownClass).toBe("II")
  })

  // 規格「Cost line」：不夠的金額標出來
  it("skillCard_CostLineMarksShortAmounts", () => {
    const card = skillCard(
      skill({ next: { ...skill().next!, canLearn: false, enoughMoney: false } }),
    )

    expect(card.levelText).toBe("Lv 6/10")
    expect(card.pips).toEqual([true, true, true, true, true, true, false, false, false, false])
    expect(card.typeLabel).toBe("主動")
    expect(card.footer).toEqual({
      kind: "learn",
      costLabel: "升級需要",
      money: "27,000",
      moneyShort: true,
      button: "升級",
      disabled: true,
      reasons: "金錢不足",
    })
  })

  // 規格「Disabled reasons」
  it("skillCard_DisabledReasonsInOrder", () => {
    const card = skillCard(
      skill({
        level: 0,
        rows: null,
        prerequisite: { skillId: "skill-61", name: "防禦心得", level: 3, met: false },
        next: { ...skill().next!, level: 1, canLearn: false, enoughMoney: false },
      }),
    )

    expect(card.levelText).toBe("未習得")
    expect(card.footer).toMatchObject({
      costLabel: "學習需要",
      button: "學習",
      reasons: "前置技能：防禦心得 Lv 3・金錢不足",
    })
  })

  // 規格「Maximum level」；沒有說明時寫「（說明待補）」；被動
  it("skillCard_MaximumLevelAndPendingDescription", () => {
    const card = skillCard(skill({ level: 10, next: null, description: "", slotType: "Passive" }))

    expect(card.footer).toEqual({ kind: "max" })
    expect(card.description).toBe("（說明待補）")
    expect(card.typeLabel).toBe("被動")
  })

  // 規格「An expanded card compares with the next level」：標題寫兩級，資訊是下一級跟目前比
  it("skillCard_ComparesWithTheNextLevel", () => {
    const current = skill()
    const card = skillCard(current)

    expect(card.heading).toEqual({ from: "Lv 6", to: "Lv 7" })
    expect(card.information).toEqual(
      comparedSkillInformation(current.next!.rows, current.rows ?? []),
    )
  })

  // 規格「A skill not learned shows level 1」
  it("skillCard_AnUnlearnedSkillShowsLevelOneAlone", () => {
    const unlearned = skill({ level: 0, rows: null, next: { ...skill().next!, level: 1 } })
    const card = skillCard(unlearned)

    expect(card.heading).toEqual({ from: null, to: "Lv 1" })
    expect(card.information).toEqual(skillInformation(unlearned.next!.rows))
  })

  it("skillCard_AtMaximumLevelShowsTheCurrentLevelAlone", () => {
    const mastered = skill({ level: 10, next: null })
    const card = skillCard(mastered)

    expect(card.heading).toBeNull()
    expect(card.information).toEqual(skillInformation(mastered.rows ?? []))
  })

  // 規格「The tag carries the role」：沒學過的從下一級的數值列讀
  it("skillCard_TagCarriesTheRole", () => {
    const withRole = [{ kind: "Role" as const, text: "輔助" }]

    expect(skillCard(skill({ rows: withRole })).typeLabel).toBe("主動・輔助")
    expect(
      skillCard(skill({ level: 0, rows: null, next: { ...skill().next!, rows: withRole } }))
        .typeLabel,
    ).toBe("主動・輔助")
  })

  // 規格「Upgrade with the current job」「Learning a new skill」、升到滿級
  it("learnedPopup_UpgradedLearnedAndMastered", () => {
    const before = skill()
    const after = skill({ level: 7, rows: rows("機率 100%", "SP 12", "自己物理傷害 +7%，3 回合") })

    const upgraded = learnedPopup(before, after)
    const learned = learnedPopup(
      skill({ level: 0, rows: null }),
      skill({ level: 1, rows: rows("機率 40%", "SP 2", "自己物理傷害 +1%，3 回合") }),
    )
    const mastered = learnedPopup(skill({ level: 9 }), skill({ level: 10, next: null }))

    expect(upgraded).toMatchObject({
      title: "升級成功",
      levelText: "Lv 6 → Lv 7 / 10",
      mastered: false,
    })
    expect(upgraded.information).toEqual(
      comparedSkillInformation(after.rows ?? [], before.rows ?? []),
    )
    expect(upgraded.pips.filter(Boolean)).toHaveLength(7)
    expect(learned).toMatchObject({
      title: "習得成功",
      levelText: "Lv 1 / 10",
      fromLevel: null,
      mastered: false,
    })
    expect(learned.information).toEqual(
      skillInformation(rows("機率 40%", "SP 2", "自己物理傷害 +1%，3 回合")),
    )
    expect(mastered.mastered).toBe(true)
  })

  // 失敗彈窗的字：取第一個認得的原因，沒有就是連線失敗
  it("learnFailureText_FirstKnownReason", () => {
    const withPrerequisite = skill({
      prerequisite: { skillId: "skill-61", name: "防禦心得", level: 3, met: false },
    })

    expect(learnFailureText(null, withPrerequisite)).toBe("連線失敗")
    expect(learnFailureText([], withPrerequisite)).toBe("連線失敗")
    expect(learnFailureText(["SOMETHING_NEW"], withPrerequisite)).toBe("連線失敗")
    expect(learnFailureText(["NOT_ENOUGH_MONEY"], withPrerequisite)).toBe("金錢不足")
    // 技能點不足的狀態已刪：認不得，取下一個原因
    expect(learnFailureText(["NOT_ENOUGH_PROFICIENCY", "NOT_ENOUGH_MONEY"], withPrerequisite)).toBe(
      "金錢不足",
    )
    expect(learnFailureText(["SOMETHING_NEW", "PREREQUISITE"], withPrerequisite)).toBe(
      "前置技能：防禦心得 Lv 3",
    )
    expect(learnFailureText(["MAX_LEVEL"], withPrerequisite)).toBe("已達最高等級")
    expect(learnFailureText(["WRONG_JOB"], withPrerequisite)).toBe("不是這個職業的技能")
  })

  // 規格「Layout at the extremes」
  it("characterLayout_AtTheExtremes", () => {
    const shortest = characterLayout(624)
    const tallest = characterLayout(780)

    expect(shortest.scale).toBeCloseTo(0.88)
    expect(shortest.deskTop).toBeCloseTo(312.52)
    expect(shortest.portraitTop).toBeCloseTo(22.84)
    expect(shortest.feetCenter).toBeCloseTo(87.24)
    expect(shortest.journalTop).toBeCloseTo(352.52)
    expect(tallest).toEqual({
      scale: 1,
      deskTop: 352,
      portraitTop: 22,
      portraitHeight: 336,
      feetCenter: 100.5,
      journalTop: 392,
    })
  })

  // 規格「Feet offset」：術士男 +0.035、336 高 → 往左 11.76；沒量過的職業 0
  it("portraitOffset_ShiftsByFeet", () => {
    expect(portraitOffset("job-7", 1) * 336).toBeCloseTo(11.76)
    expect(portraitOffset("job-7", 2)).toBe(0.046)
    expect(portraitOffset("job-8", 1)).toBe(-0.02)
    expect(portraitOffset("job-404", 1)).toBe(0)
  })

  it("characterRevealOrigin_IsFixed", () => {
    expect(characterRevealOrigin()).toEqual({ x: 311, y: 193 })
  })
})

// 規格 job-mastery-rewards「Mastery skills on the skills page」
describe("奧義卡", () => {
  const unyielding = skill({
    id: "skill-601",
    name: "不屈",
    slotType: "Passive",
    level: 1,
    maxLevel: 1,
    rows: [{ kind: "Effect", text: "物理傷害 +15%" }],
    next: null,
    mastery: true,
  })

  it("jobSwitcher_LearnedCountLeavesOutTheMasterySkill", () => {
    const warrior = job()
    const switcher = jobSwitcher([job({ skills: [...warrior.skills, unyielding] })], "job-6")

    expect(switcher.header.subtitle).toBe("Class I・見習・已學 3 / 4 招")
  })

  it("skillCard_MasteryHasRowsAndNoUpgrade", () => {
    const card = skillCard(unyielding)

    expect(card.mastery).toBe(true)
    expect(card.pips).toEqual([])
    expect(card.heading).toBeNull()
    expect(card.information).toEqual(skillInformation(unyielding.rows ?? []))
    expect(card.footer).toEqual({ kind: "none" })
  })

  it("skillCard_RegularSkillIsNotMastery", () => {
    expect(skillCard(skill()).mastery).toBe(false)
  })
})
