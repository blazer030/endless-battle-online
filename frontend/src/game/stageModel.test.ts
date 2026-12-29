import { describe, expect, it, test } from "vitest"
import {
  applyToStage,
  cooldownPassed,
  dropLabel,
  initialStageState,
  restPlate,
  stageAfterMove,
  stageCuesFor as cuesFor,
  stageCuesForBatch as cuesForBatch,
} from "./stageModel"
import { skillEffectTable, type PhysicalLook } from "./skillEffectTable"
import { DropFloatIntervalMilliseconds } from "../motion/timings"
import type { DamageLine, StageState } from "./stageModel"
import type {
  AttackEvent,
  BattleEvent,
  EncounterEvent,
  MissionProgressEvent,
  RestEvent,
  CooldownReduction,
  SkillCooldown,
  SkillEvent,
  StrikePart,
} from "./battleEvents"

// 沒特別說明時是偏物理的職業
const stageCuesFor = (event: BattleEvent) => cuesFor(event, "Physical")
const stageCuesForBatch = (events: readonly BattleEvent[]) => cuesForBatch(events, "Physical")

const encounter: EncounterEvent = {
  type: "encounter",
  monsterId: "snow-sprite",
  monsterName: "雪精",
  monsterLevel: 1,
  monsterHealthPoints: 90,
  monsterMaxHealthPoints: 100,
  playerHealthPoints: 150,
  playerMaxHealthPoints: 200,
  playerManaPoints: 10,
  playerMaxManaPoints: 20,
  petName: null,
  petMonsterId: null,
  petLevel: null,
  petMaxHealthPoints: null,
  petOnField: null,
  monsterElement: 0,
  petElement: null,
  atSeconds: 0,
}

// 只有一份的出手：kind、hit、critical 是那一份的
const attack = ({
  kind = "Physical",
  hit = true,
  critical = false,
  ...overrides
}: Partial<AttackEvent> &
  Partial<Pick<StrikePart, "kind" | "hit" | "critical">> = {}): BattleEvent => {
  const damage = overrides.damage ?? 30
  return {
    type: "attack",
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
    targetHealthPointsAfter: 70,
    targetManaPointsLoss: 0,
    stunned: false,
    skillId: null,
    nextHit: false,
    atSeconds: 1,
    ...overrides,
  }
}

const skill = (overrides: Partial<SkillEvent> = {}): BattleEvent => ({
  type: "skill",
  caster: "Player",
  skillId: "burst",
  skillName: "爆氣",
  role: "Support",
  level: 1,
  manaPointsAfter: 3,
  heal: 0,
  damage: 0,
  opponentHealthPointsAfter: null,
  healthPointsCost: 0,
  manaPointsCost: 0,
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
  atSeconds: 1,
  ...overrides,
})

const midFight: StageState = {
  ...initialStageState,
  monsterId: "frost-wolf",
  monsterName: "寒狼",
  monsterLevel: 3,
  monsterHp: 5,
  monsterHpMax: 50,
  playerHp: 12,
  playerHpMax: 80,
  playerMp: 6,
  playerMpMax: 30,
}

const withPet = (event: EncounterEvent): EncounterEvent => ({
  ...event,
  petName: "小狼",
  petMonsterId: "wolf",
  petLevel: 11,
  petMaxHealthPoints: 228,
  petOnField: false,
  monsterElement: 0,
  petElement: null,
})

const round = (number: number): BattleEvent => ({
  type: "round",
  atSeconds: 1,
  round: number,
  skillCooldowns: [],
})
const petEnter: BattleEvent = {
  type: "petEnter",
  atSeconds: 1,
  petName: "小狼",
  healthPoints: 228,
  maxHealthPoints: 228,
}
const petIdle = (stunned = false): BattleEvent => ({
  type: "petIdle",
  atSeconds: 1,
  petName: "小狼",
  stunned,
})
const petDefeat: BattleEvent = { type: "petDefeat", atSeconds: 1, petName: "小狼" }

const play = (events: readonly BattleEvent[]) => events.reduce(applyToStage, initialStageState)

