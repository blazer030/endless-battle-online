import type { BattleEvent, Drop, MissionProgressEvent, RestEvent, WaitEvent } from "./battleEvents"
import {
  skillOpponent,
  strikeHit,
  type AttackEvent,
  type CombatSide,
  type SkillEvent,
} from "./battleEvents"
import type { AttackKind } from "./character"
import { formatNumber } from "./format"
import { DropFloatIntervalMilliseconds } from "../motion/timings"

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
  // 帶著的寵物：每場從場外開始，登場後 petOnField；petIdle 是這回合不動、到下一回合；
  // petDefeated 是這一場倒下（淡出），下一回合起不顯示；倒下後再登場（回場）時清掉
  petName: string | null
  petMonsterId: string | null
  petOnField: boolean
  petIdle: boolean
  petDefeated: boolean
  petHp: number
  petHpMax: number
  // 主角戰敗後倒在地上、怪物被打倒後淡出、主角逃跑後跑出畫面，持續到下一場遭遇或 NPC；
  // 逃跑後住宿時主角回來站著
  playerDown: boolean
  monsterDefeated: boolean
  playerEscaped: boolean
  // 住宿中的牌子（倒數秒數與付費文字），下一場遭遇或 NPC 時收起
  rest: StageRest | null
  // 遇到 NPC 時取代怪物；沒有台詞時 message 為 null
  npc: { name: string; message: string | null } | null
  // 等下一場的牌子（間隔事件帶來的秒數），下一場遭遇、NPC 或住宿時收起；每次間隔都是新的一張
  nextFight: StageNextFight | null
}

export type StageNextFight = { seconds: number }

// defeated 是戰敗後的住宿；payment 只在一般住宿有值
export type StageRest = { defeated: boolean; seconds: number; payment: string | null }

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
  petOnField: false,
  petIdle: false,
  petDefeated: false,
  petHp: 0,
  petHpMax: 0,
  playerDown: false,
  monsterDefeated: false,
  playerEscaped: false,
  rest: null,
  npc: null,
  nextFight: null,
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

// 某一方的 HP 改成 hp
const withHealth = (state: StageState, side: CombatSide, hp: number): StageState => {
  switch (side) {
    case "Player":
      return { ...state, playerHp: hp }
    case "Monster":
      return { ...state, monsterHp: hp }
    case "Pet":
      return { ...state, petHp: hp }
  }
}

// 施放者回 HP（扣掉 HP 消耗），不超過上限；主角另外把 SP 改成施放後的值
const casterHealed = (state: StageState, event: SkillEvent): StageState => {
  const change = event.heal - event.healthPointsCost
  switch (event.caster) {
    case "Player":
      return {
        ...state,
        playerHp: Math.min(state.playerHpMax, state.playerHp + change),
        playerMp: event.manaPointsAfter,
      }
    case "Monster":
      return change === 0
        ? state
        : { ...state, monsterHp: Math.min(state.monsterHpMax, state.monsterHp + change) }
    case "Pet":
      return change === 0
        ? state
        : { ...state, petHp: Math.min(state.petHpMax, state.petHp + change) }
  }
}

