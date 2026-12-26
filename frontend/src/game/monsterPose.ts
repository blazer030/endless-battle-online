import type { BattleEvent } from "./battleEvents"
import type { AttackKind } from "./character"
import {
  HeroStandingX,
  MonsterStandingX,
  SpriteScale,
  StageEdgeGap,
  StageWidth,
  type SpriteSheet,
} from "./battleSprites"
import { marchAt, playOnMarch, standingMarch, type March } from "./march"
import {
  arc,
  currentAction,
  easeInOut,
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
  type MonsterAttackMotion,
  type PetAttackMotion,
  type StageCue,
  type StageState,
  type StageTarget,
} from "./stageModel"
import {
  AdventureActionMilliseconds,
  EscapeMonsterFadeMilliseconds,
  MonsterDefeatFadeDelayMilliseconds,
  MonsterDefeatFadeMilliseconds,
  MonsterDefeatFlashMilliseconds,
  MonsterDefeatHitMilliseconds,
  MonsterEntranceLeanMilliseconds,
  MonsterEntranceLeanRadians,
  MonsterEntranceOvershootPixels,
  MonsterEntranceRecoilMilliseconds,
  MonsterEntranceRecoilRadians,
  MonsterEntranceRushMilliseconds,
  MonsterEntranceSettleMilliseconds,
  MonsterHitMilliseconds,
  MonsterHopLeadMilliseconds,
  MonsterHopMilliseconds,
  MonsterLeaveFadeMilliseconds,
  MonsterLungeCrouchMilliseconds,
  MonsterLungeHoldMilliseconds,
  StandOffSealMilliseconds,
  StrikeImpactDelayMilliseconds,
} from "../motion/timings"

// 怪物戰鬥圖的格序
const Frame = { lunge: 1, casting: 2, hit: 3, down: 4 } as const

// flash 是受擊白閃的強度
type MonsterAction = { readonly startsAt: number } & (
  | { readonly type: "entrance" | "cast" | "hop" | "defeated" }
  // lastImpact 是最後一下命中的時刻（從動作開始算）
  | {
      readonly type: "lunge"
      readonly lastImpact: number
      readonly target: StageTarget
    }
  | { readonly type: "hit"; readonly flash: number }
  // 主角離開（膠著、逃跑）後留在原地：ground 是從離開那一刻起算的行進，怪物跟著地面移動
  | { readonly type: "leftBehind"; readonly ground: March; readonly fadesFrom: number }
)

// 怪物的動作時間軸，時間是播出的毫秒數
export type MonsterMotion = readonly MonsterAction[]

export const restingMonster: MonsterMotion = []

// 撲到主角前面多遠
const ContactGap = 66
// 撲擊格往左伸得長時停遠一點：圖案左緣最多到這個 x，才不會蓋住主角
const LungeLeftmostX = 84
// 撲向跳出來擋的寵物：圖案左緣停在這個 x，格中線不離牠太近、也不超過自己的站位
const PetLungeLeftmostX = 144
const PetContactNearestX = 204

// 撲擊命中時格中線離站位多遠
const lungeContact = (sheet: SpriteSheet, target: StageTarget) => {
  const reach = sheet.frameReach[Frame.lunge][0] * SpriteScale
  const contact =
    target === "pet"
      ? Math.min(MonsterStandingX, Math.max(PetContactNearestX, PetLungeLeftmostX + reach))
      : Math.max(HeroStandingX + ContactGap, LungeLeftmostX + reach)
  return contact - MonsterStandingX
}

// 魔法命中的白閃減弱，之後的特效才看得到
const MagicFlash = 0.4
const hitFlash = (motion: HeroAttackMotion | PetAttackMotion) =>
  motion === "cast" ? MagicFlash : 1

// 撲擊從接觸點跳回站位要多久
const LungeReturnMilliseconds =
  AdventureActionMilliseconds - StrikeImpactDelayMilliseconds - MonsterLungeHoldMilliseconds

const lungeLeaves = (lastImpact: number) => lastImpact + MonsterLungeHoldMilliseconds

// 蓄力壓扁、跳到接觸點命中、停到最後一下打完、跳回
const lungePose = (elapsed: number, lastImpact: number, contact: number): Pose | null => {
  const leaves = lungeLeaves(lastImpact)
  if (elapsed >= leaves + LungeReturnMilliseconds) return null
  const lunging = { ...still, frame: Frame.lunge }
  if (elapsed < MonsterLungeCrouchMilliseconds) {
    const crouch = elapsed / MonsterLungeCrouchMilliseconds
    return { ...lunging, scaleX: 1 + 0.16 * crouch, scaleY: 1 - 0.18 * crouch }
  }
  if (elapsed < StrikeImpactDelayMilliseconds) {
    const leap = progress(
      elapsed,
      MonsterLungeCrouchMilliseconds,
      StrikeImpactDelayMilliseconds - MonsterLungeCrouchMilliseconds,
    )
    return { ...lunging, dx: contact * easeInOut(leap), dy: -42 * arc(leap) }
  }
  if (elapsed < leaves) return { ...lunging, dx: contact }
  const back = progress(elapsed, leaves, LungeReturnMilliseconds)
  return { ...lunging, dx: contact * (1 - easeInOut(back)), dy: -26 * arc(back) }
}

