import { vi } from "vitest"
import { BuffVo } from "../../game/buffs"
import { InnVo } from "../../game/inn"
import {
  SkillOverviewVo,
  type JobChoiceSkill,
  type JobChoiceVo,
  type LearnableSkill,
  type SkillDetailRow,
  type SkillJob,
} from "../../game/skillOverview"
import {
  makeCharacter,
  makeCreationOptions,
  makeInventory,
  makeJobChoice,
} from "../../test/fixtures"
import type { CharacterScreenApi } from "./CharacterScreen"

// 角色頁測試共用的「現在」：倒數與住宿都從這裡算
export const Now = new Date("2026-11-19T12:00:00Z")
export const at = (seconds: number) => new Date(Now.getTime() + seconds * 1000)

// 設計稿示範的戰士：Lv 162、熟練度 2,450、當過術士
export const warrior = makeCharacter({
  name: "收尾者",
  level: 162,
  money: 128_400,
  jobId: "job-6",
  jobName: "戰士",
  sex: 1,
  element: 3,
  birth: 1,
  healthPoints: 6212,
  manaPoints: 980,
  experience: 42_000,
  nextLevelExperience: 100_000,
  jobProficiency: [
    { jobId: "job-6", proficiency: 2450, skillPoints: 2587 },
    { jobId: "job-7", proficiency: 3500, skillPoints: 1882 },
  ],
  stats: { ...makeCharacter().stats, strength: 430, maxHealthPoints: 9640, maxManaPoints: 1205 },
  baseStats: { ...makeCharacter().baseStats, strength: 412 },
})

export const rows = (trigger: string, cost: string, effect: string): SkillDetailRow[] => [
  { kind: "Trigger", text: trigger },
  { kind: "Cost", text: cost },
  { kind: "Effect", text: effect },
]

export const learnableSkill = (overrides: Partial<LearnableSkill> = {}): LearnableSkill => ({
  id: "skill-1",
  name: "爆氣",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "爆發體內的鬥氣，接下來幾回合物理傷害提升。",
  icon: "skill-1",
  level: 6,
  maxLevel: 10,
  rows: rows("機率 90%", "SP 12", "自己物理傷害 +6%，3 回合"),
  prerequisite: null,
  next: {
    level: 7,
    money: 27_000,
    skillPoints: 2587,
    rows: rows("機率 100%", "SP 12", "自己物理傷害 +7%，3 回合"),
    canLearn: true,
    enoughMoney: true,
    enoughSkillPoints: true,
  },
  ...overrides,
})

export const warriorJob = (overrides: Partial<SkillJob> = {}): SkillJob => ({
  jobId: "job-6",
  jobName: "戰士",
  tier: 1,
  current: true,
  skillPoints: 2587,
  skills: [
    learnableSkill(),
    learnableSkill({
      id: "skill-61",
      name: "防禦心得",
      level: 3,
      prerequisite: { skillId: "skill-1", name: "爆氣", level: 3, met: true },
    }),
    learnableSkill({
      id: "skill-71",
      name: "破滅一擊",
      level: 1,
      prerequisite: { skillId: "skill-61", name: "防禦心得", level: 3, met: true },
    }),
    learnableSkill({
      id: "skill-77",
      name: "嗜血",
      level: 0,
      rows: null,
      prerequisite: { skillId: "skill-71", name: "破滅一擊", level: 3, met: false },
      next: {
        level: 1,
        money: 12_000,
        skillPoints: 2941,
        rows: rows("HP 低於 50%", "SP 10", "回復 HP 物理傷害×30%"),
        canLearn: false,
        enoughMoney: true,
        enoughSkillPoints: false,
      },
    }),
  ],
  ...overrides,
})

export const sorcererJob = (overrides: Partial<SkillJob> = {}): SkillJob => ({
  jobId: "job-7",
  jobName: "術士",
  tier: 1,
  current: false,
  skillPoints: 1882,
  skills: [learnableSkill({ id: "skill-11", name: "魔力增幅", level: 3, description: "" })],
  ...overrides,
})

export const overviewWith = (jobs: SkillJob[] = [warriorJob(), sorcererJob()]) =>
  SkillOverviewVo.create({ jobId: "job-6", skillPoints: 2587, skills: [], slots: [], jobs })

// 職業詳細的爆氣：Lv 6／10，每一級一行
export const burstChoiceSkill = (overrides: Partial<JobChoiceSkill> = {}): JobChoiceSkill => ({
  id: "skill-1",
  name: "爆氣",
  description: "爆發體內的鬥氣，接下來幾回合物理傷害提升。",
  slotType: "Active",
  icon: "skill-1",
  maxLevel: 10,
  level: 6,
  prerequisite: null,
  levels: Array.from({ length: 10 }, (_, index) => ({
    level: index + 1,
    rows: rows(`機率 ${45 + index * 5}%`, "SP 12", `自己物理傷害 +${index + 1}%，3 回合`),
  })),
  ...overrides,
})

