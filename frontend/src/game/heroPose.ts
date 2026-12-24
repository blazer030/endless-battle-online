import type { BattleEvent } from "./battleEvents"
import type { AttackKind } from "./character"
import { HeroStandingX } from "./battleSprites"
import { marchAt, walkPose, type March } from "./march"
import {
  arc,
  currentAction,
  easeIn,
  easeOut,
  idlePose,
  progress,
  schedule,
  startAction,
  still,
  type Pose,
} from "./poseTimeline"
import {
  stageCuesFor,
  type HeroAttackMotion,
  type SkillMotion,
  type StageCue,
  type StageState,
} from "./stageModel"
import {
  AdventureActionMilliseconds,
  EscapeComeBackMilliseconds,
  EscapeDustMilliseconds,
  EscapeMarchStartMilliseconds,
  EscapeReturnedMilliseconds,
  EscapeRunMilliseconds,
  EscapeTurnBackMilliseconds,
  EscapeTurnMilliseconds,
  HeroCastKickMilliseconds,
  HeroCastLeanMilliseconds,
  HeroDodgeLeadMilliseconds,
  HeroDodgeMilliseconds,
  HeroHitMilliseconds,
  HeroMultipleStrikeMilliseconds,
  HeroSingleStrikeMilliseconds,
  HeroSmallHopMilliseconds,
  HeroStrikeDashMilliseconds,
  HeroStrikeHoldMilliseconds,
  HeroStrikeRaiseMilliseconds,
  HeroStrikeReturnMilliseconds,
  HeroVictoryDelayMilliseconds,
  HeroVictoryHopMilliseconds,
  HeroVictoryMilliseconds,
  StrikeImpactDelayMilliseconds,
} from "../motion/timings"

// 職業戰鬥圖的格序
const Frame = {
  walking: 2,
  raised: 3,
  swing: 4,
  charging: 5,
  hit: 6,
  dodge: 7,
  down: 8,
  victory: 9,
  casting: 10,
  drinking: 11,
} as const

// impacts 是每一下命中的時刻（從動作開始算）
type HeroAction = { readonly startsAt: number } & (
  | { readonly type: HeroAttackMotion; readonly impacts: readonly number[] }
  | { readonly type: "skill"; readonly motion: SkillMotion }
  | { readonly type: "hit" | "dodge" | "victory" | "defeated" | "potion" | "escape" }
)

// 主角的動作時間軸，時間是播出的毫秒數
export type HeroMotion = readonly HeroAction[]

export const restingHero: HeroMotion = []

const strikeEnd = (impacts: readonly number[]) =>
  Math.max(
    impacts[impacts.length - 1] + HeroStrikeHoldMilliseconds,
    impacts.length === 1 ? HeroSingleStrikeMilliseconds : HeroMultipleStrikeMilliseconds,
  )

// 揮擊時主角停在怪物前面多遠；第 2、4…下多衝一點
const StrikeGap = 92
const EvenStrikeExtra = 8

const dashDistance = (monsterX: number, hit: number) =>
  monsterX - HeroStandingX - StrikeGap + (hit % 2 === 0 ? 0 : EvenStrikeExtra)

// 舉起往後縮、衝刺、命中揮擊；多段時停在前面接著揮；揮完小跳退回站位
const strikePose = (impacts: readonly number[], elapsed: number, monsterX: number): Pose | null => {
  const reach = (hit: number) => dashDistance(monsterX, hit)
  const end = strikeEnd(impacts)
  const last = impacts.length - 1
  if (elapsed >= end + HeroStrikeReturnMilliseconds) return null
  if (elapsed >= end) {
    const back = progress(elapsed, end, HeroStrikeReturnMilliseconds)
    return { ...still, dx: reach(last) * (1 - easeOut(back)), dy: -12 * arc(back) }
  }
  const landed = impacts.filter((impact) => impact <= elapsed).length
  if (landed === 0) {
    const dash = impacts[0] - HeroStrikeDashMilliseconds
    const dx =
      elapsed < dash
        ? -6 * easeOut(progress(elapsed, 0, dash))
        : -6 + (reach(0) + 6) * easeIn(progress(elapsed, dash, HeroStrikeDashMilliseconds))
    return { ...still, frame: Frame.raised, dx }
  }
  const raising = landed <= last && elapsed >= impacts[landed] - HeroStrikeRaiseMilliseconds
  return { ...still, frame: raising ? Frame.raised : Frame.swing, dx: reach(landed - 1) }
}

const castEnd = (impacts: readonly number[]) =>
  impacts[impacts.length - 1] + HeroCastKickMilliseconds

// 站在原地施法，每下命中時往後座一下
const castPose = (impacts: readonly number[], elapsed: number): Pose | null => {
  if (elapsed >= castEnd(impacts)) return null
  const kick = Math.max(
    ...impacts.map((impact) => 5 * arc(progress(elapsed, impact, HeroCastKickMilliseconds))),
  )
  return { ...still, frame: Frame.casting, dx: castLean(elapsed) - kick }
}

