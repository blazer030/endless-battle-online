import { describe, expect, it } from "vitest"
import {
  applyToStage,
  dropLabel,
  initialStageState,
  restPlate,
  stageAfterMove,
  stageCuesFor,
  stageCuesForBatch,
} from "./stageModel"
import { DropFloatIntervalMilliseconds } from "../motion/timings"
import type { DamageLine, StageState } from "./stageModel"
import type {
  AttackEvent,
  BattleEvent,
  EncounterEvent,
  MissionProgressEvent,
  PetAttackEvent,
  PetGuardEvent,
  RestEvent,
  SkillEvent,
  StrikePart,
} from "./battleEvents"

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
  petGuard: null,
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
    parts: [{ kind, damageType: kind, hit, critical, resisted: false, damage: hit ? damage : 0 }],
    damage,
    elementMultiplier: 1,
    targetHealthPointsAfter: 70,
    stunned: false,
    atSeconds: 1,
    ...overrides,
  }
}

const skill = (overrides: Partial<SkillEvent> = {}): BattleEvent => ({
  type: "skill",
  caster: "Player",
  skillId: "burst",
  skillName: "爆氣",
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
  petGuard: 10,
})

const petGuard = (overrides: Partial<PetGuardEvent> = {}): BattleEvent => ({
  type: "petGuard",
  petName: "小狼",
  damage: 12,
  guardAfter: 30,
  retired: false,
  atSeconds: 1,
  ...overrides,
})