// 往後彈、抖一下、壓扁
const hitPose = (elapsed: number, flash: number): Pose | null => {
  if (elapsed >= MonsterHitMilliseconds) return null
  const value = elapsed / MonsterHitMilliseconds
  const left = 1 - value
  return {
    ...still,
    frame: Frame.hit,
    dx: 12 * (1 - easeOut(value)) + 6 * Math.sin(46 * value) * left,
    scaleX: 1 + 0.08 * left,
    scaleY: 1 - 0.12 * left,
    flash: flash * (1 - progress(value, 0.4, 0.6)),
  }
}

const hopPose = (elapsed: number): Pose | null => {
  if (elapsed >= MonsterHopMilliseconds) return null
  const away = arc(elapsed / MonsterHopMilliseconds)
  return { ...still, dx: 22 * away, dy: -18 * away }
}

const defeatedPose = (elapsed: number): Pose =>
  elapsed < MonsterDefeatHitMilliseconds
    ? { ...still, frame: Frame.hit, flash: 1 }
    : {
        ...still,
        frame: Frame.down,
        flash: 1 - progress(elapsed, MonsterDefeatHitMilliseconds, MonsterDefeatFlashMilliseconds),
        opacity:
          1 - progress(elapsed, MonsterDefeatFadeDelayMilliseconds, MonsterDefeatFadeMilliseconds),
      }

const EntranceMilliseconds = MonsterEntranceRushMilliseconds + MonsterEntranceSettleMilliseconds

// 遭遇後從舞台右緣外衝進來、衝過站位再退回：離站位多遠（往右為正）、
// 傾斜多少（弧度，負的往主角那邊倒）。
// standingX 是站位，idleLeftReach 是待機格的左伸（格內 px）
export const monsterEntrance = (standingX: number, idleLeftReach: number, elapsed: number) => {
  const distance = StageWidth + StageEdgeGap - standingX + idleLeftReach * SpriteScale
  const rush = progress(elapsed, 0, MonsterEntranceRushMilliseconds)
  const settle = progress(
    elapsed,
    MonsterEntranceRushMilliseconds,
    MonsterEntranceSettleMilliseconds,
  )
  return {
    displacement:
      distance * (1 - rush) ** 2 -
      MonsterEntranceOvershootPixels * easeInOut(rush) * (1 - easeInOut(settle)),
    tilt:
      MonsterEntranceRecoilRadians *
        arc(progress(elapsed, MonsterEntranceLeanMilliseconds, MonsterEntranceRecoilMilliseconds)) -
      MonsterEntranceLeanRadians * arc(progress(elapsed, 0, MonsterEntranceLeanMilliseconds)),
  }
}

// 不是出手也不是挨打、整隻帶著名牌與影子移動：進場，或主角離開後跟著地面退走、淡出。其他時候 null
const travelAt = (motion: MonsterMotion, sheet: SpriteSheet, now: number) => {
  const current = currentAction(motion, now)
  if (current === null) return null
  const elapsed = now - current.startsAt
  switch (current.type) {
    case "entrance":
      return elapsed >= EntranceMilliseconds
        ? null
        : {
            ...monsterEntrance(MonsterStandingX, sheet.frameReach[0][0], elapsed),
            opacity: 1,
          }
    case "leftBehind":
      return {
        displacement: 0 - marchAt(current.ground, elapsed).distance,
        tilt: 0,
        opacity: 1 - progress(elapsed, current.fadesFrom, MonsterLeaveFadeMilliseconds),
      }
    default:
      return null
  }
}

const actionPose = (action: MonsterAction, elapsed: number, sheet: SpriteSheet): Pose | null => {
  switch (action.type) {
    // 進場與退走由 travelAt 算，姿勢照常待機
    case "entrance":
    case "leftBehind":
      return null
    case "lunge":
      return lungePose(elapsed, action.lastImpact, lungeContact(sheet, action.target))
    case "cast":
      return elapsed >= AdventureActionMilliseconds ? null : { ...still, frame: Frame.casting }
    case "hit":
      return hitPose(elapsed, action.flash)
    case "hop":
      return hopPose(elapsed)
    case "defeated":
      return defeatedPose(elapsed)
  }
}

