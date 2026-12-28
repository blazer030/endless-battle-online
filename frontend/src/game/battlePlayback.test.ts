import { describe, expect, it } from "vitest"
import type {
  AdvanceSummary,
  AdvanceVo,
  BattleEvent,
  EncounterEvent,
  LevelUpEvent,
  MercenaryReport,
  SkillEvent,
  WaitEvent,
} from "./battleEvents"
import type { ActiveMission } from "./missions"
import type { CharacterVo } from "./character"
import { makeCharacter, makeSummary, oneStar } from "../test/fixtures"
import { BattlePlayback, gainsMastery, stageEventsOf, type PlaybackItem } from "./battlePlayback"
import { applyToStage, initialStageState, type StageState } from "./stageModel"
import { describePlaybackItem } from "./battleLog"

const startCharacter: CharacterVo = makeCharacter({ name: "test" })

function encounter(atSeconds: number): EncounterEvent {
  return {
    type: "encounter",
    atSeconds,
    monsterId: "test-wolf",
    monsterName: "測試寒狼",
    monsterLevel: 1,
    monsterHealthPoints: 60,
    monsterMaxHealthPoints: 60,
    playerHealthPoints: 120,
    playerMaxHealthPoints: 120,
    playerManaPoints: 10,
    playerMaxManaPoints: 10,
    petName: null,
    petMonsterId: null,
    petLevel: null,
    petMaxHealthPoints: null,
    petOnField: null,
    monsterElement: 0,
    petElement: null,
  }
}

function reward(atSeconds: number, experience: number, money: number): BattleEvent {
  return { type: "reward", atSeconds, experience, money, drops: [] }
}

function levelUp(atSeconds: number, newLevel: number): BattleEvent {
  return {
    type: "levelUp",
    atSeconds,
    newLevel,
    growth: {
      strength: 1,
      intelligence: 0,
      agility: 0,
      spirit: 0,
    },
    maxHealthPointsGrowth: 0,
    maxManaPointsGrowth: 0,
    proficiency: 0,
    jobName: "戰士",
    proficiencyLevelBefore: 0,
    proficiencyLevelAfter: 0,
    masterySkillName: null,
  }
}

function rest(atSeconds: number, cost: number): BattleEvent {
  return {
    type: "rest",
    atSeconds,
    cost,
    experiencePenalty: false,
    waitSeconds: 15,
    defeated: false,
  }
}

function response(
  events: BattleEvent[],
  character: Partial<CharacterVo> = {},
  summary: Partial<AdvanceSummary> = {},
  eventsCoverAll = true,
  mercenary: MercenaryReport | null = null,
): AdvanceVo {
  return {
    events,
    summary: makeSummary(summary),
    eventsCoverAll,
    character: { ...startCharacter, ...character },
    mercenary,
    waitSecondsLeft: 0,
    waitEvent: null,
    levelUp: null,
    areaStars: oneStar,
    activeMissions: [],
  }
}

const mercenaryReport: MercenaryReport = {
  name: "阿福",
  fights: 1,
  wins: 1,
  experience: 40,
  money: 7,
  levelsGained: 0,
  remaining: 99,
  dismissed: false,
  recent: [
    {
      at: new Date("2026-10-21T00:00:00Z"),
      monsterId: "test-wolf",
      monsterName: "測試寒狼",
      won: true,
      experience: 40,
      money: 7,
    },
  ],
}

