import { describe, expect, it } from "vitest"
import {
  clampMonsterFrame,
  frameBox,
  frameOffset,
  monsterPlacement,
  monsterStandOffStep,
  skillNameSize,
  skillNameX,
  type SpriteSheet,
} from "./battleSprites"

// 每格的右伸；站位只用右伸，左伸隨便給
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
    [[78, 110, 82, 102, 110], 0, 200, 304, 230, 150],
    [[156, 192, 188, 110, 262], 0, 316, 292, 218, 180],
    [[198, 250, 194, 232, 196], 0, 320, 287, 213, 182],
    [[132, 138, 136, 146, 246], 0, 302, 304, 230, 173],
    [[120, 120, 120, 120, 120], 90, 160, 304, 230, 150],
    [[166, 232, 176, 174, 190], 40, 324, 298, 224, 204],
  ])(
    "右伸 %j、hover %i、idleHeight %i：站在 %i，名牌左緣 %i，怪物技能名高 %i",
    (rights, hover, idleHeight, x, plateLeft, monsterSkillNameHeight) => {
      expect(
        monsterPlacement(sheet({ frameReach: reaching(...rights), hover, idleHeight })),
      ).toMatchObject({ x, plateLeft, plateTop: 22, monsterSkillNameHeight })
    },
  )
})

// 規格 adventure-screen「A frame too wide for the standing place moves left only while it is shown」
describe("clampMonsterFrame", () => {
  const usual = [78, 110, 82, 102, 110]
  const wideDown = [156, 192, 188, 110, 262]
  const wideDownOnly = [132, 138, 136, 146, 246]
  const wide = [198, 250, 194, 232, 196]

  // 規格「A stretched pose and a stand-off stay inside the stage」的蓄力欄
  it.each([
    [100, 304, 100, 304, 304],
    [150, 304, 150, 299, 304],
    [198.5, 286.75, 250, 241, 261],
  ])(
    "待機右伸 %d 站在 %d，撲擊格右伸 %d 壓寬 1.16 倍：格中心 %d，影子 %d 不受壓寬影響",
    (idle, standingX, lunge, center, shadowX) => {
      const clamped = clampMonsterFrame(
        sheet({ frameReach: reaching(idle, lunge, idle, idle, idle) }),
        { frame: 1, dx: 0, scaleX: 1.16 },
      )

      expect(standingX + clamped.dx).toBeCloseTo(center, 6)
      expect(clamped.shadowX).toBe(shadowX)
    },
  )

  it.each([
    [usual, 304, 4, 0, 304, 304],
    [wideDown, 292, 4, 0, 255, 255],
    [wideDownOnly, 304, 4, 0, 263, 263],
    [wide, 287, 3, 0, 270, 270],
    [wide, 287, 3, 12, 270, 270],
    [wide, 287, 1, -117, 170, 261],
    [wide, 287, 1, 0, 261, 261],
    [wide, 287, 0, 22, 287, 287],
    [usual, 304, 0, 22, 326, 304],
  ])(
    "右伸 %j 站在 %i，第 %i 格位移 %i：格中心 %i、影子 %i",
    (rights, standingX, frame, dx, center, shadowX) => {
      const clamped = clampMonsterFrame(sheet({ frameReach: reaching(...rights) }), {
        frame,
        dx,
        scaleX: 1,
      })

      expect([standingX + clamped.dx, clamped.shadowX]).toEqual([center, shadowX])
    },
  )
})

// 規格 adventure-screen「A stretched pose and a stand-off stay inside the stage」的後退欄
describe("monsterStandOffStep", () => {
  it.each([
    [100, 12],
    [150, 7],
    [198.5, 0],
  ])("待機右伸 %d：膠著時後退 %d", (idle, step) => {
    const frameReach = reaching(idle, idle, idle, idle, idle)

    expect(monsterStandOffStep(sheet({ frameReach }))).toBe(step)
  })
})

// 規格 adventure-screen「Where the skill names are centred」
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
