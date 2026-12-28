import { describe, expect, it } from "vitest"
import { attack, encounter, heroSkill } from "../ui/adventure/testing"
import type { BattleEvent, StrikePart } from "./battleEvents"
import type { SpriteSheet } from "./battleSprites"
import {
  petBar,
  petBarLevel,
  petHitX,
  petPillar,
  petPose,
  playOnPet,
  restingPet,
  type PetMotion,
} from "./petPose"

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
const petDefeat: BattleEvent = { type: "petDefeat", atSeconds: 1, petName: "小白" }
const round: BattleEvent = { type: "round", atSeconds: 1, round: 2, skillCooldowns: [] }
const petStrike = attack({ attacker: "Pet", target: "Monster" })
const guard = (overrides = {}) => attack({ attacker: "Monster", target: "Pet", ...overrides })
const onPet = (overrides = {}) =>
  heroSkill({ caster: "Monster", opponent: "Pet", damage: 15, ...overrides })
const reflected = onPet({ triggered: true, triggerKind: "Reflected" })
const part = (kind: StrikePart["kind"]): StrikePart => ({
  kind,
  damageType: kind,
  hit: true,
  critical: false,
  resisted: false,
  damage: 10,
  trueDamage: 0,
})

// 在各個時刻（毫秒）各播一批事件
const playedFrom = (
  start: PetMotion,
  ...batches: readonly (readonly [number, ...BattleEvent[]])[]
) =>
  batches.reduce(
    (motion, [now, ...events]) =>
      events.reduce(
        (played, event, index) => playOnPet(played, event, events[index - 1] ?? null, now),
        motion,
      ),
    start,
  )
// 早就登場、站好了
const standing = playedFrom(restingPet, [-5000, carried, petEnter])
const played = (...batches: readonly (readonly [number, ...BattleEvent[]])[]) =>
  playedFrom(standing, ...batches)

const poseAt = (motion: PetMotion, now: number, petIdle = false, of = sheet) =>
  petPose(motion, { petIdle }, of, MonsterX, now)
