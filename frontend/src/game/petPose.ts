import { HeroStandingX, petPlacement, type PetPlacement, type SpriteSheet } from "./battleSprites"
import { skillOpponent, strikeHit, type BattleEvent } from "./battleEvents"
import { arc, easeIn, easeInOut, easeOut, progress, still, type Pose } from "./poseTimeline"
import { petAttackMotion, type StageState } from "./stageModel"
import {
  AdventureActionMilliseconds,
  HeroCastLeanMilliseconds,
  PetDustMilliseconds,
  PetEntranceFadeInMilliseconds,
  PetEntranceFallMilliseconds,
  PetEntranceSettleMilliseconds,
  PetFallFadeDelayMilliseconds,
  PetFallFadeMilliseconds,
  PetFallHitMilliseconds,
  PetFallSmokeMilliseconds,
  PetGuardArriveMilliseconds,
  PetGuardHoldMilliseconds,
  PetGuardInFrontMilliseconds,
  PetGuardReturnMilliseconds,
  PetHeroDefeatFadeDelayMilliseconds,
  PetHeroDefeatFadeMilliseconds,
  PetHitMilliseconds,
  PetIdleBreathMilliseconds,
  PetIdleRoundBreathMilliseconds,
  PetLeaveAfterWinMilliseconds,
  PetLeaveHopMilliseconds,
  PetLeaveMilliseconds,
  PetPillarAfterFallAwayMilliseconds,
  PetPillarAfterFallAtHomeMilliseconds,
  PetPillarMilliseconds,
  PetReturnFallFadeDelayMilliseconds,
  PetReturnFallFadeMilliseconds,
  PetReturnFallHitMilliseconds,
  PetReturnFallSmokeMilliseconds,
  PetRiseDelayMilliseconds,
  PetRiseMilliseconds,
  PetStrikeCrouchMilliseconds,
  PetStrikeHoldMilliseconds,
  PetStrikeInFrontMilliseconds,
  PetStrikeReturnMilliseconds,
  StrikeImpactDelayMilliseconds,
} from "../motion/timings"

// 寵物戰鬥圖的格序，跟怪物的一樣
const Frame = { lunge: 1, casting: 2, hit: 3, down: 4 } as const

// 擋怪物時站在主角前面；撲擊時停在怪物前面多遠
const GuardX = HeroStandingX + 60
const StrikeGap = 78

// 在站位、怪物前面、擋的位置三處之間的哪裡（後兩者的比重，其餘是站位）；y 往下為正
type Spot = { readonly monster: number; readonly guard: number; readonly y: number }

const home: Spot = { monster: 0, guard: 0, y: 0 }
const atMonster: Spot = { ...home, monster: 1 }
const atGuard: Spot = { ...home, guard: 1 }

const mix = (from: number, to: number, share: number) => from + (to - from) * share

// 從一處跳到另一處，弧高 height
const leap = (from: Spot, to: Spot, share: number, height: number): Spot => ({
  monster: mix(from.monster, to.monster, share),
  guard: mix(from.guard, to.guard, share),
  y: mix(from.y, to.y, share) - height * arc(share),
})

// from 是動作開始時牠在哪裡；lastImpact 是最後一下命中的時刻（從動作開始算）
type Action = {
  readonly type: "strike" | "cast" | "guard"
  readonly startsAt: number
  readonly from: Spot
  readonly lastImpact: number
}

// 寵物這一場的時間軸，時間是播出的毫秒數
export type PetMotion = {
  // 帶著寵物、這一場還沒登場
  readonly awaited: boolean
  readonly entered: boolean
  readonly movement: Action | { readonly type: "entrance"; readonly startsAt: number } | null
  // 挨打的時刻：疊在移動上，不打斷移動
  readonly hits: readonly number[]
  // landsAt 是打倒牠的傷害落下的時刻；returning 是接著會被叫回來，倒得快一點
  readonly fall: { readonly landsAt: number; readonly returning: boolean } | null
  // 光柱升起的時刻
  readonly risesAt: number | null
  readonly leave: { readonly type: "run" | "fade"; readonly startsAt: number } | null
}

