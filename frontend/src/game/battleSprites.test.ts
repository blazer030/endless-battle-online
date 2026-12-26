import { describe, expect, it } from "vitest"
import {
  frameBox,
  frameOffset,
  monsterPlacement,
  petPlacement,
  skillNameSize,
  skillNameX,
  type SpriteSheet,
} from "./battleSprites"

// 每格的右伸，左伸隨便給
const reaching = (...rights: number[]) => rights.map((right) => [80, right] as const)

const sheet = (overrides: Partial<SpriteSheet> = {}): SpriteSheet => ({
  cellWidth: 400,
  cellHeight: 342,
  columns: 6,
  frames: 12,
  anchorY: 0.9357,
  hover: 0,
  idleHeight: 286,
  frameReach: reaching(90, 120, 100, 110, 130),
  ...overrides,
})

// 規格 adventure-screen「Where a frame is drawn」：地面線在 y 294
describe("frameBox", () => {
  it("格 400×342 站在 104：200×171，左 4、頂 134", () => {
    const box = frameBox(sheet(), 104, 294)

    expect([box.left, box.width, box.height]).toEqual([4, 200, 171])
    expect(box.top).toBeCloseTo(134, 1)
  })

  it("格 295×269 站在 304：147.5×134.5，左 230.25、頂 170.5", () => {
    const box = frameBox(sheet({ cellWidth: 295, cellHeight: 269, anchorY: 0.9182 }), 304, 294)

    expect([box.left, box.width, box.height]).toEqual([230.25, 147.5, 134.5])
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

// 規格 adventure-screen「Where a monster stands, where its plate sits and where its skill name goes」
describe("monsterPlacement", () => {
  it.each([
    [[78, 110, 82, 102, 110], 0, 200, 150],
    [[156, 192, 188, 110, 262], 0, 316, 180],
    [[198, 250, 194, 232, 196], 0, 320, 182],
    [[226, 202, 299, 275, 268], 0, 405, 224.5],
    [[120, 120, 120, 120, 120], 90, 160, 150],
    [[166, 232, 176, 174, 190], 40, 324, 204],
  ])(
    "右伸 %j、hover %i、idleHeight %i：都站在 304、名牌左緣 230，怪物技能名高 %f",
    (rights, hover, idleHeight, monsterSkillNameHeight) => {
      expect(
        monsterPlacement(sheet({ frameReach: reaching(...rights), hover, idleHeight })),
      ).toEqual({ x: 304, plateLeft: 230, plateTop: 22, monsterSkillNameHeight })
    },
  )
})

// 規格 adventure-screen「Where the skill names are centred」
// 規格 adventure-screen「The pet is drawn with its monster's battle sprite」
describe("petPlacement", () => {
  // 規格「A small pet and a large pet」
  it.each([
    [60, 70, 160, 0.36, 44],
    [150, 170, 300, 0.24375, 45.4375],
    [90, 260, 200, 0.222857, 61.942857],
  ])("左伸 %d、右伸 %d、高 %d：縮放 %d、站在 x %d", (left, right, idleHeight, scale, x) => {
    const place = petPlacement(sheet({ idleHeight, frameReach: [[left, right]] }))

    expect(place.scale).toBeCloseTo(scale, 5)
    expect(place.x).toBeCloseTo(x, 5)
  })

  // 規格「A hovering pet」
  it("hover 90、縮放 0.36：浮起 32.4", () => {
    const flying = sheet({ hover: 90, idleHeight: 160, frameReach: [[60, 70]] })

    expect(petPlacement(flying).lift).toBeCloseTo(32.4)
  })
})

describe("skillNameX", () => {
  it.each([
    ["monster", "爆氣", 304, 304],
    ["monster", "鬥氣解放", 304, 301],
    ["monster", "瘟疫的微笑", 304, 292],
    ["monster", "鬥氣解放", 298, 298],
    ["monster", "瘟疫的微笑", 298, 292],
    ["monster", "瘟疫的微笑", 287, 287],
    ["hero", "鬥氣解放", 304, 110],
    ["hero", "鬥氣解放", 287, 110],
  ] as const)("%s 施展「%s」，怪物站在 %i：中心 x %i", (caster, name, monsterX, x) => {
    expect(skillNameX(caster, name, monsterX)).toBe(x)
  })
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
