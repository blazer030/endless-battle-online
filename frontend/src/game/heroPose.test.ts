import { describe, expect, it } from "vitest"
import { attack, encounter, heroSkill } from "../ui/adventure/testing"
import type { BattleEvent } from "./battleEvents"
import type { AttackKind } from "./character"
import { heroPose, heroShadow, playOnHero, restingHero, type HeroMotion } from "./heroPose"
import { freshMarch, playOnMarch, standingMarch } from "./march"

const standing = { playerDown: false }
const stopped = standingMarch(0)

// 依序在各個時刻（毫秒）播事件
const played = (
  events: readonly (readonly [number, BattleEvent])[],
  dominantAttackKind: AttackKind = "Physical",
) =>
  events.reduce<HeroMotion>(
    (motion, [now, event]) => playOnHero(motion, event, dominantAttackKind, now),
    restingHero,
  )

const frameAt = (motion: HeroMotion, now: number, state = standing) =>
  heroPose(motion, state, 304, now, stopped).frame

const atStandingPlace = (motion: HeroMotion, now: number) => {
  const { dx, dy } = heroPose(motion, standing, 304, now, stopped)
  return dx === 0 && dy === 0
}

describe("揮擊", () => {
  // 規格 adventure-screen「A single physical strike」
  it("單下：舉起、225 毫秒命中換揮擊，回位後待機", () => {
    const motion = played([[0, attack()]])

    expect(frameAt(motion, 100)).toBe(3)
    expect(frameAt(motion, 224)).toBe(3)
    expect(frameAt(motion, 225)).toBe(4)
    expect(atStandingPlace(motion, 225)).toBe(false)
    expect(frameAt(motion, 360)).toBe(0)
    expect(atStandingPlace(motion, 500)).toBe(true)
    expect(frameAt(motion, 500)).toBe(0)
  })

  // 規格 adventure-screen「A three-hit strike」
  it("三下：接著揮、不回站位，第三下後才回去", () => {
    const motion = played([
      [0, attack()],
      [167, attack()],
      [333, attack()],
    ])

    for (const landed of [225, 392, 558]) {
      expect(frameAt(motion, landed)).toBe(4)
      expect(frameAt(motion, landed - 10)).toBe(3)
    }
    for (let now = 225; now <= 558; now += 9) expect(atStandingPlace(motion, now)).toBe(false)
    expect(frameAt(motion, 640)).toBe(0)
    expect(atStandingPlace(motion, 780)).toBe(true)
  })

  // 規格 adventure-screen「How far the hero dashes」
  it.each([
    [304, 108, 116],
    [292, 96, 104],
    [287, 91, 99],
  ])("怪物站在 %i：第 1、3 下衝 %i，第 2 下衝 %i", (monsterX, odd, even) => {
    const motion = played([
      [0, attack()],
      [167, attack()],
      [333, attack()],
    ])

    for (const [landed, dx] of [
      [225, odd],
      [392, even],
      [558, odd],
    ])
      expect(heroPose(motion, standing, monsterX, landed, stopped)).toMatchObject({ frame: 4, dx })
  })

  it("回位途中再出手，重新起手", () => {
    const motion = played([
      [0, attack()],
      [490, attack()],
    ])

    expect(frameAt(motion, 495)).toBe(3)
    expect(Math.abs(heroPose(motion, standing, 304, 495, stopped).dx)).toBeLessThan(6)
    expect(frameAt(motion, 714)).toBe(3)
    expect(frameAt(motion, 715)).toBe(4)
  })

  it("前一次揮擊收完後再出手，從頭舉起", () => {
    const motion = played([
      [0, attack()],
      [1000, attack()],
    ])

    expect(frameAt(motion, 1000)).toBe(3)
    expect(atStandingPlace(motion, 1000)).toBe(true)
    expect(frameAt(motion, 1225)).toBe(4)
  })
})

describe("施法", () => {
  // 規格 adventure-screen「Hero poses」Cast：到最後一下命中後 90 毫秒
  it("魔法出手：施法格到最後一下命中後 90 毫秒", () => {
    const magic = attack({ kind: "Magic" })
    const single = played([[0, magic]])
    const double = played([
      [0, magic],
      [250, magic],
    ])

    expect(frameAt(single, 0)).toBe(10)
    expect(frameAt(single, 314)).toBe(10)
    expect(frameAt(single, 315)).toBe(0)
    expect(frameAt(double, 400)).toBe(10)
    expect(frameAt(double, 564)).toBe(10)
    expect(frameAt(double, 565)).toBe(0)
  })
})

