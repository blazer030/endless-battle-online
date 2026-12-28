import { describe, expect, it } from "vitest"
import { attack, encounter, heroSkill } from "../ui/adventure/testing"
import type { BattleEvent } from "./battleEvents"
import type { SpriteSheet } from "./battleSprites"
import type { AttackKind } from "./character"
import {
  monsterCompanions,
  monsterEntrance,
  monsterPose,
  playOnMonster,
  restingMonster,
  type MonsterMotion,
} from "./monsterPose"

// 每格的右伸，左伸都是 80
const reaching = (...rights: number[]) => rights.map((right) => [80, right] as const)

const sheet: SpriteSheet = {
  cellWidth: 300,
  cellHeight: 270,
  columns: 5,
  frames: 5,
  anchorY: 0.92,
  hover: 0,
  idleHeight: 200,
  frameReach: reaching(110, 110, 110, 110, 110),
}
const alive = { monsterDefeated: false }
const defeated = { monsterDefeated: true }

// 在各個時刻（毫秒）播事件
const playedBy = (
  dominantAttackKind: AttackKind,
  ...events: readonly (readonly [number, BattleEvent])[]
) =>
  events.reduce<MonsterMotion>(
    (motion, [now, event]) => playOnMonster(motion, event, dominantAttackKind, now),
    restingMonster,
  )

const played = (...events: readonly (readonly [number, BattleEvent])[]) =>
  playedBy("Physical", ...events)

const poseAt = (motion: MonsterMotion, now: number, state = alive, of = sheet) =>
  monsterPose(motion, state, of, now)

describe("怪物出手", () => {
  // 規格 adventure-screen「A lunge」：接觸點在主角前面 66（104 + 66），怪物站 304
  it("撲擊：0.5 秒的撲擊格，225 毫秒在接觸點，之後回站位待機", () => {
    const motion = played([0, attack({ attacker: "Monster" })])

    expect(poseAt(motion, 0).frame).toBe(1)
    expect(poseAt(motion, 225)).toMatchObject({ frame: 1, dx: -134 })
    expect(poseAt(motion, 499).frame).toBe(1)
    expect(poseAt(motion, 500)).toMatchObject({ frame: 0, dx: 0, dy: 0 })
  })

  // 規格 adventure-screen「A two-strike lunge continues」
  it("相隔 250 毫秒的兩下接成一次撲擊：停在接觸點打第二下才回去", () => {
    const motion = played(
      [0, attack({ attacker: "Monster" })],
      [250, attack({ attacker: "Monster" })],
    )

    for (const now of [225, 250, 300, 400, 475, 549])
      expect(poseAt(motion, now)).toMatchObject({ frame: 1, dx: -134, scaleY: 1 })
    expect(poseAt(motion, 749).frame).toBe(1)
    expect(poseAt(motion, 750)).toMatchObject({ frame: 0, dx: 0, dy: 0 })
  })

  it("回位途中再出手，重新蓄力", () => {
    const motion = played(
      [0, attack({ attacker: "Monster" })],
      [300, attack({ attacker: "Monster" })],
    )

    expect(poseAt(motion, 300)).toMatchObject({ frame: 1, dx: 0 })
    expect(poseAt(motion, 525)).toMatchObject({ frame: 1, dx: -134 })
  })

  // 規格 adventure-screen「Where a lunge meets the hero」
  it.each([
    [110, -134, 115],
    [172, -134, 84],
    [215, -112.5, 84],
    [269, -85.5, 84],
    [303.5, -68.25, 84],
  ])("撲擊格左伸 %f：接觸點位移 %f，圖案左緣在 %f", (left, dx, leftEdge) => {
    const motion = played([0, attack({ attacker: "Monster" })])
    const wide = { ...sheet, frameReach: sheet.frameReach.with(1, [left, 110]) }

    expect(poseAt(motion, 225, alive, wide).dx).toBe(dx)
    expect(304 + dx - left / 2).toBe(leftEdge)
  })

  // 規格 adventure-screen「Monster poses」：撲向寵物停在 144 + 左伸一半，限制在 204～304
  it.each([
    [60, 204],
    [200, 244],
    [400, 304],
  ])("撲向寵物，撲擊格左伸 %f：停在 x %f", (left, contact) => {
    const motion = played([0, attack({ attacker: "Monster", target: "Pet" })])
    const wide = { ...sheet, frameReach: sheet.frameReach.with(1, [left, 110]) }

    expect(304 + poseAt(motion, 225, alive, wide).dx).toBe(contact)
    expect(poseAt(motion, 500, alive, wide).dx).toBe(0)
  })
})

