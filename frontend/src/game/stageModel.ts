import type { BattleEvent, Drop, RestEvent, WaitEvent } from "./battleEvents"
import {
  skillOpponent,
  stageTarget,
  strikeHit,
  type AttackEvent,
  type CombatSide,
  type RoundEvent,
  type SkillCooldown,
  type SkillEvent,
  type StageTarget,
  type StrikePart,
} from "./battleEvents"
import type { AttackKind } from "./character"
import { formatNumber } from "./format"
import {
  auraElement,
  strikeEffects,
  strikeStages,
  supportEffects,
  type AuraEffect,
  type DimEffect,
  type StrikeEffect,
  type SupportEffect,
} from "./skillEffects"
import { skillEffectTable, type SkillEffectTable } from "./skillEffectTable"
import {
  AdventureActionMilliseconds,
  DamageNumberDelayMilliseconds,
  DropFloatIntervalMilliseconds,
  StrikeImpactDelayMilliseconds,
} from "../motion/timings"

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
  // petDefeated 是這一場倒下（淡出），下一回合起不顯示；倒下後再登場（回場）時清掉；
  // 戰鬥結束後什麼時候收掉由 fightEnd 算，打倒主角的怪物也是
  petName: string | null
  petMonsterId: string | null
  petOnField: boolean
  petIdle: boolean
  petDefeated: boolean
  petHp: number
  petHpMax: number
  // 主角戰敗後倒在地上、怪物被打倒後淡出、主角逃跑後跑出畫面，持續到下一場遭遇或 NPC
  playerDown: boolean
  monsterDefeated: boolean
  playerEscaped: boolean
  // 主角各欄位技能的冷卻，只在戰鬥中有；readySeals 是這一回合剛冷卻完的（閃一次），下一回合清掉
  skillCooldowns: readonly SkillCooldown[]
  readySeals: readonly CooledSeal[]
  // 住宿中的牌子（倒數秒數與付費文字），下一場遭遇或 NPC 時收起
  rest: StageRest | null
  // 兩場之間等下一場的倒數，下一場遭遇、NPC 或住宿時收起；主角起步前先不顯示
  nextFight: StageNextFight | null
  // 遇到 NPC 時取代怪物；沒有台詞時 message 為 null
  npc: { name: string; message: string | null } | null
}

// 欄位與打那一場時裝在那裡的技能；玩家可能已經換成別招
export type CooledSeal = Pick<SkillCooldown, "slot" | "skillId">

export type StageNextFight = { seconds: number }

// defeated 是戰敗後的住宿；payment 只在一般住宿有值
export type StageRest = { defeated: boolean; seconds: number; payment: string | null }

const noCooldowns: Pick<StageState, "skillCooldowns" | "readySeals"> = {
  skillCooldowns: [],
  readySeals: [],
}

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
  ...noCooldowns,
  rest: null,
  nextFight: null,
  npc: null,
}

const noMonster = {
  monsterId: null,
  monsterName: null,
  monsterLevel: 0,
  monsterHp: 0,
  monsterHpMax: 0,
}

// 冷卻走過的比例：1 − 剩餘 ÷ 總數，限制在 0～1（剩餘可能比總數多）
export const cooldownPassed = ({ remainingRounds, totalRounds }: SkillCooldown) =>
  Math.min(1, Math.max(0, 1 - remainingRounds / totalRounds))

// 主角發動有冷卻的技能，那一格立刻進冷卻；之後照回合事件
const castCooldown = (
  state: StageState,
  { slot, skillId, cooldownRounds }: SkillEvent,
): StageState => {
  if (slot === null || cooldownRounds === null || cooldownRounds <= 0) return state
  return {
    ...state,
    skillCooldowns: [
      ...state.skillCooldowns.filter((cooldown) => cooldown.slot !== slot),
      { slot, skillId, remainingRounds: cooldownRounds, totalRounds: cooldownRounds },
    ],
    readySeals: state.readySeals.filter((ready) => ready.slot !== slot),
  }
}

// 減冷卻的效果：列到的那幾格馬上減，減到 0 的當下就算冷卻完、閃一次；沒有顯示冷卻的格不動
const reduceCooldowns = (state: StageState, { cooldownReductions }: SkillEvent): StageState => {
  if (cooldownReductions.length === 0) return state
  const reduced = state.skillCooldowns.map((cooldown) => ({
    ...cooldown,
    remainingRounds:
      cooldown.remainingRounds -
      (cooldownReductions.find(({ slot }) => slot === cooldown.slot)?.rounds ?? 0),
  }))
  return {
    ...state,
    skillCooldowns: reduced.filter(({ remainingRounds }) => remainingRounds > 0),
    readySeals: [
      ...state.readySeals,
      ...reduced
        .filter(({ remainingRounds }) => remainingRounds <= 0)
        .map(({ slot, skillId }) => ({ slot, skillId })),
    ],
  }
}