const castLean = (elapsed: number) => -3 * easeOut(progress(elapsed, 0, HeroCastLeanMilliseconds))

// 起手小跳一下
const smallHop = (elapsed: number) => -3 * arc(progress(elapsed, 0, HeroSmallHopMilliseconds))

const skillPose = (motion: SkillMotion, elapsed: number): Pose | null => {
  if (elapsed >= AdventureActionMilliseconds) return null
  return motion === "cast"
    ? { ...still, frame: Frame.casting, dx: castLean(elapsed) }
    : { ...still, frame: Frame.charging, dy: smallHop(elapsed) }
}

// 往後彈、抖一下
const hitPose = (elapsed: number): Pose | null => {
  if (elapsed >= HeroHitMilliseconds) return null
  const value = elapsed / HeroHitMilliseconds
  const shake = 3 * Math.sin(50 * value) * (1 - value)
  return { ...still, frame: Frame.hit, dx: -16 * (1 - easeOut(value)) + shake }
}

const dodgePose = (elapsed: number): Pose | null => {
  if (elapsed >= HeroDodgeMilliseconds) return null
  const away = arc(elapsed / HeroDodgeMilliseconds)
  return { ...still, frame: Frame.dodge, dx: -26 * away, dy: -24 * away }
}

const victoryPose = (elapsed: number): Pose | null =>
  elapsed >= HeroVictoryMilliseconds
    ? null
    : {
        ...still,
        frame: Frame.victory,
        dy: -10 * arc(progress(elapsed, 0, HeroVictoryHopMilliseconds)),
      }

const downPose: Pose = { ...still, frame: Frame.down }

const potionPose = (elapsed: number): Pose | null =>
  elapsed >= AdventureActionMilliseconds
    ? null
    : { ...still, frame: Frame.drinking, dy: smallHop(elapsed) }

// 跑到舞台左緣外多遠
const EscapeDistance = HeroStandingX + 80
const EscapeGone = EscapeTurnMilliseconds + EscapeRunMilliseconds
// 轉身小跳的高度；跑出去與滑回來的起伏、前傾（弧度，都朝左）
const EscapeTurnHop = 6
const EscapeRunBob = 5
const EscapeRunLean = -0.08
const EscapeComeBackBob = 4
const EscapeComeBackLean = -0.04

// 跑出去時離站位多遠
const escapeRunDistance = (elapsed: number) =>
  -EscapeDistance * easeIn(progress(elapsed, EscapeTurnMilliseconds, EscapeRunMilliseconds))

// 跑的時候腳邊揚起的煙塵：各在什麼時候、那時主角離站位多遠
export const escapeDust = EscapeDustMilliseconds.map((at) => ({ at, dx: escapeRunDistance(at) }))

// 轉身往左跑出畫面、鏡頭追過去時從左邊滑回站位、站一下再轉回右邊
const escapePose = (elapsed: number): Pose | null => {
  if (elapsed >= EscapeMarchStartMilliseconds) return null
  const facingLeft = { ...still, mirrored: true }
  const running = { ...facingLeft, frame: Frame.walking }
  if (elapsed < EscapeTurnMilliseconds)
    return { ...facingLeft, dy: -EscapeTurnHop * arc(elapsed / EscapeTurnMilliseconds) }
  if (elapsed < EscapeGone) {
    const run = progress(elapsed, EscapeTurnMilliseconds, EscapeRunMilliseconds)
    return {
      ...running,
      dx: escapeRunDistance(elapsed),
      dy: -EscapeRunBob * Math.abs(arc(run * 4)),
      tilt: EscapeRunLean,
    }
  }
  if (elapsed < EscapeComeBackMilliseconds)
    return { ...running, dx: -EscapeDistance, tilt: EscapeRunLean, opacity: 0 }
  if (elapsed < EscapeReturnedMilliseconds) {
    const back = progress(
      elapsed,
      EscapeComeBackMilliseconds,
      EscapeReturnedMilliseconds - EscapeComeBackMilliseconds,
    )
    return {
      ...running,
      dx: -EscapeDistance * (1 - easeOut(back)),
      dy: -EscapeComeBackBob * Math.abs(arc((elapsed / 1000) * 2.4)),
      tilt: EscapeComeBackLean,
    }
  }
  if (elapsed < EscapeTurnBackMilliseconds) return facingLeft
  const turn = progress(elapsed, EscapeTurnBackMilliseconds, EscapeTurnMilliseconds)
  return { ...still, dy: -EscapeTurnHop * arc(turn) }
}

