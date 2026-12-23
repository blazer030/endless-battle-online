import { describe, expect, it } from "vitest"
import { frameBox, frameOffset, monsterPlacement, type SpriteSheet } from "./battleSprites"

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

// 規格 adventure-screen「Where a monster stands and where its plate sits」
describe("monsterPlacement", () => {
  it.each([
    [140, 0, 200, 292, 194, 222],
    [188, 0, 200, 292, 194, 222],
    [238, 0, 300, 267, 200, 197],
    [262, 0, 316, 255, 208, 185],
    [120, 90, 160, 292, 194, 222],
    [150, 40, 324, 292, 230, 222],
    [232, 0, 354, 270, 227, 200],
  ])(
    "rightReach %i、hover %i、idleHeight %i：站在 %i，名牌頂邊 %i、左緣 %i",
    (rightReach, hover, idleHeight, x, plateTop, plateLeft) => {
      expect(monsterPlacement(sheet({ rightReach, hover, idleHeight }))).toEqual({
        x,
        plateTop,
        plateLeft,
      })
    },
  )
})