describe("stageModel", () => {
  it("applyToStage_EncounterSetsBothHealthBarsFromEvent", () => {
    expect(applyToStage(midFight, encounter)).toEqual({
      ...initialStageState,
      monsterId: "snow-sprite",
      monsterName: "雪精",
      monsterLevel: 1,
      monsterHp: 90,
      monsterHpMax: 100,
      playerHp: 150,
      playerHpMax: 200,
      playerMp: 10,
      playerMpMax: 20,
    })
  })

  it("applyToStage_Encounter_BringsNameLevelManaAndPetHealth", () => {
    const met = applyToStage(midFight, { ...withPet(encounter), monsterLevel: 2 })

    expect(met).toMatchObject({
      monsterName: "雪精",
      monsterLevel: 2,
      playerMp: 10,
      playerMpMax: 20,
      petName: "小狼",
      petMonsterId: "wolf",
      petHp: 228,
      petHpMax: 228,
    })
  })

  // 規格 adventure-screen「Battle presentation」例子「Before the pet enters」「The pet enters」
  it("pet is hidden until it enters", () => {
    expect(play([withPet(encounter), round(1)])).toMatchObject({
      petName: "小狼",
      petOnField: false,
    })
    expect(play([withPet(encounter), round(1), petEnter])).toMatchObject({
      petOnField: true,
      petHp: 228,
      petHpMax: 228,
    })
  })

  // 例子「An idle round」：活力沒過與暈眩都一樣，到下一回合恢復
  it("pet idle lasts until the next round", () => {
    const entered = [withPet(encounter), round(1), petEnter]
    expect(play([...entered, petIdle()]).petIdle).toBe(true)
    expect(play([...entered, petIdle(true)]).petIdle).toBe(true)
    expect(play([...entered, petIdle(), round(2)])).toMatchObject({
      petIdle: false,
      petOnField: true,
    })
  })

  // 例子「The pet is defeated」：倒下時標記退場（淡出），下一回合起整場不顯示；下一場遭遇重設
  it("pet defeat retires the pet for the rest of the fight", () => {
    const fallen = play([withPet(encounter), round(1), petEnter, petDefeat])
    expect(fallen).toMatchObject({ petOnField: false, petDefeated: true })
    const nextRound = applyToStage(fallen, round(2))
    expect(nextRound).toMatchObject({ petOnField: false, petDefeated: false })
    expect(applyToStage(nextRound, withPet(encounter))).toMatchObject({
      petOnField: false,
      petHp: 228,
    })
  })

  // 規格 adventure-screen 例子「The pet is back on the field」：倒下後收到登場事件就回到場上，下一回合也還在
  it("a pet that returns after its defeat stays on the field", () => {
    const returned = play([
      withPet(encounter),
      round(1),
      petEnter,
      petDefeat,
      { ...petEnter, healthPoints: 300, maxHealthPoints: 1000 },
    ])
    const onField = { petOnField: true, petDefeated: false, petHp: 300, petHpMax: 1000 }
    expect(returned).toMatchObject(onField)
    expect(applyToStage(returned, round(2))).toMatchObject(onField)
  })

  // 規格 adventure-screen 例子「The pet's heal by 呼喚」：400／1000 的寵物回 150 變 550
  it("a heal of the pet by 呼喚 raises the pet's HP", () => {
    const hurt = play([
      withPet(encounter),
      round(1),
      { ...petEnter, healthPoints: 400, maxHealthPoints: 1000 },
    ])
    expect(
      applyToStage(hurt, skill({ caster: "Pet", skillName: "呼喚", triggered: true, heal: 150 }))
        .petHp,
    ).toBe(550)
  })

  // 規格 adventure-screen「祝福之曲 ticks on the pet」：700／1000 的寵物持續回復 30 變 730
  it("a lasting restore of the pet by the player's skill raises the pet's HP", () => {
    const hurt = play([
      withPet(encounter),
      round(1),
      { ...petEnter, healthPoints: 700, maxHealthPoints: 1000 },
    ])
    expect(
      applyToStage(hurt, skill({ caster: "Pet", skillName: "祝福之曲", lasting: true, heal: 30 }))
        .petHp,
    ).toBe(730)
  })

  // 規格 adventure-screen「治癒術 heals the pet」：主角的施放 heal 0 不動主角 HP，寵物 400 回 300 變 700
  it("治癒術 on the pet raises only the pet's HP", () => {
    const hurt = play([
      withPet(encounter),
      round(1),
      { ...petEnter, healthPoints: 400, maxHealthPoints: 1000 },
    ])
    const healed = [
      skill({ skillName: "治癒術", heal: 0, manaPointsAfter: hurt.playerMp }),
      skill({ caster: "Pet", skillName: "治癒術", triggered: true, heal: 300 }),
    ].reduce(applyToStage, hurt)
    expect(healed).toMatchObject({ petHp: 700, playerHp: hurt.playerHp })
  })

  // 例子「Pet HP bar」：怪物打寵物，寵物的 HP 降、主角不變
  it("applyToStage_HitOnThePet_ChangesOnlyThePetsHealth", () => {
    const entered = play([withPet(encounter), round(1), petEnter])
    const hit = applyToStage(
      entered,
      attack({ attacker: "Monster", target: "Pet", damage: 40, targetHealthPointsAfter: 188 }),
    )
    expect(hit).toMatchObject({ petHp: 188, playerHp: 150 })
  })

  it("applyToStage_PetsHit_SetsMonsterHealth", () => {
    const entered = play([withPet(encounter), round(1), petEnter])
    expect(
      applyToStage(
        entered,
        attack({ attacker: "Pet", target: "Monster", targetHealthPointsAfter: 60 }),
      ).monsterHp,
    ).toBe(60)
  })

  // 例子「A tick of poison on the pet」：怪物的持續傷害落在寵物身上；寵物自己回 HP 不超過上限
  it("applyToStage_SkillOnThePet_ChangesThePetsHealth", () => {
    const entered = play([withPet(encounter), round(1), petEnter])
    const poisoned = applyToStage(
      entered,
      skill({
        caster: "Monster",
        lasting: true,
        trueDamage: true,
        damage: 25,
        opponent: "Pet",
        opponentHealthPointsAfter: 163,
      }),
    )
    expect(poisoned).toMatchObject({ petHp: 163, playerHp: 150 })
    expect(applyToStage(poisoned, skill({ caster: "Pet", heal: 500 })).petHp).toBe(228)
  })

  it("applyToStage_AttackUpdatesTargetHealth", () => {
    const started = applyToStage(initialStageState, encounter)

    const afterPlayer = applyToStage(started, attack())
    expect(afterPlayer.monsterHp).toBe(70)
    expect(afterPlayer.playerHp).toBe(150)

    const afterMonster = applyToStage(started, attack({ attacker: "Monster" }))
    expect(afterMonster.playerHp).toBe(70)
    expect(afterMonster.monsterHp).toBe(90)
    expect(started.monsterHp).toBe(90)
  })

  const rest = (overrides: Partial<RestEvent> = {}): RestEvent => ({
    type: "rest",
    cost: 0,
    experiencePenalty: false,
    waitSeconds: 15,
    defeated: false,
    atSeconds: 3,
    ...overrides,
  })

  // 規格 A rest event says whether it follows a defeat
  it("a rest shows the fallen hero from its own defeated flag", () => {
    const fallen = applyToStage(initialStageState, rest({ defeated: true, waitSeconds: 20 }))
    expect(fallen.playerDown).toBe(true)
    expect(fallen.rest).toEqual({ defeated: true, seconds: 20, payment: null })

    const down = applyToStage(midFight, { type: "defeat", loser: "Player", atSeconds: 2 })
    const standing = applyToStage(down, rest({ defeated: false }))
    expect(standing.playerDown).toBe(false)
    expect(standing.rest?.defeated).toBe(false)
  })

  // 規格 Moving while resting after a defeat、Moving while waiting for the next fight、Moving with no wait left
  it("a wait restored after a move: a rest keeps its plate, anything else counts down to the next fight", () => {
    const fallen = stageAfterMove(rest({ defeated: true, waitSeconds: 20 }), 12)
    expect(fallen).toMatchObject({ monsterId: null, playerDown: true })
    expect(fallen.rest).toEqual({ defeated: true, seconds: 12, payment: null })

    expect(stageAfterMove(rest(), 2.3).rest?.seconds).toBe(3)

    expect(stageAfterMove({ type: "interval", atSeconds: 2, waitSeconds: 5 }, 2.3)).toEqual({
      ...initialStageState,
      nextFight: { seconds: 3 },
    })
    expect(stageAfterMove(null, 4)).toEqual({ ...initialStageState, nextFight: { seconds: 4 } })
    expect(stageAfterMove(rest(), 0)).toEqual(initialStageState)
  })

  // 規格 adventure-screen Battle presentation「The hero is defeated, then rests」：戰敗跟致命一擊同一批，怪物留著演完
  it("applyToStage_HeroDefeated_KeepsTheMonsterForItsLastStrike", () => {
    const down = applyToStage(midFight, { type: "defeat", loser: "Player", atSeconds: 2 })

    expect(down).toMatchObject({ monsterId: midFight.monsterId, playerDown: true })
  })

  it("applyToStage_RestAfterDefeat_ShowsTheDownPlate", () => {
    const down = applyToStage(midFight, { type: "defeat", loser: "Player", atSeconds: 2 })
    const rested = applyToStage(down, rest({ waitSeconds: 15, defeated: true }))

    expect(rested.playerDown).toBe(true)
    expect(rested.rest).toEqual({ defeated: true, seconds: 15, payment: null })
    expect(restPlate(rested.rest!, { place: "中央平原", subPlace: "香茅綠地" })).toEqual({
      title: "倒下了",
      note: "休息後回到 香茅綠地",
    })
    expect(restPlate(rested.rest!, { place: "黑曜神廟", subPlace: null }).note).toBe(
      "休息後回到 黑曜神廟",
    )
  })

  it("applyToStage_Npc_ShowsNameAndMessageWithoutMonster", () => {
    const npc = (message: string | null): BattleEvent => ({
      type: "npc",
      monsterId: "monster-265",
      name: "探險者",
      message,
      atSeconds: 4,
    })

    expect(applyToStage(midFight, npc("你好"))).toMatchObject({
      monsterId: null,
      npc: { name: "探險者", message: "你好" },
    })
    expect(applyToStage(midFight, npc(null)).npc).toEqual({ name: "探險者", message: null })
    expect(applyToStage(applyToStage(midFight, npc(null)), encounter).npc).toBeNull()
  })

  it("applyToStage_MonsterDefeatAndEscape_LastUntilTheNextEncounter", () => {
    const beaten = applyToStage(midFight, { type: "defeat", loser: "Monster", atSeconds: 2 })
    const escaped = applyToStage(midFight, { type: "escape", atSeconds: 2 })

    expect(beaten.monsterDefeated).toBe(true)
    expect(escaped.playerEscaped).toBe(true)
    expect(applyToStage(beaten, encounter).monsterDefeated).toBe(false)
    expect(applyToStage(escaped, encounter).playerEscaped).toBe(false)
  })

  // 後端的住宿與 NPC 前面沒有遭遇：NPC 也要把上一場收乾淨
  it("applyToStage_Npc_ClearsTheLastFightLikeAnEncounter", () => {
    const npc: BattleEvent = {
      type: "npc",
      monsterId: "npc-1",
      name: "旅行商人",
      message: null,
      atSeconds: 4,
    }
    const down = applyToStage(midFight, { type: "defeat", loser: "Player", atSeconds: 2 })
    const rested = applyToStage(down, rest({ waitSeconds: 2 }))
    const escaped = applyToStage(midFight, { type: "escape", atSeconds: 2 })
    const beaten = applyToStage(midFight, { type: "defeat", loser: "Monster", atSeconds: 2 })

    expect(applyToStage(rested, npc)).toMatchObject({ rest: null, playerDown: false })
    expect(applyToStage(escaped, npc).playerEscaped).toBe(false)
    expect(applyToStage(beaten, npc).monsterDefeated).toBe(false)
  })

  // 規格 adventure-screen「The view follows an escaping hero」：住宿不打斷逃跑，怪物留在場上退走、淡出，下一場遭遇才換掉
  it("applyToStage_RestAfterEscape_LetsTheEscapeFinish", () => {
    const escaped = applyToStage(midFight, { type: "escape", atSeconds: 2 })

    const rested = applyToStage(escaped, rest({ cost: 120 }))

    expect(rested).toMatchObject({
      playerEscaped: true,
      playerDown: false,
      monsterId: midFight.monsterId,
      rest: { defeated: false },
    })
    expect(applyToStage(rested, encounter)).toMatchObject({ playerEscaped: false, rest: null })
  })

  // 規格 adventure-screen Battle presentation「Timeout」：住宿不讓怪物突然消失；打倒的怪物照舊收掉
  it("applyToStage_RestAfterTimeout_LetsTheMonsterFadeOut", () => {
    const timeout: BattleEvent = { type: "timeout", atSeconds: 16, rounds: 20, damageDealt: 90 }
    const beaten = applyToStage(midFight, { type: "defeat", loser: "Monster", atSeconds: 2 })

    expect(applyToStage(applyToStage(midFight, timeout), rest()).monsterId).toBe(midFight.monsterId)
    expect(applyToStage(beaten, rest()).monsterId).toBeNull()
  })

  // 規格 adventure-screen Battle presentation「NPC」：上一場的寵物不留到 NPC
  it("applyToStage_Npc_RemovesThePet", () => {
    const npc: BattleEvent = {
      type: "npc",
      atSeconds: 7,
      monsterId: "npc-1",
      name: "探險者",
      message: null,
    }
    const gone = { petOnField: false, petIdle: false, petDefeated: false }

    expect(applyToStage({ ...midFight, petOnField: true, petIdle: true }, npc)).toMatchObject(gone)
    expect(applyToStage({ ...midFight, petDefeated: true }, npc)).toMatchObject(gone)
  })

  // 規格 battle-pacing「The adventure screen counts down to the next fight」：舞台維持打倒後的樣子，多了倒數
  it("applyToStage_Interval_CountsDownUntilTheNextScene", () => {
    const beaten = applyToStage(midFight, { type: "defeat", loser: "Monster", atSeconds: 2 })

    const waiting = applyToStage(beaten, { type: "interval", waitSeconds: 5, atSeconds: 2.5 })
    expect(waiting).toEqual({ ...beaten, nextFight: { seconds: 5 } })

    expect(applyToStage(waiting, rest()).nextFight).toBeNull()
    expect(
      applyToStage(waiting, {
        type: "npc",
        atSeconds: 8,
        monsterId: "npc-1",
        name: "旅行商人",
        message: null,
      }).nextFight,
    ).toBeNull()
  })

  it("applyToStage_LevelUp_FillsHealthAndMana", () => {
    const levelUp: BattleEvent = {
      type: "levelUp",
      newLevel: 2,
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
      atSeconds: 2,
    }

    expect(applyToStage(midFight, levelUp)).toMatchObject({ playerHp: 80, playerMp: 30 })
  })

  it("applyToStage_RestRefillsHealthAndMana", () => {
    expect(applyToStage({ ...midFight, playerHp: 0, playerMp: 0 }, rest())).toMatchObject({
      playerHp: 80,
      playerMp: 30,
    })
  })

  it("restPlate_InnRest_ShowsThePayment", () => {
    const plateOf = (event: BattleEvent) =>
      restPlate(applyToStage(midFight, event).rest!, { place: "中央平原", subPlace: null })

    expect(plateOf(rest({ cost: 120, waitSeconds: 5 }))).toEqual({
      title: "旅館休息",
      note: "付了 120 金錢",
    })
    expect(plateOf(rest({ experiencePenalty: true }))).toEqual({
      title: "旅館休息",
      note: "付不起，經驗減少",
    })
    expect(plateOf(rest())).toEqual({ title: "旅館休息", note: null })
  })

  it("applyToStage_RoundAndTimeoutLeaveStateUnchanged", () => {
    const events: BattleEvent[] = [
      { type: "round", round: 2, atSeconds: 1, skillCooldowns: [] },
      { type: "timeout", rounds: 100, damageDealt: 3, atSeconds: 80 },
    ]
    for (const event of events) expect(applyToStage(midFight, event)).toEqual(midFight)
  })

  it.each([
    [{ heal: 50 }, 150, 800],
    [{ heal: 450 }, 500, 800],
    [{ healthPointsCost: 10 }, 90, 800],
    [{ opponentHealthPointsAfter: 700 }, 100, 700],
  ])("applyToStage_MonsterSkill_UpdatesBothSides %o", (overrides, monsterHp, playerHp) => {
    const state: StageState = {
      ...midFight,
      monsterHp: 100,
      monsterHpMax: 500,
      playerHp: 800,
      playerHpMax: 1000,
    }

    const next = applyToStage(state, skill({ caster: "Monster", ...overrides }))

    expect([next.monsterHp, next.playerHp]).toEqual([monsterHp, playerHp])
  })

  it("applyToStage_PlayerSkill_SetsManaToManaAfter", () => {
    expect(applyToStage(midFight, skill({ manaPointsAfter: 2 })).playerMp).toBe(2)
    expect(applyToStage(midFight, skill({ caster: "Monster", manaPointsAfter: 0 })).playerMp).toBe(
      6,
    )
  })

  it("applyToStage_PlayerHpCostLowersPlayerHealth", () => {
    const state: StageState = { ...midFight, playerHp: 800, playerHpMax: 1000 }

    expect(applyToStage(state, skill({ healthPointsCost: 10 })).playerHp).toBe(790)
  })

  it("applyToStage_HealSkillRaisesPlayerHealthUpToMax", () => {
    expect(applyToStage(midFight, skill({ heal: 30 })).playerHp).toBe(42)
    expect(applyToStage(midFight, skill({ heal: 500 })).playerHp).toBe(80)
    expect(applyToStage(midFight, skill())).toEqual({ ...midFight, playerMp: 3 })
  })

  it("applyToStage_DamagingSkillSetsMonsterHealth", () => {
    expect(
      applyToStage(midFight, skill({ damage: 50, opponentHealthPointsAfter: 10 })).monsterHp,
    ).toBe(10)
  })

  it("applyToStage_PotionRaisesPlayerHealthUpToMax", () => {
    const potion = (healthPoints: number): BattleEvent => ({
      type: "potion",
      itemId: "small-potion",
      name: "小藥水",
      healthPoints,
      manaPoints: 25,
      remaining: 8,
      atSeconds: 1,
    })
    expect(applyToStage(midFight, potion(50))).toEqual({ ...midFight, playerHp: 62, playerMp: 30 })
    expect(applyToStage(midFight, potion(800)).playerHp).toBe(80)
    expect(applyToStage({ ...midFight, playerMp: 1 }, potion(0)).playerMp).toBe(26)
  })
})

