import type {
  AttackEvent,
  BattleEvent,
  MissionProgressEvent,
  PetAttackEvent,
  PetGuardEvent,
  RestEvent,
} from "./battleEvents"
import { formatNumber } from "./format"

export type StageState = {
  monsterId: string | null
  monsterName: string | null
  monsterLevel: number
  monsterHp: number
  monsterHpMax: number
  playerHp: number
  playerHpMax: number
  playerMp: number
  playerMpMax: number
  petName: string | null
  petMonsterId: string | null
  petActive: boolean
  // 寵物的代擋量，遭遇時是滿的；沒帶寵物為 null
  petGuard: number | null
  petGuardMax: number | null
  // 主角戰敗後倒在地上、怪物被打倒後淡出、主角逃跑後跑出畫面，都持續到下一場遭遇
  playerDown: boolean
  monsterDefeated: boolean
  playerEscaped: boolean
  // 住宿中的牌子（倒數秒數與付費文字），下一場遭遇時收起
  rest: StageRest | null
  // 遇到 NPC 時取代怪物；沒有台詞時 message 為 null
  npc: { name: string; message: string | null } | null
}

// defeated 是戰敗後的住宿；payment 只在一般住宿有值
export type StageRest = { defeated: boolean; seconds: number; payment: string | null }

export type StageSide = "player" | "monster" | "pet"

export type StageEffect =
  | { type: "slash" }
  | { type: "beam" }
  | { type: "damageNumber"; side: StageSide; value: number; critical: boolean }
  | { type: "miss"; side: StageSide }
  // over 省略時名牌落在舞台中央；指定時落在該方頭頂，standing 時落在怪物站的高度
  | {
      type: "plate"
      text: string
      tone: "gold" | "muted" | "cyan"
      over?: StageSide
      standing?: boolean
    }
  | { type: "hitShake"; side: StageSide }
  | { type: "impactBurst" }
  | { type: "standOff" }
  | { type: "levelUpFlash" }
  | { type: "skillFlash" }
  | { type: "potionFlash" }
  | { type: "dropFloat"; text: string }
  | { type: "petRetire" }
  | { type: "monsterFade" }
  | { type: "clearMonster" }
  | { type: "fade"; seconds: number }

export const initialStageState: StageState = {
  monsterId: null,
  monsterName: null,
  monsterLevel: 0,
  monsterHp: 0,
  monsterHpMax: 0,
  playerHp: 0,
  playerHpMax: 0,
  playerMp: 0,
  playerMpMax: 0,
  petName: null,
  petMonsterId: null,
  petActive: false,
  petGuard: null,
  petGuardMax: null,
  playerDown: false,
  monsterDefeated: false,
  playerEscaped: false,
  rest: null,
  npc: null,
}

const noMonster = {
  monsterId: null,
  monsterName: null,
  monsterLevel: 0,
  monsterHp: 0,
  monsterHpMax: 0,
}

const restPayment = (event: RestEvent) => {
  if (event.experiencePenalty) return "付不起，經驗減少"
  return event.cost > 0 ? `付了 ${formatNumber(event.cost)} 金錢` : null
}

// 住宿牌：戰敗後寫回到哪裡（小地區，沒有就寫地點名），一般住宿寫付了多少
export const restPlate = (
  rest: StageRest,
  location: { place: string; subPlace: string | null },
): { title: string; note: string | null } =>
  rest.defeated
    ? { title: "倒下了", note: `休息後回到 ${location.subPlace ?? location.place}` }
    : { title: "旅館休息", note: rest.payment }