const firstClass: [string, string][] = [
  ["job-6", "戰士"],
  ["job-7", "術士"],
  ["job-8", "盜賊"],
  ["job-9", "樂手"],
]
const secondClass: [string, string, string, string][] = [
  ["job-10", "狂戰士", "job-6", "戰士"],
  ["job-11", "騎士", "job-6", "戰士"],
  ["job-12", "魔導師", "job-7", "術士"],
  ["job-13", "風水師", "job-7", "術士"],
  ["job-14", "刺客", "job-8", "盜賊"],
  ["job-15", "武術家", "job-8", "盜賊"],
  ["job-16", "舞者", "job-9", "樂手"],
  ["job-17", "獸師", "job-9", "樂手"],
]

type JobSituation = {
  current?: string
  level?: number
  proficiency?: Record<string, number>
  skills?: Record<string, JobChoiceSkill[]>
}

const levelCosts = [4000, 6000, 9000, 13000, 18000]

// 照正式內容的門檻把累積點數換成熟練度等級與這一級的進度（同後端的算法，只給測試資料用）
export const proficiencyProgressOf = (points: number) => {
  let remaining = Math.min(
    points,
    levelCosts.reduce((total, cost) => total + cost, 0),
  )
  for (const [level, cost] of levelCosts.entries()) {
    if (remaining < cost) {
      return {
        proficiencyLevel: level,
        proficiencyInLevel: remaining,
        proficiencyForNextLevel: cost,
      }
    }
    remaining -= cost
  }
  return { proficiencyLevel: 5, proficiencyInLevel: 0, proficiencyForNextLevel: null }
}

// GET /api/jobs：正式內容的一階 4 職、二階 8 職（Lv 150、前一階熟練度 3,500）；條件旗標照角色狀況算好
export const jobChoices = ({
  current = "job-6",
  level = 162,
  proficiency = { "job-6": 2450, "job-7": 3500 },
  skills = { "job-6": [burstChoiceSkill()] },
}: JobSituation = {}): JobChoiceVo[] => {
  const proficiencyOf = (id: string) => proficiency[id] ?? 0
  const percentOf = (id: string) => Math.min(100, Math.floor((proficiencyOf(id) / 3500) * 100))
  return [
    ...firstClass.map(([id, name]) =>
      makeJobChoice({
        id,
        name,
        current: id === current,
        eligible: id !== current,
        proficiency: proficiencyOf(id),
        ...proficiencyProgressOf(proficiencyOf(id)),
        proficiencyPercent: percentOf(id),
        skills: skills[id] ?? [],
      }),
    ),
    ...secondClass.map(([id, name, parentId, parentName]) => {
      const levelMet = level >= 150
      const parentProficiencyMet = proficiencyOf(parentId) >= 3500
      return makeJobChoice({
        id,
        name,
        tier: 2,
        parentId,
        parentName,
        unlockLevel: 150,
        levelMet,
        proficiencyRequired: 3500,
        parentProficiencyMet,
        current: id === current,
        eligible: id !== current && levelMet && parentProficiencyMet,
        proficiency: proficiencyOf(id),
        ...proficiencyProgressOf(proficiencyOf(id)),
        proficiencyPercent: percentOf(id),
        skills: skills[id] ?? [],
      })
    }),
  ]
}

export const attackElixir = BuffVo.create({
  kind: "Attack",
  multiplier: 1.05,
  startsAt: at(-1200),
  endsAt: at(6000),
  itemId: "item-2257",
  itemName: "神力秘藥LV1",
})

export const loft = {
  id: "apprentice-loft",
  name: "學徒閣樓",
  kind: "Experience" as const,
  multiplier: 1.1,
  seconds: 28_800,
  price: 100,
}

export const innWithLodging = InnVo.create({
  rooms: [loft],
  lodging: { roomId: "apprentice-loft", startsAt: at(-3600), endsAt: at(25_200) },
  restFee: 0,
})

export const createCharacterApi = (
  overrides: Partial<CharacterScreenApi> = {},
): CharacterScreenApi => ({
  getMyCharacter: vi.fn().mockResolvedValue(warrior),
  getAccount: vi.fn().mockResolvedValue({ accountId: 1, username: "ethan" }),
  getBuffs: vi.fn().mockResolvedValue([attackElixir]),
  getInn: vi.fn().mockResolvedValue(innWithLodging),
  getSkills: vi.fn().mockResolvedValue(overviewWith()),
  getCreationOptions: vi.fn().mockResolvedValue(makeCreationOptions()),
  getJobs: vi.fn().mockResolvedValue(jobChoices()),
  getInventory: vi.fn().mockResolvedValue(makeInventory()),
  learnSkill: vi.fn(),
  changeJob: vi.fn(),
  ...overrides,
})