// 一次出手的各份
const part = (overrides: Partial<StrikePart>): StrikePart => ({
  kind: "Physical",
  hit: true,
  critical: false,
  resisted: false,
  damage: 0,
  trueDamage: 0,
  ...overrides,
  damageType: overrides.damageType ?? overrides.kind ?? "Physical",
})
const strike = (attacker: "Player" | "Monster", parts: StrikePart[]) =>
  attack({
    attacker,
    parts,
    damage: parts.reduce((total, each) => total + each.damage, 0),
  })
const line = (overrides: Partial<DamageLine>): DamageLine => ({
  kind: "Physical",
  damage: 0,
  critical: false,
  resisted: false,
  missed: false,
  ...overrides,
})

describe("damage lines", () => {
  // 規格「A mixed strike shows two numbers」：物理在上、魔法在下，各帶種類與暴擊
  it("AttackParts_BecomeDamageLines", () => {
    const mixed = strike("Player", [
      part({ damage: 20 }),
      part({ kind: "Magic", critical: true, damage: 90 }),
    ])

    expect(stageCuesFor(mixed)).toEqual([
      { type: "heroAttack", target: "monster", motion: "strike", damage: 110 },
      {
        type: "damage",
        delayMilliseconds: 225,
        target: "monster",
        lines: [line({ damage: 20 }), line({ kind: "Magic", damage: 90, critical: true })],
      },
    ])
  })

  // 規格 skill-strikes「One hit carries both parts」：攻擊技能兩面的一下（物理 90、魔法 60）在技能之後打出物理、魔法兩個數字
  it("TwoSidedSkillHit_ShowsTwoNumbers", () => {
    const twoSided = strike("Player", [part({ damage: 90 }), part({ kind: "Magic", damage: 60 })])

    expect(
      stageCuesForBatch([skill({ skillId: "two-sided-blade", skillName: "雙面斬" }), twoSided]),
    ).toContainEqual({
      type: "damage",
      delayMilliseconds: 225,
      target: "monster",
      lines: [line({ damage: 90 }), line({ kind: "Magic", damage: 60 })],
    })
  })

  // 規格 adventure-screen「A physical-judged strike dealt as true damage」：顏色照造成的類型，不照判定面
  it("TrueDamagePart_BecomesATrueLine", () => {
    const trueStrike = strike("Player", [part({ damageType: "True", damage: 300 })])

    expect(stageCuesFor(trueStrike)).toContainEqual({
      type: "damage",
      delayMilliseconds: 225,
      target: "monster",
      lines: [line({ kind: "True", damage: 300 })],
    })
  })

  // 規格 adventure-screen「A part with a true share shows two numbers」：每一份先原本的類型、下一行真實傷害；
  // 暴擊兩行都有，抵抗只標在第一行
  it("A part with a true share shows two numbers", () => {
    const split = strike("Player", [
      part({ damage: 130, trueDamage: 60, critical: true }),
      part({ kind: "Magic", damage: 80, trueDamage: 30, resisted: true }),
    ])

    expect(stageCuesFor(split)).toContainEqual(
      expect.objectContaining({
        type: "damage",
        lines: [
          line({ damage: 70, critical: true }),
          line({ kind: "True", damage: 60, critical: true }),
          line({ kind: "Magic", damage: 50, resisted: true }),
          line({ kind: "True", damage: 30 }),
        ],
      }),
    )
  })

  // 規格「Nothing but the true share」
  it("Nothing but the true share", () => {
    const only = strike("Player", [part({ damage: 100, trueDamage: 100 })])

    expect(stageCuesFor(only)).toContainEqual(
      expect.objectContaining({ type: "damage", lines: [line({ kind: "True", damage: 100 })] }),
    )
  })

  // 被抵抗的是過護甲的那一份；它沒剩下時，真實傷害的數字不標抵抗
  it("A resisted part with nothing but the true share has no resisted mark", () => {
    const only = strike("Player", [
      part({ kind: "Magic", damage: 50, trueDamage: 50, resisted: true }),
    ])

    expect(stageCuesFor(only)).toContainEqual(
      expect.objectContaining({ type: "damage", lines: [line({ kind: "True", damage: 50 })] }),
    )
  })

  // 物理沒中寫 MISS；全部沒中時目標不閃（出手沒有傷害）
  it("MissedPhysicalPart_BecomesAMissLine", () => {
    const missedThenMagic = strike("Player", [
      part({ hit: false }),
      part({ kind: "Magic", resisted: true, damage: 321 }),
    ])
    const missed = strike("Monster", [part({ hit: false })])

    expect(stageCuesFor(missedThenMagic)).toEqual([
      { type: "heroAttack", target: "monster", motion: "strike", damage: 321 },
      {
        type: "damage",
        delayMilliseconds: 225,
        target: "monster",
        lines: [line({ missed: true }), line({ kind: "Magic", damage: 321, resisted: true })],
      },
    ])
    expect(stageCuesFor(missed)).toEqual([
      { type: "monsterAttack", target: "hero", motion: "lunge", damage: null },
      { type: "damage", delayMilliseconds: 225, target: "hero", lines: [line({ missed: true })] },
    ])
  })

  // 規格 adventure-screen「Battle log lines for layered and critical damage over time」：暴擊的一跳照暴擊那樣顯示、用真實傷害的顏色，
  // 不演技能、不顯示層數
  it("CriticalTick_IsShownAsACriticalTrueDamageNumber", () => {
    const tick = skill({ lasting: true, trueDamage: true, damage: 60, critical: true, layers: 2 })

    expect(stageCuesFor(tick)).toEqual([
      {
        type: "damage",
        delayMilliseconds: 90,
        target: "monster",
        lines: [line({ kind: "True", damage: 60, critical: true })],
      },
    ])
  })

  // 持續傷害、削減目前 HP 是真實傷害，在對手頭上自己一行
  it("TrueDamage_IsItsOwnLine", () => {
    const poison = skill({ lasting: true, trueDamage: true, damage: 50 })
    const drain = skill({ caster: "Monster", trueDamage: true, damage: 70 })

    expect(stageCuesFor(poison)).toEqual([
      {
        type: "damage",
        delayMilliseconds: 90,
        target: "monster",
        lines: [line({ kind: "True", damage: 50 })],
      },
    ])
    // 怪物施展的技能另有技能名（見「Whose skills show a name」），這裡只看數字
    expect(stageCuesFor(drain).filter((cue) => cue.type !== "skill")).toEqual([
      {
        type: "damage",
        delayMilliseconds: 90,
        target: "hero",
        lines: [line({ kind: "True", damage: 70 })],
      },
    ])
  })
})