export const applyToStage = (state: StageState, event: BattleEvent): StageState => {
  switch (event.type) {
    case "encounter":
      return {
        monsterId: event.monsterId,
        monsterName: event.monsterName,
        monsterLevel: event.monsterLevel,
        monsterHp: event.monsterHealthPoints,
        monsterHpMax: event.monsterMaxHealthPoints,
        playerHp: event.playerHealthPoints,
        playerHpMax: event.playerMaxHealthPoints,
        playerMp: event.playerManaPoints,
        playerMpMax: event.playerMaxManaPoints,
        petName: event.petName,
        petMonsterId: event.petMonsterId,
        petActive: event.petName != null,
        petGuard: event.petGuard,
        petGuardMax: event.petGuard,
        playerDown: false,
        monsterDefeated: false,
        playerEscaped: false,
        rest: null,
        npc: null,
      }
    case "attack":
      return event.attacker === "Player"
        ? { ...state, monsterHp: event.targetHealthPointsAfter }
        : { ...state, playerHp: event.targetHealthPointsAfter }
    case "petGuard":
      return { ...state, petGuard: event.guardAfter, petActive: state.petActive && !event.retired }
    case "petAttack":
      return { ...state, monsterHp: event.targetHealthPointsAfter }
    case "skill": {
      // 施放者扣消耗、加回復；主角的 SP 改成施放後的值；削減 HP、持續傷害時對手改成剩下的 HP
      const change = event.heal - event.healthPointsCost
      const casterChanged =
        event.caster === "Player"
          ? {
              ...state,
              playerHp: Math.min(state.playerHpMax, state.playerHp + change),
              playerMp: event.manaPointsAfter,
            }
          : change === 0
            ? state
            : { ...state, monsterHp: Math.min(state.monsterHpMax, state.monsterHp + change) }
      if (event.opponentHealthPointsAfter === null) return casterChanged
      return event.caster === "Player"
        ? { ...casterChanged, monsterHp: event.opponentHealthPointsAfter }
        : { ...casterChanged, playerHp: event.opponentHealthPointsAfter }
    }
    case "potion":
      return {
        ...state,
        playerHp: Math.min(state.playerHpMax, state.playerHp + event.healthPoints),
        playerMp: Math.min(state.playerMpMax, state.playerMp + event.manaPoints),
      }
    case "rest":
      return {
        ...state,
        ...noMonster,
        playerHp: state.playerHpMax,
        playerMp: state.playerMpMax,
        rest: {
          defeated: state.playerDown,
          seconds: event.waitSeconds,
          payment: restPayment(event),
        },
      }
    case "levelUp":
      return { ...state, playerHp: state.playerHpMax, playerMp: state.playerMpMax }
    case "defeat":
      return event.loser === "Player"
        ? { ...state, ...noMonster, playerDown: true }
        : { ...state, monsterDefeated: true }
    case "escape":
      return { ...state, playerEscaped: true }
    case "round":
    case "timeout":
    case "reward":
    case "mission":
    case "capture":
      return state
    case "npc":
      return { ...state, ...noMonster, npc: { name: event.name, message: event.message } }
  }
}

const attackEffects = (event: AttackEvent): StageEffect[] => {
  if (event.attacker === "Monster") {
    if (event.stunned) return [{ type: "plate", text: "暈眩", tone: "muted", over: "monster" }]
    return event.hit
      ? [
          { type: "damageNumber", side: "player", value: event.damage, critical: event.critical },
          { type: "hitShake", side: "player" },
        ]
      : [{ type: "miss", side: "player" }]
  }
  if (event.stunned) return [{ type: "plate", text: "暈眩", tone: "muted", over: "player" }]
  const stroke: StageEffect = event.kind === "Magic" ? { type: "beam" } : { type: "slash" }
  if (!event.hit) return [stroke, { type: "miss", side: "monster" }]
  return [
    stroke,
    { type: "damageNumber", side: "monster", value: event.damage, critical: event.critical },
    { type: "hitShake", side: "monster" },
  ]
}

const petGuardEffects = (event: PetGuardEvent): StageEffect[] => {
  const effects: StageEffect[] = [
    { type: "damageNumber", side: "pet", value: event.damage, critical: false },
    { type: "hitShake", side: "pet" },
  ]
  if (event.retired) effects.push({ type: "petRetire" })
  return effects
}

const petAttackEffects = (event: PetAttackEvent): StageEffect[] =>
  event.hit
    ? [
        { type: "damageNumber", side: "monster", value: event.damage, critical: event.critical },
        { type: "hitShake", side: "monster" },
      ]
    : [{ type: "miss", side: "monster" }]

// 還有其他目標、要交付或技能等級不足的任務，這個目標滿了不算達成
const missionAchieved = (event: MissionProgressEvent) =>
  event.completed && !event.requiresDelivery && !event.skillTooLow

