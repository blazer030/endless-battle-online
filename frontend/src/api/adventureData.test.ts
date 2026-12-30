import { expect, test } from "vitest"
import { makeCharacter } from "../test/fixtures"
import {
  AdvanceConverter,
  AdventureOfflineConverter,
  AdventurePotionsConverter,
  MoveConverter,
} from "./adventureData"
import { ParseError } from "./parse"
import { asApiDto } from "../test/apiDto"

const growth = {
  strength: 2,
  intelligence: 0,
  agility: 1,
  spirit: 0,
}

// 每種事件各一個，欄位照 API 回應
const eventDtos = [
  {
    type: "encounter",
    atSeconds: 0,
    monsterId: "monster-1",
    monsterName: "史萊姆",
    monsterLevel: 5,
    monsterHealthPoints: 32,
    monsterMaxHealthPoints: 32,
    playerHealthPoints: 300,
    playerMaxHealthPoints: 350,
    playerManaPoints: 80,
    playerMaxManaPoints: 91,
    petName: "小黏",
    petMonsterId: "monster-1",
    petLevel: 11,
    petMaxHealthPoints: 228,
    petOnField: false,
    monsterElement: 2,
    petElement: 5,
  },
  {
    type: "round",
    atSeconds: 0,
    round: 1,
    skillCooldowns: [{ slot: 2, skillId: "skill-7", remainingRounds: 2, totalRounds: 3 }],
  },
  {
    type: "attack",
    atSeconds: 0,
    attacker: "Player",
    target: "Monster",
    parts: [
      {
        kind: "Physical",
        damageType: "Physical",
        hit: true,
        critical: false,
        resisted: false,
        damage: 20,
        trueDamage: 0,
      },
    ],
    damage: 20,
    elementMultiplier: 1,
    targetHealthPointsAfter: 12,
    targetManaPointsLoss: 0,
    stunned: false,
    skillId: "skill-701",
    nextHit: true,
  },
  {
    type: "skill",
    atSeconds: 1,
    caster: "Player",
    skillId: "skill-1",
    skillName: "爆氣",
    role: "Support",
    level: 1,
    manaPointsAfter: 75,
    heal: 0,
    damage: 12,
    opponentHealthPointsAfter: 0,
    healthPointsCost: 0,
    manaPointsCost: 5,
    moneyCost: 0,
    opponentManaPointsLoss: 0,
    manaPointsGain: 0,
    lasting: false,
    trueDamage: false,
    triggered: false,
    triggerKind: null,
    opponent: "Monster",
    silenceRounds: 0,
    critical: false,
    layers: null,
    slot: null,
    cooldownRounds: null,
    cooldownReductions: [],
  },
  {
    type: "potion",
    atSeconds: 1,
    itemId: "item-1",
    name: "藥草",
    healthPoints: 30,
    manaPoints: 0,
    remaining: 4,
  },
  { type: "defeat", atSeconds: 2, loser: "Monster" },
  { type: "timeout", atSeconds: 2, rounds: 50, damageDealt: 30 },
  {
    type: "reward",
    atSeconds: 2,
    experience: 8,
    money: 3,
    drops: [{ itemId: "item-204", name: "黏液", quantity: 1, discarded: false }],
  },
  {
    type: "levelUp",
    atSeconds: 2,
    newLevel: 2,
    growth,
    maxHealthPointsGrowth: 45,
    maxManaPointsGrowth: 3,
    proficiency: 200,
    jobName: "戰士",
    proficiencyLevelBefore: 4,
    proficiencyLevelAfter: 5,
    masterySkillName: "不屈",
  },
  {
    type: "rest",
    atSeconds: 3,
    cost: 0,
    experiencePenalty: false,
    waitSeconds: 5,
    defeated: false,
  },
  {
    type: "mission",
    atSeconds: 3,
    missionId: "mission-1",
    title: "討伐史萊姆",
    monsterId: "monster-1",
    monsterName: "史萊姆",
    progress: 1,
    required: 3,
    requiresDelivery: false,
    completed: false,
    skillTooLow: false,
  },
  { type: "npc", atSeconds: 4, monsterId: "monster-265", name: "倫魯", message: null },
  { type: "petEnter", atSeconds: 4, petName: "小黏", healthPoints: 228, maxHealthPoints: 228 },
  { type: "petIdle", atSeconds: 4, petName: "小黏", stunned: true },
  { type: "petDefeat", atSeconds: 4, petName: "小黏" },
  { type: "escape", atSeconds: 6 },
]

