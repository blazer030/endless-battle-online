import { describe, expect, it } from "vitest"
import {
  applyToStage,
  initialStageState,
  restPlate,
  stageCuesFor,
  stageEffectsFor,
} from "./stageModel"
import type { StageState } from "./stageModel"
import type {
  AttackEvent,
  BattleEvent,
  CaptureEvent,
  EncounterEvent,
  MissionProgressEvent,
  PetAttackEvent,
  PetGuardEvent,
  RestEvent,
  SkillEvent,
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

const attack = (overrides: Partial<AttackEvent> = {}): BattleEvent => ({
  type: "attack",
  attacker: "Player",
  kind: "Physical",
  hit: true,
  critical: false,
  damage: 30,
  elementMultiplier: 1,
  targetHealthPointsAfter: 70,
  stunned: false,
  atSeconds: 1,
  ...overrides,
})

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

  it("stageEffectsFor_PetGuard_ShowsDamageOnPetAndRetiresWhenBroken", () => {
    expect(stageEffectsFor(petGuard())).toEqual([
      { type: "damageNumber", side: "pet", value: 12, critical: false },
      { type: "hitShake", side: "pet" },
    ])
    expect(stageEffectsFor(petGuard({ retired: true }))).toEqual([
      { type: "damageNumber", side: "pet", value: 12, critical: false },
      { type: "hitShake", side: "pet" },
      { type: "petRetire" },
    ])
  })

  it("stageEffectsFor_PetAttack_HitsOrMissesMonster", () => {
    expect(stageEffectsFor(petAttack({ critical: true }))).toEqual([
      { type: "damageNumber", side: "monster", value: 20, critical: true },
      { type: "hitShake", side: "monster" },
    ])
    expect(stageEffectsFor(petAttack({ hit: false }))).toEqual([{ type: "miss", side: "monster" }])
  })

  it("stageEffectsFor_CaptureSuccess_ShowsGoldPlate", () => {
    const capture = (overrides: Partial<CaptureEvent>): BattleEvent => ({
      type: "capture",
      itemName: "捕捉網",
      itemBroken: false,
      capturedMonsterId: "wolf",
      capturedMonsterName: "野狼",
      remaining: 2,
      atSeconds: 2,
      ...overrides,
    })
    expect(stageEffectsFor(capture({}))).toEqual([
      { type: "plate", text: "捕捉成功", tone: "gold" },
    ])
    expect(
      stageEffectsFor(
        capture({ capturedMonsterId: null, capturedMonsterName: null, itemBroken: true }),
      ),
    ).toEqual([])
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

  const rest = (overrides: Partial<RestEvent> = {}): BattleEvent => ({
    type: "rest",
    cost: 0,
    experiencePenalty: false,
    waitSeconds: 15,
    atSeconds: 3,
    ...overrides,
  })

  it("applyToStage_RestAfterDefeat_ShowsTheDownPlateAndNoMonster", () => {
    const down = applyToStage(midFight, { type: "defeat", loser: "Player", atSeconds: 2 })
    const rested = applyToStage(down, rest({ waitSeconds: 15 }))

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

  it("applyToStage_LevelUp_FillsHealthAndMana", () => {
    const levelUp: BattleEvent = {
      type: "levelUp",
      newLevel: 2,
      growth: {
        strength: 1,
        intelligence: 0,
        life: 0,
        vitality: 0,
        agility: 0,
        charisma: 0,
        faith: 0,
      },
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

  it("stageEffectsFor_Potion_FlashesPlayerGreen", () => {
    const potion: BattleEvent = {
      type: "potion",
      itemId: "small-potion",
      name: "小藥水",
      healthPoints: 50,
      manaPoints: 25,
      remaining: 8,
      atSeconds: 1,
    }
    expect(stageEffectsFor(potion)).toEqual([{ type: "potionFlash" }])
  })

  it("stageEffectsFor_RewardDrops_FloatEachAcceptedItemName", () => {
    const reward: BattleEvent = {
      type: "reward",
      experience: 5,
      money: 3,
      jobExperience: 1,
      drops: [
        { itemId: "iron-ore", name: "鐵礦石", quantity: 2, discarded: false },
        { itemId: "beast-hide", name: "野獸毛皮", quantity: 1, discarded: true },
        { itemId: "magic-dust", name: "魔法粉塵", quantity: 1, discarded: false },
      ],
      atSeconds: 2,
    }
    expect(stageEffectsFor(reward)).toEqual([
      { type: "dropFloat", text: "鐵礦石" },
      { type: "dropFloat", text: "魔法粉塵" },
    ])
    expect(stageEffectsFor({ ...reward, drops: [] })).toEqual([])
  })

  it("stageEffectsFor_PlayerSkill_FlashesCyanWithSkillPlate", () => {
    expect(stageEffectsFor(skill())).toEqual([
      { type: "skillFlash" },
      { type: "plate", text: "爆氣", tone: "cyan" },
    ])
  })

  it("stageEffectsFor_LastingSkillDamage_HasNoCastEffects", () => {
    expect(
      stageEffectsFor(skill({ damage: 50, opponentHealthPointsAfter: 10, lasting: true })),
    ).toEqual([])
  })

  it("stageEffectsFor_StunnedMonster_ShowsMutedPlateOverMonster", () => {
    const stunned = attack({ attacker: "Monster", hit: false, damage: 0, stunned: true })
    expect(stageEffectsFor(stunned)).toEqual([
      { type: "plate", text: "暈眩", tone: "muted", over: "monster" },
    ])
  })

  it("stageEffectsFor_PlayerPhysicalHit_SlashesMonster", () => {
    expect(stageEffectsFor(attack())).toEqual([
      { type: "slash" },
      { type: "damageNumber", side: "monster", value: 30, critical: false },
      { type: "hitShake", side: "monster" },
    ])
  })

  it("stageEffectsFor_PlayerMagicHit_UsesBeamInsteadOfSlash", () => {
    expect(stageEffectsFor(attack({ kind: "Magic" }))).toEqual([
      { type: "beam" },
      { type: "damageNumber", side: "monster", value: 30, critical: false },
      { type: "hitShake", side: "monster" },
    ])
  })

  it("stageEffectsFor_PlayerCritical_ShowsNoPlate", () => {
    expect(stageEffectsFor(attack({ critical: true, damage: 500 }))).toEqual([
      { type: "slash" },
      { type: "damageNumber", side: "monster", value: 500, critical: true },
      { type: "hitShake", side: "monster" },
    ])
  })

  it("stageEffectsFor_MonsterCritical_ShowsNoPlate", () => {
    expect(stageEffectsFor(attack({ attacker: "Monster", critical: true, damage: 45 }))).toEqual([
      { type: "damageNumber", side: "player", value: 45, critical: true },
      { type: "hitShake", side: "player" },
    ])
  })

  it("stageEffectsFor_PlayerMiss_ShowsMissOverMonster", () => {
    expect(stageEffectsFor(attack({ hit: false, damage: 0 }))).toEqual([
      { type: "slash" },
      { type: "miss", side: "monster" },
    ])
  })

  it("stageEffectsFor_MonsterAttack_ShakesPlayer", () => {
    expect(stageEffectsFor(attack({ attacker: "Monster" }))).toEqual([
      { type: "damageNumber", side: "player", value: 30, critical: false },
      { type: "hitShake", side: "player" },
    ])
  })

  it("stageEffectsFor_MonsterMiss_ShowsMissOverPlayer", () => {
    expect(stageEffectsFor(attack({ attacker: "Monster", hit: false, damage: 0 }))).toEqual([
      { type: "miss", side: "player" },
    ])
  })

  it("stageEffectsFor_MonsterDefeat_PlaysImpactBurst", () => {
    expect(stageEffectsFor({ type: "defeat", loser: "Monster", atSeconds: 2 })).toEqual([
      { type: "impactBurst" },
    ])
  })

  it("stageEffectsFor_Escape_FadesTheMonster", () => {
    expect(stageEffectsFor({ type: "escape", atSeconds: 0.8 })).toEqual([{ type: "monsterFade" }])
  })

  it("stageEffectsFor_Timeout_StepsBackWithMutedPlate", () => {
    expect(
      stageEffectsFor({ type: "timeout", rounds: 100, damageDealt: 3, atSeconds: 80 }),
    ).toEqual([{ type: "standOff" }, { type: "plate", text: "膠著", tone: "muted" }])
  })

  it("stageEffectsFor_LevelUp_FlashesPlayerWithPlate", () => {
    const levelUp: BattleEvent = {
      type: "levelUp",
      newLevel: 2,
      growth: {
        strength: 1,
        intelligence: 0,
        life: 0,
        vitality: 0,
        agility: 0,
        charisma: 0,
        faith: 0,
      },
      atSeconds: 2,
    }
    expect(stageEffectsFor(levelUp)).toEqual([
      { type: "levelUpFlash" },
      { type: "plate", text: "LEVEL UP", tone: "gold" },
    ])
  })

  it("stageEffectsFor_MissionCompleted_ShowsGoldPlate", () => {
    const mission: BattleEvent = {
      type: "mission",
      missionId: "m1",
      title: "清除雪精",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 3,
      required: 3,
      requiresDelivery: false,
      skillTooLow: false,
      completed: true,
      atSeconds: 2,
    }
    expect(stageEffectsFor(mission)).toEqual([{ type: "plate", text: "任務達成", tone: "gold" }])
    expect(stageEffectsFor({ ...mission, progress: 2, completed: false })).toEqual([])
    expect(stageEffectsFor({ ...mission, skillTooLow: true })).toEqual([])
    expect(applyToStage(midFight, mission)).toBe(midFight)
  })

  it("stageEffectsFor_Npc_ShowsNamePlate", () => {
    const npc: BattleEvent = {
      type: "npc",
      monsterId: "monster-265",
      name: "倫魯",
      message: "我是倫魯",
      atSeconds: 2,
    }
    expect(stageEffectsFor(npc)).toEqual([
      { type: "clearMonster" },
      // 拜訪補滿目標時「任務達成」落在舞台中央，名字放在怪物站的位置才不會疊在一起
      { type: "plate", text: "倫魯", tone: "cyan", over: "monster", standing: true },
    ])
    // 上一隻怪物不留在舞台上，NPC 也沒有血條
    expect(applyToStage(midFight, npc)).toEqual({
      ...midFight,
      monsterId: null,
      monsterName: null,
      monsterLevel: 0,
      monsterHp: 0,
      monsterHpMax: 0,
      npc: { name: "倫魯", message: "我是倫魯" },
    })
  })

  it("stageEffectsFor_OneTargetFullOfSeveral_ShowsNoPlate", () => {
    const mission: BattleEvent = {
      type: "mission",
      missionId: "m3",
      title: "冒牌傳說",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 3,
      required: 3,
      requiresDelivery: false,
      skillTooLow: false,
      completed: false,
      atSeconds: 2,
    }
    expect(stageEffectsFor(mission)).toEqual([])
  })

  it("stageEffectsFor_MixedMissionKillsMet_ShowsNoPlate", () => {
    const mission: BattleEvent = {
      type: "mission",
      missionId: "m2",
      title: "幽靈船長的寶藏",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 3,
      required: 3,
      requiresDelivery: true,
      skillTooLow: false,
      completed: true,
      atSeconds: 2,
    }
    expect(stageEffectsFor(mission)).toEqual([])
  })

  it("stageEffectsFor_Rest_FadesStageOverWait", () => {
    const rest: BattleEvent = {
      type: "rest",
      cost: 0,
      experiencePenalty: false,
      waitSeconds: 15,
      atSeconds: 3,
    }
    expect(stageEffectsFor(rest)).toEqual([{ type: "fade", seconds: 15 }])
  })

  it("stageEffectsFor_EncounterRoundReward_HaveNoEffects", () => {
    const reward: BattleEvent = {
      type: "reward",
      experience: 5,
      money: 3,
      jobExperience: 1,
      drops: [],
      atSeconds: 2,
    }
    const round: BattleEvent = { type: "round", round: 1, atSeconds: 0 }
    for (const event of [encounter, round, reward]) expect(stageEffectsFor(event)).toEqual([])
  })

  it("stageEffectsFor_MonsterSkill_ShowsPlateOverMonster", () => {
    expect(stageEffectsFor(skill({ caster: "Monster" }))).toEqual([
      { type: "plate", text: "爆氣", tone: "cyan", over: "monster" },
    ])
  })

  it("stageEffectsFor_MonsterLastingSkill_ShowsNothing", () => {
    expect(
      stageEffectsFor(
        skill({ caster: "Monster", lasting: true, damage: 25, opponentHealthPointsAfter: 700 }),
      ),
    ).toEqual([])
  })

  it("stageEffectsFor_StunnedPlayer_ShowsPlateOverPlayer", () => {
    expect(stageEffectsFor(attack({ hit: false, damage: 0, stunned: true }))).toEqual([
      { type: "plate", text: "暈眩", tone: "muted", over: "player" },
    ])
  })
})

describe("stageCuesFor", () => {
  it("stageCuesFor_HeroAttack_LungesWithDamageOrMiss", () => {
    expect(stageCuesFor(attack({ damage: 74 }))).toEqual([
      { type: "heroAttack", damage: 74, critical: false },
    ])
    expect(stageCuesFor(attack({ hit: false, damage: 0 }))).toEqual([
      { type: "heroAttack", damage: null, critical: false },
    ])
  })

  it("stageCuesFor_MonsterAttack_LungesAtTheHeroAndStunsShowNothing", () => {
    expect(stageCuesFor(attack({ attacker: "Monster", damage: 12, critical: true }))).toEqual([
      { type: "monsterAttack", damage: 12, critical: true },
    ])
    expect(stageCuesFor(attack({ attacker: "Monster", hit: false, damage: 0 }))).toEqual([
      { type: "monsterAttack", damage: null, critical: false },
    ])
    expect(stageCuesFor(attack({ hit: false, damage: 0, stunned: true }))).toEqual([])
  })

  it("stageCuesFor_HeroSkill_ShowsThePlateOnlyWhenCast", () => {
    expect(stageCuesFor(skill())).toEqual([{ type: "skill", skillId: "burst", name: "爆氣" }])
    expect(stageCuesFor(skill({ lasting: true, damage: 5 }))).toEqual([])
    expect(stageCuesFor(skill({ caster: "Monster" }))).toEqual([])
  })

  it("stageCuesFor_LevelUpEscapeAndTimeout", () => {
    const levelUp: BattleEvent = {
      type: "levelUp",
      newLevel: 2,
      growth: {
        strength: 1,
        intelligence: 0,
        life: 0,
        vitality: 0,
        agility: 0,
        charisma: 0,
        faith: 0,
      },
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
      { type: "petAttack", damage: 20, critical: false },
    ])
    expect(stageCuesFor(petAttack({ hit: false, damage: 0 }))).toEqual([
      { type: "petAttack", damage: null, critical: false },
    ])
  })

  it("stageCuesFor_RewardDrops_FloatEachKeptItemInOrder", () => {
    const reward: BattleEvent = {
      type: "reward",
      experience: 5,
      money: 3,
      jobExperience: 1,
      drops: [
        { itemId: "item-1", name: "鐵礦石", quantity: 1, discarded: false },
        { itemId: "item-3", name: "香菇", quantity: 1, discarded: true },
        { itemId: "item-2", name: "毒蜂的針", quantity: 1, discarded: false },
      ],
      atSeconds: 2,
    }

    expect(stageCuesFor(reward)).toEqual([
      { type: "drop", name: "鐵礦石" },
      { type: "drop", name: "毒蜂的針" },
    ])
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
