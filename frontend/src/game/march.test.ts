import { describe, expect, it } from "vitest"
import { encounter } from "../ui/adventure/testing"
import type { BattleEvent } from "./battleEvents"
import {
  freshMarch,
  layerShift,
  LayerRatio,
  marchAt,
  playOnMarch,
  resumeMarch,
  standingMarch,
  type March,
  walkPose,
} from "./march"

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

  const interval: BattleEvent = { type: "interval", atSeconds: 1.5, waitSeconds: 5 }

  // 規格 adventure-screen「The next encounter arrives late」
  it("遭遇晚到就一直走，播出後才減速", () => {
    const waiting = played([
      [0, monsterDefeated],
      [500, interval],
    ])
    const late = playOnMarch(waiting, encounter(), 9000)

    expect(marchAt(waiting, 6000).speed).toBe(64)
    expect(marchAt(waiting, 8900).speed).toBe(64)
    expect(marchAt(late, 9000).speed).toBe(64)
    expect(marchAt(late, 9250).speed).toBe(32)
    expect(marchAt(late, 9500).speed).toBe(0)
  })

  // 規格 adventure-screen「A stage with nothing played yet」
  it("剛進舞台就等速走，距離從 0 算起", () => {
    expectMarch(freshMarch(2000), 2000, 64, 0)
    expectMarch(freshMarch(2000), 3000, 64, 64)
  })

  const rest: BattleEvent = {
    type: "rest",
    atSeconds: 1.5,
    cost: 0,
    experiencePenalty: false,
    waitSeconds: 15,
    defeated: false,
  }

  // 規格 adventure-screen「A rest cancels the start」
  it("還沒起步就住宿：不起步", () => {
    const march = played([
      [0, monsterDefeated],
      [500, rest],
    ])

    for (const now of [1300, 1800, 5000]) expect(marchAt(march, now).speed).toBe(0)
  })

  // 規格 adventure-screen「Marching between fights」：住宿一播出就停，不管走到哪
  it("走到一半住宿：速度立刻歸零", () => {
    const march = played([
      [0, monsterDefeated],
      [3000, rest],
    ])

    for (const now of [3000, 3100, 9000]) expectMarch(march, now, 0, 92.8)
  })

  // 規格 adventure-screen「After a timeout」
  it.each([
    [1000, 0],
    [1400, 0],
    [1650, 32],
    [1900, 64],
    [4000, 64],
  ])("膠著後 %i 毫秒：時速 %f", (now, speed) => {
    const march = played([[0, { type: "timeout", atSeconds: 16, rounds: 20, damageDealt: 90 }]])

    expect(marchAt(march, now).speed).toBeCloseTo(speed, 6)
  })

  // 規格 adventure-screen「The hero stands still after a rest」
  it("住宿結束後原地遭遇，不走路", () => {
    const march = played([
      [0, monsterDefeated],
      [500, rest],
      [15_500, encounter()],
    ])

    for (const now of [500, 8000, 15_500, 15_600, 16_500]) expect(marchAt(march, now).speed).toBe(0)
  })

  it("主角倒下後不走", () => {
    const march = played([[0, { type: "defeat", atSeconds: 1, loser: "Player" }]])

    expect(marchAt(march, 5000)).toEqual({ speed: 0, distance: 0 })
  })

  // 規格 adventure-screen「Marching between fights」：NPC 跟遭遇一樣 0.5 秒停下，之後的間隔不再起步
  it("遇到 NPC 停下，站到下一個遭遇", () => {
    const march = played(
      [
        [1000, { type: "npc", atSeconds: 1, monsterId: "npc-1", name: "探險者", message: null }],
        [1000, interval],
      ],
      freshMarch(0),
    )

    expectMarch(march, 1250, 32, 76)
    expectMarch(march, 1500, 0, 80)
    expectMarch(march, 6000, 0, 80)
  })

  // 規格 battle-pacing「The adventure screen resumes a wait it did not see begin」
  it("接回等待：住宿就站著，其他就等速走，走過的距離留著", () => {
    const walked = resumeMarch(freshMarch(0), 1000, true)

    expectMarch(walked, 1000, 0, 64)
    expectMarch(walked, 5000, 0, 64)
    expectMarch(resumeMarch(walked, 20_000, false), 21_000, 64, 128)
  })
})

