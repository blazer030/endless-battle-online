import type { BattleEvent } from "./battleEvents"
import { petPlacement, type PetPlacement, type SpriteSheet } from "./battleSprites"
import { arc, easeIn, easeInOut, easeOut, progress, still, type Pose } from "./poseTimeline"
import { petAttackMotion, type PetAttackMotion, type StageState } from "./stageModel"
import {
  AdventureActionMilliseconds,
  HeroCastLeanMilliseconds,
  PetDustMilliseconds,
  PetEntranceFadeInMilliseconds,
  PetEntranceFallMilliseconds,
  PetEntranceSettleMilliseconds,
  PetIdleBreathMilliseconds,
  PetIdleRoundBreathMilliseconds,
  PetStrikeCrouchMilliseconds,
  PetStrikeHoldMilliseconds,
  PetStrikeInFrontMilliseconds,
  PetStrikeReturnMilliseconds,
  StrikeImpactDelayMilliseconds,
} from "../motion/timings"

// 寵物戰鬥圖的格序，跟怪物的一樣
const Frame = { lunge: 1, casting: 2 } as const

// 撲擊時停在怪物前面多遠
const StrikeGap = 78

// 在站位與怪物前面之間走到幾成；y 是離站位多高，往下為正
type Spot = { readonly out: number; readonly y: number }

const home: Spot = { out: 0, y: 0 }
const atMonster: Spot = { out: 1, y: 0 }

const mix = (from: number, to: number, share: number) => from + (to - from) * share

// 從一處跳到另一處，弧高 height
const leap = (from: Spot, to: Spot, share: number, height: number): Spot => ({
  out: mix(from.out, to.out, share),
  y: mix(from.y, to.y, share) - height * arc(share),
})

type Movement = { readonly type: "entrance"; readonly startsAt: number } | Attack

// from 是出手時牠在哪裡；lastImpact 是最後一下命中的時刻（從動作開始算）
type Attack = {
  readonly type: PetAttackMotion
  readonly startsAt: number
  readonly from: Spot
  readonly lastImpact: number
}

// 寵物這一場的時間軸，時間是播出的毫秒數
export type PetMotion = {
  // 帶著寵物、這一場還沒登場
  readonly awaited: boolean
  readonly entered: boolean
  readonly movement: Movement | null
}

export const restingPet: PetMotion = { awaited: false, entered: false, movement: null }

// 身體此刻的樣子；lean 是整隻往前（正）或往後挪多少
type Moving = { readonly spot: Spot; readonly inFront?: boolean; readonly lean?: number } & Partial<
  Pick<Pose, "frame" | "scaleX" | "scaleY" | "opacity">
>

const EntranceHeight = 140

// 從上方落下、彈一下站定
const entranceAt = (elapsed: number): Moving | null => {
  if (elapsed < PetEntranceFallMilliseconds) {
    const fallen = easeIn(elapsed / PetEntranceFallMilliseconds)
    return {
      spot: { ...home, y: -EntranceHeight * (1 - fallen) },
      scaleX: 0.88,
      scaleY: 1.14,
      opacity: progress(elapsed, 0, PetEntranceFadeInMilliseconds),
    }
  }
  const settled = progress(elapsed, PetEntranceFallMilliseconds, PetEntranceSettleMilliseconds)
  if (settled >= 1) return null
  const squash = Math.max(0, 1 - settled * 2)
  return {
    spot: { ...home, y: -14 * arc(settled) },
    scaleX: 1 + 0.14 * squash,
    scaleY: 1 - 0.18 * squash,
  }
}

const strikeLeaves = (lastImpact: number) => lastImpact + PetStrikeHoldMilliseconds

// 原地壓扁、跳到怪物前面命中、停到最後一下打完、跳回站位
const strikeAt = ({ from, lastImpact }: Attack, elapsed: number): Moving | null => {
  if (elapsed < PetStrikeCrouchMilliseconds) {
    const crouch = elapsed / PetStrikeCrouchMilliseconds
    return { spot: from, scaleX: 1 + 0.16 * crouch, scaleY: 1 - 0.18 * crouch }
  }
  const inFront = elapsed < lastImpact + PetStrikeInFrontMilliseconds
  const leaves = strikeLeaves(lastImpact)
  if (elapsed < leaves) {
    const out = progress(
      elapsed,
      PetStrikeCrouchMilliseconds,
      StrikeImpactDelayMilliseconds - PetStrikeCrouchMilliseconds,
    )
    return { spot: leap(from, atMonster, easeInOut(out), 46), inFront, frame: Frame.lunge }
  }
  const back = progress(elapsed, leaves, PetStrikeReturnMilliseconds)
  return back >= 1 ? null : { spot: leap(atMonster, home, easeInOut(back), 28), inFront }
}