export const restingPet: PetMotion = {
  awaited: false,
  entered: false,
  movement: null,
  hits: [],
  fall: null,
  risesAt: null,
  leave: null,
}

// 身體此刻在哪裡、哪一格、怎麼變形
type Moving = { readonly spot: Spot; readonly inFront: boolean } & Partial<
  Pick<Pose, "frame" | "scaleX" | "scaleY" | "opacity">
> & { readonly lean?: number }

const EntranceHeight = 140

const entranceAt = (elapsed: number): Moving | null => {
  if (elapsed < PetEntranceFallMilliseconds) {
    const fallen = easeIn(elapsed / PetEntranceFallMilliseconds)
    return {
      spot: { ...home, y: -EntranceHeight * (1 - fallen) },
      inFront: false,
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
    inFront: false,
    scaleX: 1 + 0.14 * squash,
    scaleY: 1 - 0.18 * squash,
  }
}

const strikeLeaves = (lastImpact: number) => lastImpact + PetStrikeHoldMilliseconds

// 原地壓扁、跳到怪物前面命中、停到最後一下打完、跳回站位
const strikeAt = ({ from, lastImpact }: Action, elapsed: number): Moving | null => {
  const inFront =
    elapsed >= PetStrikeCrouchMilliseconds && elapsed < lastImpact + PetStrikeInFrontMilliseconds
  if (elapsed < PetStrikeCrouchMilliseconds) {
    const crouch = elapsed / PetStrikeCrouchMilliseconds
    return { spot: from, inFront, scaleX: 1 + 0.16 * crouch, scaleY: 1 - 0.18 * crouch }
  }
  const out = progress(
    elapsed,
    PetStrikeCrouchMilliseconds,
    StrikeImpactDelayMilliseconds - PetStrikeCrouchMilliseconds,
  )
  const leaves = strikeLeaves(lastImpact)
  if (elapsed < leaves)
    return { spot: leap(from, atMonster, easeInOut(out), 46), inFront, frame: Frame.lunge }
  const back = progress(elapsed, leaves, PetStrikeReturnMilliseconds)
  return back >= 1 ? null : { spot: leap(atMonster, home, easeInOut(back), 28), inFront }
}

// 施法格留到最後一下的事件後滿一個動作
const castEnds = (lastImpact: number) =>
  lastImpact - StrikeImpactDelayMilliseconds + AdventureActionMilliseconds

// 站在原地施法；上一個動作還沒跳回站位時，起手的時候順便跳回去
const castAt = ({ from, lastImpact }: Action, elapsed: number): Moving | null => {
  if (elapsed >= castEnds(lastImpact)) return null
  return {
    spot: leap(from, home, easeInOut(progress(elapsed, 0, PetStrikeCrouchMilliseconds)), 0),
    inFront: false,
    frame: Frame.casting,
    lean: -3 * easeOut(progress(elapsed, 0, HeroCastLeanMilliseconds)),
  }
}

const guardLeaves = (lastImpact: number) => lastImpact + PetGuardHoldMilliseconds

// 跳到主角前面、停到最後一下打完、跳回站位
const guardAt = ({ from, lastImpact }: Action, elapsed: number): Moving | null => {
  const leaves = guardLeaves(lastImpact)
  const inFront =
    elapsed >= PetGuardInFrontMilliseconds && elapsed < leaves + PetGuardReturnMilliseconds / 2
  if (elapsed < leaves) {
    const out = progress(elapsed, 0, PetGuardArriveMilliseconds)
    return { spot: leap(from, atGuard, easeInOut(out), 24), inFront }
  }
  const back = progress(elapsed, leaves, PetGuardReturnMilliseconds)
  return back >= 1 ? null : { spot: leap(atGuard, home, easeInOut(back), 14), inFront }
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
    case "guard":
      return guardAt(movement, elapsed)
  }
}

const spotAt = (motion: PetMotion, now: number) => movingAt(motion, now)?.spot ?? home

const isHome = ({ monster, guard }: Spot) => monster === 0 && guard === 0

// 在場、沒有正在倒下（叫回來的算在場）
const onField = ({ entered, fall, risesAt }: PetMotion) =>
  entered && (fall === null || risesAt !== null)

