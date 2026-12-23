import { describe, expect, it } from "vitest"
import { attack, encounter, heroSkill } from "../ui/adventure/testing"
import type { BattleEvent } from "./battleEvents"
import type { SpriteSheet } from "./battleSprites"
import type { AttackKind } from "./character"
import { monsterPose, playOnMonster, restingMonster, type MonsterMotion } from "./monsterPose"

// 每格的右伸，左伸用不到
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
    [304, 110, -134],
    [292, 188, -122],
    [287, 198, -117],
  ])("怪物站在 %i（待機右伸 %i）：接觸點位移 %i", (_, idleReach, dx) => {
    const motion = played([0, attack({ attacker: "Monster" })])
    const wide = { ...sheet, frameReach: reaching(idleReach, 110, 110, 110, 110) }

    expect(poseAt(motion, 225, alive, wide).dx).toBe(dx)
  })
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
    const part = { hit: true, critical: false, resisted: false, damage: 37 }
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

  it("蓄力壓寬時往左讓，不超出舞台右緣", () => {
    const motion = played([0, attack({ attacker: "Monster" })])
    const wide = { ...sheet, frameReach: reaching(150, 150, 150, 150, 150) }

    // 站在 304，壓寬 scaleX 倍時圖案右緣最多到 386
    const { scaleX, dx } = poseAt(motion, 100, alive, wide)
    expect(scaleX).toBeGreaterThan(1.1)
    expect(304 + dx + 75 * scaleX).toBeCloseTo(386, 6)
  })

  it("倒下格太寬時只在倒下時往左移，待機時在站位", () => {
    const motion = played([0, attack()], [0, { type: "defeat", atSeconds: 1, loser: "Monster" }])
    // 站在 304，倒下格最右只能到 386 − 246 × 0.5 = 263
    const wideDown = { ...sheet, frameReach: reaching(132, 138, 136, 146, 246) }

    expect(poseAt(motion, 0, defeated, wideDown)).toMatchObject({ frame: 0, dx: 0 })
    expect(poseAt(motion, 700, defeated, wideDown)).toMatchObject({ frame: 4, dx: -41 })
  })

  it("下一場遭遇的怪物不接著上一隻的動作", () => {
    const motion = played(
      [0, attack()],
      [0, { type: "defeat", atSeconds: 1, loser: "Monster" }],
      [300, encounter()],
    )

    expect(poseAt(motion, 400)).toMatchObject({ frame: 0, opacity: 1 })
  })

  // 寵物的出手照現行時間：90 毫秒打到，沒中不後跳
  it("寵物打中時 90 毫秒換受擊格，沒中時不動", () => {
    const pet = { attacker: "Pet", target: "Monster" } as const

    expect(poseAt(played([0, attack(pet)]), 89).frame).toBe(0)
    expect(poseAt(played([0, attack(pet)]), 90).frame).toBe(3)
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