const summary = {
  fights: 1,
  wins: 1,
  losses: 0,
  timeouts: 0,
  experience: 8,
  money: 3,
  proficiency: 200,
  levelsGained: 1,
  skillsCast: 1,
  drops: 1,
  potionsUsed: 1,
  missionKills: 1,
  escapes: 0,
  rests: 2,
  restCost: 40,
  restPenalties: 1,
}

// 規格 level-up-popup：一次請求升的級合成一份回報
const levelUpDto = {
  levelBefore: 1,
  levelAfter: 2,
  growth,
  maxHealthPointsGrowth: 45,
  maxManaPointsGrowth: 3,
  jobId: "warrior",
  jobName: "戰士",
  proficiency: 200,
  proficiencyLevelBefore: 4,
  proficiencyLevelAfter: 5,
  masterySkillName: "不屈",
}

const advanceDto = {
  events: eventDtos,
  summary,
  eventsCoverAll: true,
  character: asApiDto(makeCharacter()),
  mercenary: {
    name: "阿福",
    fights: 1,
    wins: 1,
    experience: 40,
    money: 7,
    levelsGained: 0,
    remaining: 9,
    dismissed: false,
    recent: [
      {
        at: "2026-11-11T08:00:00Z",
        monsterId: "monster-1",
        monsterName: "史萊姆",
        won: true,
        experience: 40,
        money: 7,
      },
    ],
  },
  waitSecondsLeft: 0,
  waitEvent: null,
  levelUp: levelUpDto,
  areaStars: { selected: 1, total: 1, liberationReady: false },
  activeMissions: [],
}