const petAttack = (overrides: Partial<PetAttackEvent> = {}): BattleEvent => ({
  type: "petAttack",
  petName: "小狼",
  kind: "Physical",
  hit: true,
  critical: false,
  damage: 20,
  targetHealthPointsAfter: 60,
  atSeconds: 1,
  ...overrides,
})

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

  it("applyToStage_Encounter_BringsNameLevelManaAndPetGuard", () => {
    const met = applyToStage(midFight, { ...withPet(encounter), monsterLevel: 2, petGuard: 42 })

    expect(met).toMatchObject({
      monsterName: "雪精",
      monsterLevel: 2,
      playerMp: 10,
      playerMpMax: 20,
      petGuard: 42,
      petGuardMax: 42,
    })
  })

  it("applyToStage_EncounterWithPet_ShowsPet", () => {
    expect(applyToStage(midFight, withPet(encounter))).toMatchObject({
      petName: "小狼",
      petMonsterId: "wolf",
      petActive: true,
    })
  })

  it("applyToStage_PetGuard_KeepsPlayerHealthAndRetiresPetWhenBroken", () => {
    const started = applyToStage(initialStageState, withPet(encounter))
    const guarded = applyToStage(started, petGuard())
    expect(guarded.playerHp).toBe(150)
    expect(guarded.petActive).toBe(true)
    expect(applyToStage(started, petGuard({ retired: true })).petActive).toBe(false)
  })

  it("applyToStage_PetGuard_SetsGuardToGuardAfter", () => {
    const started = applyToStage(initialStageState, { ...withPet(encounter), petGuard: 42 })

    expect(applyToStage(started, petGuard({ damage: 12, guardAfter: 30 }))).toMatchObject({
      petGuard: 30,
      petGuardMax: 42,
    })
  })

  it("applyToStage_PetAttack_SetsMonsterHealth", () => {
    const started = applyToStage(initialStageState, withPet(encounter))
    expect(applyToStage(started, petAttack()).monsterHp).toBe(60)
  })

  it("applyToStage_Capture_LeavesStateUnchanged", () => {
    const capture: BattleEvent = {
      type: "capture",
      itemName: "捕捉網",
      itemBroken: false,
      capturedMonsterId: "wolf",
      capturedMonsterName: "野狼",
      remaining: 2,
      atSeconds: 2,
    }
    expect(applyToStage(midFight, capture)).toBe(midFight)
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
  it("a wait restored after a move keeps its plate and the seconds left", () => {
    const fallen = stageAfterMove(rest({ defeated: true, waitSeconds: 20 }), 12)
    expect(fallen).toMatchObject({ monsterId: null, playerDown: true, nextFight: null })
    expect(fallen.rest).toEqual({ defeated: true, seconds: 12, payment: null })

    const waiting = stageAfterMove({ type: "interval", atSeconds: 2, waitSeconds: 5 }, 3)
    expect(waiting).toMatchObject({ rest: null, nextFight: { seconds: 3 }, playerDown: false })

    expect(stageAfterMove(null, 4).nextFight).toEqual({ seconds: 4 })
    expect(stageAfterMove(null, 2.3).nextFight).toEqual({ seconds: 3 })
    expect(stageAfterMove(rest(), 0)).toEqual(initialStageState)
  })

  it("applyToStage_RestAfterDefeat_ShowsTheDownPlateAndNoMonster", () => {
    const down = applyToStage(midFight, { type: "defeat", loser: "Player", atSeconds: 2 })
    const rested = applyToStage(down, rest({ waitSeconds: 15, defeated: true }))

    expect(rested).toMatchObject({ monsterId: null, playerDown: true })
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

  // 逃跑後住宿：主角回來站著休息；倒下後的住宿仍躺著
  it("applyToStage_RestAfterEscape_BringsTheHeroBackStanding", () => {
    const escaped = applyToStage(midFight, { type: "escape", atSeconds: 2 })

    const rested = applyToStage(escaped, rest({ cost: 120 }))

    expect(rested).toMatchObject({ playerEscaped: false, playerDown: false })
    expect(rested.rest?.defeated).toBe(false)
  })

  it("an interval shows the next-fight wait until the next encounter, npc or rest", () => {
    const beaten = applyToStage(midFight, { type: "defeat", loser: "Monster", atSeconds: 2 })
    const waiting = applyToStage(beaten, { type: "interval", waitSeconds: 5, atSeconds: 2.5 })
    const npc: BattleEvent = {
      type: "npc",
      monsterId: "npc-1",
      name: "旅行商人",
      message: null,
      atSeconds: 7,
    }

    expect(waiting).toMatchObject({ nextFight: { seconds: 5 }, monsterDefeated: true })
    expect(applyToStage(waiting, encounter).nextFight).toBeNull()
    expect(applyToStage(waiting, npc).nextFight).toBeNull()
    expect(applyToStage(waiting, rest()).nextFight).toBeNull()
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
      { type: "round", round: 2, atSeconds: 1 },
      { type: "timeout", rounds: 100, damageDealt: 3, atSeconds: 80 },
    ]
    for (const event of events) expect(applyToStage(midFight, event)).toBe(midFight)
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
      { type: "heroAttack", damage: 110 },
      {
        type: "damage",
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
      target: "monster",
      lines: [line({ damage: 90 }), line({ kind: "Magic", damage: 60 })],
    })
  })

  // 規格 adventure-screen「A physical-judged strike dealt as true damage」：顏色照造成的類型，不照判定面
  it("TrueDamagePart_BecomesATrueLine", () => {
    const trueStrike = strike("Player", [part({ damageType: "True", damage: 300 })])

    expect(stageCuesFor(trueStrike)).toContainEqual({
      type: "damage",
      target: "monster",
      lines: [line({ kind: "True", damage: 300 })],
    })
  })

  // 物理沒中寫 MISS；全部沒中時目標不閃（出手沒有傷害）
  it("MissedPhysicalPart_BecomesAMissLine", () => {
    const missedThenMagic = strike("Player", [
      part({ hit: false }),
      part({ kind: "Magic", resisted: true, damage: 321 }),
    ])
    const missed = strike("Monster", [part({ hit: false })])

    expect(stageCuesFor(missedThenMagic)).toEqual([
      { type: "heroAttack", damage: 321 },
      {
        type: "damage",
        target: "monster",
        lines: [line({ missed: true }), line({ kind: "Magic", damage: 321, resisted: true })],
      },
    ])
    expect(stageCuesFor(missed)).toEqual([
      { type: "monsterAttack", damage: null },
      { type: "damage", target: "hero", lines: [line({ missed: true })] },
    ])
  })

  // 持續傷害、削減目前 HP 是真實傷害，在對手頭上自己一行
  it("TrueDamage_IsItsOwnLine", () => {
    const poison = skill({ lasting: true, trueDamage: true, damage: 50 })
    const drain = skill({ caster: "Monster", trueDamage: true, damage: 70 })

    expect(stageCuesFor(poison)).toEqual([
      { type: "damage", target: "monster", lines: [line({ kind: "True", damage: 50 })] },
    ])
    expect(stageCuesFor(drain)).toEqual([
      { type: "damage", target: "hero", lines: [line({ kind: "True", damage: 70 })] },
    ])
  })
})