// 牠的動作或打牠的動作開始：叫回還沒播完的收掉，直接站在站位
const interrupted = (motion: PetMotion): PetMotion =>
  motion.risesAt === null
    ? motion
    : { ...motion, movement: null, hits: [], fall: null, risesAt: null }

const withHit = (motion: PetMotion, landsAt: number): PetMotion => ({
  ...motion,
  hits: [...motion.hits, landsAt],
})

const leavesOf = { strike: strikeLeaves, cast: castEnds, guard: guardLeaves } as const

// 還在前往或停在那裡時再來同一種就接著，不重新起跳；其他時候從牠現在的位置重新開始
const withAction = (motion: PetMotion, type: Action["type"], now: number): PetMotion => {
  const { movement } = motion
  const continues =
    movement !== null &&
    movement.type !== "entrance" &&
    movement.type === type &&
    now - movement.startsAt < leavesOf[movement.type](movement.lastImpact)
  if (continues) {
    const lastImpact = now - movement.startsAt + StrikeImpactDelayMilliseconds
    return { ...motion, movement: { ...movement, lastImpact } }
  }
  return {
    ...motion,
    movement: {
      type,
      startsAt: now,
      from: spotAt(motion, now),
      lastImpact: StrikeImpactDelayMilliseconds,
    },
    hits: [],
  }
}

const withGuard = (motion: PetMotion, hit: boolean, now: number) => {
  const guarding = withAction(motion, "guard", now)
  return hit ? withHit(guarding, now + StrikeImpactDelayMilliseconds) : guarding
}

// 前一筆事件的傷害什麼時候落下：持續傷害當下就扣，其他等到命中
const landingOf = (previous: BattleEvent | null, now: number) =>
  previous?.type === "skill" && previous.lasting ? now : now + StrikeImpactDelayMilliseconds

const revived = (event: BattleEvent | null) =>
  event?.type === "skill" && event.triggerKind === "PetRevived"

const leaving = (motion: PetMotion, type: "run" | "fade", startsAt: number): PetMotion => ({
  ...motion,
  awaited: false,
  leave: onField(motion) && motion.leave === null ? { type, startsAt } : motion.leave,
})

// 播出一筆事件；previous 是同一批裡的前一筆，用來分辨怎麼倒下、是不是叫回來的
export const playOnPet = (
  motion: PetMotion,
  event: BattleEvent,
  previous: BattleEvent | null,
  now: number,
): PetMotion => {
  switch (event.type) {
    case "encounter":
      return { ...restingPet, awaited: event.petName !== null }
    case "npc":
      return restingPet
    case "petEnter": {
      const { fall } = motion
      if (fall === null || !revived(previous))
        return { ...restingPet, entered: true, movement: { type: "entrance", startsAt: now } }
      const delay = isHome(spotAt(motion, fall.landsAt))
        ? PetPillarAfterFallAtHomeMilliseconds
        : PetPillarAfterFallAwayMilliseconds
      return { ...motion, fall: { ...fall, returning: true }, risesAt: fall.landsAt + delay }
    }
    case "petDefeat":
      return { ...motion, fall: { landsAt: landingOf(previous, now), returning: false } }
    case "defeat":
      return event.loser === "Monster"
        ? leaving(motion, "run", now + PetLeaveAfterWinMilliseconds)
        : leaving(motion, "fade", landingOf(previous, now) + PetHeroDefeatFadeDelayMilliseconds)
    case "escape":
    case "timeout":
      return leaving(motion, "run", now)
    case "petIdle":
      return interrupted(motion)
    case "attack": {
      if (!onField(motion)) return motion
      if (event.attacker === "Pet") {
        const ready = interrupted(motion)
        return event.stunned ? ready : withAction(ready, petAttackMotion(event), now)
      }
      return event.target === "Pet" && !event.stunned
        ? withGuard(interrupted(motion), strikeHit(event), now)
        : motion
    }
    case "skill": {
      if (!onField(motion) || event.damage <= 0 || skillOpponent(event) !== "Pet") return motion
      const ready = interrupted(motion)
      if (event.lasting) return withHit(ready, now)
      return event.triggered
        ? withHit(ready, now + StrikeImpactDelayMilliseconds)
        : withGuard(ready, true, now)
    }
    default:
      return motion
  }
}