describe("stageCuesFor", () => {
  it("stageCuesFor_HeroAttack_LungesWithDamageOrMiss", () => {
    expect(stageCuesFor(attack({ damage: 74 }))).toEqual([
      { type: "heroAttack", target: "monster", motion: "strike", damage: 74 },
      { type: "damage", delayMilliseconds: 225, target: "monster", lines: [line({ damage: 74 })] },
    ])
    expect(stageCuesFor(attack({ hit: false, damage: 0 }))[0]).toEqual({
      type: "heroAttack",
      target: "monster",
      motion: "strike",
      damage: null,
    })
  })

  it("stageCuesFor_MonsterAttack_LungesAtTheHero", () => {
    expect(stageCuesFor(attack({ attacker: "Monster", damage: 12, critical: true }))).toEqual([
      { type: "monsterAttack", target: "hero", motion: "lunge", damage: 12 },
      {
        type: "damage",
        delayMilliseconds: 225,
        target: "hero",
        lines: [line({ damage: 12, critical: true })],
      },
    ])
    expect(stageCuesFor(attack({ attacker: "Monster", hit: false, damage: 0 }))[0]).toEqual({
      type: "monsterAttack",
      target: "hero",
      motion: "lunge",
      damage: null,
    })
  })

  // 規格 adventure-screen「The hero's motion by parts and job」；暈眩的出手只有暈眩牌（見下一個測試）
  it.each([
    [["Physical"], "Physical", "strike"],
    [["Physical"], "Magic", "strike"],
    [["Magic"], "Magic", "cast"],
    [["Magic"], "Physical", "cast"],
    [["Physical", "Magic"], "Physical", "strike"],
    [["Physical", "Magic"], "Magic", "cast"],
  ] as const)("主角打出 %j、偏 %s 時播 %s", (kinds, dominant, motion) => {
    const event = strike(
      "Player",
      kinds.map((kind) => part({ kind, damage: 5 })),
    )

    expect(cuesFor(event, dominant)[0]).toMatchObject({ type: "heroAttack", motion })
  })

  it("主角的物理出手沒中也播揮擊", () => {
    expect(stageCuesFor(strike("Player", [part({ hit: false })]))[0]).toMatchObject({
      motion: "strike",
    })
  })

  // 規格 adventure-screen「The monster's motion by parts」：不看主角偏哪一邊
  it.each([
    [["Physical"], "lunge"],
    [["Magic"], "cast"],
    [["Physical", "Magic"], "lunge"],
  ] as const)("怪物打出 %j 時播 %s", (kinds, motion) => {
    const event = strike(
      "Monster",
      kinds.map((kind) => part({ kind, damage: 5 })),
    )

    expect(cuesFor(event, "Magic")[0]).toMatchObject({ type: "monsterAttack", motion })
  })

  // 同上：招式的物理外觀有投射物，或第一種軌跡是 grasp 時留在原地
  it.each<[string, (look: PhysicalLook) => boolean]>([
    ["有投射物", ({ projectile }) => projectile !== undefined],
    ["第一種軌跡是 grasp", ({ trails }) => trails[0] === "grasp"],
  ])("怪物的物理招式%s時播 cast", (_, matches) => {
    const skillIds = Object.entries(skillEffectTable.attackSkills)
      .filter(([, { physical }]) => physical !== undefined && matches(physical))
      .map(([skillId]) => skillId)

    expect(skillIds).not.toHaveLength(0)
    for (const skillId of skillIds)
      expect(
        stageCuesFor({ ...(strike("Monster", [part({ damage: 5 })]) as AttackEvent), skillId })[0],
      ).toMatchObject({ type: "monsterAttack", motion: "cast" })
  })

  // 規格 adventure-screen「A stunned attacker shows the 暈眩 plate at its own place」
  it.each([
    ["Player", "Monster", "hero"],
    ["Monster", "Player", "monster"],
    ["Pet", "Monster", "pet"],
  ] as const)(
    "stageCuesFor_Stunned%sAttack_ShowsOnlyThePlateAtItsPlace",
    (attacker, target, place) => {
      expect(
        stageCuesFor(attack({ attacker, target, hit: false, damage: 0, stunned: true, parts: [] })),
      ).toEqual([{ type: "stunned", target: place }])
    },
  )

  // 規格 adventure-screen「Whose skills show a name」、monster-skills「Stage effects of a monster's cast」
  it.each([
    ["Player", false, false, ["hero"]],
    ["Monster", false, false, ["monster"]],
    ["Pet", false, false, []],
    ["Player", true, false, []],
    ["Monster", false, true, []],
  ] as const)(
    "%s 的技能（持續 %s、觸發 %s）寫在 %j 頭上",
    (caster, lasting, triggered, casters) => {
      const cues = stageCuesFor(skill({ caster, lasting, triggered }))

      expect(cues).toMatchObject(
        casters.map((each) => ({ type: "skill", caster: each, skillId: "burst", name: "爆氣" })),
      )
    },
  )

  // 規格 adventure-screen「Frames for a skill cast」
  it.each([
    ["Support", "Physical", "charge"],
    ["Support", "Magic", "charge"],
    ["Attack", "Physical", "charge"],
    ["Attack", "Magic", "cast"],
  ] as const)("主角的 %s 技能、偏 %s 時擺 %s 的姿勢", (role, dominant, motion) => {
    expect(cuesFor(skill({ role }), dominant)).toMatchObject([{ type: "skill", motion }])
  })

  it("怪物的技能一律擺施法的姿勢", () => {
    expect(stageCuesFor(skill({ caster: "Monster", role: "Support" }))).toMatchObject([
      { type: "skill", motion: "cast" },
    ])
  })

  // 規格 adventure-screen：觸發的事件不演施展技能，數字照樣出現
  it("stageCuesFor_TriggeredSkill_ShowsOnlyItsNumbers", () => {
    expect(stageCuesFor(skill({ triggered: true, trueDamage: true, damage: 40 }))).toEqual([
      {
        type: "damage",
        delayMilliseconds: 90,
        target: "monster",
        lines: [line({ kind: "True", damage: 40 })],
      },
    ])
  })

  // 規格 adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」：
  // 每回合回復、追擊、撐住都不演施展技能
  it("stageCuesFor_RestoreFollowUpAndEndure_PlayNoSkill", () => {
    expect(stageCuesFor(skill({ lasting: true, heal: 30 }))).toEqual([])
    expect(stageCuesFor(skill({ triggered: true, triggerKind: "FollowUp" }))).toEqual([])
    expect(stageCuesFor(skill({ triggered: true, triggerKind: "Endured" }))).toEqual([])
  })

  // 規格 adventure-screen「Battle presentation」的 Damage colours：反射一律跳白字，在出手的那一下落地時出現
  it.each([
    ["Monster", "Player", "hero"],
    ["Monster", "Pet", "pet"],
    ["Player", "Monster", "monster"],
  ] as const)("%s 反射給 %s：白字跳在 %s", (caster, opponent, target) => {
    for (const trueDamage of [false, true]) {
      const reflected = skill({
        caster,
        opponent,
        triggered: true,
        triggerKind: "Reflected",
        trueDamage,
        damage: 45,
      })

      expect(stageCuesFor(reflected)).toEqual([
        {
          type: "damage",
          delayMilliseconds: 225,
          target,
          lines: [line({ kind: "True", damage: 45 })],
        },
      ])
    }
  })

  // 規格 adventure-screen「Pet poses」的 Guard：寵物跳出來擋技能，數字在命中時跳出
  it("怪物技能直接打在寵物身上：命中時跳白字", () => {
    const blast = skill({ caster: "Monster", opponent: "Pet", trueDamage: true, damage: 30 })

    expect(stageCuesFor(blast)).toContainEqual({
      type: "damage",
      delayMilliseconds: 225,
      target: "pet",
      lines: [line({ kind: "True", damage: 30 })],
    })
  })

  // 規格 adventure-screen：低血回復照回復的方式顯示（加回施放者的 HP），不演施展技能
  it("stageCuesFor_Rescue_ShowsOnlyTheHeal", () => {
    const rescued = skill({ triggered: true, triggerKind: "Rescued", heal: 400 })

    expect(stageCuesFor(rescued)).toEqual([])
    expect(applyToStage({ ...midFight, playerHp: 200, playerHpMax: 1000 }, rescued)).toMatchObject({
      playerHp: 600,
    })
  })

  // 規格 adventure-screen「The delayed hit is written as a hit」：落下不演施展技能、不改 HP，之後的那一下照普通攻擊播
  it("stageCuesFor_Delayed_PlaysNoSkillAndTheHitPlaysAsANormalHit", () => {
    const delayed = skill({ triggered: true, triggerKind: "Delayed" })
    const hit = attack({ kind: "Magic", damage: 400, targetHealthPointsAfter: 1 })

    expect(stageCuesFor(delayed)).toEqual([])
    expect(applyToStage(midFight, delayed)).toMatchObject({ playerHp: 12, monsterHp: 5 })
    expect(stageCuesFor(hit)).toEqual(stageCuesFor(attack({ kind: "Magic", damage: 400 })))
  })

  // 規格 adventure-screen「Battle log shows damage taken from SP」：打在主角身上、改扣 SP 的一下讓狀態框的 SP 跟著扣，是 0 時不變；
  // 打在怪物身上的不動主角的 SP；舞台不顯示 SP 的數字
  it("applyToStage_AHitPartlyTakenFromThePlayersSkillPoints_LowersTheStatusBox", () => {
    const stage = { ...midFight, playerMp: 80, playerMpMax: 100 }

    expect(
      applyToStage(stage, attack({ attacker: "Monster", damage: 150, targetManaPointsLoss: 50 })),
    ).toMatchObject({ playerMp: 30 })
    expect(applyToStage(stage, attack({ attacker: "Monster", damage: 150 }))).toMatchObject({
      playerMp: 80,
    })
    expect(applyToStage(stage, attack({ damage: 60, targetManaPointsLoss: 40 }))).toMatchObject({
      playerMp: 80,
    })
    expect(
      stageCuesFor(attack({ attacker: "Monster", damage: 150, targetManaPointsLoss: 50 })),
    ).toEqual(stageCuesFor(attack({ attacker: "Monster", damage: 150 })))
  })

  // 同一條規格：對象是主角、帶 opponentManaPointsLoss 的技能事件都扣狀態框的 SP，最低 0
  it("applyToStage_ASkillTakingThePlayersSkillPoints_LowersTheStatusBoxNotBelowZero", () => {
    const lasting = skill({
      caster: "Monster",
      lasting: true,
      damage: 50,
      opponentHealthPointsAfter: 30,
      opponentManaPointsLoss: 50,
      opponent: "Player",
    })

    expect(applyToStage({ ...midFight, playerMp: 80, playerMpMax: 100 }, lasting)).toMatchObject({
      playerMp: 30,
    })
    expect(applyToStage({ ...midFight, playerMp: 20, playerMpMax: 100 }, lasting)).toMatchObject({
      playerMp: 0,
    })
  })

  // 規格 adventure-screen：施放時放大不顯示數字、不演施展技能，也不改 HP
  it("stageCuesFor_Amplified_ShowsNothing", () => {
    const amplified = skill({ triggered: true, triggerKind: "Amplified" })
    const stage = { ...midFight, playerHp: 200, playerHpMax: 1000 }

    expect(stageCuesFor(amplified)).toEqual([])
    expect(applyToStage(stage, amplified)).toMatchObject({
      playerHp: 200,
      monsterHp: stage.monsterHp,
    })
  })

  // 規格 adventure-screen：反射照持續傷害與回復的方式改 HP——對手剩下的 HP、施放者加回復；打到 0 之後照致命一擊一樣結束
  it("applyToStage_Reflection_ChangesBothSidesAndCanEndTheFight", () => {
    const reflected = applyToStage(
      { ...midFight, playerHp: 40, playerHpMax: 100 },
      skill({
        triggered: true,
        triggerKind: "Reflected",
        damage: 45,
        heal: 30,
        opponentHealthPointsAfter: 0,
      }),
    )

    expect(reflected).toMatchObject({ playerHp: 70, monsterHp: 0 })
    expect(
      applyToStage(reflected, { type: "defeat", loser: "Monster", atSeconds: 2 }).monsterDefeated,
    ).toBe(true)
  })

  // 規格 adventure-screen：斬殺照持續傷害的方式顯示數字、不演施展技能；打到 0 之後照致命一擊一樣結束
  it("stageCuesFor_Execution_ShowsOnlyItsDamageAndCanEndTheFight", () => {
    const executed = skill({
      triggered: true,
      triggerKind: "Executed",
      trueDamage: true,
      damage: 140,
      opponentHealthPointsAfter: 0,
    })

    expect(stageCuesFor(executed)).toEqual([
      {
        type: "damage",
        delayMilliseconds: 90,
        target: "monster",
        lines: [line({ kind: "True", damage: 140 })],
      },
    ])
    const after = applyToStage(midFight, executed)
    expect(after).toMatchObject({ monsterHp: 0 })
    expect(
      applyToStage(after, { type: "defeat", loser: "Monster", atSeconds: 2 }).monsterDefeated,
    ).toBe(true)
  })

  it("stageCuesFor_LevelUpEscapeAndTimeout", () => {
    const levelUp: BattleEvent = {
      type: "levelUp",
      newLevel: 2,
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
      atSeconds: 2,
    }

    expect(stageCuesFor(levelUp)).toEqual([{ type: "levelUp" }])
    expect(stageCuesFor({ type: "escape", atSeconds: 1 })).toEqual([{ type: "escape" }])
    expect(stageCuesFor({ type: "timeout", rounds: 50, damageDealt: 3, atSeconds: 9 })).toEqual([
      { type: "timeout" },
    ])
  })

  it("stageCuesFor_PotionAndPet", () => {
    const potion: BattleEvent = {
      type: "potion",
      itemId: "small-potion",
      name: "小藥水",
      healthPoints: 50,
      manaPoints: 0,
      remaining: 8,
      atSeconds: 1,
    }

    expect(stageCuesFor(potion)).toEqual([{ type: "potion", healthPoints: 50, manaPoints: 0 }])
    // 寵物打怪物：怪物頭上的數字照各份上色，跟主角出手一樣
    expect(stageCuesFor(attack({ attacker: "Pet", target: "Monster", damage: 20 }))).toEqual([
      { type: "petAttack", target: "monster", motion: "strike", damage: 20 },
      { type: "damage", delayMilliseconds: 225, target: "monster", lines: [line({ damage: 20 })] },
    ])
    // 怪物打寵物：數字浮在寵物位置
    expect(stageCuesFor(attack({ attacker: "Monster", target: "Pet", damage: 40 }))).toEqual([
      { type: "monsterAttack", target: "pet", motion: "lunge", damage: 40 },
      { type: "damage", delayMilliseconds: 225, target: "pet", lines: [line({ damage: 40 })] },
    ])
    // 寵物身上的持續傷害是白字；寵物自己回的 HP 是綠字
    expect(
      stageCuesFor(
        skill({
          caster: "Monster",
          lasting: true,
          trueDamage: true,
          damage: 25,
          opponent: "Pet",
          opponentHealthPointsAfter: 163,
        }),
      ),
    ).toEqual([
      {
        type: "damage",
        delayMilliseconds: 90,
        target: "pet",
        lines: [line({ kind: "True", damage: 25 })],
      },
    ])
    expect(stageCuesFor(skill({ caster: "Pet", heal: 30 }))).toEqual([
      { type: "petHeal", healthPoints: 30 },
    ])
    // 登場、不動、倒下看 StageState
    expect(stageCuesFor(petEnter)).toEqual([])
    expect(stageCuesFor(petIdle())).toEqual([])
    expect(stageCuesFor(petDefeat)).toEqual([])
  })

  it("stageCuesFor_RewardDrops_FloatEachKeptItemInOrder", () => {
    const reward: BattleEvent = {
      type: "reward",
      experience: 5,
      money: 3,
      drops: [
        { itemId: "item-1", name: "鐵礦石", quantity: 1, discarded: false },
        { itemId: "item-3", name: "香菇", quantity: 1, discarded: true },
        { itemId: "item-2", name: "毒蜂的針", quantity: 1, discarded: false },
      ],
      atSeconds: 2,
    }

    expect(stageCuesFor(reward)).toEqual([
      { type: "drop", name: "鐵礦石", quantity: 1, delayMilliseconds: 0 },
      {
        type: "drop",
        name: "毒蜂的針",
        quantity: 1,
        delayMilliseconds: DropFloatIntervalMilliseconds,
      },
    ])
  })

  // 同一種道具一筆被丟掉、一筆留下：只算留下的那筆，不帶數量
  it("stageCuesFor_RewardDrops_LeaveTheDiscardedOneOutOfTheQuantity", () => {
    const reward: BattleEvent = {
      type: "reward",
      experience: 5,
      money: 3,
      drops: [
        { itemId: "item-1", name: "鐵礦石", quantity: 1, discarded: true },
        { itemId: "item-1", name: "鐵礦石", quantity: 1, discarded: false },
      ],
      atSeconds: 2,
    }

    const cues = stageCuesFor(reward)

    expect(cues).toEqual([{ type: "drop", name: "鐵礦石", quantity: 1, delayMilliseconds: 0 }])
    expect(cues.map((cue) => (cue.type === "drop" ? dropLabel(cue) : null))).toEqual(["鐵礦石"])
  })

  // 規格 Many rewards played in one frame：同一幀兩場共 9 種掉落，整批一筆接一筆，各差一個間隔、不帶位置
  it("stageCuesForBatch_ManyDrops_FollowOneAnotherAnIntervalApart", () => {
    const rewardWith = (names: string[]): BattleEvent => ({
      type: "reward",
      experience: 5,
      money: 3,
      drops: names.map((name) => ({ itemId: `item-${name}`, name, quantity: 1, discarded: false })),
      atSeconds: 2,
    })

    const cues = stageCuesForBatch([
      rewardWith(["一", "二", "三", "四"]),
      rewardWith(["五", "六", "七", "八", "九"]),
    ])

    expect(cues).toEqual(
      ["一", "二", "三", "四", "五", "六", "七", "八", "九"].map((name, index) => ({
        type: "drop",
        name,
        quantity: 1,
        delayMilliseconds: index * DropFloatIntervalMilliseconds,
      })),
    )
  })

  // 規格 The same item dropped twice
  it("stageCuesFor_RewardDrops_GroupTheSameItemAndSumTheQuantity", () => {
    const drop = (itemId: string, name: string) => ({ itemId, name, quantity: 1, discarded: false })
    const reward: BattleEvent = {
      type: "reward",
      experience: 5,
      money: 3,
      drops: [drop("item-1", "鐵礦石"), drop("item-1", "鐵礦石"), drop("item-2", "毒蜂的針")],
      atSeconds: 2,
    }

    expect(stageCuesFor(reward)).toEqual([
      { type: "drop", name: "鐵礦石", quantity: 2, delayMilliseconds: 0 },
      {
        type: "drop",
        name: "毒蜂的針",
        quantity: 1,
        delayMilliseconds: DropFloatIntervalMilliseconds,
      },
    ])
  })

  it("dropLabel_ShowsTheQuantityOnlyAboveOne", () => {
    expect(dropLabel({ name: "鐵礦石", quantity: 2 })).toBe("鐵礦石 ×2")
    expect(dropLabel({ name: "鐵礦石", quantity: 1 })).toBe("鐵礦石")
  })

  it("stageCuesFor_MissionProgress_ShowsNothingOnTheStage", () => {
    const mission = (overrides: Partial<MissionProgressEvent>): BattleEvent => ({
      type: "mission",
      missionId: "mission-1",
      title: "草原清掃",
      monsterId: "monster-1",
      monsterName: "史萊姆",
      progress: 10,
      required: 10,
      requiresDelivery: false,
      completed: true,
      skillTooLow: false,
      atSeconds: 2,
      ...overrides,
    })
    expect(stageCuesFor(mission({}))).toEqual([])
    expect(stageCuesFor(mission({ missionId: "liberation:central" }))).toEqual([])
    expect(stageCuesFor(mission({ completed: false }))).toEqual([])
  })
})

