import { describe, expect, it } from "vitest"
import {
  frameBox,
  frameOffset,
  monsterPlacement,
  skillNameSize,
  type SpriteSheet,
} from "./battleSprites"

const sheet = (overrides: Partial<SpriteSheet> = {}): SpriteSheet => ({
  cellWidth: 400,
  cellHeight: 342,
  columns: 6,
  frames: 12,
  anchorY: 0.9357,
  hover: 0,
  idleHeight: 286,
  rightReach: 138,
  ...overrides,
})

// 規格 adventure-screen「Where a frame is drawn」：地面線在 y 294
describe("frameBox", () => {
  it("格 400×342 站在 124：200×171，左 24、頂 134", () => {
    const box = frameBox(sheet(), 124, 294)

    expect([box.left, box.width, box.height]).toEqual([24, 200, 171])
    expect(box.top).toBeCloseTo(134, 1)
  })

  it("格 295×269 站在 292：147.5×134.5，左 218.25、頂 170.5", () => {
    const box = frameBox(sheet({ cellWidth: 295, cellHeight: 269, anchorY: 0.9182 }), 292, 294)

    expect([box.left, box.width, box.height]).toEqual([218.25, 147.5, 134.5])
    expect(box.top).toBeCloseTo(170.5, 1)
  })
})

// 由左到右、由上到下：6 欄 2 列時第 6 格起在第二列
describe("frameOffset", () => {
  it.each([
    [0, { x: 0, y: 0 }],
    [5, { x: -1000, y: 0 }],
    [7, { x: -200, y: -171 }],
    [11, { x: -1000, y: -171 }],
  ])("第 %i 格", (frame, offset) => {
    expect(frameOffset(sheet(), frame)).toEqual(offset)
  })
})

// 規格 adventure-screen「Where a monster stands, where its plate sits and where the skill names go」
describe("monsterPlacement", () => {
  it.each([
    [140, 0, 200, 292, 218, 150, 130],
    [188, 0, 200, 292, 218, 150, 130],
    [238, 0, 300, 267, 193, 172, 105],
    [262, 0, 316, 255, 181, 180, 93],
    [120, 90, 160, 292, 218, 150, 130],
    [150, 40, 324, 292, 218, 204, 130],
    [232, 0, 354, 270, 196, 199, 108],
  ])(
    "rightReach %i、hover %i、idleHeight %i：站在 %i，名牌左緣 %i，怪物技能名高 %i，主角技能名 x %i",
    (rightReach, hover, idleHeight, x, plateLeft, monsterSkillNameHeight, heroSkillNameX) => {
      expect(monsterPlacement(sheet({ rightReach, hover, idleHeight }))).toEqual({
        x,
        plateLeft,
        plateTop: 22,
        monsterSkillNameHeight,
        heroSkillNameX,
      })
    },
  )
})

// 規格 adventure-screen「Skill name size by length」
describe("skillNameSize", () => {
  it.each([
    ["爆氣", 30],
    ["鬥氣解放", 30],
    ["瘟疫的微笑", 26],
  ])("%s 是 %ipx", (name, size) => {
    expect(skillNameSize(name)).toBe(size)
  })
})