describe("施展技能", () => {
  // 規格 adventure-screen「Frames for a skill cast」
  it.each([
    ["Support", "Physical", 5],
    ["Support", "Magic", 5],
    ["Attack", "Physical", 5],
    ["Attack", "Magic", 10],
  ] as const)("%s 技能、偏 %s：第 %i 格 0.5 秒", (role, dominant, frame) => {
    const motion = played([[0, heroSkill({ role })]], dominant)

    expect(frameAt(motion, 0)).toBe(frame)
    expect(frameAt(motion, 499)).toBe(frame)
    expect(frameAt(motion, 500)).toBe(0)
  })
})

describe("挨打", () => {
  // 規格 adventure-screen「Hit and dodge」
  const missed = attack({ attacker: "Monster", hit: false })
  const missedThenMagic = attack({
    attacker: "Monster",
    parts: [...missed.parts, ...attack({ kind: "Magic" }).parts],
  })
  it.each([
    ["物理命中", attack({ attacker: "Monster" }), 6, 225, 565],
    ["物理沒中", missed, 7, 150, 400],
    ["物理沒中、魔法命中", missedThenMagic, 6, 225, 565],
  ] as const)("%s", (_, event, frame, from, until) => {
    const motion = played([[0, event]])

    expect(frameAt(motion, from - 1)).toBe(0)
    expect(frameAt(motion, from)).toBe(frame)
    expect(frameAt(motion, until - 1)).toBe(frame)
    expect(frameAt(motion, until)).toBe(0)
  })

  it("打在寵物身上時主角不動", () => {
    const motion = played([[0, attack({ attacker: "Monster", target: "Pet" })]])

    expect(frameAt(motion, 300)).toBe(0)
  })
})

describe("分出勝負", () => {
  // 規格 adventure-screen「Victory」
  it("怪物倒下後 550～1300 毫秒是勝利格", () => {
    const motion = played([[0, { type: "defeat", atSeconds: 1, loser: "Monster" }]])

    expect(frameAt(motion, 549)).toBe(0)
    expect(frameAt(motion, 550)).toBe(9)
    expect(frameAt(motion, 1299)).toBe(9)
    expect(frameAt(motion, 1300)).toBe(0)
  })

  // 規格 adventure-screen「Defeat then rest」
  it("主角倒下：挨打的受擊格之後是倒下格，躺到床出現為止，下一場遭遇站起來", () => {
    const down = { ...standing, playerDown: true }
    const beaten = played([
      [0, attack({ attacker: "Monster" })],
      [0, { type: "defeat", atSeconds: 1, loser: "Player" }],
    ])

    expect(frameAt(beaten, 0, down)).toBe(0)
    expect(frameAt(beaten, 225, down)).toBe(6)
    expect(frameAt(beaten, 564, down)).toBe(6)
    expect(frameAt(beaten, 565, down)).toBe(8)

    const resting = playOnHero(
      beaten,
      {
        type: "rest",
        atSeconds: 1,
        cost: 0,
        experiencePenalty: false,
        waitSeconds: 15,
        defeated: true,
      },
      "Physical",
      500,
    )
    expect(frameAt(resting, 1000, down)).toBe(8)
    expect(frameAt(resting, 1824, down)).toBe(8)
    expect(frameAt(playOnHero(resting, encounter(), "Physical", 15_000), 15_000)).toBe(0)
  })

  it("沒倒下時（例如接回等待的畫面）不躺著", () => {
    const beaten = played([[0, { type: "defeat", atSeconds: 1, loser: "Player" }]])

    expect(frameAt(beaten, 9000)).toBe(0)
  })

  it("一進頁面就在倒下的住宿裡：直接躺著", () => {
    expect(frameAt(restingHero, 0, { ...standing, playerDown: true })).toBe(8)
  })
})