// 主角被扣掉的 SP，最低 0
const playerSkillPointsTaken = (state: StageState, amount: number): StageState =>
  amount > 0 ? { ...state, playerMp: Math.max(0, state.playerMp - amount) } : state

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
        petOnField: event.petOnField ?? false,
        petIdle: false,
        petDefeated: false,
        petHp: event.petMaxHealthPoints ?? 0,
        petHpMax: event.petMaxHealthPoints ?? 0,
        playerDown: false,
        monsterDefeated: false,
        playerEscaped: false,
        rest: null,
        npc: null,
        nextFight: null,
      }
    case "attack": {
      const hit = withHealth(state, event.target, event.targetHealthPointsAfter)
      return event.target === "Player"
        ? playerSkillPointsTaken(hit, event.targetManaPointsLoss)
        : hit
    }
    case "skill": {
      // 施放者扣消耗、加回復；削減 HP、持續傷害時被做了事的一方改成剩下的 HP；對象是主角時扣掉被削減的 SP
      const casterChanged = casterHealed(state, event)
      const opponentChanged =
        event.opponentHealthPointsAfter === null
          ? casterChanged
          : withHealth(casterChanged, skillOpponent(event), event.opponentHealthPointsAfter)
      return skillOpponent(event) === "Player"
        ? playerSkillPointsTaken(opponentChanged, event.opponentManaPointsLoss)
        : opponentChanged
    }
    // 倒下後又登場（回場）時不再標成倒下
    case "petEnter":
      return {
        ...state,
        petOnField: true,
        petDefeated: false,
        petHp: event.healthPoints,
        petHpMax: event.maxHealthPoints,
      }
    case "petIdle":
      return { ...state, petIdle: true }
    case "petDefeat":
      return { ...state, petOnField: false, petIdle: false, petDefeated: true, petHp: 0 }
    case "round":
      // 不動到下一回合為止；倒下的寵物淡出後，從下一回合起整場不顯示
      return state.petIdle || state.petDefeated
        ? { ...state, petIdle: false, petDefeated: false }
        : state
    case "potion":
      return {
        ...state,
        playerHp: Math.min(state.playerHpMax, state.playerHp + event.healthPoints),
        playerMp: Math.min(state.playerMpMax, state.playerMp + event.manaPoints),
      }
    case "rest":
      // 逃跑後回來站著休息；倒下後的住宿仍躺著（看事件自己的 defeated，不看前面的事件）
      return {
        ...state,
        ...noMonster,
        playerDown: event.defeated,
        playerEscaped: false,
        playerHp: state.playerHpMax,
        playerMp: state.playerMpMax,
        nextFight: null,
        rest: {
          defeated: event.defeated,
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
    case "interval":
      return { ...state, nextFight: { seconds: event.waitSeconds } }
    case "timeout":
    case "reward":
    case "mission":
      return state
    case "npc":
      // 後端的 NPC 前面沒有遭遇，跟新的遭遇一樣把上一場收乾淨
      return {
        ...state,
        ...noMonster,
        playerDown: false,
        monsterDefeated: false,
        playerEscaped: false,
        rest: null,
        nextFight: null,
        npc: { name: event.name, message: event.message },
      }
  }
}

// 移動後的舞台：沒有怪物；還要等時把等待放回去，倒數從剩下的秒數（進位成整秒）數起。
// 不知道在等什麼時就是「下一場」；倒下的住宿主角仍躺著
export const stageAfterMove = (wait: WaitEvent | null, secondsLeft: number): StageState => {
  if (secondsLeft <= 0) return initialStageState
  const seconds = Math.ceil(secondsLeft)
  if (wait?.type === "rest") {
    return {
      ...initialStageState,
      playerDown: wait.defeated,
      rest: { defeated: wait.defeated, seconds, payment: restPayment(wait) },
    }
  }
  return { ...initialStageState, nextFight: { seconds } }
}

// 還有其他目標、要交付或技能等級不足的任務，這個目標滿了不算達成
const missionAchieved = (event: MissionProgressEvent) =>
  event.completed && !event.requiresDelivery && !event.skillTooLow

// 傷害數字的一行：種類決定顏色（真實傷害自己一行）；missed 是物理沒中、寫 MISS；
// resisted 是魔法被抵抗、傷害減半
export type DamageLine = {
  kind: AttackKind | "True"
  damage: number
  critical: boolean
  resisted: boolean
  missed: boolean
}

// 舞台上的三個位置
export type StageTarget = "hero" | "monster" | "pet"

export const stageTarget = (side: CombatSide): StageTarget =>
  side === "Player" ? "hero" : side === "Monster" ? "monster" : "pet"

// 新冒險頁的舞台提示：一次性的動作、數字、牌子與緞帶；持續的狀態看 StageState
// 出手的 target 是被打的位置，damage 是各份合計，null 表示全部沒中（目標不閃）；
// 出手被暈掉時不播出手動作，暈眩牌出在被暈的那一方的位置
// 傷害數字疊在受擊方頭上，由上到下物理、魔法；怪物與寵物的技能沒有舞台動作，只有真實傷害的數字與寵物自己回的 HP
export type StageCue =
  | {
      type: "heroAttack" | "monsterAttack" | "petAttack"
      target: StageTarget
      damage: number | null
    }
  | { type: "damage"; target: StageTarget; lines: DamageLine[] }
  // 喝藥的實際回復量（0 的那項不顯示）
  | { type: "potion"; healthPoints: number; manaPoints: number }
  | { type: "petHeal"; healthPoints: number }
  | { type: "stunned"; target: StageTarget }
  // 掉落逐一飄起（丟掉的不算，同種合併）：delayMilliseconds 是交給舞台後過多久才飄起，
  // 由 stageCuesForBatch 依整批的順序決定。緞帶是任務達成
  | { type: "drop"; name: string; quantity: number; delayMilliseconds: number }
  | { type: "ribbon"; title: "任務達成"; detail: string }
  | { type: "skill"; skillId: string; name: string }
  | { type: "levelUp" | "escape" | "timeout" }