const actionPose = (action: HeroAction, elapsed: number, monsterX: number): Pose | null => {
  switch (action.type) {
    case "strike":
      return strikePose(action.impacts, elapsed, monsterX)
    case "cast":
      return castPose(action.impacts, elapsed)
    case "skill":
      return skillPose(action.motion, elapsed)
    case "hit":
      return hitPose(elapsed)
    case "dodge":
      return dodgePose(elapsed)
    case "victory":
      return victoryPose(elapsed)
    case "potion":
      return potionPose(elapsed)
    case "escape":
      return escapePose(elapsed)
    // 躺到時間軸清掉（下一場遭遇、NPC）為止
    case "defeated":
      return hitPose(elapsed) ?? downPose
  }
}

// 出手演到什麼時候：揮擊不含之後的回位
const attackEnd = (type: HeroAttackMotion, impacts: readonly number[]) =>
  type === "strike" ? strikeEnd(impacts) : castEnd(impacts)

// 還在揮（或還在施法）時再出手就接成下一下，不重新起手；已經在回位就重新起手
const withAttack = (motion: HeroMotion, type: HeroAttackMotion, now: number): HeroMotion => {
  const current = currentAction(motion, now)
  if (current?.type === type && now - current.startsAt < attackEnd(type, current.impacts)) {
    const impact = now - current.startsAt + StrikeImpactDelayMilliseconds
    const extended = { ...current, impacts: [...current.impacts, impact] }
    return motion.map((action) => (action === current ? extended : action))
  }
  return startAction(motion, { type, startsAt: now, impacts: [StrikeImpactDelayMilliseconds] }, now)
}

const withCue = (motion: HeroMotion, cue: StageCue, now: number): HeroMotion => {
  switch (cue.type) {
    case "heroAttack":
      return withAttack(motion, cue.motion, now)
    // 挨打從命中的時刻開始；全部沒中時命中前就閃開
    case "monsterAttack": {
      if (cue.target !== "hero") return motion
      const lands = now + StrikeImpactDelayMilliseconds
      return schedule(
        motion,
        [
          cue.damage === null
            ? { type: "dodge", startsAt: lands - HeroDodgeLeadMilliseconds }
            : { type: "hit", startsAt: lands },
        ],
        now,
      )
    }
    case "potion":
      return startAction(motion, { type: "potion", startsAt: now }, now)
    case "skill":
      return cue.caster === "hero"
        ? startAction(motion, { type: "skill", motion: cue.motion, startsAt: now }, now)
        : motion
    default:
      return motion
  }
}

// 播出一筆事件
export const playOnHero = (
  motion: HeroMotion,
  event: BattleEvent,
  dominantAttackKind: AttackKind,
  now: number,
): HeroMotion => {
  switch (event.type) {
    // 換一場：還沒播完的動作全部收掉
    case "encounter":
    case "npc":
      return restingHero
    case "escape":
      return [{ type: "escape", startsAt: now }]
    // 戰敗後躺到床出現；逃跑演到主角跑回來
    case "rest":
      return event.defeated ? motion : motion.filter((action) => action.type === "escape")
    case "defeat":
      return schedule(
        motion,
        [
          event.loser === "Monster"
            ? { type: "victory", startsAt: now + HeroVictoryDelayMilliseconds }
            : { type: "defeated", startsAt: now + StrikeImpactDelayMilliseconds },
        ],
        now,
      )
    default:
      return stageCuesFor(event, dominantAttackKind).reduce(
        (played, cue) => withCue(played, cue, now),
        motion,
      )
  }
}

// 主角此刻的樣子：有動作照動作，沒有就看舞台狀態，兩場之間走路。monsterX 是怪物的站位，揮擊照它算衝多遠
export const heroPose = (
  motion: HeroMotion,
  state: Pick<StageState, "playerDown">,
  monsterX: number,
  now: number,
  march: March,
): Pose => {
  // 沒倒下（例如接回等待的畫面）時不演倒下
  const actions = state.playerDown ? motion : motion.filter((action) => action.type !== "defeated")
  const current = currentAction(actions, now)
  const acting = current && actionPose(current, now - current.startsAt, monsterX)
  if (acting !== null) return acting
  // 倒下的那一擊還沒打到之前先站著；時間軸裡沒有那一擊（例如重新進頁面）就直接躺著
  const falling = actions.some((action) => action.type === "defeated")
  if (state.playerDown && !falling) return downPose
  const { speed, distance } = marchAt(march, now)
  if (speed === 0) return idlePose(now)
  const { bob, lean, height } = walkPose(distance, speed)
  return { ...still, frame: Frame.walking, dy: bob, tilt: lean, scaleY: height }
}

// 影子此刻離站位多遠、看不看得見：只有逃跑時跟著主角離開，主角跑回站位才再出現
export const heroShadow = (motion: HeroMotion, now: number) => {
  const inPlace = { dx: 0, opacity: 1 }
  const current = currentAction(motion, now)
  if (current?.type !== "escape") return inPlace
  const elapsed = now - current.startsAt
  if (elapsed >= EscapeReturnedMilliseconds) return inPlace
  return elapsed < EscapeGone
    ? { dx: escapeRunDistance(elapsed), opacity: 1 }
    : { dx: -EscapeDistance, opacity: 0 }
}