const parseFailure = (value: unknown): ParseError => {
  try {
    AdvanceConverter.toVo(value)
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error("沒有丟出 ParseError")
}

const eventVos = eventDtos

const attackDto = (parts: unknown[], damage: number, stunned = false) => ({
  type: "attack",
  atSeconds: 0,
  attacker: "Player",
  target: "Monster",
  parts,
  damage,
  elementMultiplier: 1,
  targetHealthPointsAfter: 12,
  targetManaPointsLoss: 0,
  stunned,
  skillId: null,
})

const attackOf = (dto: unknown) => AdvanceConverter.toVo({ ...advanceDto, events: [dto] }).events[0]

// 規格「A mixed strike」：各份照順序保留，合計沿用事件的 damage
test("AdvanceConverter_KeepsTheStrikeParts", () => {
  const parts = [
    {
      kind: "Physical",
      damageType: "Physical",
      hit: true,
      critical: false,
      resisted: false,
      damage: 20,
      trueDamage: 5,
    },
    {
      kind: "Magic",
      damageType: "Magic",
      hit: true,
      critical: true,
      resisted: false,
      damage: 90,
      trueDamage: 0,
    },
  ]

  expect(attackOf(attackDto(parts, 110))).toMatchObject({ parts, damage: 110 })
})

// 規格 combat-formulas「Attack events carry one entry per part」：每一份帶造成的類型，可以和判定面不同
test("AdvanceConverter_KeepsTheDamageTypeOfAPart", () => {
  const part = {
    kind: "Physical",
    damageType: "True",
    hit: true,
    critical: false,
    resisted: false,
    damage: 300,
    trueDamage: 0,
  }

  expect(attackOf(attackDto([part], 300))).toMatchObject({ parts: [part] })
  expect(() => attackOf(attackDto([{ ...part, damageType: "Holy" }], 300))).toThrow()
})

// 暈眩沒有出手：沒有任何一份
test("AdvanceConverter_StunnedStrikeHasNoParts", () => {
  expect(attackOf(attackDto([], 0, true))).toMatchObject({ parts: [], damage: 0, stunned: true })
})

test("AdvanceConverter_ConvertsEveryEventType", () => {
  const advance = AdvanceConverter.toVo(advanceDto)

  expect(advance.events).toEqual(eventVos)
  expect(advance.summary).toEqual(summary)
  expect(advance.character.name).toBe(makeCharacter().name)
  expect(advance.mercenary?.recent[0].at.toISOString()).toBe("2026-11-11T08:00:00.000Z")
})

// 規格 skill-strikes：技能事件帶 triggered（出手命中後或打完後觸發的效果結算）
test("AdvanceConverter_KeepsTriggered", () => {
  const skillDto = eventDtos.find((dto) => dto.type === "skill")!

  expect(attackOf({ ...skillDto, triggered: true })).toMatchObject({ triggered: true })
})

// 規格 adventure-screen「Battle log lines for layered and critical damage over time」：技能事件帶 critical 與 layers（沒有層數時 null）
test("SkillEvent_ConvertsCriticalAndLayers", () => {
  const skillDto = eventDtos.find((dto) => dto.type === "skill")!

  expect(attackOf({ ...skillDto, lasting: true, critical: true, layers: 3 })).toMatchObject({
    critical: true,
    layers: 3,
  })
  expect(attackOf(skillDto)).toMatchObject({ critical: false, layers: null })
})

// 規格 adventure-screen「Seals show the cooldown of their skill」：主角新發動的技能事件帶 slot 與 cooldownRounds
test("SkillEvent_ConvertsTheSlotAndCooldown", () => {
  const skillDto = eventDtos.find((dto) => dto.type === "skill")!

  expect(attackOf({ ...skillDto, slot: 2, cooldownRounds: 3 })).toMatchObject({
    slot: 2,
    cooldownRounds: 3,
  })
})

// 規格 battle-turn-flow「A reduction is reported when it happens」；下一擊的標記（skill-effects「The events name the action that took it」）
test("Events_ConvertTheReductionsAndTheNextHit", () => {
  const skillDto = eventDtos.find((dto) => dto.type === "skill")!
  const cooldownReductions = [{ slot: 1, skillId: "skill-7", rounds: 1 }]

  expect(attackOf({ ...skillDto, cooldownReductions })).toMatchObject({ cooldownReductions })
  expect(attackOf({ ...attackDto([], 0), nextHit: true })).toMatchObject({ nextHit: true })
})

const without = (type: string, ...keys: string[]) =>
  Object.fromEntries(
    Object.entries(eventDtos.find((dto) => dto.type === type)!).filter(
      ([key]) => !keys.includes(key),
    ),
  )

// 沒有真實傷害、下一擊與減冷卻欄位的舊事件照樣轉換
test("Events without the newer fields", () => {
  const part = {
    kind: "Physical",
    damageType: "Physical",
    hit: true,
    critical: false,
    resisted: false,
    damage: 20,
  }

  expect(attackOf({ ...without("attack", "nextHit"), parts: [part] })).toMatchObject({
    parts: [{ ...part, trueDamage: 0 }],
    nextHit: false,
  })
  expect(attackOf(without("skill", "cooldownReductions"))).toMatchObject({
    cooldownReductions: [],
  })
})

// 同一條「Events without cooldown data」：沒有這些欄位的事件照樣轉換，當作沒有冷卻
test("Events without cooldown data", () => {
  expect(attackOf(without("round", "skillCooldowns"))).toMatchObject({ skillCooldowns: [] })
  expect(attackOf(without("skill", "slot", "cooldownRounds"))).toMatchObject({
    slot: null,
    cooldownRounds: null,
  })
})

// 規格 game-api-contract「Skill events carry the skill's role」
test("AdvanceConverter_KeepsTheSkillRole", () => {
  const skillDto = eventDtos.find((dto) => dto.type === "skill")!

  expect(attackOf({ ...skillDto, role: "Attack" })).toMatchObject({ role: "Attack" })
  expect(attackOf({ ...skillDto, role: "Support" })).toMatchObject({ role: "Support" })
  expect(() => attackOf({ ...skillDto, role: "Heal" as never })).toThrow()
})

// 規格 adventure-screen：技能事件帶 triggerKind（null、FollowUp、Endured、Reflected、Executed、Rescued），其他值拒絕
test("AdvanceConverter_KeepsTheTriggerKind", () => {
  const skillDto = eventDtos.find((dto) => dto.type === "skill")!

  expect(attackOf({ ...skillDto, triggered: true, triggerKind: "Endured" })).toMatchObject({
    triggerKind: "Endured",
  })
  expect(attackOf({ ...skillDto, triggered: true, triggerKind: "Reflected" })).toMatchObject({
    triggerKind: "Reflected",
  })
  expect(attackOf({ ...skillDto, triggered: true, triggerKind: "Executed" })).toMatchObject({
    triggerKind: "Executed",
  })
  expect(attackOf({ ...skillDto, triggered: true, triggerKind: "Rescued" })).toMatchObject({
    triggerKind: "Rescued",
  })
  expect(attackOf({ ...skillDto, triggered: true, triggerKind: "Amplified" })).toMatchObject({
    triggerKind: "Amplified",
  })
  expect(attackOf({ ...skillDto, triggered: true, triggerKind: "Delayed" })).toMatchObject({
    triggerKind: "Delayed",
  })
  expect(attackOf({ ...skillDto, triggered: true, triggerKind: "PetRevived" })).toMatchObject({
    triggerKind: "PetRevived",
  })
  expect(() => attackOf({ ...skillDto, triggerKind: "Evaded" as never })).toThrow()
})

// 規格 adventure-screen「Battle log shows damage taken from SP」：攻擊事件帶這一下改扣 SP 的量
test("AdvanceConverter_KeepsTheTargetsSkillPointLoss", () => {
  expect(attackOf({ ...attackDto([], 150), targetManaPointsLoss: 50 })).toMatchObject({
    targetManaPointsLoss: 50,
  })
})

test("AdvanceConverter_KeepsTheLevelUpReport", () => {
  expect(AdvanceConverter.toVo(advanceDto).levelUp).toEqual(levelUpDto)
})

test("AdvanceConverter_NoLevelGainedHasNoReport", () => {
  expect(AdvanceConverter.toVo({ ...advanceDto, levelUp: null }).levelUp).toBeNull()
})

test("AdvanceConverter_ReportsTheLevelUpPath", () => {
  const { masterySkillName: _removed, ...withoutName } = levelUpDto
  void _removed

  expect(parseFailure({ ...advanceDto, levelUp: withoutName }).path).toBe(
    "advance.levelUp.masterySkillName",
  )
})

test("AdvanceConverter_AllowsNoMercenary", () => {
  const advance = AdvanceConverter.toVo({ ...advanceDto, mercenary: null })

  expect(advance.mercenary).toBeNull()
})

test("converts an interval event", () => {
  const events = [{ type: "interval", atSeconds: 1.5, waitSeconds: 5 }]

  expect(AdvanceConverter.toVo({ ...advanceDto, events }).events).toEqual(events)
})

// 規格 A move keeps the wait in view：移動回應的等待只會是間隔或住宿
test("converts the wait of a move", () => {
  const character = asApiDto(makeCharacter({ placeId: 2 }))
  const areaStars = { selected: 1, total: 1, liberationReady: false }
  const waitEvent = {
    type: "rest",
    atSeconds: 2,
    cost: 0,
    experiencePenalty: false,
    waitSeconds: 20,
    defeated: true,
  }

  const settled = { ...advanceDto, offline }
  const moved = MoveConverter.toVo({
    character,
    waitSecondsLeft: 12.5,
    waitEvent,
    areaStars,
    offline: settled,
  })

  expect(moved).toMatchObject({ waitSecondsLeft: 12.5, waitEvent })
  expect(moved.character.placeId).toBe(2)
  expect(moved.offline).toEqual(AdventureOfflineConverter.toVo(settled))
  expect(
    MoveConverter.toVo({
      character,
      waitSecondsLeft: 0,
      waitEvent: null,
      areaStars,
      offline: settled,
    }).waitEvent,
  ).toBeNull()
  const round = { type: "round", atSeconds: 0, round: 1 }
  expect(() =>
    MoveConverter.toVo({
      character,
      waitSecondsLeft: 3,
      waitEvent: round,
      areaStars,
      offline: settled,
    }),
  ).toThrow(ParseError)
})

// 規格 The wait in progress is reported on every settlement：advance 與 offline 也帶剩餘秒數與等待事件
test("converts the wait reported by an advance and by entering", () => {
  const waitEvent = {
    type: "rest",
    atSeconds: 0,
    cost: 0,
    experiencePenalty: false,
    waitSeconds: 20,
    defeated: true,
  }
  const waiting = { ...advanceDto, events: [], waitSecondsLeft: 12, waitEvent }

  expect(AdvanceConverter.toVo(waiting)).toMatchObject({ waitSecondsLeft: 12, waitEvent })
  expect(AdventureOfflineConverter.toVo({ ...waiting, offline })).toMatchObject({
    waitSecondsLeft: 12,
    waitEvent,
  })
  expect(AdvanceConverter.toVo(advanceDto)).toMatchObject({ waitSecondsLeft: 0, waitEvent: null })
  const round = { type: "round", atSeconds: 0, round: 1 }
  expect(parseFailure({ ...waiting, waitEvent: round }).path).toBe("advance.waitEvent.type")
})

// 結算、進場與移動的回應都帶目前大區的星數
test("converts the stars of the current area", () => {
  const areaStars = { selected: 2, total: 5, liberationReady: true }

  expect(AdvanceConverter.toVo({ ...advanceDto, areaStars }).areaStars).toEqual(areaStars)
  expect(AdventureOfflineConverter.toVo({ ...advanceDto, offline, areaStars }).areaStars).toEqual(
    areaStars,
  )
  const move = {
    character: asApiDto(makeCharacter()),
    waitSecondsLeft: 0,
    waitEvent: null,
    areaStars,
    offline: { ...advanceDto, offline },
  }
  expect(MoveConverter.toVo(move).areaStars).toEqual(areaStars)
})

test("AdvanceConverter_RejectsAnUnknownEventType", () => {
  const events = [{ type: "dance", atSeconds: 0 }]

  expect(parseFailure({ ...advanceDto, events }).path).toBe("advance.events[0].type")
})

test("AdvanceConverter_MissingFieldNamesThePath", () => {
  const { playerManaPoints: _removed, ...encounter } = eventDtos[0] as Record<string, unknown>
  void _removed

  expect(parseFailure({ ...advanceDto, events: [encounter] }).path).toBe(
    "advance.events[0].playerManaPoints",
  )
})

// 規格 region-eggs：沒有捕捉事件，capture 和其他不認得的事件一樣被拒絕
test("AdvanceConverter_RejectsACaptureEvent", () => {
  const events = [
    { type: "capture", atSeconds: 5, itemName: "捕獸網", itemBroken: true, remaining: 2 },
  ]

  expect(() => AdvanceConverter.toVo({ ...advanceDto, events })).toThrow()
})

test("AdvanceConverter_IgnoresUnknownFields", () => {
  const events = [{ ...eventDtos[1], weather: "rain" }]

  expect(AdvanceConverter.toVo({ ...advanceDto, events }).events).toEqual([eventDtos[1]])
})

const offline = {
  awaySeconds: 720,
  capped: false,
  caughtUp: false,
  levelBefore: 11,
  items: [
    { itemId: "item-56", name: "冒險靴", quantity: 1 },
    { itemId: "item-57", name: "冒險靴", quantity: 1 },
  ],
  discardedItems: 2,
  missions: [
    { missionId: "mission-1", title: "討伐史萊姆", progress: 3, required: 3, targetsMet: true },
  ],
}

test("AdventureOfflineConverter_ConvertsTheAdvanceFieldsAndTheOfflineReport", () => {
  const vo = AdventureOfflineConverter.toVo({ ...advanceDto, offline })

  expect(vo.events).toEqual(eventVos)
  expect(vo.summary).toEqual(summary)
  // levelBefore 沒人讀，轉換時略過
  const { levelBefore: _unused, ...report } = offline
  void _unused
  expect(vo.offline).toEqual(report)
  expect(vo.levelUp).toEqual(levelUpDto)
})

test("AdventureOfflineConverter_MissingOfflineFieldNamesThePath", () => {
  const { quantity: _removed, ...item } = offline.items[0]
  void _removed
  const dto = { ...advanceDto, offline: { ...offline, items: [item] } }

  let failure: unknown
  try {
    AdventureOfflineConverter.toVo(dto)
  } catch (error) {
    failure = error
  }

  expect(failure).toBeInstanceOf(ParseError)
  expect((failure as ParseError).path).toBe("adventure.offline.items[0].quantity")
})

// 規格 Long idle time is settled in passes：還沒補到當下的回應 caughtUp 是 false
test("AdventureOfflineConverter_RequiresCaughtUp", () => {
  expect(AdventureOfflineConverter.toVo({ ...advanceDto, offline }).offline.caughtUp).toBe(false)

  const { caughtUp: _removed, ...withoutIt } = offline
  void _removed
  expect(() => AdventureOfflineConverter.toVo({ ...advanceDto, offline: withoutIt })).toThrow(
    "adventure.offline.caughtUp",
  )
})

// 規格 Adventure settlements carry the active missions
test("converts the active missions of a settlement", () => {
  const hunt = {
    id: "mission-1",
    title: "新人入門1",
    daily: false,
    kills: [{ monsterId: "monster-1", monsterName: "史萊姆", count: 5, progress: 3 }],
    deliver: [],
    deliverPet: null,
    requiredSkill: null,
    ready: false,
    expiresAt: null,
  }
  const daily = {
    ...hunt,
    id: "daily-1",
    daily: true,
    deliver: [{ itemId: "item-1", name: "蜘蛛絲", quantity: 3, owned: 1 }],
    deliverPet: { monsterId: "monster-2", name: "小白", carried: true, locked: true },
    requiredSkill: { skillId: "skill-1", name: "爆氣", level: 3, met: false },
    expiresAt: "2026-12-27T16:00:00Z",
  }
  const body = { ...advanceDto, activeMissions: [hunt, daily] }

  const expected = [hunt, { ...daily, expiresAt: new Date("2026-12-27T16:00:00Z") }]
  expect(AdvanceConverter.toVo(body).activeMissions).toEqual(expected)
  expect(AdventureOfflineConverter.toVo({ ...body, offline }).activeMissions).toEqual(expected)
})

test("converts the potions the character can choose", () => {
  const small = {
    itemId: "small",
    name: "50HP回復劑",
    healthPoints: 50,
    manaPoints: 0,
    quantity: 12,
  }
  const body = { healthPotions: [small], manaPotions: [] }

  expect(AdventurePotionsConverter.toVo(body)).toEqual(body)
  expect(() =>
    AdventurePotionsConverter.toVo({ ...body, manaPotions: [{ ...small, quantity: "12" }] }),
  ).toThrow(ParseError)
})
