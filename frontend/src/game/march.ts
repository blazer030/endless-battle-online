import {
  EscapeMarchStartMilliseconds,
  EscapeReturnedMilliseconds,
  EscapeViewFastestMilliseconds,
  EscapeViewSlowdownMilliseconds,
  EscapeViewSpeedRatio,
  EscapeViewStartMilliseconds,
  MarchRampMilliseconds,
  MarchSpeedPixelsPerSecond,
  MarchStartAfterDefeatMilliseconds,
  StandOffSealMilliseconds,
} from "../motion/timings"
import type { BattleEvent } from "./battleEvents"

// 一個時刻（毫秒）的速度（px／秒，負的是往回）；相鄰兩個之間線性變化
type SpeedKey = { readonly at: number; readonly speed: number }

// 行進：distance 是到第一個關鍵格為止走了多遠，最後一個關鍵格之後維持那個速度
export type March = { readonly distance: number; readonly keys: readonly SpeedKey[] }

// 站著不動
export const standingMarch = (now: number): March => ({
  distance: 0,
  keys: [{ at: now, speed: 0 }],
})

// 剛進舞台或剛換地點
export const freshMarch = (now: number): March => ({
  distance: 0,
  keys: [{ at: now, speed: MarchSpeedPixelsPerSecond }],
})

// 此刻的速度與走過的距離
export const marchAt = (march: March, now: number): { speed: number; distance: number } => {
  let { distance } = march
  let previous = march.keys[0]
  for (const key of march.keys.slice(1)) {
    if (now <= previous.at) break
    const until = Math.min(now, key.at)
    const speed =
      previous.speed +
      ((key.speed - previous.speed) * (until - previous.at)) / (key.at - previous.at)
    distance += (((previous.speed + speed) / 2) * (until - previous.at)) / 1000
    if (now < key.at) return { speed, distance }
    previous = key
  }
  return {
    speed: previous.speed,
    distance: distance + (previous.speed * Math.max(0, now - previous.at)) / 1000,
  }
}

// 從此刻起換一組關鍵格，走過的距離接著算
const replaceKeys = (march: March, now: number, ...keys: readonly SpeedKey[]): March => ({
  distance: marchAt(march, now).distance,
  keys,
})

// 立刻站住，走過的距離留著
export const stopMarching = (march: March, now: number) =>
  replaceKeys(march, now, { at: now, speed: 0 })

// 站到 startsAt 才起步
const startMarching = (march: March, now: number, startsAt: number) =>
  replaceKeys(
    march,
    now,
    { at: now, speed: 0 },
    { at: startsAt, speed: 0 },
    { at: startsAt + MarchRampMilliseconds, speed: MarchSpeedPixelsPerSecond },
  )

// 鏡頭往回追逃跑的主角，等他跑回來再起步
const followEscape = (march: March, now: number) => {
  const backward = -EscapeViewSpeedRatio * MarchSpeedPixelsPerSecond
  return replaceKeys(
    march,
    now,
    { at: now, speed: 0 },
    { at: now + EscapeViewStartMilliseconds, speed: 0 },
    { at: now + EscapeViewFastestMilliseconds, speed: backward },
    { at: now + EscapeViewSlowdownMilliseconds, speed: backward },
    { at: now + EscapeReturnedMilliseconds, speed: 0 },
    { at: now + EscapeMarchStartMilliseconds, speed: 0 },
    {
      at: now + EscapeMarchStartMilliseconds + MarchRampMilliseconds,
      speed: MarchSpeedPixelsPerSecond,
    },
  )
}

// 從此刻的速度減到停
const slowDown = (march: March, now: number) =>
  replaceKeys(
    march,
    now,
    { at: now, speed: marchAt(march, now).speed },
    { at: now + MarchRampMilliseconds, speed: 0 },
  )

// 接回沒看到開頭的等待：住宿站著，其他等速走
export const resumeMarch = (march: March, now: number, resting: boolean): March =>
  resting
    ? stopMarching(march, now)
    : replaceKeys(march, now, { at: now, speed: MarchSpeedPixelsPerSecond })

// 住宿：立刻停、不再起步；逃跑正演到一半時照樣捲完，只取消之後的起步
export const cancelStart = (march: March, now: number): March => {
  const lastStill = march.keys.findLastIndex(({ at, speed }) => at >= now && speed <= 0)
  return lastStill === -1 || marchAt(march, now).speed > 0
    ? stopMarching(march, now)
    : { ...march, keys: march.keys.slice(0, lastStill + 1) }
}

// 播出一筆事件
export const playOnMarch = (march: March, event: BattleEvent, now: number): March => {
  switch (event.type) {
    case "encounter":
    case "npc":
      return slowDown(march, now)
    case "defeat":
      return event.loser === "Monster"
        ? startMarching(march, now, now + MarchStartAfterDefeatMilliseconds)
        : stopMarching(march, now)
    case "timeout":
      return startMarching(march, now, now + StandOffSealMilliseconds)
    case "escape":
      return followEscape(march, now)
    case "rest":
      return cancelStart(march, now)
    default:
      return march
  }
}

// 三層背景由後到前；每一層跟著走多少，越遠越慢
export const layerNames = ["far", "mid", "ground"] as const
export type LayerName = (typeof layerNames)[number]
export const LayerRatio = { far: 0.12, mid: 0.35, ground: 1 } as const

// 地面層原圖裡腳站的那一列；遠山與中景往上抬原圖高的幾成
const StandingRow = 742
const LayerLift = { far: 0.09, mid: 0.05, ground: 0 } as const

// 一層畫多大、頂邊在哪裡：三層同一個縮放，地面層的站立線落在地面線上。size 是原圖尺寸
export const layerBox = (
  layer: LayerName,
  size: { width: number; height: number },
  groundLine: number,
) => {
  const scale = groundLine / StandingRow
  const height = size.height * scale
  return { width: size.width * scale, height, top: 0 - LayerLift[layer] * height }
}

// 一層背景往左移多少，折回在一張圖的寬度裡；往回走（距離是負的）也不露出左緣
export const layerShift = (distance: number, ratio: number, width: number) =>
  0 - ((((distance * ratio) % width) + width) % width)

// 走一步多遠（px）；起伏最高、平常的前傾與一步之間前傾的擺動（弧度）；速度低於等速的 1 ÷ 1.4 起跟著變小
const StepLength = 30
const WalkBob = 4
const WalkLean = 0.02
const WalkLeanSwing = 0.06
const WalkFullStrideRatio = 1.4
// 每一步上下壓扁、拉長幾成
const WalkSquash = 0.025

// 行走時的上下起伏（往上為負）、前傾（弧度）與高度倍率（以腳底為準），照走過的距離算
export const walkPose = (distance: number, speed: number) => {
  const stride = Math.min(1, (WalkFullStrideRatio * Math.abs(speed)) / MarchSpeedPixelsPerSecond)
  if (stride === 0) return { bob: 0, lean: 0, height: 1 }
  const phase = (distance / StepLength) * Math.PI
  return {
    bob: -WalkBob * Math.abs(Math.sin(phase)) * stride,
    lean: (WalkLean + WalkLeanSwing * Math.sin(2 * phase)) * stride,
    height: 1 - WalkSquash * Math.cos(2 * phase) * stride,
  }
}