// 冷卻整份換成這一回合的；原本在冷卻、這一回合不在的就是剛冷卻完
const roundCooldowns = (state: StageState, { skillCooldowns }: RoundEvent) => ({
  skillCooldowns,
  readySeals: state.skillCooldowns
    .filter(({ slot }) => !skillCooldowns.some((cooldown) => cooldown.slot === slot))
    .map(({ slot, skillId }) => ({ slot, skillId })),
})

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
        ...noCooldowns,
        rest: null,
        nextFight: null,
        npc: null,
      }
    case "attack": {
      const hit = withHealth(state, event.target, event.targetHealthPointsAfter)
      return event.target === "Player"
        ? playerSkillPointsTaken(hit, event.targetManaPointsLoss)
        : hit
    }
    case "skill": {
      // 施放者扣消耗、加回復；削減 HP、持續傷害時被做了事的一方改成剩下的 HP；對象是主角時扣掉被削減的 SP
      const casterChanged = casterHealed(reduceCooldowns(castCooldown(state, event), event), event)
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
      return {
        ...state,
        ...roundCooldowns(state, event),
        petIdle: false,
        petDefeated: false,
      }
    case "potion":
      return {
        ...state,
        playerHp: Math.min(state.playerHpMax, state.playerHp + event.healthPoints),
        playerMp: Math.min(state.playerMpMax, state.playerMp + event.manaPoints),
      }
    case "rest":
      // 沒打倒的怪物留著演完：逃跑、膠著後淡出，打倒主角後由 fightEnd 收掉；
      // 主角躺不躺看事件自己的 defeated，不看前面的事件
      return {
        ...state,
        ...(state.monsterDefeated ? noMonster : {}),
        playerDown: event.defeated,
        playerHp: state.playerHpMax,
        playerMp: state.playerMpMax,
        ...noCooldowns,
        rest: {
          defeated: event.defeated,
          seconds: event.waitSeconds,
          payment: restPayment(event),
        },
        nextFight: null,
      }
    case "levelUp":
      return { ...state, playerHp: state.playerHpMax, playerMp: state.playerMpMax }
    case "defeat":
      return event.loser === "Player"
        ? { ...state, ...noCooldowns, playerDown: true }
        : { ...state, ...noCooldowns, monsterDefeated: true }
    case "escape":
      return { ...state, ...noCooldowns, playerEscaped: true }
    case "timeout":
      return { ...state, ...noCooldowns }
    case "interval":
      return { ...state, nextFight: { seconds: event.waitSeconds } }
    case "reward":
    case "mission":
      return state
    case "npc":
      // 後端的 NPC 前面沒有遭遇，跟新的遭遇一樣把上一場收乾淨
      return {
        ...state,
        ...noMonster,
        petOnField: false,
        petIdle: false,
        petDefeated: false,
        playerDown: false,
        monsterDefeated: false,
        playerEscaped: false,
        ...noCooldowns,
        rest: null,
        nextFight: null,
        npc: { name: event.name, message: event.message },
      }
  }
}

// 移動後的舞台：沒有怪物；還要等就放回牌子，倒數從剩下的秒數（進位成整秒）數起。
// 在住宿就是住宿牌，等下一場或不知道在等什麼時是下一場的牌子
export const stageAfterMove = (wait: WaitEvent | null, secondsLeft: number): StageState => {
  if (secondsLeft <= 0) return initialStageState
  const seconds = Math.ceil(secondsLeft)
  if (wait?.type !== "rest") return { ...initialStageState, nextFight: { seconds } }
  return {
    ...initialStageState,
    playerDown: wait.defeated,
    rest: {
      defeated: wait.defeated,
      seconds,
      payment: restPayment(wait),
    },
  }
}

// 傷害數字的一行：種類決定顏色（真實傷害自己一行）；missed 是物理沒中、寫 MISS；
// resisted 是魔法被抵抗、傷害減半
export type DamageLine = {
  kind: AttackKind | "True"
  damage: number
  critical: boolean
  resisted: boolean
  missed: boolean
}

