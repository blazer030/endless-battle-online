import type { BattleEvent, Drop, MissionProgressEvent, RestEvent, WaitEvent } from "./battleEvents"
import { strikeHit, type AttackEvent, type SkillEvent } from "./battleEvents"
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
  petName: string | null
  petMonsterId: string | null
  petActive: boolean
  // 寵物的代擋量，遭遇時是滿的；沒帶寵物為 null
  petGuard: number | null
  petGuardMax: number | null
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
  petActive: false,
  petGuard: null,
  petGuardMax: null,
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
        nextFight: null,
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
    case "round":
    case "timeout":
    case "reward":
    case "mission":
    case "capture":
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

// 新冒險頁的舞台提示：一次性的動作、數字、牌子與緞帶；持續的狀態看 StageState
// 出手的 damage 是各份合計，null 表示全部沒中（目標不閃）；暈眩沒有動作，只寫進戰報
// 傷害數字疊在受擊方頭上，由上到下物理、魔法；怪物的技能沒有舞台動作，只有真實傷害的數字
export type StageCue =
  | { type: "heroAttack" | "monsterAttack" | "petAttack"; damage: number | null }
  | { type: "damage"; target: "hero" | "monster"; lines: DamageLine[] }
  // 喝藥的實際回復量（0 的那項不顯示）；寵物代擋顯示擋下的傷害，retired 時寵物淡出
  | { type: "potion"; healthPoints: number; manaPoints: number }
  | { type: "petGuard"; blocked: number; retired: boolean }
  // 掉落逐一飄起（丟掉的不算，同種合併）：delayMilliseconds 是交給舞台後過多久才飄起，
  // 由 stageCuesForBatch 依整批的順序決定。緞帶是任務達成與捕捉成功
  | { type: "drop"; name: string; quantity: number; delayMilliseconds: number }
  | { type: "ribbon"; title: "任務達成" | "捕捉成功"; detail: string }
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
          target: event.caster === "Player" ? "monster" : "hero",
          lines: [
            { kind: "True", damage: event.damage, critical: false, resisted: false, missed: false },
          ],
        },
      ]
    : []

const eventCues = (event: BattleEvent): StageCue[] => {
  switch (event.type) {
    case "attack": {
      if (event.stunned) return []
      const hero = event.attacker === "Player"
      return [
        {
          type: hero ? "heroAttack" : "monsterAttack",
          damage: strikeHit(event) ? event.damage : null,
        },
        { type: "damage", target: hero ? "monster" : "hero", lines: attackLines(event) },
      ]
    }
    case "skill":
      return [
        // 持續傷害與觸發的效果不算施展，不演技能
        ...(event.caster === "Player" && !event.lasting && !event.triggered
          ? [{ type: "skill" as const, skillId: event.skillId, name: event.skillName }]
          : []),
        ...trueDamageCue(event),
      ]
    case "levelUp":
    case "escape":
    case "timeout":
      return [{ type: event.type }]
    case "potion":
      return [{ type: "potion", healthPoints: event.healthPoints, manaPoints: event.manaPoints }]
    case "petGuard":
      return [{ type: "petGuard", blocked: event.damage, retired: event.retired }]
    // 寵物打怪物：怪物頭上的數字照那一擊的種類上色，沒中沒有數字
    case "petAttack":
      return [
        { type: "petAttack", damage: event.hit ? event.damage : null },
        ...(event.hit
          ? [
              {
                type: "damage" as const,
                target: "monster" as const,
                lines: [
                  {
                    kind: event.kind,
                    damage: event.damage,
                    critical: event.critical,
                    resisted: false,
                    missed: false,
                  },
                ],
              },
            ]
          : []),
      ]
    // 掉落要照整批排先後，由 stageCuesForBatch 處理
    case "reward":
      return []
    case "mission":
      return missionAchieved(event)
        ? [{ type: "ribbon", title: "任務達成", detail: event.title }]
        : []
    case "capture":
      return event.capturedMonsterName === null
        ? []
        : [{ type: "ribbon", title: "捕捉成功", detail: event.capturedMonsterName }]
    // 遭遇、NPC、戰敗、住宿、等下一場看 StageState
    case "encounter":
    case "round":
    case "defeat":
    case "rest":
    case "interval":
    case "npc":
      return []
  }
}