describe("其他", () => {
  it("喝藥格一個動作", () => {
    const motion = played([
      [
        0,
        {
          type: "potion",
          atSeconds: 1,
          itemId: "item-3",
          name: "小補給藥劑",
          healthPoints: 180,
          manaPoints: 0,
          remaining: 4,
        },
      ],
    ])

    expect(frameAt(motion, 499)).toBe(11)
    expect(frameAt(motion, 500)).toBe(0)
  })

  it("沒倒下的住宿站著，還沒播完的動作收掉", () => {
    const motion = played([
      [0, attack()],
      [
        100,
        {
          type: "rest",
          atSeconds: 1,
          cost: 120,
          experiencePenalty: false,
          waitSeconds: 5,
          defeated: false,
        },
      ],
    ])

    expect(frameAt(motion, 100)).toBe(0)
  })

  // 規格 adventure-screen「A lasting or triggered skill event changes no pose」
  it("持續效果與觸發的技能不換格", () => {
    for (const overrides of [{ lasting: true }, { triggered: true }]) {
      const motion = played([[0, heroSkill(overrides)]])

      for (const now of [0, 100, 300]) expect(frameAt(motion, now)).toBe(0)
    }
  })

  // 規格 battle-pacing「The next action replaces a return still playing」
  it("三連擊後怪物出手打中：最後一下 558 毫秒命中，725 毫秒起是受擊格", () => {
    const motion = played([
      [0, attack()],
      [167, attack()],
      [333, attack()],
      [500, attack({ attacker: "Monster" })],
    ])

    expect(frameAt(motion, 558)).toBe(4)
    expect(frameAt(motion, 725)).toBe(6)
  })

  // 怪物五連擊的第 4、5 下在主角下一個動作開始後才打到，不能蓋掉主角的出手
  it("自己的下一個動作開始後，前一個動作晚到的受擊不演", () => {
    const beaten = [0, 100, 200, 300, 400].map(
      (now) => [now, attack({ attacker: "Monster" })] as const,
    )

    expect(frameAt(played([...beaten, [500, attack()]]), 625)).toBe(3)
    expect(frameAt(played([...beaten, [500, attack()]]), 725)).toBe(4)
    expect(frameAt(played([...beaten, [500, heroSkill()]]), 700)).toBe(5)
  })

  it("新的動作蓋掉進行中的", () => {
    const motion = played([
      [0, heroSkill()],
      [100, attack()],
    ])

    expect(frameAt(motion, 100)).toBe(3)
  })
})

describe("行進", () => {
  // 規格 adventure-screen「Hero poses」Marching：半秒走 32，起伏與前傾照走過的距離算
  it("走的時候是行走格，帶著起伏與前傾；停下來是待機", () => {
    const walking = heroPose(restingHero, standing, 304, 500, freshMarch(0))

    expect(walking).toMatchObject({ frame: 2, dx: 0 })
    expect(walking.dy).toBeCloseTo(-0.8316, 4)
    expect(walking.tilt).toBeCloseTo(0.044404, 5)
    expect(walking.scaleX).toBe(1)
    expect(walking.scaleY).toBeCloseTo(0.977161, 6)
    expect(heroPose(restingHero, standing, 304, 500, stopped)).toMatchObject({ frame: 0, tilt: 0 })
  })
})

describe("逃跑", () => {
  const escape: BattleEvent = { type: "escape", atSeconds: 1 }
  const escaping = played([[0, escape]])
  const followed = playOnMarch(stopped, escape, 0)

  // 規格 adventure-screen「Where the hero is during an escape」：主角站 104
  it.each([
    [60, 0, 0, "left"],
    [1020, -184, 2, "left"],
    [1400, -184, 2, "left"],
    [2300, 0, 0, "left"],
    [2600, 0, 0, "right"],
    [3200, 0, 2, "right"],
  ])("逃跑後 %i 毫秒：離站位 %i、第 %i 格、朝 %s", (now, dx, frame, facing) => {
    const pose = heroPose(escaping, standing, 304, now, followed)

    expect(pose.dx).toBeCloseTo(dx, 6)
    expect(pose).toMatchObject({ frame, mirrored: facing === "left" })
  })

  // 規格 adventure-screen「The hero's shadow leaves with an escaping hero」
  it("影子跟著主角跑出去，回到站位才再出現；下一場遭遇立刻回來", () => {
    expect(heroShadow(escaping, 570)).toEqual({ dx: -46, opacity: 1 })
    expect(heroShadow(escaping, 1500).opacity).toBe(0)
    expect(heroShadow(escaping, 2300)).toEqual({ dx: 0, opacity: 1 })
    expect(heroShadow(playOnHero(escaping, encounter(), "Physical", 1500), 1500)).toEqual({
      dx: 0,
      opacity: 1,
    })
  })

  // 規格 adventure-screen「A rest after an escape waits for the hero to come back」
  it("演到一半播出住宿：照樣跑出去再跑回來", () => {
    const rested = playOnHero(
      escaping,
      {
        type: "rest",
        atSeconds: 1.5,
        cost: 0,
        experiencePenalty: false,
        waitSeconds: 15,
        defeated: false,
      },
      "Physical",
      500,
    )

    expect(heroPose(rested, standing, 304, 570, stopped).dx).toBeCloseTo(-46, 6)
    expect(heroPose(rested, standing, 304, 1400, stopped)).toMatchObject({ frame: 2, dx: -184 })
    expect(heroPose(rested, standing, 304, 2600, stopped)).toMatchObject({ frame: 0, dx: 0 })
    expect(heroShadow(rested, 1500).opacity).toBe(0)
    expect(heroShadow(rested, 2299).opacity).toBe(0)
    expect(heroShadow(rested, 2300)).toEqual({ dx: 0, opacity: 1 })
  })
})