// 同一次獎勵裡同種道具合併、數量相加，照第一次出現的順序
const groupDrops = (drops: readonly Drop[]) => {
  const grouped = new Map<string, { name: string; quantity: number }>()
  for (const drop of drops) {
    if (drop.discarded) continue
    const found = grouped.get(drop.itemId)
    if (found === undefined) grouped.set(drop.itemId, { name: drop.name, quantity: drop.quantity })
    else found.quantity += drop.quantity
  }
  return [...grouped.values()]
}

// 掉落飄字：數量 1 只有名稱
export const dropLabel = ({ name, quantity }: { name: string; quantity: number }) =>
  quantity > 1 ? `${name} ×${quantity}` : name

// 一批同時交給舞台的事件（一場獎勵，或分頁從背景回來時同一幀交出的好幾場）：
// 掉落照整批的順序一筆接一筆，每筆比前一筆晚一個間隔
export const stageCuesForBatch = (events: readonly BattleEvent[]): StageCue[] => {
  const cues: StageCue[] = []
  let drops = 0
  for (const event of events) {
    if (event.type === "reward") {
      for (const drop of groupDrops(event.drops)) {
        cues.push({
          type: "drop",
          ...drop,
          delayMilliseconds: drops * DropFloatIntervalMilliseconds,
        })
        drops += 1
      }
    } else cues.push(...eventCues(event))
  }
  return cues
}

export const stageCuesFor = (event: BattleEvent): StageCue[] => stageCuesForBatch([event])

const kindOrder: Record<AttackKind, number> = { Physical: 0, Magic: 1 }

// 物理判定在上、魔法判定在下；魔法判定不會落空，沒中的魔法不寫 MISS；顏色照造成的類型
const attackLines = (event: AttackEvent): DamageLine[] =>
  [...event.parts]
    .sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind])
    .filter((part) => part.hit || part.kind === "Physical")
    .map((part) => ({
      kind: part.damageType,
      damage: part.damage,
      critical: part.critical,
      resisted: part.resisted,
      missed: !part.hit,
    }))

const trueDamageCue = (event: SkillEvent): StageCue[] =>
  event.trueDamage && event.damage > 0
    ? [
        {
          type: "damage",
          target: stageTarget(skillOpponent(event)),
          lines: [
            {
              kind: "True",
              damage: event.damage,
              critical: event.critical,
              resisted: false,
              missed: false,
            },
          ],
        },
      ]
    : []

const attackCueOf = {
  Player: "heroAttack",
  Monster: "monsterAttack",
  Pet: "petAttack",
} as const satisfies Record<CombatSide, StageCue["type"]>

const eventCues = (event: BattleEvent): StageCue[] => {
  switch (event.type) {
    case "attack": {
      if (event.stunned) return [{ type: "stunned", target: stageTarget(event.attacker) }]
      const target = stageTarget(event.target)
      return [
        {
          type: attackCueOf[event.attacker],
          target,
          damage: strikeHit(event) ? event.damage : null,
        },
        { type: "damage", target, lines: attackLines(event) },
      ]
    }
    case "skill":
      return [
        // 持續傷害與觸發的效果不算施展，不演技能
        ...(event.caster === "Player" && !event.lasting && !event.triggered
          ? [{ type: "skill" as const, skillId: event.skillId, name: event.skillName }]
          : []),
        ...trueDamageCue(event),
        ...(event.caster === "Pet" && event.heal > 0
          ? [{ type: "petHeal" as const, healthPoints: event.heal }]
          : []),
      ]
    case "levelUp":
    case "escape":
    case "timeout":
      return [{ type: event.type }]
    case "potion":
      return [{ type: "potion", healthPoints: event.healthPoints, manaPoints: event.manaPoints }]
    // 掉落要照整批排先後，由 stageCuesForBatch 處理
    case "reward":
      return []
    case "mission":
      return missionAchieved(event)
        ? [{ type: "ribbon", title: "任務達成", detail: event.title }]
        : []
    // 遭遇、NPC、戰敗、住宿、等下一場與寵物的登場、不動、倒下看 StageState
    case "petEnter":
    case "petIdle":
    case "petDefeat":
    case "encounter":
    case "round":
    case "defeat":
    case "rest":
    case "interval":
    case "npc":
      return []
  }
}