describe("BattlePlayback", () => {
  it("confirm_ReplacesCharacterAndKeepsUnplayedGainsPending", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(response([reward(2, 10, 30)], { experience: 10, money: 30 }), 0)

    playback.confirm({
      ...startCharacter,
      experience: 10,
      money: 20,
      jobId: "knight",
      jobName: "騎士",
    })

    expect(playback.displayedCharacter).toMatchObject({
      experience: 0,
      money: 0,
      jobId: "knight",
      jobName: "騎士",
    })
  })

  it("discardQueued_DropsUnplayedItemsAndShowsTheConfirmedCharacter", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(
      response([encounter(0), reward(2, 10, 30), levelUp(3, 2)], {
        level: 2,
        experience: 5,
        money: 30,
      }),
      0,
    )
    playback.takeDue(0)

    expect(playback.discardQueued()).toBe(2)
    expect(playback.takeDue(60_000)).toEqual([])
    expect(playback.displayedCharacter).toEqual({
      ...startCharacter,
      level: 2,
      experience: 5,
      money: 30,
    })
  })

  describe("active missions", () => {
    const mission = (progress: number): ActiveMission => ({
      id: "mission-1",
      title: "新人入門1",
      daily: false,
      kills: [{ monsterId: "monster-1", monsterName: "史萊姆", count: 5, progress }],
      deliver: [],
      deliverPet: null,
      requiredSkill: null,
      ready: false,
      expiresAt: null,
    })
    const settled = (events: BattleEvent[], progress: number): AdvanceVo => ({
      ...response(events),
      activeMissions: [mission(progress)],
    })

    it("takeMissions_WaitsForTheLastEventOfTheResponse", () => {
      const playback = new BattlePlayback(startCharacter)
      playback.enqueue(settled([encounter(0), reward(2, 1, 1)], 4), 0)

      playback.takeDue(1_000)
      expect(playback.takeMissions()).toBeNull()

      playback.takeDue(2_000)
      expect(playback.takeMissions()).toEqual([mission(4)])
      expect(playback.takeMissions()).toBeNull()
    })

    it("takeMissions_ReturnsAnEventlessResponseAtOnce", () => {
      const playback = new BattlePlayback(startCharacter)
      playback.enqueue(settled([], 4), 0)
      expect(playback.takeMissions()).toEqual([mission(4)])
    })

    it("takeMissions_AnEventlessResponseWaitsForTheFightStillPlaying", () => {
      const playback = new BattlePlayback(startCharacter)
      playback.enqueue(settled([encounter(0), reward(2, 1, 1)], 4), 0)
      playback.takeDue(0)
      playback.enqueue(settled([], 5), 1_000)
      expect(playback.takeMissions()).toBeNull()

      playback.takeDue(2_000)
      expect(playback.takeMissions()).toEqual([mission(5)])
    })

    it("discardQueued_DropsTheMissionsNotShownYet", () => {
      const playback = new BattlePlayback(startCharacter)
      playback.enqueue(settled([encounter(0), reward(2, 1, 1)], 4), 0)
      playback.discardQueued()
      expect(playback.takeMissions()).toBeNull()
    })
  })

  it("discardQueued_NextBatchStartsWithoutWaitingForTheDiscardedTimeline", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(response([encounter(0), reward(30, 1, 1)]), 0)
    playback.discardQueued()
    const next = encounter(0)

    playback.enqueue(response([next]), 1000)

    expect(playback.takeDue(1000)).toEqual([{ kind: "event", event: next }])
  })

  // 規格 adventure-screen「Battle presentation」例子「Pet HP bar」「The pet is defeated」：寵物登場、被怪物打在自己的 HP 上、倒下
  it("pet enters, takes a hit on its own HP and falls", () => {
    const playback = new BattlePlayback(startCharacter)
    const met: BattleEvent = {
      ...encounter(0),
      petName: "小白",
      petMonsterId: "monster-3",
      petLevel: 11,
      petMaxHealthPoints: 228,
      petOnField: false,
      monsterElement: 0,
      petElement: null,
    }
    const hit: BattleEvent = {
      type: "attack",
      atSeconds: 2,
      attacker: "Monster",
      target: "Pet",
      parts: [
        {
          kind: "Physical",
          damageType: "Physical",
          hit: true,
          critical: false,
          resisted: false,
          damage: 40,
          trueDamage: 0,
        },
      ],
      damage: 40,
      elementMultiplier: 1,
      targetHealthPointsAfter: 188,
      targetManaPointsLoss: 0,
      stunned: false,
      skillId: null,
      nextHit: false,
    }
    playback.enqueue(
      response([
        met,
        { type: "round", atSeconds: 0.5, round: 1, skillCooldowns: [] },
        {
          type: "petEnter",
          atSeconds: 1,
          petName: "小白",
          healthPoints: 228,
          maxHealthPoints: 228,
        },
        hit,
        { type: "petIdle", atSeconds: 2.5, petName: "小白", stunned: false },
        { type: "round", atSeconds: 3, round: 2, skillCooldowns: [] },
        { type: "petDefeat", atSeconds: 4, petName: "小白" },
        { type: "round", atSeconds: 5, round: 3, skillCooldowns: [] },
      ]),
      0,
    )
    let stage: StageState = initialStageState
    const playUntil = (milliseconds: number) => {
      for (const event of stageEventsOf(playback.takeDue(milliseconds)))
        stage = applyToStage(stage, event)
      return stage
    }

    expect(playUntil(500)).toMatchObject({ petName: "小白", petOnField: false, petHpMax: 228 })
    expect(playUntil(1000)).toMatchObject({ petOnField: true, petHp: 228, petHpMax: 228 })
    expect(playUntil(2000)).toMatchObject({ petHp: 188, playerHp: 120 })
    expect(playUntil(2500)).toMatchObject({ petIdle: true })
    expect(playUntil(3000)).toMatchObject({ petIdle: false, petOnField: true })
    expect(playUntil(4000)).toMatchObject({ petOnField: false, petDefeated: true })
    expect(playUntil(5000)).toMatchObject({ petOnField: false, petDefeated: false })
  })

  it("takeDue_ReleasesEventsAtTheirOffsets", () => {
    const playback = new BattlePlayback(startCharacter)
    const first = encounter(0)
    const second = reward(1.5, 1, 1)
    playback.enqueue(response([first, second]), 1000)

    expect(playback.takeDue(1000)).toEqual([{ kind: "event", event: first }])
    expect(playback.takeDue(2499)).toEqual([])
    expect(playback.takeDue(2500)).toEqual([{ kind: "event", event: second }])
  })

  // 不佔時間的每回合回復（默禱）：事件和回合事件或下一個事件同一個時間
  const lastingSkill = (
    atSeconds: number,
    caster: "Player" | "Monster",
    amounts: { damage?: number; manaPointsGain?: number },
  ): BattleEvent => ({
    type: "skill",
    atSeconds,
    caster,
    skillId: caster === "Player" ? "skill-773" : "poison",
    skillName: caster === "Player" ? "默禱" : "毒牙",
    role: "Support",
    level: 1,
    manaPointsAfter: 310,
    heal: 0,
    damage: amounts.damage ?? 0,
    opponentHealthPointsAfter: amounts.damage === undefined ? null : 75,
    healthPointsCost: 0,
    manaPointsCost: 0,
    moneyCost: 0,
    opponentManaPointsLoss: 0,
    manaPointsGain: amounts.manaPointsGain ?? 0,
    lasting: true,
    trueDamage: false,
    triggered: false,
    triggerKind: null,
    opponent: amounts.damage === undefined ? null : "Player",
    silenceRounds: 0,
    critical: false,
    layers: null,
    slot: null,
    cooldownRounds: null,
    cooldownReductions: [],
  })

  const logOf = (items: PlaybackItem[]) =>
    items
      .flatMap((item) => describePlaybackItem(item, "史萊姆"))
      .map((entry) => ("text" in entry ? entry.text : entry.kind))

  // 規格 adventure-screen「A lasting restore that takes no time」：回合事件與回復同一個時間，回復寫在回合之後；下一個事件照自己的時間放出
  it("takeDue_ALastingRestoreAtTheRoundTimeDoesNotHoldBackTheNextEvent", () => {
    const playback = new BattlePlayback(startCharacter)
    const round: BattleEvent = { type: "round", atSeconds: 1, round: 2, skillCooldowns: [] }
    const restore = lastingSkill(1, "Player", { manaPointsGain: 10 })
    const next = encounter(1.5)
    playback.enqueue(response([round, restore, next]), 1000)

    const atRound = playback.takeDue(2000)
    expect(atRound).toEqual([
      { kind: "event", event: round },
      { kind: "event", event: restore },
    ])
    expect(logOf(atRound)).toEqual(["默禱持續作用，你回復 10 點 SP。"])
    expect(playback.takeDue(2499)).toEqual([])
    expect(playback.takeDue(2500)).toEqual([{ kind: "event", event: next }])
  })

  // 規格 adventure-screen「A lasting restore that shares its time with the event after it」：
  // 持續傷害一跳 → 一個動作之後的回復 → 同一時間的下一個事件，三句照順序，下一個事件和回復一起放出、不等它
  it("takeDue_ALastingRestoreSharingItsTimeKeepsTheOrder", () => {
    const playback = new BattlePlayback(startCharacter)
    const tick = lastingSkill(1, "Monster", { damage: 25 })
    const restore = lastingSkill(1.5, "Player", { manaPointsGain: 10 })
    const next: BattleEvent = { type: "defeat", atSeconds: 1.5, loser: "Monster" }
    playback.enqueue(response([tick, restore, next]), 1000)

    expect(logOf(playback.takeDue(2000))).toEqual(["毒牙持續作用，你受到 25 點傷害。"])
    expect(logOf(playback.takeDue(2500))).toEqual([
      "默禱持續作用，你回復 10 點 SP。",
      "史萊姆倒下了。",
    ])
  })

  // 規格 adventure-screen「An amplified cast is written after the cast」：戰歌與安可同一個時間，安可寫在戰歌之後；下一個事件照自己的時間放出
  it("takeDue_AnAmplifiedEventFollowsTheCastAndDoesNotHoldBackTheNextEvent", () => {
    const playback = new BattlePlayback(startCharacter)
    const sung = lastingSkill(1, "Player", {}) as SkillEvent
    const cast: BattleEvent = {
      ...sung,
      skillId: "skill-752",
      skillName: "戰歌",
      lasting: false,
    }
    const amplified: BattleEvent = {
      ...sung,
      skillId: "skill-611",
      skillName: "安可",
      lasting: false,
      triggered: true,
      triggerKind: "Amplified",
    }
    const next = encounter(1.5)
    playback.enqueue(response([cast, amplified, next]), 1000)

    expect(logOf(playback.takeDue(2000))).toEqual([
      "你施展了戰歌！",
      "安可！這次的增益效果提高了。",
    ])
    expect(playback.takeDue(2499)).toEqual([])
    expect(playback.takeDue(2500)).toEqual([{ kind: "event", event: next }])
  })

  // 規格 adventure-screen「The delayed hit is written as a hit」：回合事件之後、行動之前的落下與那一下照順序播放、不出錯
  it("takeDue_ADelayedHitRightAfterTheRoundEventPlaysInOrder", () => {
    const playback = new BattlePlayback(startCharacter)
    const round: BattleEvent = { type: "round", atSeconds: 1, round: 3, skillCooldowns: [] }
    const delayed: BattleEvent = {
      ...(lastingSkill(1.5, "Player", {}) as SkillEvent),
      skillId: "skill-743",
      skillName: "隕星",
      lasting: false,
      triggered: true,
      triggerKind: "Delayed",
    }
    const hit: BattleEvent = {
      type: "attack",
      atSeconds: 1.5,
      attacker: "Player",
      target: "Monster",
      parts: [
        {
          kind: "Magic",
          damageType: "Magic",
          hit: true,
          critical: false,
          resisted: false,
          damage: 400,
          trueDamage: 0,
        },
      ],
      damage: 400,
      elementMultiplier: 1,
      targetHealthPointsAfter: 100,
      targetManaPointsLoss: 0,
      stunned: false,
      skillId: null,
      nextHit: false,
    }
    const next = encounter(2)
    playback.enqueue(response([round, delayed, hit, next]), 1000)

    expect(logOf(playback.takeDue(2500))).toEqual([
      "隕星落下！",
      "你施放魔法，史萊姆受到 400 點傷害。",
    ])
    expect(playback.takeDue(3000)).toEqual([{ kind: "event", event: next }])
  })

  it("enqueue_ChainsBatchesBackToBack", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(response([encounter(0), reward(6, 0, 0)]), 0)
    const secondBatchFirst = encounter(0)
    playback.enqueue(response([secondBatchFirst]), 2000)

    playback.takeDue(6000)
    expect(playback.takeDue(6999)).toEqual([])
    expect(playback.takeDue(7000)).toEqual([{ kind: "event", event: secondBatchFirst }])
  })

  // 規格 The wait is played in full across two responses
  it("the next batch starts after the wait of a closing interval", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(
      response([
        encounter(0),
        reward(1.5, 0, 0),
        { type: "interval", atSeconds: 2, waitSeconds: 5 },
      ]),
      0,
    )
    const nextEncounter = encounter(0)
    playback.enqueue(response([nextEncounter]), 1000)

    playback.takeDue(2000)
    expect(playback.takeDue(6999)).toEqual([])
    expect(playback.takeDue(7000)).toEqual([{ kind: "event", event: nextEncounter }])
  })

  it("the next batch starts after the wait of a closing rest", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(response([encounter(0), rest(2, 0)]), 0)
    const nextEncounter = encounter(0)
    playback.enqueue(response([nextEncounter]), 1000)

    playback.takeDue(2000)
    expect(playback.takeDue(16_999)).toEqual([])
    expect(playback.takeDue(17_000)).toEqual([{ kind: "event", event: nextEncounter }])
  })

  it("enqueue_LongBatch_PlaysEveryEventWithoutClientCompression", () => {
    const playback = new BattlePlayback(startCharacter)
    const late = reward(45, 5, 2)
    playback.enqueue(response([encounter(0), reward(5, 5, 2), encounter(40), late]), 0)

    expect(playback.takeDue(0)).toEqual([{ kind: "event", event: encounter(0) }])
    playback.takeDue(44_999)
    expect(playback.takeDue(45_000)).toEqual([{ kind: "event", event: late }])
  })

  it("enqueue_PartialEvents_LeadsWithServerSummaryAndPlaysTailFromBatchStart", () => {
    const playback = new BattlePlayback(startCharacter)
    const tailEncounter = encounter(92.4)
    const tailReward = reward(93.2, 5, 2)
    playback.enqueue(
      response(
        [tailEncounter, tailReward],
        {},
        {
          fights: 43,
          wins: 42,
          experience: 215,
          money: 86,
          levelsGained: 1,
          missionKills: 3,
        },
        false,
      ),
      1000,
    )

    expect(playback.takeDue(1000)).toEqual([
      {
        kind: "summary",
        fights: 43,
        wins: 42,
        experience: 215,
        money: 86,
        levels: 1,
        missionKills: 3,
      },
      { kind: "event", event: { ...tailEncounter, atSeconds: 0 } },
    ])
    expect(playback.takeDue(1799)).toEqual([])
    const due = playback.takeDue(1800)
    expect(due).toEqual([
      { kind: "event", event: { ...tailReward, atSeconds: expect.any(Number) } },
    ])
    expect(due[0].kind === "event" && due[0].event.atSeconds).toBeCloseTo(0.8)
  })

  it("enqueue_EventsCoverAll_HasNoSummary", () => {
    const playback = new BattlePlayback(startCharacter)
    const only = encounter(0)
    playback.enqueue(response([only], {}, { fights: 1, wins: 1 }, true), 0)

    expect(playback.takeDue(0)).toEqual([{ kind: "event", event: only }])
  })

  it("enqueue_PartialEventsWithoutFights_HasNoSummary", () => {
    const playback = new BattlePlayback(startCharacter)
    const only = rest(0, 0)
    playback.enqueue(response([only], {}, { fights: 0 }, false), 0)

    expect(playback.takeDue(0)).toEqual([{ kind: "event", event: only }])
  })

  it("enqueue_SummaryOnly_WhenNoEventsReturned", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(
      response(
        [],
        { experience: 50, money: 9 },
        { fights: 5, wins: 5, experience: 20, money: 4 },
        false,
      ),
      1000,
    )

    expect(playback.displayedCharacter).toMatchObject({ experience: 30, money: 5 })
    expect(playback.takeDue(999)).toEqual([])
    expect(playback.takeDue(1000)).toEqual([
      {
        kind: "summary",
        fights: 5,
        wins: 5,
        experience: 20,
        money: 4,
        levels: 0,
        missionKills: 0,
      },
    ])
    expect(playback.displayedCharacter).toMatchObject({ experience: 50, money: 9 })
    // 摘要行不佔時間線：接著收到的那一場在收到時就播
    const next = encounter(0)
    playback.enqueue(response([next]), 1000)
    expect(playback.takeDue(1000)).toEqual([{ kind: "event", event: next }])
  })

  it("enqueue_SummaryWaitsForPreviousBatch", () => {
    const playback = new BattlePlayback(startCharacter)
    const firstEvent = encounter(0)
    const lastOfFirstBatch = reward(9, 1, 1)
    playback.enqueue(response([firstEvent, lastOfFirstBatch]), 0)
    const tail = encounter(35)
    playback.enqueue(
      response([tail], {}, { fights: 2, wins: 1, experience: 1, money: 1 }, false),
      5000,
    )

    expect(playback.takeDue(5000)).toEqual([{ kind: "event", event: firstEvent }])
    expect(playback.takeDue(9000)).toEqual([{ kind: "event", event: lastOfFirstBatch }])
    expect(playback.takeDue(10000)).toEqual([
      {
        kind: "summary",
        fights: 2,
        wins: 1,
        experience: 1,
        money: 1,
        levels: 0,
        missionKills: 0,
      },
      { kind: "event", event: { ...tail, atSeconds: 0 } },
    ])
  })

  it("displayedCharacter_ExcludesUnplayedRewards", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(response([encounter(0), reward(2, 8, 0)], { experience: 13 }), 0)

    expect(playback.displayedCharacter.experience).toBe(5)

    playback.takeDue(2000)

    expect(playback.displayedCharacter.experience).toBe(13)
  })

  it("displayedCharacter_SummaryCountsOnlyTheSkippedPart", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(
      response(
        [encounter(35), reward(40, 3, 2)],
        { experience: 107, money: 2008 },
        { fights: 2, wins: 2, experience: 7, money: 8 },
        false,
      ),
      0,
    )

    expect(playback.displayedCharacter).toMatchObject({ experience: 100, money: 2000 })

    playback.takeDue(0)

    expect(playback.displayedCharacter).toMatchObject({ experience: 104, money: 2006 })

    playback.takeDue(5000)

    expect(playback.displayedCharacter).toMatchObject({ experience: 107, money: 2008 })
  })

  it("displayedCharacter_AddsBackUnplayedRestCost", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(response([rest(0, 300), encounter(15)], { money: 700 }), 0)

    expect(playback.displayedCharacter.money).toBe(1000)

    playback.takeDue(0)

    expect(playback.displayedCharacter.money).toBe(700)
  })

  it("displayedCharacter_HoldsLevelAndExpUntilLevelUpPlays", () => {
    const before = makeCharacter({ level: 1, experience: 990, nextLevelExperience: 1000 })
    const playback = new BattlePlayback(before)
    playback.enqueue(
      response([encounter(0), reward(2, 30, 0), levelUp(2, 2)], {
        level: 2,
        experience: 20,
        nextLevelExperience: 1092,
      }),
      0,
    )

    expect(playback.displayedCharacter).toMatchObject({
      level: 1,
      experience: 990,
      nextLevelExperience: 1000,
    })

    // 獎勵與升級同一時刻；只播到獎勵前一刻時仍是舊等級
    playback.takeDue(1999)
    expect(playback.displayedCharacter).toMatchObject({
      level: 1,
      experience: 990,
      nextLevelExperience: 1000,
    })

    playback.takeDue(2000)
    expect(playback.displayedCharacter).toMatchObject({
      level: 2,
      experience: 20,
      nextLevelExperience: 1092,
    })
  })

  it("displayedCharacter_FillsExpBarBeforePendingLevelUp", () => {
    const before = makeCharacter({ level: 1, experience: 900, nextLevelExperience: 1000 })
    const playback = new BattlePlayback(before)
    playback.enqueue(
      response([reward(0, 50, 0), reward(1, 80, 0), levelUp(1, 2)], {
        level: 2,
        experience: 30,
        nextLevelExperience: 1092,
      }),
      0,
    )

    playback.takeDue(0)

    expect(playback.displayedCharacter).toMatchObject({
      level: 1,
      experience: 950,
      nextLevelExperience: 1000,
    })
  })

  it("displayedCharacter_SummaryLevelsHoldLevelUntilSummaryPlays", () => {
    const before = makeCharacter({ level: 4, experience: 10, nextLevelExperience: 1200 })
    const playback = new BattlePlayback(before)
    playback.enqueue(
      response(
        [encounter(95)],
        { level: 6, experience: 5, nextLevelExperience: 1400 },
        { fights: 30, wins: 30, experience: 4000, money: 0, levelsGained: 2 },
        false,
      ),
      0,
    )

    expect(playback.displayedCharacter).toMatchObject({
      level: 4,
      experience: 10,
      nextLevelExperience: 1200,
    })

    playback.takeDue(0)

    expect(playback.displayedCharacter).toMatchObject({
      level: 6,
      experience: 5,
      nextLevelExperience: 1400,
    })
  })

  // 規格 A move keeps the wait in view：播過或還在佇列的都算
  it("remembers the last wait after the queue is discarded", () => {
    const playback = new BattlePlayback(startCharacter)
    expect(playback.lastWait).toBeNull()
    const interval: BattleEvent = { type: "interval", atSeconds: 2, waitSeconds: 5 }

    playback.enqueue(response([encounter(0), interval]), 0)
    expect(playback.lastWait).toEqual(interval)
    playback.takeDue(100_000)
    expect(playback.lastWait).toEqual(interval)

    playback.enqueue(response([encounter(0), rest(1, 0)]), 100_000)
    playback.enqueue(response([]), 100_000)
    playback.discardQueued()
    expect(playback.lastWait).toEqual(rest(1, 0))
  })

  // 規格 The adventure screen resumes a wait it did not see begin
  describe("resumeWait", () => {
    const defeated: WaitEvent = {
      type: "rest",
      atSeconds: 0,
      cost: 0,
      experiencePenalty: false,
      waitSeconds: 20,
      defeated: true,
    }
    const waiting = (
      waitSecondsLeft: number,
      waitEvent: WaitEvent | null,
      events: BattleEvent[] = [],
    ) => ({
      ...response(events),
      waitSecondsLeft,
      waitEvent,
    })

    it("picks up the reported wait when nothing is left to play", () => {
      const playback = new BattlePlayback(startCharacter)

      expect(playback.resumeWait(waiting(12, defeated), 5_000)).toEqual({
        wait: defeated,
        secondsLeft: 12,
      })
      expect(playback.timelineEndsAt).toBe(17_000)
      expect(playback.lastWait).toEqual(defeated)
    })

    it("counts down to the next fight when no wait is reported", () => {
      const playback = new BattlePlayback(startCharacter)

      expect(playback.resumeWait(waiting(3, null), 0)).toEqual({ wait: null, secondsLeft: 3 })
      expect(playback.timelineEndsAt).toBe(3_000)
    })

    it("leaves a response with events to be played", () => {
      const playback = new BattlePlayback(startCharacter)
      const interval: WaitEvent = { type: "interval", atSeconds: 1, waitSeconds: 5 }
      const fight = waiting(6, interval, [encounter(0), interval])
      playback.enqueue(fight, 0)

      expect(playback.resumeWait(fight, 0)).toBeNull()
      expect(playback.timelineEndsAt).toBe(6_000)
    })

    it("leaves the wait of a batch still playing", () => {
      const playback = new BattlePlayback(startCharacter)
      playback.enqueue(response([encounter(0), rest(1, 0)]), 0)

      expect(playback.resumeWait(waiting(10, defeated), 500)).toBeNull()
      expect(playback.timelineEndsAt).toBe(16_000)
    })

    // 輪詢在倒數中回來：播完了但時間線還沒走到，不重設倒數
    it("leaves the countdown of a batch already played", () => {
      const playback = new BattlePlayback(startCharacter)
      const interval: WaitEvent = { type: "interval", atSeconds: 1, waitSeconds: 5 }
      playback.enqueue(response([encounter(0), interval]), 0)
      playback.takeDue(2_000)

      expect(playback.resumeWait(waiting(4, interval), 2_000)).toBeNull()
      expect(playback.timelineEndsAt).toBe(6_000)
    })

    // 進場時只帶傭兵戰報：傭兵那行照樣播，等待不必等它播完才接上
    it("picks up the wait when only a mercenary report is queued", () => {
      const playback = new BattlePlayback(startCharacter)
      const entering = {
        ...response([], {}, {}, true, mercenaryReport),
        waitSecondsLeft: 12,
        waitEvent: defeated,
      }
      playback.enqueue(entering, 5_000)

      expect(playback.resumeWait(entering, 5_000)).toEqual({ wait: defeated, secondsLeft: 12 })
      expect(playback.timelineEndsAt).toBe(17_000)
      expect(playback.takeDue(5_000)).toEqual([{ kind: "mercenary", report: mercenaryReport }])
    })

    // 規格 Entering with only a summary to show：進場只帶摘要（30 場、沒有事件）、還要等 4 秒：摘要行照樣播，倒數不被它擋住
    it("picks up the wait when only a summary line is queued", () => {
      const playback = new BattlePlayback(startCharacter)
      const interval: WaitEvent = { type: "interval", atSeconds: 0, waitSeconds: 5 }
      const entering = {
        ...response([], {}, { fights: 30, wins: 30, experience: 900, money: 300 }, false),
        waitSecondsLeft: 4,
        waitEvent: interval,
      }
      playback.enqueue(entering, 5_000)

      expect(playback.resumeWait(entering, 5_000)).toEqual({ wait: interval, secondsLeft: 4 })
      expect(playback.timelineEndsAt).toBe(9_000)
      expect(playback.takeDue(5_000).map((item) => item.kind)).toEqual(["summary"])
    })

    it("does nothing when no seconds are left", () => {
      const playback = new BattlePlayback(startCharacter)

      expect(playback.resumeWait(waiting(0, null), 0)).toBeNull()
      expect(playback.timelineEndsAt).toBe(0)
    })
  })

  // 只有摘要行的進場不佔時間線：緊接著收到的那一場在收到時就播，不晚 1 秒；也沒有時間線結尾要接
  it("lets the fight right after a summary-only batch play at once", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(
      response([], {}, { fights: 30, wins: 30, experience: 900, money: 300 }, false),
      5_000,
    )
    expect(playback.timelineEndsAt).toBe(0)

    playback.enqueue(response([encounter(0)]), 5_000)

    expect(playback.takeDue(5_000).map((item) => item.kind)).toEqual(["summary", "event"])
  })

  it("enqueue_EmptyEvents_UpdatesCharacterOnly", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(response([], { experience: 7, money: 3 }), 0)

    expect(playback.takeDue(100000)).toEqual([])
    expect(playback.displayedCharacter).toMatchObject({ experience: 7, money: 3 })
  })

  it("enqueue_Mercenary_LeadsTheBatchAndHoldsItsGains", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(
      response(
        [encounter(0), reward(2, 10, 30)],
        { experience: 50, money: 37 },
        {},
        true,
        mercenaryReport,
      ),
      1000,
    )

    expect(playback.displayedCharacter).toMatchObject({ experience: 0, money: 0 })
    const first = playback.takeDue(1000)
    expect(first).toEqual([
      { kind: "mercenary", report: mercenaryReport },
      { kind: "event", event: encounter(0) },
    ])
    expect(playback.displayedCharacter).toMatchObject({ experience: 40, money: 7 })
  })

  it("enqueue_MercenaryOnly_IsScheduledWithoutEvents", () => {
    const playback = new BattlePlayback(startCharacter)
    playback.enqueue(response([], { experience: 40, money: 7 }, {}, true, mercenaryReport), 500)

    expect(playback.displayedCharacter).toMatchObject({ experience: 0, money: 0 })
    expect(playback.takeDue(500)).toEqual([{ kind: "mercenary", report: mercenaryReport }])
    expect(playback.displayedCharacter).toMatchObject({ experience: 40, money: 7 })
  })

  // 規格 adventure-screen「Battle log reports proficiency with the level-up」：同一場連升多級只算一次
  describe("連升多級", () => {
    const levelsFrom = (level: number, count: number, atSeconds: number) =>
      Array.from({ length: count }, (_, index) => levelUp(atSeconds, level + index + 1))

    it("enqueue_ConsecutiveLevelUpsPlayAsOneItem", () => {
      const playback = new BattlePlayback(
        makeCharacter({ level: 3, experience: 10, nextLevelExperience: 100 }),
      )
      const levels = levelsFrom(3, 12, 2)
      const battleReward = reward(2, 90_000, 0)
      playback.enqueue(
        response([encounter(0), battleReward, ...levels], {
          level: 15,
          experience: 5,
          nextLevelExperience: 2000,
        }),
        0,
      )

      playback.takeDue(1999)
      expect(playback.displayedCharacter.level).toBe(3)

      const due = playback.takeDue(2000)
      expect(due).toEqual([
        { kind: "event", event: battleReward },
        { kind: "levelUp", events: levels },
      ])
      expect(stageEventsOf(due).filter((event) => event.type === "levelUp")).toHaveLength(1)
      expect(playback.displayedCharacter.level).toBe(15)
    })

    // 摘要扣掉逐筆播出的級數，照事件數算
    it("enqueue_SummarySkipsTheLevelsStillToPlay", () => {
      const playback = new BattlePlayback(
        makeCharacter({ level: 3, experience: 10, nextLevelExperience: 100 }),
      )
      playback.enqueue(
        response(
          [encounter(95), reward(96, 90_000, 0), ...levelsFrom(5, 12, 96)],
          { level: 17, experience: 5, nextLevelExperience: 2000 },
          { fights: 30, wins: 30, experience: 99_000, money: 0, levelsGained: 14 },
          false,
        ),
        0,
      )

      playback.takeDue(0)
      expect(playback.displayedCharacter.level).toBe(5)

      playback.takeDue(60_000)
      expect(playback.displayedCharacter.level).toBe(17)
    })

    // 兩場各自升級：中間隔著下一場的事件，是兩筆
    it("enqueue_LevelUpsOfTwoBattlesAreTwoItems", () => {
      const playback = new BattlePlayback(makeCharacter({ level: 3 }))
      playback.enqueue(
        response([encounter(0), levelUp(2, 4), encounter(5), levelUp(7, 5)], { level: 5 }),
        0,
      )

      const items = playback.takeDue(60_000)

      expect(items.filter((item) => item.kind === "levelUp")).toHaveLength(2)
    })
  })
})

// 規格 adventure-screen「Mastery skills in the skill slot sheet and the skill rail」：播放到取得奧義的升級組才重讀技能總覽
describe("gainsMastery", () => {
  const levelUpWith = (masterySkillName: string | null) =>
    ({ ...levelUp(1, 10), masterySkillName }) as LevelUpEvent
  const group = (...names: (string | null)[]): PlaybackItem => ({
    kind: "levelUp",
    events: names.map(levelUpWith),
  })

  it.each<[string, PlaybackItem[], boolean]>([
    ["升級組裡有事件帶奧義", [group(null, "不屈")], true],
    // API 的實際形狀：練滿那一級在前，後面的級熟練度 0、沒有奧義名稱
    ["奧義在升級組的第一個事件", [group("不屈", null, null)], true],
    ["升級組都沒有奧義", [group(null, null)], false],
    [
      "沒有升級組",
      [{ kind: "event", event: encounter(0) as Exclude<BattleEvent, LevelUpEvent> }],
      false,
    ],
    ["空的一批", [], false],
  ])("%s", (_name, items, expected) => {
    expect(gainsMastery(items)).toBe(expected)
  })
})