describe("stageCuesFor", () => {
  it("stageCuesFor_HeroAttack_LungesWithDamageOrMiss", () => {
    expect(stageCuesFor(attack({ damage: 74 }))).toEqual([
      { type: "heroAttack", damage: 74 },
      { type: "damage", target: "monster", lines: [line({ damage: 74 })] },
    ])
    expect(stageCuesFor(attack({ hit: false, damage: 0 }))[0]).toEqual({
      type: "heroAttack",
      damage: null,
    })
  })

  it("stageCuesFor_MonsterAttack_LungesAtTheHeroAndStunsShowNothing", () => {
    expect(stageCuesFor(attack({ attacker: "Monster", damage: 12, critical: true }))).toEqual([
      { type: "monsterAttack", damage: 12 },
      { type: "damage", target: "hero", lines: [line({ damage: 12, critical: true })] },
    ])
    expect(stageCuesFor(attack({ attacker: "Monster", hit: false, damage: 0 }))[0]).toEqual({
      type: "monsterAttack",
      damage: null,
    })
    expect(stageCuesFor(attack({ hit: false, damage: 0, stunned: true }))).toEqual([])
  })

  it("stageCuesFor_HeroSkill_ShowsThePlateOnlyWhenCast", () => {
    expect(stageCuesFor(skill())).toEqual([{ type: "skill", skillId: "burst", name: "爆氣" }])
    expect(stageCuesFor(skill({ lasting: true, damage: 5 }))).toEqual([])
    expect(stageCuesFor(skill({ caster: "Monster" }))).toEqual([])
  })

  // 規格 adventure-screen：觸發的事件不演施展技能，數字照樣出現
  it("stageCuesFor_TriggeredSkill_ShowsOnlyItsNumbers", () => {
    expect(stageCuesFor(skill({ triggered: true, trueDamage: true, damage: 40 }))).toEqual([
      { type: "damage", target: "monster", lines: [line({ kind: "True", damage: 40 })] },
    ])
  })

  // 規格 adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」：
  // 每回合回復、追擊、撐住都不演施展技能
  it("stageCuesFor_RestoreFollowUpAndEndure_PlayNoSkill", () => {
    expect(stageCuesFor(skill({ lasting: true, heal: 30 }))).toEqual([])
    expect(stageCuesFor(skill({ triggered: true, triggerKind: "FollowUp" }))).toEqual([])
    expect(stageCuesFor(skill({ triggered: true, triggerKind: "Endured" }))).toEqual([])
    expect(stageCuesFor(skill({ triggered: true, triggerKind: "Reflected", damage: 45 }))).toEqual(
      [],
    )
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
      { type: "damage", target: "monster", lines: [line({ kind: "True", damage: 140 })] },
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
    expect(stageCuesFor(petGuard({ damage: 12 }))).toEqual([
      { type: "petGuard", blocked: 12, retired: false },
    ])
    expect(stageCuesFor(petGuard({ damage: 12, retired: true }))).toEqual([
      { type: "petGuard", blocked: 12, retired: true },
    ])
    expect(stageCuesFor(petAttack({ damage: 20 }))).toEqual([
      { type: "petAttack", damage: 20 },
      { type: "damage", target: "monster", lines: [line({ damage: 20 })] },
    ])
    expect(stageCuesFor(petAttack({ kind: "Magic", damage: 20 }))[1]).toMatchObject({
      lines: [{ kind: "Magic" }],
    })
    expect(stageCuesFor(petAttack({ hit: false, damage: 0 }))).toEqual([
      { type: "petAttack", damage: null },
    ])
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

  it("stageCuesFor_MissionAchievedAndCapture_ShowRibbons", () => {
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
    const capture: BattleEvent = {
      type: "capture",
      itemName: "捕獸網",
      itemBroken: false,
      capturedMonsterId: "monster-9",
      capturedMonsterName: "飛兔",
      remaining: 1,
      atSeconds: 3,
    }

    expect(stageCuesFor(mission({}))).toEqual([
      { type: "ribbon", title: "任務達成", detail: "草原清掃" },
    ])
    expect(stageCuesFor(mission({ requiresDelivery: true }))).toEqual([])
    expect(stageCuesFor(mission({ skillTooLow: true }))).toEqual([])
    expect(stageCuesFor(mission({ completed: false }))).toEqual([])
    expect(stageCuesFor(capture)).toEqual([{ type: "ribbon", title: "捕捉成功", detail: "飛兔" }])
    expect(
      stageCuesFor({ ...capture, capturedMonsterId: null, capturedMonsterName: null }),
    ).toEqual([])
  })
})
