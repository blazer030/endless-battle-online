import { act, fireEvent, screen, within } from "@testing-library/react"
import { vi } from "vitest"
import {
  AdvanceVo,
  AdventureOfflineVo,
  MoveVo,
  type AdvanceSummary,
  type AttackEvent,
  type BattleEvent,
  type EncounterEvent,
  type LevelUpEvent,
  type LevelUpReport,
  type MercenaryReport,
  type OfflineReport,
  type RewardEvent,
  type SkillEvent,
  type StrikePart,
  type WaitEvent,
} from "../../game/battleEvents"
import type { Skill, SkillOverviewVo } from "../../game/skillOverview"
import type { ActiveMission } from "../../game/missions"
import type { CharacterVo } from "../../game/character"
import type { CurrentAreaStars, Liberation, PlaceMonster, WorldAreaVo } from "../../game/world"
import { InnVo } from "../../game/inn"
import { makeCharacter, makePlace, makeStars, makeSummary, oneStar } from "../../test/fixtures"
import type { AdventureApi } from "./AdventureScreen"

// 示範角色：收尾者・戰士 Lv 9，在中央平原・香茅綠地（同 AdventureFit）
export const hunter = makeCharacter({ name: "收尾者", level: 9, money: 12_480 })

export const offlineReport = (overrides: Partial<OfflineReport> = {}): OfflineReport => ({
  awaySeconds: 0,
  capped: false,
  caughtUp: true,
  items: [],
  discardedItems: 0,
  missions: [],
  ...overrides,
})

type ResponseParts = {
  character?: CharacterVo
  events?: BattleEvent[]
  summary?: Partial<AdvanceSummary>
  eventsCoverAll?: boolean
  waitSecondsLeft?: number
  waitEvent?: WaitEvent | null
  mercenary?: MercenaryReport | null
  levelUp?: LevelUpReport | null
  areaStars?: CurrentAreaStars
  activeMissions?: readonly ActiveMission[]
}

const responseParams = ({
  character = hunter,
  events = [],
  summary = {},
  eventsCoverAll = true,
  waitSecondsLeft = 0,
  waitEvent = null,
  mercenary = null,
  levelUp = null,
  areaStars = oneStar,
  activeMissions = [],
}: ResponseParts) => ({
  events,
  summary: makeSummary(summary),
  eventsCoverAll,
  character,
  mercenary,
  waitSecondsLeft,
  waitEvent,
  levelUp,
  areaStars,
  activeMissions,
})

export const advanceResponse = (parts: ResponseParts = {}) =>
  AdvanceVo.create(responseParams(parts))

export const offlineResponse = (parts: ResponseParts = {}, offline: Partial<OfflineReport> = {}) =>
  AdventureOfflineVo.create({ ...responseParams(parts), offline: offlineReport(offline) })

// 進場不帶戰鬥，不用等時畫面立刻送 advance：那一場由第一個 advance 帶回，之後的 advance 沒有事件
export const fightOnEntry = (
  first: ResponseParts,
  later: ResponseParts = { character: first.character },
) => vi.fn().mockResolvedValueOnce(advanceResponse(first)).mockResolvedValue(advanceResponse(later))

export const moveResponse = (
  character: CharacterVo,
  waitSecondsLeft = 0,
  waitEvent: WaitEvent | null = null,
  areaStars: CurrentAreaStars = oneStar,
  offline: AdventureOfflineVo = offlineResponse({ character }),
) => MoveVo.create({ character, waitSecondsLeft, waitEvent, areaStars, offline })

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
  petLevel: null,
  petMaxHealthPoints: null,
  petOnField: null,
  monsterElement: 0,
  petElement: null,
  ...overrides,
})

// 只有一份的出手：kind、hit、critical 是那一份的
export type SinglePartAttack = Partial<AttackEvent> &
  Partial<Pick<StrikePart, "kind" | "hit" | "critical">>

// 主角砍史萊姆 74；怪物出手改 attacker（沒給 target 時打主角）
export const attack = ({
  kind = "Physical",
  hit = true,
  critical = false,
  ...overrides
}: SinglePartAttack = {}): AttackEvent => {
  const damage = overrides.damage ?? 74
  return {
    type: "attack",
    atSeconds: 1,
    attacker: "Player",
    target: (overrides.attacker ?? "Player") === "Player" ? "Monster" : "Player",
    parts: [
      {
        kind,
        damageType: kind,
        hit,
        critical,
        resisted: false,
        damage: hit ? damage : 0,
        trueDamage: 0,
      },
    ],
    damage,
    elementMultiplier: 1,
    targetHealthPointsAfter: 46,
    targetManaPointsLoss: 0,
    stunned: false,
    skillId: null,
    nextHit: false,
    ...overrides,
  }
}

export const levelUp = (overrides: Partial<LevelUpEvent> = {}): LevelUpEvent => ({
  type: "levelUp",
  atSeconds: 2,
  newLevel: 10,
  growth: {
    strength: 2,
    intelligence: 1,
    agility: 1,
    spirit: 0,
  },
  maxHealthPointsGrowth: 0,
  maxManaPointsGrowth: 0,
  proficiency: 0,
  jobName: "戰士",
  proficiencyLevelBefore: 0,
  proficiencyLevelAfter: 0,
  masterySkillName: null,
  ...overrides,
})

export const reward = (overrides: Partial<RewardEvent> = {}): RewardEvent => ({
  type: "reward",
  atSeconds: 1,
  experience: 0,
  money: 0,
  drops: [],
  ...overrides,
})