describe("鏡頭追著逃跑的主角", () => {
  const escape: BattleEvent = { type: "escape", atSeconds: 1 }

  // 規格 adventure-screen「A rest after an escape waits for the hero to come back」：照樣捲完，2600 毫秒後不起步
  it.each([
    [500, 0, 0],
    [1000, -192, -28.8],
    [1800, -192, -182.4],
    [2300, 0, -230.4],
    [2850, 0, -230.4],
    [9000, 0, -230.4],
  ])("逃跑 500 毫秒後播出住宿，%i 毫秒時：時速 %f、走了 %f", (now, speed, distance) => {
    const rest: BattleEvent = {
      type: "rest",
      atSeconds: 1.5,
      cost: 0,
      experiencePenalty: false,
      waitSeconds: 15,
      defeated: false,
    }
    expectMarch(
      played([
        [0, escape],
        [500, rest],
      ]),
      now,
      speed,
      distance,
    )
  })

  // 規格 adventure-screen「The background during an escape」：下一場遭遇提早播出，往回捲的速度 0.5 秒減到停
  it.each([
    [1400, -192, -105.6],
    [1650, -96, -141.6],
    [1900, 0, -153.6],
    [3100, 0, -153.6],
  ])("逃跑 1400 毫秒後播出遭遇，%i 毫秒時：時速 %f、走了 %f", (now, speed, distance) => {
    expectMarch(
      played([
        [0, escape],
        [1400, encounter()],
      ]),
      now,
      speed,
      distance,
    )
  })

  // 規格 adventure-screen「The background during an escape」
  it.each([
    [500, 0, 0],
    [850, -96, -7.2],
    [1000, -192, -28.8],
    [1800, -192, -182.4],
    [2050, -96, -218.4],
    [2300, 0, -230.4],
    [2600, 0, -230.4],
    [2850, 32, -226.4],
    [3100, 64, -214.4],
  ])("逃跑後 %i 毫秒：時速 %f、走了 %f", (now, speed, distance) => {
    expectMarch(played([[0, escape]]), now, speed, distance)
  })
})

describe("三層背景的位移", () => {
  // 規格 adventure-screen「How far each layer has shifted」：每層畫出來 800 寬
  it.each([
    [0, 0, 0, 0],
    [100, -12, -35, -100],
    [1000, -120, -350, -200],
    [-230, -772.4, -719.5, -570],
  ])("走了 %i：遠山 %f、中景 %f、地面 %f", (distance, far, mid, ground) => {
    expect(layerShift(distance, LayerRatio.far, 800)).toBeCloseTo(far, 6)
    expect(layerShift(distance, LayerRatio.mid, 800)).toBeCloseTo(mid, 6)
    expect(layerShift(distance, LayerRatio.ground, 800)).toBeCloseTo(ground, 6)
  })
})

describe("行走的起伏", () => {
  // 規格 adventure-screen「Marching between fights」
  it("停著時不動；走的時候起伏不超過 4、前傾不超過 0.08，慢下來就跟著變小", () => {
    expect(walkPose(37, 0)).toEqual({ bob: 0, lean: 0, height: 1 })
    // 距離 15 是半步：起伏到頂、前傾回到 0.02；距離 7.5 前傾最大
    expect(walkPose(15, 64).bob).toBeCloseTo(-4, 6)
    expect(walkPose(15, 64).lean).toBeCloseTo(0.02, 6)
    expect(walkPose(7.5, 64).lean).toBeCloseTo(0.08, 6)
    // 時速 16：1.4 × 16 ÷ 64 ＝ 0.35
    expect(walkPose(15, 16).bob).toBeCloseTo(-1.4, 6)
    expect(walkPose(7.5, 16).lean).toBeCloseTo(0.028, 6)
    for (let distance = -300; distance <= 300; distance += 1) {
      const { bob, lean } = walkPose(distance, 64)
      expect(Math.abs(bob)).toBeLessThanOrEqual(4)
      expect(Math.abs(lean)).toBeLessThanOrEqual(0.08 + 1e-9)
    }
  })

  // 規格 adventure-screen「Marching between fights」：1 − 0.025 × cos(2π × 距離 ÷ 30) × k；停著剛好是 1
  it.each([
    [0, 64, 0.975],
    [7.5, 64, 1],
    [15, 64, 1.025],
    [30, 64, 0.975],
    [15, 16, 1.00875],
    [15, 0, 1],
  ])("走了 %f、時速 %f：高度是 %f 倍", (distance, speed, height) => {
    expect(walkPose(distance, speed).height).toBeCloseTo(height, 9)
  })
})
