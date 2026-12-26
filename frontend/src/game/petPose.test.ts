import { describe, expect, it } from "vitest"
import { attack, encounter } from "../ui/adventure/testing"
import type { BattleEvent, StrikePart } from "./battleEvents"
import type { SpriteSheet } from "./battleSprites"
import { petBarLevel, petPose, playOnPet, restingPet, type PetMotion } from "./petPose"

// 待機格左伸 60、右伸 70：縮放 0.36、站在 x 44
const sheet: SpriteSheet = {
  cellWidth: 300,
  cellHeight: 270,
  columns: 5,
  frames: 5,
  anchorY: 0.92,
  hover: 0,
  idleHeight: 160,
  frameReach: Array.from({ length: 5 }, () => [60, 70] as const),
}
const MonsterX = 292

const carried = encounter({ petName: "小白", petMonsterId: "monster-9", petOnField: false })
const petEnter: BattleEvent = {
  type: "petEnter",
  atSeconds: 1,
  petName: "小白",
  healthPoints: 228,
  maxHealthPoints: 228,
}
const petStrike = attack({ attacker: "Pet", target: "Monster" })
const part = (kind: StrikePart["kind"]): StrikePart => ({
  kind,
  damageType: kind,
  hit: true,
  critical: false,
  resisted: false,
  damage: 10,
})

// 在各個時刻（毫秒）各播一批事件
const playedFrom = (
  start: PetMotion,
  ...batches: readonly (readonly [number, ...BattleEvent[]])[]
) =>
  batches.reduce(
    (motion, [now, ...events]) =>
      events.reduce((played, event) => playOnPet(played, event, now), motion),
    start,
  )
// 早就登場、站好了
const standing = playedFrom(restingPet, [-5000, carried, petEnter])
const played = (...batches: readonly (readonly [number, ...BattleEvent[]])[]) =>
  playedFrom(standing, ...batches)

const poseAt = (motion: PetMotion, now: number, petIdle = false, of = sheet) =>
  petPose(motion, { petIdle }, of, MonsterX, now)

// 規格 adventure-screen「Pet poses」
describe("寵物登場", () => {
  // 規格「An entrance」
  it("從站位上方 140 落下，225 毫秒落地、500 毫秒站定", () => {
    const motion = playedFrom(restingPet, [0, carried], [100, petEnter])

    expect(poseAt(motion, 100)).toMatchObject({ frame: 0, x: 44, dy: -140 })
    expect(poseAt(motion, 325)).toMatchObject({ frame: 0, x: 44 })
    expect(poseAt(motion, 325)?.dy).toBeCloseTo(0)
    expect(poseAt(motion, 600)).toMatchObject({ frame: 0, x: 44, dy: 0, mirrored: true })
  })

  // 規格「A hovering pet」：hover 90、縮放 0.36
  it("會飛的浮在腳底線上 32.4，這回合不動時落地", () => {
    const flying = { ...sheet, hover: 90 }

    expect(poseAt(standing, 0, false, flying)?.dy).toBeCloseTo(-32.4)
    expect(poseAt(standing, 0, true, flying)?.dy).toBe(0)
  })

  it("下一場從場外開始", () => {
    expect(poseAt(played([0, carried]), 0)).toBeNull()
    expect(
      poseAt(
        played([
          0,
          { type: "npc", atSeconds: 1, monsterId: "npc-1", name: "探險者", message: null },
        ]),
        0,
      ),
    ).toBeNull()
  })
})

describe("寵物出手", () => {
  // 規格「A strike and a cast」
  it.each([
    ["一份物理", ["Physical"], 1, 214],
    ["物理加魔法", ["Physical", "Magic"], 1, 214],
    ["一份魔法", ["Magic"], 2, 44],
  ] as const)("%s：225 毫秒命中，500 毫秒回到站位", (_, kinds, frame, x) => {
    const motion = played([
      0,
      attack({ attacker: "Pet", target: "Monster", parts: kinds.map(part) }),
    ])

    expect(poseAt(motion, 225)).toMatchObject({ frame, x })
    expect(poseAt(motion, 299)).toMatchObject({ frame, x })
    expect(poseAt(motion, 500)).toMatchObject({ frame: 0, x: 44, dy: 0 })
  })

  // 規格「Two hits in a row by the pet」
  it("相隔 250 毫秒的兩下：留在怪物前面打完才跳回", () => {
    const motion = played([0, petStrike], [250, petStrike])

    for (const now of [225, 300, 400, 475]) expect(poseAt(motion, now)?.x).toBe(214)
    expect(poseAt(motion, 750)).toMatchObject({ frame: 0, x: 44, dy: 0 })
  })

  // 規格「The pet is drawn with its monster's battle sprite」：125～425 毫秒畫在主角前面
  it("撲出去的時候畫在主角前面", () => {
    const motion = played([0, petStrike])

    expect([124, 125, 424, 425].map((now) => poseAt(motion, now)?.inFront)).toEqual([
      false,
      true,
      true,
      false,
    ])
  })

  it("暈眩時不出手", () => {
    const motion = played([
      0,
      attack({ attacker: "Pet", target: "Monster", stunned: true, parts: [] }),
    ])

    expect(poseAt(motion, 225)).toMatchObject({ frame: 0, x: 44 })
  })
})

// 規格「Pet poses」的 Idle for the round：什麼時候算不動看 StageState
it("這回合不動：待機格趴扁，站在原地", () => {
  const motion = played([0, { type: "petIdle", atSeconds: 1, petName: "小白", stunned: false }])
  const resting = poseAt(motion, 100, true)

  expect(resting).toMatchObject({ frame: 0, x: 44, dy: 0, resting: true })
  expect(resting?.scaleY).toBeLessThan(0.9)
  expect(poseAt(motion, 100, false)).toMatchObject({ resting: false })
})

// 規格 adventure-screen「When the slot is shown」「A fight without a pet」
describe("還沒登場的空位", () => {
  const won: BattleEvent = { type: "defeat", atSeconds: 1, loser: "Monster" }
  const petDefeat: BattleEvent = { type: "petDefeat", atSeconds: 1, petName: "小白" }

  it("從遭遇到登場；倒下後與兩場之間沒有", () => {
    const met = playedFrom(restingPet, [0, carried])
    const entered = playedFrom(met, [500, petEnter])
    const fallen = playedFrom(entered, [1000, petDefeat])

    expect([restingPet, met, entered, fallen].map(({ awaited }) => awaited)).toEqual([
      false,
      true,
      false,
      false,
    ])
  })

  it.each<BattleEvent>([
    won,
    { type: "escape", atSeconds: 1 },
    { type: "timeout", atSeconds: 1, rounds: 20, damageDealt: 90 },
  ])("還沒登場就打完（$type）也收掉", (ending) => {
    expect(playedFrom(restingPet, [0, carried], [500, ending]).awaited).toBe(false)
  })

  it("沒帶寵物的那一場沒有", () => {
    expect(playedFrom(restingPet, [0, encounter()]).awaited).toBe(false)
  })
})

// 規格 adventure-screen「Bar colour by share」
it.each([
  [228, "high"],
  [115, "high"],
  [114, "mid"],
  [58, "mid"],
  [57, "low"],
  [1, "low"],
])("血條 %d／228 是 %s 的顏色", (healthPoints, level) => {
  expect(petBarLevel(healthPoints, 228)).toBe(level)
})