export const stageEffectsFor = (event: BattleEvent): StageEffect[] => {
  switch (event.type) {
    case "attack":
      return attackEffects(event)
    case "skill":
      // 持續傷害的結算不是施放，只扣對手 HP；怪物施放只有名牌，全畫面閃光留給玩家
      if (event.lasting) return []
      return event.caster === "Player"
        ? [{ type: "skillFlash" }, { type: "plate", text: event.skillName, tone: "cyan" }]
        : [{ type: "plate", text: event.skillName, tone: "cyan", over: "monster" }]
    case "defeat":
      return event.loser === "Monster" ? [{ type: "impactBurst" }] : []
    case "timeout":
      return [{ type: "standOff" }, { type: "plate", text: "膠著", tone: "muted" }]
    case "levelUp":
      return [{ type: "levelUpFlash" }, { type: "plate", text: "LEVEL UP", tone: "gold" }]
    case "rest":
      return [{ type: "fade", seconds: event.waitSeconds }]
    case "potion":
      return [{ type: "potionFlash" }]
    case "reward":
      return event.drops
        .filter((drop) => !drop.discarded)
        .map((drop) => ({ type: "dropFloat", text: drop.name }))
    case "mission":
      return missionAchieved(event) ? [{ type: "plate", text: "任務達成", tone: "gold" }] : []
    case "npc":
      return [
        { type: "clearMonster" },
        { type: "plate", text: event.name, tone: "cyan", over: "monster", standing: true },
      ]
    case "petGuard":
      return petGuardEffects(event)
    case "petAttack":
      return petAttackEffects(event)
    case "capture":
      return event.capturedMonsterId === null
        ? []
        : [{ type: "plate", text: "捕捉成功", tone: "gold" }]
    case "escape":
      return [{ type: "monsterFade" }]
    case "encounter":
    case "round":
      return []
  }
}

// 新冒險頁的舞台提示：一次性的動作、數字、牌子與緞帶；持續的狀態看 StageState
// damage 為 null 表示落空（沒有數字、目標不閃）；暈眩沒有動作，只寫進戰報
// 怪物的技能與持續傷害沒有舞台動作
export type StageCue =
  | {
      type: "heroAttack" | "monsterAttack" | "petAttack"
      damage: number | null
      critical: boolean
    }
  // 喝藥的實際回復量（0 的那項不顯示）；寵物代擋顯示擋下的傷害，retired 時寵物淡出
  | { type: "potion"; healthPoints: number; manaPoints: number }
  | { type: "petGuard"; blocked: number; retired: boolean }
  // 掉落逐一飄起（丟掉的不算）；緞帶是任務達成與捕捉成功
  | { type: "drop"; name: string }
  | { type: "ribbon"; title: "任務達成" | "捕捉成功"; detail: string }
  | { type: "skill"; skillId: string; name: string }
  | { type: "levelUp" | "escape" | "timeout" }

export const stageCuesFor = (event: BattleEvent): StageCue[] => {
  switch (event.type) {
    case "attack":
      if (event.stunned) return []
      return [
        {
          type: event.attacker === "Player" ? "heroAttack" : "monsterAttack",
          damage: event.hit ? event.damage : null,
          critical: event.critical,
        },
      ]
    case "skill":
      return event.caster === "Player" && !event.lasting
        ? [{ type: "skill", skillId: event.skillId, name: event.skillName }]
        : []
    case "levelUp":
    case "escape":
    case "timeout":
      return [{ type: event.type }]
    case "potion":
      return [{ type: "potion", healthPoints: event.healthPoints, manaPoints: event.manaPoints }]
    case "petGuard":
      return [{ type: "petGuard", blocked: event.damage, retired: event.retired }]
    case "petAttack":
      return [
        { type: "petAttack", damage: event.hit ? event.damage : null, critical: event.critical },
      ]
    case "reward":
      return event.drops
        .filter((drop) => !drop.discarded)
        .map((drop) => ({ type: "drop", name: drop.name }))
    case "mission":
      return missionAchieved(event)
        ? [{ type: "ribbon", title: "任務達成", detail: event.title }]
        : []
    case "capture":
      return event.capturedMonsterName === null
        ? []
        : [{ type: "ribbon", title: "捕捉成功", detail: event.capturedMonsterName }]
    // 遭遇、NPC、戰敗、住宿看 StageState
    case "encounter":
    case "round":
    case "defeat":
    case "rest":
    case "npc":
      return []
  }
}
