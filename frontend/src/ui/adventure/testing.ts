import { vi } from "vitest"
import {
  AdvanceVo,
  AdventureOfflineVo,
  type AdvanceSummary,
  type AttackEvent,
  type BattleEvent,
  type EncounterEvent,
  type LevelUpEvent,
  type OfflineReport,
  type RewardEvent,
  type SkillEvent,
} from "../../game/battleEvents"
import type { Skill, SkillOverviewVo } from "../../game/skillOverview"
import type { CharacterVo } from "../../game/character"
import { InnVo } from "../../game/inn"
import { makeCharacter, makeSummary } from "../../test/fixtures"
import type { AdventureApi } from "./AdventureScreen"

// 示範角色：收尾者・戰士 Lv 9，在中央平原・香茅綠地（同 AdventureFit）
export const hunter = makeCharacter({ name: "收尾者", level: 9, money: 12_480 })

export const offlineReport = (overrides: Partial<OfflineReport> = {}): OfflineReport => ({
  awaySeconds: 0,
  capped: false,
  levelBefore: hunter.level,
  items: [],
  discardedItems: 0,
  missions: [],
  captured: [],
  ...overrides,
})

type ResponseParts = {
  character?: CharacterVo
  events?: BattleEvent[]
  areaPassExpiresAt?: Date | null
  summary?: Partial<AdvanceSummary>
}

const responseParams = ({
  character = hunter,
  events = [],
  areaPassExpiresAt = null,
  summary = {},
}: ResponseParts) => ({
  events,
  summary: makeSummary(summary),
  eventsCoverAll: true,
  character,
  mercenary: null,
  areaPassExpiresAt,
})

export const advanceResponse = (parts: ResponseParts = {}) =>
  AdvanceVo.create(responseParams(parts))

export const offlineResponse = (parts: ResponseParts = {}, offline: Partial<OfflineReport> = {}) =>
  AdventureOfflineVo.create({ ...responseParams(parts), offline: offlineReport(offline) })

export const encounter = (overrides: Partial<EncounterEvent> = {}): EncounterEvent => ({
  type: "encounter",
  atSeconds: 0,
  monsterId: "monster-1",
  monsterName: "史萊姆",
  monsterLevel: 2,
  monsterHealthPoints: 120,
  monsterMaxHealthPoints: 120,
  playerHealthPoints: 317,
  playerMaxHealthPoints: 600,
  playerManaPoints: 88,
  playerMaxManaPoints: 106,
  petName: null,
  petMonsterId: null,
  petGuard: null,
  ...overrides,
})

// 主角砍史萊姆 74；怪物出手改 attacker
export const attack = (overrides: Partial<AttackEvent> = {}): AttackEvent => ({
  type: "attack",
  atSeconds: 1,
  attacker: "Player",
  kind: "Physical",
  hit: true,
  critical: false,
  damage: 74,
  elementMultiplier: 1,
  targetHealthPointsAfter: 46,
  stunned: false,
  ...overrides,
})

export const levelUp = (overrides: Partial<LevelUpEvent> = {}): LevelUpEvent => ({
  type: "levelUp",
  atSeconds: 2,
  newLevel: 10,
  growth: {
    strength: 2,
    intelligence: 1,
    life: 1,
    vitality: 1,
    agility: 1,
    charisma: 0,
    faith: 0,
  },
  ...overrides,
})

export const reward = (overrides: Partial<RewardEvent> = {}): RewardEvent => ({
  type: "reward",
  atSeconds: 1,
  experience: 0,
  money: 0,
  jobExperience: 0,
  drops: [],
  ...overrides,
})

export const heroSkill = (overrides: Partial<SkillEvent> = {}): SkillEvent => ({
  type: "skill",
  atSeconds: 1,
  caster: "Player",
  skillId: "skill-1",
  skillName: "爆氣",
  level: 3,
  manaPointsAfter: 80,
  heal: 0,
  damage: 0,
  opponentHealthPointsAfter: null,
  healthPointsCost: 0,
  manaPointsCost: 8,
  moneyCost: 0,
  opponentManaPointsLoss: 0,
  manaPointsGain: 0,
  lasting: false,
  ...overrides,
})

const skill = (overrides: Partial<Skill>): Skill => ({
  id: "skill-1",
  name: "爆氣",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "",
  icon: null,
  level: 3,
  maxLevel: 5,
  summary: "發動率 40%",
  taughtByCurrentJob: true,
  prerequisite: null,
  next: null,
  ...overrides,
})

// 技能列：爆氣、破滅一擊（Lv 3、發動率 30%）、空、正義火雷（被動）、空
export const skillOverview: SkillOverviewVo = {
  jobId: "job-6",
  skillPoints: 0,
  jobs: [],
  skills: [
    skill({}),
    skill({ id: "skill-2", name: "破滅一擊", level: 3, summary: "發動率 30%" }),
    skill({ id: "skill-9", name: "正義火雷", slotType: "Passive", level: 2, summary: "常駐" }),
  ],
  slots: [
    { slot: 1, skillId: "skill-1" },
    { slot: 2, skillId: "skill-2" },
    { slot: 4, skillId: "skill-9" },
  ],
}

export const createAdventureApi = (overrides: Partial<AdventureApi> = {}): AdventureApi => ({
  enterAdventure: vi.fn().mockResolvedValue(offlineResponse()),
  getSkills: vi.fn().mockResolvedValue(skillOverview),
  advance: vi.fn().mockResolvedValue(advanceResponse()),
  getBuffs: vi.fn().mockResolvedValue([]),
  getInn: vi.fn().mockResolvedValue(InnVo.create({ rooms: [], lodging: null, restFee: 0 })),
  getWorld: vi.fn(() => new Promise<never>(() => {})),
  moveTo: vi.fn(() => new Promise<never>(() => {})),
  updateSettings: vi.fn(() => new Promise<never>(() => {})),
  setSkillSlots: vi.fn(() => new Promise<never>(() => {})),
  ...overrides,
})