// 規格 battle-turn-flow「An action is thrown in full at the target it began with」：
// 第一下就到 0 HP，剩下的照打完，倒下事件跟在最後一下後面
it("0 HP 之後的幾下照樣挨打，最後一下落地才倒", () => {
  const motion = played(
    [0, attack({ targetHealthPointsAfter: 0 })],
    [167, attack({ targetHealthPointsAfter: 0 })],
    [334, attack({ targetHealthPointsAfter: 0 })],
    [334, { type: "defeat", atSeconds: 1, loser: "Monster" }],
  )

  expect([224, 225, 392, 558].map((now) => poseAt(motion, now).frame)).toEqual([0, 3, 3, 3])
  expect(poseAt(motion, 334 + 225 + 165, defeated)).toMatchObject({ frame: 4, opacity: 1 })
  expect(poseAt(motion, 334 + 225 + 1100, defeated).opacity).toBe(0)
})

describe("怪物施法", () => {
  // 規格 adventure-screen「A monster's skill」；整下都是魔法的出手一樣
  it.each([
    ["施展技能", heroSkill({ caster: "Monster" })],
    ["魔法出手", attack({ attacker: "Monster", kind: "Magic" })],
  ] as const)("%s：在原地擺施法格 0.5 秒", (_, event) => {
    const motion = played([0, event])

    expect(poseAt(motion, 0)).toMatchObject({ frame: 2, dx: 0, dy: 0 })
    expect(poseAt(motion, 499).frame).toBe(2)
    expect(poseAt(motion, 500).frame).toBe(0)
  })

  it("主角的技能、怪物的持續效果與觸發不換格", () => {
    for (const event of [
      heroSkill(),
      heroSkill({ caster: "Monster", lasting: true }),
      heroSkill({ caster: "Monster", triggered: true }),
    ]) {
      expect(poseAt(played([0, event]), 100).frame).toBe(0)
    }
  })
})

describe("怪物挨打", () => {
  const felled = played([0, attack()], [0, { type: "defeat", atSeconds: 1, loser: "Monster" }])
  const casting = played([0, heroSkill({ caster: "Monster" })])
  const struck = played([0, attack()])
  const lunging = played([0, attack({ attacker: "Monster" })])
  const hopping = played([0, attack({ hit: false })])

  // 規格 adventure-screen「Hit, miss and defeat」
  it("打中：225～525 毫秒是受擊格、帶白閃", () => {
    const motion = played([0, attack()])

    expect(poseAt(motion, 224).frame).toBe(0)
    expect(poseAt(motion, 225)).toMatchObject({ frame: 3, flash: 1 })
    expect(poseAt(motion, 524).frame).toBe(3)
    expect(poseAt(motion, 525)).toMatchObject({ frame: 0, flash: 0 })
  })

  // 白閃跟著主角的動作：偏魔法的職業兩種都打出時是施法
  it.each([
    ["Physical", 1],
    ["Magic", 0.4],
  ] as const)("物理加魔法的一下，職業偏 %s 時白閃強度 %s", (dominantAttackKind, flash) => {
    const part = { hit: true, critical: false, resisted: false, damage: 37, trueDamage: 0 }
    const mixed = attack({
      parts: [
        { ...part, kind: "Physical", damageType: "Physical" },
        { ...part, kind: "Magic", damageType: "Magic" },
      ],
    })

    expect(poseAt(playedBy(dominantAttackKind, [0, mixed]), 225).flash).toBe(flash)
  })

  it("沒中：165～465 毫秒往後跳一下，還是待機格", () => {
    const motion = played([0, attack({ hit: false })])

    expect(poseAt(motion, 164)).toMatchObject({ frame: 0, dx: 0 })
    expect(poseAt(motion, 315)).toMatchObject({ frame: 0, dx: 22, dy: -18 })
    expect(poseAt(motion, 465)).toMatchObject({ frame: 0, dx: 0 })
  })

  it("打倒：命中後受擊、換倒下格淡出，1325 毫秒時不見", () => {
    const motion = played([0, attack()], [0, { type: "defeat", atSeconds: 1, loser: "Monster" }])

    expect(poseAt(motion, 224, defeated)).toMatchObject({ frame: 0, opacity: 1 })
    expect(poseAt(motion, 225, defeated).frame).toBe(3)
    expect(poseAt(motion, 700, defeated)).toMatchObject({ frame: 4, opacity: 1 })
    expect(poseAt(motion, 1325, defeated).opacity).toBe(0)
    expect(poseAt(motion, 9000, defeated).opacity).toBe(0)
  })

  // 規格 adventure-screen「A wide frame runs past the right edge instead of moving left」：格中心 = 站位 304 + 位移
  it.each<[string, number[], number, MonsterMotion, number, number]>([
    ["倒下", [78, 110, 82, 102, 110], 4, felled, 700, 304],
    ["倒下", [156, 192, 188, 110, 262], 4, felled, 700, 304],
    ["施法", [226, 202, 299, 275, 268], 2, casting, 100, 304],
    ["受擊", [198, 250, 194, 232, 196], 3, struck, 225, 316],
    ["撲擊", [198, 250, 194, 232, 196], 1, lunging, 225, 170],
    ["後跳", [78, 110, 82, 102, 110], 0, hopping, 315, 326],
  ])("%s、右伸 %j：第 %i 格不往左移", (_, rights, frame, motion, now, center) => {
    const pose = poseAt(motion, now, alive, { ...sheet, frameReach: reaching(...rights) })

    expect(pose.frame).toBe(frame)
    expect(304 + pose.dx).toBeCloseTo(center, 6)
  })

  it("下一場遭遇的怪物不接著上一隻的動作", () => {
    const motion = played(
      [0, attack()],
      [0, { type: "defeat", atSeconds: 1, loser: "Monster" }],
      [300, encounter()],
    )

    expect(poseAt(motion, 400)).toMatchObject({ frame: 0, opacity: 1 })
  })

  // 規格「Monster poses」：寵物的出手跟主角一樣 225 毫秒打到；沒中不後跳
  it("寵物打中時 225 毫秒換受擊格，沒中時不動", () => {
    const pet = { attacker: "Pet", target: "Monster" } as const

    expect(poseAt(played([0, attack(pet)]), 224).frame).toBe(0)
    expect(poseAt(played([0, attack(pet)]), 225).frame).toBe(3)
    expect(poseAt(played([0, attack({ ...pet, hit: false })]), 315).dx).toBe(0)
  })
})