const breath = (now: number, period: number) => Math.sin((now / period) * 2 * Math.PI)

// 往後彈、抖一下、白閃
const recoil = (elapsed: number) => {
  const value = elapsed / PetHitMilliseconds
  return {
    shift: -12 * (1 - easeOut(value)) + 5 * Math.sin(46 * value) * (1 - value),
    flash: 1 - progress(value, 0.4, 0.6),
  }
}

// x 是身體的中線（不含挨打的抖動），dx 是離站位多遠；inFront 是畫在主角前面，resting 是這回合不動
export type PetPose = Pose & {
  readonly x: number
  readonly inFront: boolean
  readonly resting: boolean
}

const xOf = ({ monster, guard }: Spot, placement: PetPlacement, monsterX: number) =>
  placement.x + monster * (monsterX - StrikeGap - placement.x) + guard * (GuardX - placement.x)

// 倒下的時刻起就停在那裡，不跳回
const fallingFrom = ({ fall }: PetMotion, now: number) =>
  fall === null ? now : Math.min(now, fall.landsAt)

// 傷害落下時牠在哪裡：跳字的中線
export const petHitX = (motion: PetMotion, sheet: SpriteSheet, monsterX: number, at: number) =>
  xOf(spotAt(motion, fallingFrom(motion, at)), petPlacement(sheet), monsterX)

// 倒下淡出到剩多少；elapsed 從傷害落下起算
const fallOpacity = (elapsed: number, returning: boolean) =>
  1 -
  (returning
    ? progress(elapsed, PetReturnFallFadeDelayMilliseconds, PetReturnFallFadeMilliseconds)
    : progress(elapsed, PetFallFadeDelayMilliseconds, PetFallFadeMilliseconds))

const grownAt = (risesAt: number, now: number) =>
  easeOut(progress(now, risesAt + PetRiseDelayMilliseconds, PetRiseMilliseconds))

// 寵物此刻的樣子；不在舞台上是 null。會飛的除了倒下格與不動的時候都浮起來
export const petPose = (
  motion: PetMotion,
  state: Pick<StageState, "petIdle">,
  sheet: SpriteSheet,
  monsterX: number,
  now: number,
): PetPose | null => {
  const { entered, fall, risesAt, leave } = motion
  if (!entered) return null
  const placement = petPlacement(sheet)
  const pose = (spot: Spot, changes: Partial<PetPose> & { shift?: number }): PetPose => {
    const { shift = 0, ...shown } = changes
    const x = xOf(spot, placement, monsterX)
    const grounded = shown.frame === Frame.down || shown.resting === true
    return {
      ...still,
      mirrored: true,
      inFront: false,
      resting: false,
      ...shown,
      x,
      dx: x - placement.x + shift,
      dy: spot.y - (grounded ? 0 : placement.lift),
    }
  }

  if (leave !== null && now >= leave.startsAt) {
    const elapsed = now - leave.startsAt
    const from = risesAt === null ? spotAt(motion, leave.startsAt) : home
    if (leave.type === "fade") {
      const faded = progress(elapsed, 0, PetHeroDefeatFadeMilliseconds)
      return faded >= 1 ? null : pose(from, { opacity: 1 - faded })
    }
    if (elapsed >= PetLeaveMilliseconds) return null
    if (elapsed < PetLeaveHopMilliseconds)
      return pose({ ...from, y: from.y - 16 * arc(elapsed / PetLeaveHopMilliseconds) }, {})
    const run = progress(
      elapsed,
      PetLeaveHopMilliseconds,
      PetLeaveMilliseconds - PetLeaveHopMilliseconds,
    )
    const standing = pose({ ...from, y: -14 * Math.abs(Math.sin(run * 2 * Math.PI)) }, {})
    const x = mix(standing.x, placement.offStageX, run)
    return {
      ...standing,
      mirrored: false,
      x,
      dx: x - placement.x,
      opacity: 1 - progress(run, 0.55, 0.45),
    }
  }

  const breathing = breath(now, PetIdleBreathMilliseconds)
  const standing = { scaleX: 1 - 0.03 * breathing, scaleY: 1 + 0.04 * breathing }
  if (risesAt !== null && now > risesAt + PetRiseDelayMilliseconds) {
    const grown = grownAt(risesAt, now)
    return pose(home, { scaleX: standing.scaleX * grown, scaleY: standing.scaleY * grown })
  }

  if (fall !== null && now >= fall.landsAt) {
    const elapsed = now - fall.landsAt
    const opacity = fallOpacity(elapsed, fall.returning)
    const hitFor = fall.returning ? PetReturnFallHitMilliseconds : PetFallHitMilliseconds
    const { monster, guard } = spotAt(motion, fall.landsAt)
    if (opacity === 0) return null
    return pose(
      { monster, guard, y: 0 },
      elapsed < hitFor
        ? { frame: Frame.hit, flash: 1 - elapsed / hitFor, inFront: true }
        : { frame: Frame.down, opacity, inFront: true },
    )
  }

  const moving = movingAt(motion, now)
  const landed = motion.hits.findLast((at) => at <= now && now - at < PetHitMilliseconds)
  if (moving === null && landed === undefined && state.petIdle)
    return pose(home, {
      resting: true,
      scaleX: 1.07,
      scaleY: 0.86 * (1 + 0.02 * breath(now, PetIdleRoundBreathMilliseconds)),
    })
  const { spot, lean, ...shown } = moving ?? { spot: home, lean: 0, ...standing }
  if (landed === undefined) return pose(spot, { ...shown, shift: lean })
  const { shift, flash } = recoil(now - landed)
  return pose(spot, { ...shown, frame: Frame.hit, flash, shift })
}