// 規格 adventure-screen「Seals show the cooldown of their skill」
describe("skill cooldowns", () => {
  const cooldown = (slot: number, remainingRounds: number, totalRounds: number): SkillCooldown => ({
    slot,
    skillId: `skill-${slot}`,
    remainingRounds,
    totalRounds,
  })
  const roundWith = (...skillCooldowns: SkillCooldown[]): BattleEvent => ({
    type: "round",
    atSeconds: 1,
    round: 2,
    skillCooldowns,
  })
  const play = (events: BattleEvent[], from = midFight) => events.reduce(applyToStage, from)

  test("A cast puts its seal on cooldown", () => {
    const cooling = play([skill({ slot: 2, skillId: "skill-2", cooldownRounds: 3 })])

    expect(cooling.skillCooldowns).toEqual([cooldown(2, 3, 3)])
    // 沒有冷卻的技能、怪物的技能與觸發的效果都不動
    const others = [
      skill({ slot: 1, skillId: "skill-1", cooldownRounds: 0 }),
      skill({ caster: "Monster" }),
      skill({ triggered: true }),
    ]
    expect(play(others, cooling).skillCooldowns).toEqual(cooling.skillCooldowns)
  })

  test("Round events drive the numbers", () => {
    const cast = play([skill({ slot: 2, skillId: "skill-2", cooldownRounds: 3 })])
    const rounds = [
      roundWith(cooldown(2, 3, 3)),
      roundWith(cooldown(2, 2, 3)),
      roundWith(cooldown(2, 1, 3)),
      roundWith(),
      roundWith(),
    ]
    const seen = rounds.map((_, index) => play(rounds.slice(0, index + 1), cast))

    expect(seen.map((state) => state.skillCooldowns[0]?.remainingRounds ?? null)).toEqual([
      3,
      2,
      1,
      null,
      null,
    ])
    // 冷卻剛結束的那一回合閃一次，下一回合就沒有
    expect(seen.map((state) => state.readySeals)).toEqual([
      [],
      [],
      [],
      [{ slot: 2, skillId: "skill-2" }],
      [],
    ])
  })

  test("A round event replaces what a cast showed", () => {
    const cast = play([skill({ slot: 1, skillId: "skill-1", cooldownRounds: 6 })])

    expect(play([roundWith(cooldown(1, 3, 6))], cast).skillCooldowns).toEqual([cooldown(1, 3, 6)])
  })

  const reduced = (...cooldownReductions: CooldownReduction[]) =>
    skill({ triggered: true, cooldownReductions })

  test("A reduction shows at once", () => {
    const before = play([skill({ slot: 1, skillId: "skill-1", cooldownRounds: 4 })])
    const after = play([reduced({ slot: 1, skillId: "skill-1", rounds: 1 })], before)

    expect(after).toMatchObject({ skillCooldowns: [cooldown(1, 3, 4)], readySeals: [] })
    expect(play([roundWith(cooldown(1, 2, 4))], after).skillCooldowns).toEqual([cooldown(1, 2, 4)])
  })

  test("A reduction ends the cooldown", () => {
    const before = play([roundWith(cooldown(1, 1, 4), cooldown(2, 3, 3))])
    const after = play([reduced({ slot: 1, skillId: "skill-1", rounds: 1 })], before)

    expect(after).toMatchObject({
      skillCooldowns: [cooldown(2, 3, 3)],
      readySeals: [{ slot: 1, skillId: "skill-1" }],
    })
    expect(play([roundWith(cooldown(2, 2, 3))], after).readySeals).toEqual([])
  })

  // 列到的那一格沒有顯示冷卻時不動、也不閃
  test("A reduction leaves a seal without a cooldown", () => {
    const state = play([reduced({ slot: 1, skillId: "skill-1", rounds: 1 })])

    expect(state).toMatchObject({ skillCooldowns: [], readySeals: [] })
  })

  // 冷卻結束的那一回合又發動：直接進冷卻，不閃
  test("A cast right after the cooldown ends shows the cooldown", () => {
    const state = play([
      roundWith(cooldown(2, 1, 3)),
      roundWith(),
      skill({ slot: 2, skillId: "skill-2", cooldownRounds: 3 }),
    ])

    expect(state).toMatchObject({
      skillCooldowns: [cooldown(2, 3, 3)],
      readySeals: [],
    })
  })

  test.each<[string, BattleEvent]>([
    ["the monster falls", { type: "defeat", atSeconds: 2, loser: "Monster" }],
    ["the hero falls", { type: "defeat", atSeconds: 2, loser: "Player" }],
    ["an escape", { type: "escape", atSeconds: 2 }],
    ["a timeout", { type: "timeout", atSeconds: 2, rounds: 50, damageDealt: 30 }],
    ["the next encounter", encounter],
  ])("Cooldowns are cleared between battles: %s", (_, event) => {
    // 欄位 1、2 還在冷卻，欄位 3 的冷卻剛結束
    const cooling = play([
      roundWith(cooldown(1, 4, 5), cooldown(2, 2, 3), cooldown(3, 1, 2)),
      roundWith(cooldown(1, 3, 5), cooldown(2, 1, 3)),
    ])

    expect(applyToStage(cooling, event)).toMatchObject({
      skillCooldowns: [],
      readySeals: [],
    })
  })

  test("Events without cooldown data", () => {
    const state = play([round(1), skill(), round(2), skill(), round(3)])

    expect(state).toMatchObject({ skillCooldowns: [], readySeals: [] })
  })

  test.each([
    [3, 3, 0],
    [1, 4, 0.75],
    [5, 4, 0],
  ])("the passed share of %i out of %i is %f", (remaining, total, share) => {
    expect(cooldownPassed(cooldown(1, remaining, total))).toBe(share)
  })
})