export type HeroAttackMotion = "strike" | "cast"
export type SkillMotion = "charge" | "cast"
export type MonsterAttackMotion = "lunge" | "cast"
export type PetAttackMotion = "strike" | "cast"

// 新冒險頁的舞台提示：一次性的動作、數字與牌子；持續的狀態看 StageState
// 出手的 target 是被打的位置，damage 是各份合計，null 表示全部沒中（目標不閃）；
// 出手被暈掉時不播出手動作，暈眩牌出在被暈的那一方的位置
// 傷害數字疊在受擊方頭上，由上到下物理、魔法；寵物的技能沒有舞台動作，只有真實傷害的數字與自己回的 HP
export type StageCue =
  // motion 是出手的人播哪一組動作：主角揮擊或施法、怪物撲擊或施法
  | {
      type: "heroAttack"
      target: StageTarget
      motion: HeroAttackMotion
      damage: number | null
    }
  | {
      type: "monsterAttack"
      target: StageTarget
      motion: MonsterAttackMotion
      damage: number | null
    }
  | {
      type: "petAttack"
      target: StageTarget
      motion: PetAttackMotion
      damage: number | null
    }
  // delayMilliseconds 是交給舞台後過多久才跳出：出手等到命中的那一刻
  | { type: "damage"; target: StageTarget; delayMilliseconds: number; lines: DamageLine[] }
  // 喝藥的實際回復量（0 的那項不顯示）
  | { type: "potion"; healthPoints: number; manaPoints: number }
  | { type: "petHeal"; healthPoints: number }
  | { type: "stunned"; target: StageTarget }
  // 掉落逐一飄起（丟掉的不算，同種合併）：delayMilliseconds 是交給舞台後過多久才飄起，
  // 由 stageCuesForBatch 依整批的順序決定
  | { type: "drop"; name: string; quantity: number; delayMilliseconds: number }
  // 施展技能：名字寫在施放者頭上，motion 是集氣或施法的姿勢
  | {
      type: "skill"
      caster: "hero" | "monster"
      motion: SkillMotion
      skillId: string
      name: string
    }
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
// dominantAttackKind 是角色的職業偏哪一邊：出手兩種都有時決定播揮擊還是施法
export const stageCuesForBatch = (
  events: readonly BattleEvent[],
  dominantAttackKind: AttackKind,
): StageCue[] => {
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
    } else cues.push(...eventCues(event, dominantAttackKind))
  }
  return cues
}

export const stageCuesFor = (event: BattleEvent, dominantAttackKind: AttackKind): StageCue[] =>
  stageCuesForBatch([event], dominantAttackKind)

const kindOrder: Record<AttackKind, number> = { Physical: 0, Magic: 1 }

// 一份的數字：帶真實傷害時拆成兩行，過護甲的部分在上（被抵抗的是這一份，樣子只在這一行）、真實傷害在下；只有真實傷害時一行
const partLines = (part: StrikePart): DamageLine[] => {
  const line = {
    kind: part.damageType,
    damage: part.damage - part.trueDamage,
    critical: part.critical,
    resisted: part.resisted,
    missed: !part.hit,
  }
  if (part.trueDamage <= 0) return [line]
  const trueLine: DamageLine = {
    ...line,
    kind: "True",
    damage: part.trueDamage,
    resisted: false,
  }
  return line.damage > 0 ? [line, trueLine] : [trueLine]
}

// 物理判定在上、魔法判定在下；魔法判定不會落空，沒中的魔法不寫 MISS；顏色照造成的類型
const attackLines = (event: AttackEvent): DamageLine[] =>
  [...event.parts]
    .sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind])
    .filter((part) => part.hit || part.kind === "Physical")
    .flatMap(partLines)

// 反射、打在寵物身上的技能跟著出手的那一下落地，其他一播出就跳
const trueDamageLands = (event: SkillEvent) =>
  event.triggerKind === "Reflected" || (skillOpponent(event) === "Pet" && !event.lasting)
    ? StrikeImpactDelayMilliseconds
    : DamageNumberDelayMilliseconds