const xAt = (motion: PetMotion, now: number) => poseAt(motion, now)?.x
const frameAt = (motion: PetMotion, now: number) => poseAt(motion, now)?.frame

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

  const petCast = attack({ attacker: "Pet", target: "Monster", parts: [part("Magic")] })

  it("魔法一下接著物理一下：重新起手撲出去，第二下命中時在怪物前面", () => {
    const motion = played([0, petCast], [250, petStrike])

    expect(poseAt(motion, 475)).toMatchObject({ frame: 1, x: 214 })
    expect(poseAt(motion, 750)).toMatchObject({ frame: 0, x: 44 })
  })

  it("物理一下接著魔法一下：回到站位施法", () => {
    const motion = played([0, petStrike], [250, petCast])

    expect(poseAt(motion, 475)).toMatchObject({ frame: 2, x: 44 })
  })

  it("連續兩下魔法：施法格維持到最後一下的事件後 500 毫秒", () => {
    const motion = played([0, petCast], [250, petCast])

    for (const now of [225, 475, 749])
      expect(poseAt(motion, now)).toMatchObject({ frame: 2, x: 44 })
    expect(frameAt(motion, 750)).toBe(0)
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

describe("寵物擋怪物", () => {
  // 規格「A guard, hit and missed」
  it.each([
    ["打中", true, 3],
    ["沒打中", false, 0],
  ])("%s：150～310 毫秒在 x 164，500 毫秒回到站位", (_, hit, frame) => {
    const motion = played([0, guard({ hit })])

    for (const now of [150, 225, 310]) expect(xAt(motion, now)).toBe(164)
    expect(xAt(motion, 500)).toBe(44)
    expect([224, 225, 544, 545].map((now) => frameAt(motion, now))).toEqual([0, frame, frame, 0])
  })

  it("怪物技能的直接傷害也跳出來擋", () => {
    const motion = played([0, onPet()])

    expect(poseAt(motion, 225)).toMatchObject({ frame: 3, x: 164 })
  })

  // 規格「Damage over time on the pet」
  it("持續傷害留在站位，受擊格 320 毫秒，數字也在站位", () => {
    const motion = played([0, onPet({ lasting: true, damage: 12 })])

    for (const now of [0, 150, 225, 319])
      expect(poseAt(motion, now)).toMatchObject({ frame: 3, x: 44 })
    expect(frameAt(motion, 320)).toBe(0)
    expect(petHitX(motion, sheet, MonsterX, 90)).toBe(44)
  })

  // 規格「A stunned monster does not draw the pet out」
  it("暈眩的怪物不會讓牠跳出來", () => {
    const motion = played([0, guard({ stunned: true, parts: [] })])

    for (const now of [150, 225]) expect(poseAt(motion, now)).toMatchObject({ frame: 0, x: 44 })
  })

  // 規格「Reflected damage during the pet's strike」
  it("出手被反射：照樣撲出去，225 毫秒起受擊格，數字在怪物前面", () => {
    const motion = played([0, petStrike, reflected])

    expect(frameAt(motion, 224)).toBe(1)
    expect(poseAt(motion, 225)).toMatchObject({ frame: 3, x: 214 })
    expect(frameAt(motion, 544)).toBe(3)
    expect(poseAt(motion, 545)).toMatchObject({ frame: 0, x: 44 })
    expect(petHitX(motion, sheet, MonsterX, 225)).toBe(214)
  })

  it("擋的時候從 60 毫秒到跳回一半畫在主角前面", () => {
    const motion = played([0, guard()])

    expect([59, 60, 404, 405].map((now) => poseAt(motion, now)?.inFront)).toEqual([
      false,
      true,
      true,
      false,
    ])
  })

  it("打在主角身上的不動", () => {
    expect(xAt(played([0, attack({ attacker: "Monster" })]), 225)).toBe(44)
  })
})

describe("寵物連續挨打", () => {
  // 規格「Two strikes in a row on the pet」
  it("相隔 250 毫秒的兩下：留在 x 164 挨完第二下才回去", () => {
    const motion = played([0, guard()], [250, guard()])

    for (const now of [250, 310, 400, 475, 560]) expect(xAt(motion, now)).toBe(164)
    expect(frameAt(motion, 475)).toBe(3)
    expect(xAt(motion, 750)).toBe(44)
  })

  it("已經在跳回的路上：從現在的位置重新跳出去", () => {
    const first = played([0, guard()])
    const motion = playedFrom(first, [400, guard()])

    expect(xAt(first, 400)).toBeGreaterThan(44)
    expect(xAt(motion, 400)).toBe(xAt(first, 400))
    expect(xAt(motion, 550)).toBe(164)
    expect(xAt(motion, 900)).toBe(44)
  })
})

describe("寵物倒下", () => {
  // 規格「A fall in front of the hero」「A round begins during the fall」
  it.each([
    ["之後沒有事件", []],
    ["250 毫秒後開始下一回合", [[250, round] as const]],
  ])("%s：停在 x 164，375 毫秒換倒下格，825 毫秒消失，血條跟著淡掉", (_, later) => {
    const motion = played([0, guard({ targetHealthPointsAfter: 0 }), petDefeat], ...later)

    expect(poseAt(motion, 374)).toMatchObject({ frame: 3, x: 164 })
    expect(poseAt(motion, 375)).toMatchObject({ frame: 4, x: 164, opacity: 1, inFront: true })
    expect(poseAt(motion, 554)).toMatchObject({ frame: 4, x: 164, opacity: 1 })
    expect(poseAt(motion, 600)?.opacity).toBeLessThan(1)
    expect(petBar(motion, 600).opacity).toBe(poseAt(motion, 600)?.opacity)
    expect(poseAt(motion, 825)).toBeNull()
    expect(petBar(motion, 825).opacity).toBe(0)
  })

  // 規格「A pet at 0 HP takes the rest of the attack」
  it("0 HP 之後的幾下照樣擋：停在 x 164，第三下落地才倒", () => {
    const motion = played(
      [0, guard({ targetHealthPointsAfter: 0 })],
      [167, guard({ targetHealthPointsAfter: 0 })],
      [334, guard({ targetHealthPointsAfter: 0 }), petDefeat],
    )

    for (const now of [150, 310, 392, 500, 558]) expect(xAt(motion, now)).toBe(164)
    expect(petBar(motion, 558).opacity).toBe(1)
    expect(poseAt(motion, 708)).toMatchObject({ frame: 3, x: 164 })
    expect(poseAt(motion, 709)).toMatchObject({ frame: 4, x: 164 })
    expect(poseAt(motion, 1159)).toBeNull()
  })

  it("持續傷害打倒時當下就倒在站位", () => {
    const motion = played([0, onPet({ lasting: true }), petDefeat])

    expect(poseAt(motion, 149)).toMatchObject({ frame: 3, x: 44 })
    expect(poseAt(motion, 150)).toMatchObject({ frame: 4, x: 44 })
    expect(poseAt(motion, 600)).toBeNull()
  })

  // 規格「Reflected damage brings the pet down」
  it("被反射打倒：先撲到怪物前面，倒在那裡", () => {
    const motion = played([0, petStrike, reflected, petDefeat])

    expect(poseAt(motion, 224)?.frame).toBe(1)
    expect(poseAt(motion, 225)).toMatchObject({ frame: 3, x: 214 })
    expect(poseAt(motion, 400)).toMatchObject({ frame: 4, x: 214 })
    expect(poseAt(motion, 825)).toBeNull()
  })
})

// 規格 adventure-screen「A returned pet rises in a pillar of light」
describe("寵物被叫回來", () => {
  const revive: BattleEvent[] = [
    petDefeat,
    heroSkill({ triggered: true, triggerKind: "PetRevived" }),
    { ...petEnter, healthPoints: 57 },
  ]

  // 規格「A return after a fall at the guard place」
  it("倒在擋的位置：525 毫秒起光柱，900 長滿，1025 站好", () => {
    const motion = played([0, guard({ targetHealthPointsAfter: 0 }), ...revive])

    expect(frameAt(motion, 336)).toBe(3)
    expect(poseAt(motion, 337)).toMatchObject({ frame: 4, x: 164 })
    expect(poseAt(motion, 540)).toMatchObject({ frame: 4, x: 164 })
    expect(poseAt(motion, 630)).toBeNull()
    expect(petPillar(motion, 524)).toBeNull()
    expect(petPillar(motion, 525)).not.toBeNull()
    expect(poseAt(motion, 675)).toBeNull()
    expect(poseAt(motion, 750)).toMatchObject({ frame: 0, x: 44, opacity: 1 })
    expect(poseAt(motion, 750)?.scaleY).toBeLessThan(0.95)
    expect(poseAt(motion, 900)?.scaleY).toBeGreaterThan(0.95)
    expect(poseAt(motion, 1025)).toMatchObject({ frame: 0, x: 44, dy: 0, inFront: false })
    expect(petBar(motion, 300)).toMatchObject({ emptied: true })
    expect(petBar(motion, 900)).toEqual({ opacity: 1, emptied: false })
  })

  // 規格「A return after damage over time」
  it("持續傷害打倒在站位：405 毫秒起光柱", () => {
    const motion = played([0, onPet({ lasting: true }), ...revive])

    expect(petPillar(motion, 404)).toBeNull()
    expect(petPillar(motion, 405)).not.toBeNull()
  })

  it("被反射打倒在怪物前面：落地後 300 毫秒起光柱", () => {
    const motion = played([0, petStrike, reflected, ...revive])

    expect(petPillar(motion, 524)).toBeNull()
    expect(petPillar(motion, 525)).not.toBeNull()
  })

  // 規格「The next action comes first」
  it("還沒播完就挨打：光柱收掉，從站位跳出去擋", () => {
    const motion = played([0, guard({ targetHealthPointsAfter: 0 }), ...revive], [700, guard()])

    expect(petPillar(motion, 700)).toBeNull()
    expect(poseAt(motion, 700)).toMatchObject({ frame: 0, x: 44, scaleX: 1 })
    expect(xAt(motion, 850)).toBe(164)
    expect(petBar(motion, 700)).toEqual({ opacity: 1, emptied: false })
  })
})

// 規格 adventure-screen「The pet leaves when the fight ends」
describe("戰鬥結束寵物離開", () => {
  const won: BattleEvent = { type: "defeat", atSeconds: 1, loser: "Monster" }
  const lost: BattleEvent = { type: "defeat", atSeconds: 1, loser: "Player" }

  // 規格「After a win」
  it("打贏：站到 600 毫秒，往左離開，1300 毫秒消失", () => {
    const motion = played([0, won])

    expect(poseAt(motion, 599)).toMatchObject({ frame: 0, x: 44, dy: 0 })
    expect(petBar(motion, 599).opacity).toBe(1)
    expect(petBar(motion, 600).opacity).toBe(0)
    expect(poseAt(motion, 677)?.dy).toBeCloseTo(-16)
    expect(poseAt(motion, 1000)?.x).toBeLessThan(44)
    expect(poseAt(motion, 1000)?.mirrored).toBe(false)
    expect(poseAt(motion, 1300)).toBeNull()
  })

  // 規格「An escape」
  it.each<[string, BattleEvent]>([
    ["逃跑", { type: "escape", atSeconds: 1 }],
    ["膠著", { type: "timeout", atSeconds: 1, rounds: 20, damageDealt: 90 }],
  ])("%s：立刻離開，700 毫秒後消失", (_, ending) => {
    const motion = played([0, ending])

    expect(poseAt(motion, 77)?.dy).toBeCloseTo(-16)
    expect(petBar(motion, 0).opacity).toBe(0)
    expect(poseAt(motion, 699)).not.toBeNull()
    expect(poseAt(motion, 700)).toBeNull()
  })

  it.each([
    ["被打倒", attack({ attacker: "Monster" }), 525],
    [
      "被持續傷害打倒",
      heroSkill({ caster: "Monster", opponent: "Player", damage: 9, lasting: true }),
      300,
    ],
  ])("主角%s：落地後 300 毫秒起原地淡出 600 毫秒", (_, felling, start) => {
    const motion = played([0, felling, lost])

    expect(poseAt(motion, start)).toMatchObject({ x: 44, opacity: 1 })
    expect(poseAt(motion, start + 300)?.x).toBe(44)
    expect(poseAt(motion, start + 300)?.opacity).toBeCloseTo(0.5)
    expect(petBar(motion, start).opacity).toBe(0)
    expect(poseAt(motion, start + 600)).toBeNull()
  })

  it("已經倒下的不會再跑出來", () => {
    const motion = played([0, guard({ targetHealthPointsAfter: 0 }), petDefeat], [1000, won])

    expect(poseAt(motion, 1700)).toBeNull()
  })
})