describe("會飛的怪物", () => {
  // 規格 adventure-screen「A hovering monster」：hover 90、地面線 294
  it("倒下以外都浮在地面線上方", () => {
    const flying = { ...sheet, hover: 90 }
    const feet = (motion: MonsterMotion, now: number, state = alive) =>
      294 + poseAt(motion, now, state, flying).dy
    const lunge = played([0, attack({ attacker: "Monster" })])
    const beaten = played([0, attack()], [0, { type: "defeat", atSeconds: 1, loser: "Monster" }])

    expect(feet(restingMonster, 0)).toBe(249)
    expect(feet(lunge, 0)).toBe(249)
    expect(feet(beaten, 225, defeated)).toBe(249)
    expect(feet(beaten, 700, defeated)).toBe(294)
  })
})

describe("主角多段攻擊之後", () => {
  // 主角五連擊的第 4、5 下在怪物下一個動作開始後才打到，不能蓋掉怪物的出手
  it("怪物的出手與施法照演，前一個動作晚到的受擊不演", () => {
    const beaten = [0, 100, 200, 300, 400].map((now) => [now, attack()] as const)
    const lunging = played(...beaten, [500, attack({ attacker: "Monster" })])
    const casting = played(...beaten, [500, heroSkill({ caster: "Monster" })])

    for (const now of [500, 525, 625, 725, 999]) {
      expect(poseAt(lunging, now).frame).toBe(1)
      expect(poseAt(casting, now).frame).toBe(2)
    }
    expect(poseAt(lunging, 725).dx).toBe(-134)
  })
})

