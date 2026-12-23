import { describe, expect, it } from "vitest"
import { encounter } from "../ui/adventure/testing"
import type { BattleEvent } from "./battleEvents"
import { marchAt, playOnMarch, standingMarch, type March } from "./march"

const monsterDefeated: BattleEvent = { type: "defeat", atSeconds: 1, loser: "Monster" }

// 站著的舞台上依序在各個時刻（毫秒）播事件
const played = (
  events: readonly (readonly [number, BattleEvent])[],
  from: March = standingMarch(0),
) => events.reduce((march, [now, event]) => playOnMarch(march, event, now), from)

const expectMarch = (march: March, now: number, speed: number, distance: number) => {
  const shown = marchAt(march, now)
  expect(shown.speed).toBeCloseTo(speed, 6)
  expect(shown.distance).toBeCloseTo(distance, 6)
}

describe("兩場之間行進", () => {
  // 規格 adventure-screen「From a defeated monster to the next encounter」
  it.each([
    [1000, 0, 0],
    [1300, 0, 0],
    [1550, 32, 4],
    [1800, 64, 16],
    [2800, 64, 80],
  ])("打倒後 %i 毫秒：時速 %f、走了 %f", (now, speed, distance) => {
    expectMarch(played([[0, monsterDefeated]]), now, speed, distance)
  })
  it.each([
    [5500, 64, 252.8],
    [5750, 32, 264.8],
    [6000, 0, 268.8],
    [7000, 0, 268.8],
  ])("5500 毫秒遭遇，%i 毫秒：時速 %f、走了 %f", (now, speed, distance) => {
    expectMarch(
      played([
        [0, monsterDefeated],
        [5500, encounter()],
      ]),
      now,
      speed,
      distance,
    )
  })
})