export const heroSkill = (overrides: Partial<SkillEvent> = {}): SkillEvent => ({
  type: "skill",
  atSeconds: 1,
  caster: "Player",
  skillId: "skill-1",
  skillName: "爆氣",
  role: "Support",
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
  trueDamage: false,
  triggered: false,
  triggerKind: null,
  opponent: null,
  silenceRounds: 0,
  critical: false,
  layers: null,
  slot: null,
  cooldownRounds: null,
  cooldownReductions: [],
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
  selectStars: vi.fn(() => new Promise<never>(() => {})),
  liberate: vi.fn(() => new Promise<never>(() => {})),
  simulateBattle: vi.fn(() => new Promise<never>(() => {})),
  updateSettings: vi.fn(() => new Promise<never>(() => {})),
  getAdventurePotions: vi.fn(() => new Promise<never>(() => {})),
  setSkillSlots: vi.fn(() => new Promise<never>(() => {})),
  ...overrides,
})

export const monster = (
  name: string,
  level: number,
  frequency: PlaceMonster["frequency"] = "Common",
) => ({
  monsterId: `monster-${name}`,
  name,
  minimumLevel: level,
  maximumLevel: level,
  frequency,
})

// 中央平原四個小地區（香茅綠地＝1、綠風草地＝2）；禁區有靜止之城與黑曜神廟（沒有小地區）
export const world = (): WorldAreaVo[] => [
  {
    id: "central",
    name: "中央大陸",
    stars: makeStars(),
    liberation: null,
    places: [
      makePlace({
        id: 1,
        name: "中央平原",
        current: true,
        recommendation: "Recommended",
        subPlaces: [
          { index: 1, name: "香茅綠地", monsters: [monster("史萊姆", 2), monster("毒蜂", 1)] },
          { index: 2, name: "綠風草地", monsters: [monster("飛兔", 6, "Rare")] },
          { index: 3, name: "白沙海灣", monsters: [] },
          { index: 4, name: "眠獸洞穴", monsters: [] },
        ],
      }),
    ],
  },
  {
    id: "restricted",
    name: "禁區",
    stars: makeStars(),
    liberation: null,
    places: [
      makePlace({
        id: 17,
        name: "廢棄洞窟",
        recommended: { minimum: 35, maximum: 45 },
        recommendation: "TooHard",
      }),
      makePlace({
        id: 20,
        name: "黑曜神廟",
        subPlaces: [],
        monsters: [monster("黑曜守衛", 140)],
      }),
    ],
  },
]

// 解放中央大陸第 stars 顆星：還沒打完
export const makeLiberation = (overrides: Partial<Liberation> = {}): Liberation => ({
  stars: 2,
  title: "解放中央大陸・2 星",
  kills: [
    {
      monsterId: "monster-9",
      monsterName: "飛兔",
      count: 30,
      minimumMonsterLevel: null,
      placeName: "中央平原",
      progress: 12,
    },
  ],
  deliver: [],
  ready: false,
  ...overrides,
})

type AreaStarParts = {
  selected?: number
  unlocked?: number
  total?: number
  liberation?: Liberation | null
}

const areaParts = ({
  selected = 1,
  unlocked = selected,
  total = 5,
  liberation = unlocked < total ? makeLiberation({ stars: unlocked + 1 }) : null,
}: AreaStarParts) => ({ stars: makeStars(selected, unlocked, total), liberation })

// 有星的世界清單：中央平原（Lv 1–5）與魔法王國的試鍊洞窟；中央大陸的等級照選的星數加
export const starWorld = (central: AreaStarParts = {}, magic: AreaStarParts = {}) => {
  const stars = areaParts(central)
  const bonus = stars.stars.levels[stars.stars.selected - 1].levelBonus
  return [
    {
      id: "central",
      name: "中央大陸",
      ...stars,
      places: [
        makePlace({
          id: 1,
          name: "中央平原",
          current: true,
          recommended: { minimum: 1 + bonus, maximum: 5 + bonus },
          subPlaces: [
            { index: 1, name: "香茅綠地", monsters: [monster("史萊姆", 2 + bonus)] },
            { index: 2, name: "綠風草地", monsters: [monster("飛兔", 6 + bonus, "Rare")] },
          ],
        }),
      ],
    },
    {
      id: "magic",
      name: "魔法王國",
      ...areaParts(magic),
      places: [makePlace({ id: 2, name: "試鍊洞窟", recommended: { minimum: 16, maximum: 20 } })],
    },
  ]
}

export const openMap = async () => {
  fireEvent.click(screen.getByRole("button", { name: "開啟地圖" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
  return within(screen.getByRole("region", { name: "地圖" }))
}

export const openPlace = async (name: RegExp) => {
  const map = await openMap()
  fireEvent.click(map.getByRole("button", { name }))
  return within(screen.getByRole("region", { name: "地點" }))
}

// 主角正在說話的那一層，沒在說是 null；收起的那一層還留著淡出，整塊 inert
export const heroTalk = () =>
  [...document.querySelectorAll<HTMLElement>(".group\\/talk")].find(
    (layer) => layer.closest("[inert]") === null,
  ) ?? null

export const saying = () => {
  const talk = heroTalk()
  if (talk === null) throw new Error("主角沒有在說話")
  return within(talk)
}

// 按台詞往下
export const goOn = () => fireEvent.click(saying().getByRole("button", { name: "繼續" }))

// 新人入門1：打 5 隻史萊姆
export const makeHunt = (
  progress: number,
  overrides: Partial<ActiveMission> = {},
): ActiveMission => ({
  id: "mission-1",
  title: "新人入門1",
  daily: false,
  kills: [{ monsterId: "monster-1", monsterName: "史萊姆", count: 5, progress }],
  deliver: [],
  deliverPet: null,
  requiredSkill: null,
  ready: progress >= 5,
  expiresAt: null,
  ...overrides,
})