describe("怪物進場", () => {
  // 規格 adventure-screen「Where the monster is during its entrance」：站在 304，待機格左伸 80，距離 130
  const entranceRows = [
    [0, 130, 0],
    [100, 82.88, -0.0612],
    [250, 27.5, -0.086],
    [400, -4.48, -0.0134],
    [500, -10, 0.0547],
    [600, -5, 0.0631],
    [700, 0, 0],
    [1000, 0, 0],
  ] as const
  const entering = played([0, encounter()])
  const close = (actual: number, expected: number, within: number) =>
    expect(Math.abs(actual - expected)).toBeLessThanOrEqual(within)

  it.each(entranceRows)("遭遇後 %i 毫秒：離站位 %f", (now, displacement) => {
    const pose = poseAt(entering, now)

    expect(pose.frame).toBe(0)
    close(pose.dx, displacement, 0.01)
  })

  it.each(entranceRows)("遭遇後 %i 毫秒（離站位 %f）：傾斜 %f", (now, _, tilt) => {
    close(poseAt(entering, now).tilt, tilt, 0.0001)
  })

  // 規格 adventure-screen「Another standing place and reach」：距離 201.95
  it.each([
    [0, 201.95],
    [500, -10],
    [700, 0],
  ])("站在 286.8、待機左伸 189.5，遭遇後 %i 毫秒：離站位 %f", (now, displacement) => {
    close(monsterEntrance(286.8, 189.5, now).displacement, displacement, 0.01)
  })

  // 規格 adventure-screen「Two fights from one response」
  it("一次收到兩場：各自從播出那一刻起進場", () => {
    const first = played([0, encounter()])
    const second = playOnMonster(first, encounter(), "Physical", 12_000)

    close(poseAt(first, 0).dx, 130, 0.01)
    close(poseAt(first, 700).dx, 0, 0.01)
    close(poseAt(second, 12_000).dx, 130, 0.01)
    close(poseAt(second, 12_700).dx, 0, 0.01)
  })

  it("會飛的進場時照樣浮著", () => {
    expect(poseAt(entering, 250, alive, { ...sheet, hover: 40 }).dy).toBe(-20)
  })

  // 名牌與影子跟著進場的位移；平常的動作不帶著它們走
  it.each(entranceRows)("遭遇後 %i 毫秒：名牌與影子也離站位 %f", (now, displacement) => {
    close(monsterCompanions(entering, sheet, now).dx, displacement, 0.01)
  })

  it("撲擊時名牌與影子留在站位", () => {
    const motion = playOnMonster(entering, attack({ attacker: "Monster" }), "Physical", 1000)

    expect(monsterCompanions(motion, sheet, 1225)).toEqual({ dx: 0, opacity: 1 })
  })
})

describe("怪物留在原地、主角離開", () => {
  // 規格 adventure-screen「Marching between fights」Timeout：1400 毫秒起淡出 400 毫秒，1800 起看不到
  it("膠著：墨章收掉後淡出，名牌與影子一起", () => {
    const motion = played([0, { type: "timeout", atSeconds: 16, rounds: 20, damageDealt: 90 }])

    for (const [now, opacity] of [
      [1400, 1],
      [1600, 0.5],
      [1800, 0],
      [5000, 0],
    ]) {
      expect(poseAt(motion, now).opacity).toBeCloseTo(opacity, 6)
      expect(monsterCompanions(motion, sheet, now).opacity).toBeCloseTo(opacity, 6)
    }
  })

  // 規格 adventure-screen「The view follows an escaping hero」：跟著地面往右退，2100 起淡出 400 毫秒
  it.each([
    [1000, 28.8, 1],
    [1800, 182.4, 1],
    [2100, 222.72, 1],
    [2300, 230.4, 0.5],
    [2500, 230.4, 0],
  ])("逃跑後 %i 毫秒：往右退了 %f、不透明度 %f", (now, dx, opacity) => {
    const motion = played([0, { type: "escape", atSeconds: 1 }])

    expect(poseAt(motion, now).dx).toBeCloseTo(dx, 6)
    expect(poseAt(motion, now).opacity).toBeCloseTo(opacity, 6)
    expect(monsterCompanions(motion, sheet, now).dx).toBeCloseTo(dx, 6)
  })

  it("逃跑演到一半播出住宿：怪物照樣退走、淡出", () => {
    const escape: BattleEvent = { type: "escape", atSeconds: 1 }
    const rest: BattleEvent = {
      type: "rest",
      atSeconds: 1.5,
      cost: 0,
      experiencePenalty: false,
      waitSeconds: 15,
      defeated: false,
    }
    const motion = played([0, escape], [500, rest])

    expect(poseAt(motion, 1800).dx).toBeCloseTo(182.4, 6)
    expect(poseAt(motion, 2500).opacity).toBe(0)
  })

  // 規格 adventure-screen Battle presentation「Timeout」：跟著地面走；住宿取消起步時地面沒動，怪物也不動
  it("膠著後淡出：起步就隨地面往左，接著住宿就留在原地", () => {
    const timeout: BattleEvent = { type: "timeout", atSeconds: 16, rounds: 20, damageDealt: 90 }
    const rest: BattleEvent = {
      type: "rest",
      atSeconds: 16.5,
      cost: 0,
      experiencePenalty: false,
      waitSeconds: 15,
      defeated: false,
    }

    expect(poseAt(played([0, timeout]), 1700).dx).toBeCloseTo(-5.76, 6)
    const rested = played([0, timeout], [500, rest])
    expect(poseAt(rested, 1700).dx).toBeCloseTo(0, 6)
    expect(poseAt(rested, 1600).opacity).toBeCloseTo(0.5, 6)
  })
})