const trueDamageCue = (event: SkillEvent): StageCue[] =>
  (event.trueDamage || event.triggerKind === "Reflected") && event.damage > 0
    ? [
        {
          type: "damage",
          target: stageTarget(skillOpponent(event)),
          delayMilliseconds: trueDamageLands(event),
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

const hasKind = (event: AttackEvent, kind: AttackKind) =>
  event.parts.some((part) => part.kind === kind)

// 只有一種時照那一種；兩種都有時看職業
const heroAttackMotion = (event: AttackEvent, dominantAttackKind: AttackKind): HeroAttackMotion => {
  if (!hasKind(event, "Magic")) return "strike"
  if (!hasKind(event, "Physical")) return "cast"
  return dominantAttackKind === "Magic" ? "cast" : "strike"
}

// 純魔法原地施放，怪物發射弓箭或砲彈時也要留在發射點。
const castsOnly = (event: AttackEvent) => hasKind(event, "Magic") && !hasKind(event, "Physical")

const monsterAttackMotion = (event: AttackEvent): MonsterAttackMotion => {
  const physical = event.skillId
    ? skillEffectTable.attackSkills[event.skillId]?.physical
    : undefined
  // 半身之握在對手腳下召出巨掌，施術者留在原地。
  return castsOnly(event) || physical?.projectile || physical?.trails[0] === "grasp"
    ? "cast"
    : "lunge"
}

export const petAttackMotion = (event: AttackEvent): PetAttackMotion =>
  castsOnly(event) ? "cast" : "strike"

const attackCue = (event: AttackEvent, dominantAttackKind: AttackKind): StageCue => {
  const target = stageTarget(event.target)
  const damage = strikeHit(event) ? event.damage : null
  switch (event.attacker) {
    case "Player":
      return {
        type: "heroAttack",
        target,
        motion: heroAttackMotion(event, dominantAttackKind),
        damage,
      }
    case "Monster":
      return { type: "monsterAttack", target, motion: monsterAttackMotion(event), damage }
    case "Pet":
      return { type: "petAttack", target, motion: petAttackMotion(event), damage }
  }
}

// 持續傷害與觸發的效果不算施展，不演技能；寵物的技能舞台上不寫名字
const skillCue = (event: SkillEvent, dominantAttackKind: AttackKind): StageCue[] => {
  if (event.caster === "Pet" || event.lasting || event.triggered) return []
  const { skillId, skillName: name } = event
  if (event.caster === "Monster") {
    return [{ type: "skill", caster: "monster", motion: "cast", skillId, name }]
  }
  const casts = event.role === "Attack" && dominantAttackKind === "Magic"
  return [{ type: "skill", caster: "hero", motion: casts ? "cast" : "charge", skillId, name }]
}

const eventCues = (event: BattleEvent, dominantAttackKind: AttackKind): StageCue[] => {
  switch (event.type) {
    case "attack": {
      if (event.stunned) return [{ type: "stunned", target: stageTarget(event.attacker) }]
      return [
        attackCue(event, dominantAttackKind),
        {
          type: "damage",
          target: stageTarget(event.target),
          delayMilliseconds: StrikeImpactDelayMilliseconds,
          lines: attackLines(event),
        },
      ]
    }
    case "skill":
      return [
        ...skillCue(event, dominantAttackKind),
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
    // 掉落要照整批排先後，由 stageCuesForBatch 處理；任務進度由右上的掛牌顯示
    case "reward":
    case "mission":
      return []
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

// 戰鬥特效的提示：外觀已經挑好，舞台只管畫在哪裡、畫到哪裡
export type EffectCue = StrikeEffect | SupportEffect | AuraEffect | DimEffect

// 挑特效要記得的事：這一場怪物與寵物的屬性、寵物在不在場、每一招這次施放打了幾下，
// 以及主角與怪物這個動作施放中的攻擊技能（它的每一下讓背景繼續暗著）
export type EffectState = {
  readonly monsterElement: number
  readonly petElement: number | null
  readonly petOnField: boolean
  readonly strikes: Readonly<Record<string, number>>
  readonly casting: Readonly<Record<"Player" | "Monster", string | null>>
}

const nobodyCasting = { Player: null, Monster: null }

export const initialEffectState: EffectState = {
  monsterElement: 0,
  petElement: null,
  petOnField: false,
  strikes: {},
  casting: nobodyCasting,
}

type PlayedEffects = { readonly state: EffectState; readonly cues: readonly EffectCue[] }

// 同一招的下數主角與寵物一起算（寵物會替主角的技能補一下），怪物自己算
const strikeCount = (side: CombatSide, skillId: string) =>
  `${side === "Monster" ? "monster" : "ally"} ${skillId}`

const castEffects = (
  state: EffectState,
  event: SkillEvent,
  table: SkillEffectTable,
): PlayedEffects => {
  const support = supportEffects(table, event, state.petOnField)
  if (event.lasting || event.triggered) return { state, cues: support }
  const strikes = { ...state.strikes, [strikeCount(event.caster, event.skillId)]: 0 }
  if (event.caster === "Pet") return { state: { ...state, strikes }, cues: support }
  const element = auraElement(table, event)
  // 有專屬動作時只留地面反光。未觸發的治療或呼喚仍保有施放提示。
  const attack = event.role === "Attack" ? table.attackSkills[event.skillId] : undefined
  const magic = attack?.magic
  const invocation =
    attack?.physical?.trails[0] === "grasp"
      ? "eclipse"
      : magic?.impact === "meteor"
        ? "meteor"
        : magic?.radiance
  const lighting =
    invocation === "eclipse" ||
    invocation === "meteor" ||
    invocation === "sanctuary" ||
    invocation === "plumes"
      ? ({ invocation } as const)
      : support.some(({ look }) => look.motion)
        ? { subtle: true as const }
        : {}
  const endsAt = AdventureActionMilliseconds
  const on = event.caster === "Player" ? "hero" : "monster"
  return {
    state: {
      ...state,
      strikes,
      casting: { ...state.casting, [event.caster]: event.role === "Attack" ? event.skillId : null },
    },
    cues: [
      { type: "dim", continues: false, endsAt },
      ...(element === null
        ? []
        : [{ type: "aura" as const, on, element, endsAt, ...lighting } as const]),
      ...support,
    ],
  }
}

const attackEffects = (
  state: EffectState,
  event: AttackEvent,
  jobId: string,
  table: SkillEffectTable,
): PlayedEffects => {
  const { skillId } = event
  const count = skillId === null ? null : strikeCount(event.attacker, skillId)
  const strike = count === null ? 0 : (state.strikes[count] ?? 0)
  const looks = strikeEffects(table, event, { ...state, jobId }, strike)
  const caster = event.attacker === "Monster" ? "Monster" : "Player"
  // 施放後接著的是普通攻擊：那一招延後才落下，落下時不再壓暗
  const casting =
    event.attacker !== "Pet" && skillId === null
      ? { ...state.casting, [caster]: null }
      : state.casting
  const darkens = skillId !== null && casting[caster] === skillId && looks.length > 0
  return {
    state: {
      ...state,
      casting,
      strikes: count === null ? state.strikes : { ...state.strikes, [count]: strike + 1 },
    },
    cues: darkens
      ? [
          ...looks,
          {
            type: "dim",
            continues: true,
            endsAt: Math.max(...looks.map((look) => strikeStages(look).endsAt)),
          },
        ]
      : looks,
  }
}

const effectsOf = (
  state: EffectState,
  event: BattleEvent,
  jobId: string,
  table: SkillEffectTable,
): PlayedEffects => {
  switch (event.type) {
    case "encounter": {
      const { monsterElement, petElement, petOnField } = event
      return {
        state: {
          ...initialEffectState,
          monsterElement,
          petElement,
          petOnField: petOnField ?? false,
        },
        cues: [],
      }
    }
    case "round":
      return { state: { ...state, strikes: {}, casting: nobodyCasting }, cues: [] }
    case "petEnter":
      return { state: { ...state, petOnField: true }, cues: [] }
    case "petDefeat":
      return { state: { ...state, petOnField: false }, cues: [] }
    case "skill":
      return castEffects(state, event, table)
    case "attack":
      return attackEffects(state, event, jobId, table)
    default:
      return { state, cues: [] }
  }
}

// 播到這筆就不在戰鬥中了：等下一場、住宿、遇到 NPC、逃跑。
// 打倒與膠著不算：最後一下跟打倒同時播出，要演完；膠著總是跟等待或住宿一起到
export const leavesFight = ({ type }: BattleEvent) =>
  type === "interval" || type === "rest" || type === "npc" || type === "escape"

// 一批事件要播的特效與播完後記得的事。好幾場擠在同一批時（分頁從背景回來），只留最後一場的；
// 最後已經離開戰鬥就都不留
export const stageEffectsForBatch = (
  state: EffectState,
  events: readonly BattleEvent[],
  jobId: string,
  table: SkillEffectTable = skillEffectTable,
): PlayedEffects =>
  events.reduce<PlayedEffects>(
    (played, event) => {
      const next = effectsOf(played.state, event, jobId, table)
      return {
        state: next.state,
        cues:
          event.type === "encounter" || leavesFight(event) ? [] : [...played.cues, ...next.cues],
      }
    },
    { state, cues: [] },
  )