// 站在原地施法；上一下撲擊還沒跳回站位時，起手的時候順便回去
const castAt = ({ from }: Attack, elapsed: number): Moving | null =>
  elapsed >= AdventureActionMilliseconds
    ? null
    : {
        spot: leap(from, home, easeInOut(progress(elapsed, 0, PetStrikeCrouchMilliseconds)), 0),
        frame: Frame.casting,
        lean: -3 * easeOut(progress(elapsed, 0, HeroCastLeanMilliseconds)),
      }

const movingAt = ({ movement }: PetMotion, now: number): Moving | null => {
  if (movement === null) return null
  const elapsed = now - movement.startsAt
  switch (movement.type) {
    case "entrance":
      return entranceAt(elapsed)
    case "strike":
      return strikeAt(movement, elapsed)
    case "cast":
      return castAt(movement, elapsed)
  }
}

// 撲擊還在前往或停在怪物前面時再出手就接成下一下，不重新蓄力；其他時候從牠現在的位置重新起手
const withAttack = (motion: PetMotion, type: Attack["type"], now: number): PetMotion => {
  const { movement } = motion
  if (movement?.type === "strike" && now - movement.startsAt < strikeLeaves(movement.lastImpact)) {
    const lastImpact = now - movement.startsAt + StrikeImpactDelayMilliseconds
    return { ...motion, movement: { ...movement, lastImpact } }
  }
  const from = movingAt(motion, now)?.spot ?? home
  return {
    ...motion,
    movement: { type, startsAt: now, from, lastImpact: StrikeImpactDelayMilliseconds },
  }
}

export const playOnPet = (motion: PetMotion, event: BattleEvent, now: number): PetMotion => {
  switch (event.type) {
    case "encounter":
      return { ...restingPet, awaited: event.petName !== null }
    case "npc":
      return restingPet
    case "defeat":
    case "escape":
    case "timeout":
      return { ...motion, awaited: false }
    case "petEnter":
      return { awaited: false, entered: true, movement: { type: "entrance", startsAt: now } }
    case "attack":
      return event.attacker === "Pet" && !event.stunned
        ? withAttack(motion, petAttackMotion(event), now)
        : motion
    default:
      return motion
  }
}

const breath = (now: number, period: number) => Math.sin((now / period) * 2 * Math.PI)

// x 是身體的中線，dx 是離站位多遠（含後傾）；inFront 是畫在主角前面，resting 是這回合不動
export type PetPose = Pose & {
  readonly x: number
  readonly inFront: boolean
  readonly resting: boolean
}

// 寵物此刻的樣子；還沒登場是 null。會飛的除了不動的時候都浮起來
export const petPose = (
  motion: PetMotion,
  state: Pick<StageState, "petIdle">,
  sheet: SpriteSheet,
  monsterX: number,
  now: number,
): PetPose | null => {
  if (!motion.entered) return null
  const placement = petPlacement(sheet)
  const pose = (
    { spot, inFront = false, lean = 0, ...shown }: Moving,
    resting = false,
  ): PetPose => {
    const x = mix(placement.x, monsterX - StrikeGap, spot.out)
    return {
      ...still,
      mirrored: true,
      ...shown,
      inFront,
      resting,
      x,
      dx: x - placement.x + lean,
      dy: spot.y - (resting ? 0 : placement.lift),
    }
  }
  const moving = movingAt(motion, now)
  if (moving !== null) return pose(moving)
  if (state.petIdle)
    return pose(
      {
        spot: home,
        scaleX: 1.07,
        scaleY: 0.86 * (1 + 0.02 * breath(now, PetIdleRoundBreathMilliseconds)),
      },
      true,
    )
  const breathing = breath(now, PetIdleBreathMilliseconds)
  return pose({ spot: home, scaleX: 1 - 0.03 * breathing, scaleY: 1 + 0.04 * breathing })
}

// 影子離站位多遠、多透明：跟著身體左右移動，不跟著跳
export const petShadow = (pose: PetPose | null, placement: PetPlacement) => ({
  dx: pose === null ? 0 : pose.x - placement.x,
  opacity: pose === null ? 0 : pose.opacity,
})

// 血條的顏色：過半、過四分之一、其餘
export const petBarLevel = (healthPoints: number, maximum: number) =>
  healthPoints * 2 > maximum ? "high" : healthPoints * 4 > maximum ? "mid" : "low"

// 落下著地的那一刻起腳邊有一團煙
export const petDustRises = ({ movement }: PetMotion, now: number) =>
  movement?.type === "entrance" &&
  now >= movement.startsAt + PetEntranceFallMilliseconds &&
  now < movement.startsAt + PetEntranceFallMilliseconds + PetDustMilliseconds