// 還在前往或停在接觸點時再打同一個對象就接成下一下，不重新蓄力；已經在回位就重新起手
const withAttack = (
  motion: MonsterMotion,
  type: MonsterAttackMotion,
  target: StageTarget,
  now: number,
): MonsterMotion => {
  if (type === "cast") return startAction(motion, { type, startsAt: now }, now)
  const current = currentAction(motion, now)
  if (
    current?.type === "lunge" &&
    current.target === target &&
    now - current.startsAt < lungeLeaves(current.lastImpact)
  ) {
    const lastImpact = now - current.startsAt + StrikeImpactDelayMilliseconds
    return motion.map((action) => (action === current ? { ...current, lastImpact } : action))
  }
  return startAction(
    motion,
    { type, startsAt: now, lastImpact: StrikeImpactDelayMilliseconds, target },
    now,
  )
}

const withCue = (motion: MonsterMotion, cue: StageCue, now: number): MonsterMotion => {
  switch (cue.type) {
    // 挨打從命中的時刻開始；主角全部沒中時命中前就往後跳
    case "heroAttack": {
      const lands = now + StrikeImpactDelayMilliseconds
      return schedule(
        motion,
        [
          cue.damage === null
            ? { type: "hop", startsAt: lands - MonsterHopLeadMilliseconds }
            : { type: "hit", startsAt: lands, flash: hitFlash(cue.motion) },
        ],
        now,
      )
    }
    case "petAttack":
      return cue.damage === null
        ? motion
        : schedule(
            motion,
            [
              {
                type: "hit",
                startsAt: now + StrikeImpactDelayMilliseconds,
                flash: hitFlash(cue.motion),
              },
            ],
            now,
          )
    case "monsterAttack":
      return withAttack(motion, cue.motion, cue.target, now)
    case "skill":
      return cue.caster === "monster"
        ? startAction(motion, { type: "cast", startsAt: now }, now)
        : motion
    default:
      return motion
  }
}

const leftBehind = (event: BattleEvent, fadesFrom: number, now: number): MonsterAction => ({
  type: "leftBehind",
  startsAt: now,
  ground: playOnMarch(standingMarch(0), event, 0),
  fadesFrom,
})

// 播出一筆事件；dominantAttackKind 是主角的職業偏哪一邊
export const playOnMonster = (
  motion: MonsterMotion,
  event: BattleEvent,
  dominantAttackKind: AttackKind,
  now: number,
): MonsterMotion => {
  switch (event.type) {
    case "encounter":
      return [{ type: "entrance", startsAt: now }]
    case "escape":
      return [leftBehind(event, EscapeMonsterFadeMilliseconds, now)]
    case "timeout":
      return [leftBehind(event, StandOffSealMilliseconds, now)]
    // 住宿取消了起步，留在原地的怪物腳下的地面也跟著停
    case "rest":
      return motion.map((action) =>
        action.type === "leftBehind"
          ? { ...action, ground: playOnMarch(action.ground, event, now - action.startsAt) }
          : action,
      )
    case "defeat":
      return event.loser === "Monster"
        ? schedule(
            motion,
            [{ type: "defeated", startsAt: now + StrikeImpactDelayMilliseconds }],
            now,
          )
        : motion
    default:
      return stageCuesFor(event, dominantAttackKind).reduce(
        (played, cue) => withCue(played, cue, now),
        motion,
      )
  }
}

const standingPose = (
  motion: MonsterMotion,
  state: Pick<StageState, "monsterDefeated">,
  sheet: SpriteSheet,
  now: number,
): Pose => {
  const current = currentAction(motion, now)
  const acting = current && actionPose(current, now - current.startsAt, sheet)
  if (acting !== null) return acting
  // 倒下的那一擊還沒打到之前先站著；時間軸裡沒有那一擊時已經不見了
  const falling = motion.some((action) => action.type === "defeated")
  return state.monsterDefeated && !falling ? { ...still, opacity: 0 } : idlePose(now)
}

// 怪物此刻的樣子；會飛的除了倒下格都浮在地面線上方
export const monsterPose = (
  motion: MonsterMotion,
  state: Pick<StageState, "monsterDefeated">,
  sheet: SpriteSheet,
  now: number,
): Pose => {
  const travel = travelAt(motion, sheet, now)
  const pose = standingPose(motion, state, sheet, now)
  const lift = pose.frame === Frame.down ? 0 : sheet.hover * SpriteScale
  const lifted = { ...pose, dy: pose.dy - lift }
  if (travel === null) return lifted
  const { displacement, tilt, opacity } = travel
  return { ...lifted, dx: displacement, tilt, opacity }
}

// 名牌與影子此刻離站位多遠、多透明：只跟著進場與退走，不跟出手與挨打
export const monsterCompanions = (motion: MonsterMotion, sheet: SpriteSheet, now: number) => {
  const travel = travelAt(motion, sheet, now)
  return travel === null
    ? { dx: 0, opacity: 1 }
    : { dx: travel.displacement, opacity: travel.opacity }
}