// 影子中心離站位多遠、多透明：跟著身體左右移動，不跟著跳
export const petShadow = (pose: PetPose | null, placement: PetPlacement) => ({
  dx: pose === null ? 0 : pose.x - placement.x,
  opacity: pose === null ? 0 : pose.opacity * Math.min(1, pose.scaleX),
})

// 血條此刻多透明；emptied 是正在倒下（叫回來的 HP 要等光柱升起才算數）
export const petBar = (motion: PetMotion, now: number) => {
  const { entered, fall, risesAt, leave } = motion
  const gone = { opacity: 0, emptied: false }
  if (!entered || (leave !== null && now >= leave.startsAt)) return gone
  if (fall === null) return { opacity: 1, emptied: false }
  if (risesAt !== null && now > risesAt + PetRiseDelayMilliseconds)
    return { opacity: grownAt(risesAt, now), emptied: false }
  return { opacity: fallOpacity(now - fall.landsAt, fall.returning), emptied: true }
}

// 光柱此刻：伸長到幾成、多透明；沒有時 null
export const petPillar = ({ risesAt, leave }: PetMotion, now: number) => {
  if (risesAt === null || now < risesAt || (leave !== null && now >= leave.startsAt)) return null
  const elapsed = now - risesAt
  if (elapsed >= PetPillarMilliseconds) return null
  return {
    height: easeOut(progress(elapsed, 0, PetRiseDelayMilliseconds)),
    opacity: 1 - progress(elapsed, PetPillarMilliseconds / 2, PetPillarMilliseconds / 2),
  }
}

// 血條的顏色：過半、過四分之一、其餘
export const petBarLevel = (healthPoints: number, maximum: number) =>
  healthPoints * 2 > maximum ? "high" : healthPoints * 4 > maximum ? "mid" : "low"

const dustAt = (from: number, now: number) => now >= from && now < from + PetDustMilliseconds

// 落下著地的那一刻起腳邊有一團煙
export const petDustRises = ({ movement }: PetMotion, now: number) =>
  movement?.type === "entrance" && dustAt(movement.startsAt + PetEntranceFallMilliseconds, now)

// 倒下時在倒的地方起一團煙
export const petSmokeRises = ({ fall }: PetMotion, now: number) =>
  fall !== null &&
  dustAt(
    fall.landsAt + (fall.returning ? PetReturnFallSmokeMilliseconds : PetFallSmokeMilliseconds),
    now,
  )
