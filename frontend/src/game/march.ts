import {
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

const stop = (march: March, now: number) => replaceKeys(march, now, { at: now, speed: 0 })

// 站到 startsAt 才起步
const startMarching = (march: March, now: number, startsAt: number) =>
  replaceKeys(
    march,
    now,
    { at: now, speed: 0 },
    { at: startsAt, speed: 0 },
    { at: startsAt + MarchRampMilliseconds, speed: MarchSpeedPixelsPerSecond },
  )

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
    ? stop(march, now)
    : replaceKeys(march, now, { at: now, speed: MarchSpeedPixelsPerSecond })

// 播出一筆事件
export const playOnMarch = (march: March, event: BattleEvent, now: number): March => {
  switch (event.type) {
    case "encounter":
    case "npc":
      return slowDown(march, now)
    case "defeat":
      return event.loser === "Monster"
        ? startMarching(march, now, now + MarchStartAfterDefeatMilliseconds)
        : stop(march, now)
    case "timeout":
      return startMarching(march, now, now + StandOffSealMilliseconds)
    case "rest":
      return stop(march, now)
    default:
      return march
  }
}
