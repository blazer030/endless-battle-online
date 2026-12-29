import { Brush, type Point } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { light } from "./light"
import { makeStamp, type Stamp } from "./stamps"

// 獅子略朝右，鼻尖比眉心更靠前。額頭到上唇的細節只畫一次，下顎與鬃毛另外活動。
const faces = new WeakMap<ElementColors, Stamp>()
const lionFace = (c: ElementColors, gold: ElementColors, ink: string) => {
  const cached = faces.get(c)
  if (cached) return cached
  const face = makeStamp(192, (ctx) => {
    ctx.scale(2, 2)
    const b = new Brush(ctx)
    const rim = { color: gold.glow, width: 2 }
    const dark = { color: ink }
    const fur = { color: c.glow }
    const sun = { color: gold.glow }
    const shade = { color: c.deep }
    const white = { color: gold.core }
    // 圓耳露在鬃毛和額頭之間。
    for (const [x, y, r] of [
      [-28, -25, 10],
      [29, -26, 8],
    ]) {
      b.circle(x, y, r).fill(shade).stroke(rim)
      b.circle(x + 1, y + 1, r * 0.63).fill(dark)
    }
    b.moveTo(-33, -9)
      .quadraticCurveTo(-26, -42, 5, -38)
      .quadraticCurveTo(29, -39, 35, -15)
      .lineTo(32, -10)
      .lineTo(39, -3)
      .lineTo(35, -3)
      .lineTo(38, 10)
      .lineTo(31, 7)
      .lineTo(30, 23)
      .lineTo(21, 9)
      .lineTo(-10, 14)
      .lineTo(-24, 26)
      .lineTo(-22, 16)
      .lineTo(-39, 19)
      .lineTo(-30, 6)
      .lineTo(-42, 7)
      .lineTo(-33, -9)
      .fill(shade)
      .stroke(rim)
    b.moveTo(-27, -16)
      .quadraticCurveTo(-14, -35, 5, -34)
      .quadraticCurveTo(22, -36, 32, -19)
      .lineTo(31, -5)
      .lineTo(19, 7)
      .lineTo(-13, 8)
      .lineTo(-27, -16)
      .fill(fur)
    // 額紋、顴骨與眼下的深色淚線。
    b.polygon([
      [-12, -34],
      [4, -29],
      [7, -36],
      [11, -29],
      [21, -33],
      [8, -21],
    ]).fill(shade)
    b.polygon([
      [-4, -36],
      [7, -43],
      [5, -34],
      [17, -39],
      [7, -27],
    ]).fill(sun)
    b.moveTo(-28, -11)
      .quadraticCurveTo(-27, -4, -38, 2)
      .lineTo(-24, 1)
      .lineTo(-32, 12)
      .lineTo(-20, 9)
      .lineTo(-21, 18)
      .lineTo(-4, 1)
      .fill(sun)
    b.polygon([
      [24, -5],
      [36, -3],
      [32, 1],
      [36, 6],
      [27, 4],
    ]).fill(sun)
    b.polygon([
      [-25, -21],
      [-6, -19],
      [7, -11],
      [-5, 3],
      [-20, 8],
      [-12, -3],
    ]).fill(dark)
    b.polygon([
      [14, -10],
      [25, -20],
      [33, -22],
      [27, -8],
      [32, 3],
      [22, 0],
    ]).fill(dark)
    b.polygon([
      [-26, -25],
      [-11, -24],
      [6, -13],
      [-10, -17],
    ]).fill(sun)
    b.polygon([
      [15, -13],
      [23, -24],
      [31, -26],
      [24, -19],
    ]).fill(sun)
    b.moveTo(-17, -15).lineTo(1, -10).quadraticCurveTo(-11, -4, -17, -15).fill(white)
    b.moveTo(18, -10).lineTo(29, -16).quadraticCurveTo(26, -6, 18, -10).fill(white)
    // 寬鼻樑下的兩瓣鬍鬚墊，中央壓住上唇。
    b.polygon([
      [7, -17],
      [16, -17],
      [24, 0],
      [1, 0],
    ]).fill(sun)
    b.moveTo(12, 0)
      .quadraticCurveTo(-7, -9, -13, 6)
      .quadraticCurveTo(-10, 18, 12, 8)
      .quadraticCurveTo(33, 16, 32, 4)
      .quadraticCurveTo(26, -8, 12, 0)
      .fill(white)
      .stroke({ color: ink, width: 2 })
    b.moveTo(1, -3)
      .quadraticCurveTo(12, -7, 23, -4)
      .lineTo(21, 1)
      .lineTo(13, 6)
      .lineTo(12, 9)
      .lineTo(10, 5)
      .lineTo(3, 2)
      .lineTo(1, -3)
      .fill(dark)
    b.moveTo(5, -2).quadraticCurveTo(12, -5, 19, -3).lineTo(12, -1).fill(fur)
    b.moveTo(-9, 5)
      .quadraticCurveTo(-21, 5, -34, 12)
      .moveTo(-7, 8)
      .quadraticCurveTo(-21, 11, -29, 19)
      .stroke({ color: gold.core, width: 1.4 })
    for (const x of [-5, 0, 23, 27]) b.circle(x, 4, 1)
    b.fill(shade)
  })
  faces.set(c, face)
  return face
}

type LionPose = {
  at: (x: number, y: number) => Point
  scale: number
  alpha: number
  jaw: number
  t: number
}

// 鬃毛從頭頂往後梳，兩側順著臉頰往下垂。每束分別指定根部、彎曲處和末端。
const locks = [
  [15, -19, 29, -42, 16, -57],
  [3, -26, -4, -51, -36, -60],
  [-9, -19, -35, -40, -59, -32],
  [21, -17, 46, -32, 38, -49],
  [22, -14, 40, -11, 54, -26],
  [22, -2, 48, 6, 53, -4],
  [23, 5, 48, 20, 49, 34],
  [21, 12, 46, 33, 34, 54],
  [17, 22, 20, 43, 19, 64],
  [5, 24, 1, 49, -9, 66],
  [-10, 18, -12, 44, -36, 58],
  [-22, -13, -45, -19, -60, -9],
  [-20, -5, -48, 6, -70, 0],
  [-19, 4, -33, 30, -65, 21],
  [-11, 13, -23, 39, -53, 42],
].map(([x, y, cx, cy, tx, ty]) => {
  const length = Math.hypot(cx - x, cy - y)
  return {
    x,
    y,
    cx,
    cy,
    tx,
    ty,
    nx: (cy - y) / length,
    ny: (x - cx) / length,
    angle: Math.atan2(ty - cy, tx - cx),
  }
})

// 吼出時鬃毛根部先鼓起，鬃尖晚一步捲動。
const mane = (
  brush: Brush,
  c: ElementColors,
  gold: ElementColors,
  { at, scale, alpha, jaw, t }: LionPose,
) => {
  for (let i = 0; i < locks.length; i++) {
    const { x, y, cx, cy, tx, ty, nx, ny, angle } = locks[i]
    const wave = Math.sin(15 * t - i * 2.3)
    const flow = 0.84 + 0.19 * jaw + wave * 0.065
    const tip = at(tx * flow - jaw * 6 + nx * wave * 4, ty * flow + ny * wave * 4)
    const lock = (r: number) =>
      brush
        .moveTo(...at(x + nx * r * 0.8, y + ny * r * 0.8))
        .quadraticCurveTo(...at(cx + nx * r * 1.26, cy + ny * r * 1.26), ...tip)
        .quadraticCurveTo(
          ...at(cx - nx * r * 0.9, cy - ny * r * 0.9),
          ...at(x - nx * r, y - ny * r),
        )
    lock(13)
      .fill({ color: c.deep, alpha: alpha * 0.92 })
      .stroke({ color: c.glow, width: 2.2 * scale, alpha })
    lock(8).fill({ color: c.glow, alpha })
    lock(4).fill({ color: gold.glow, alpha })
    if (i % 2 === 0) light(brush, gold, ...tip, 54, 23, alpha * 0.65, angle)
  }
}

export const lion = (brush: Brush, colors: EffectColors, c: ElementColors, pose: LionPose) => {
  const gold = colors.element("star")
  const ink = colors.part("crack")
  const { at, scale, alpha, jaw } = pose
  mane(brush, c, gold, pose)
  // 口腔沿兩側嘴角開合，下排牙齒和舌頭跟著下巴走。
  const bottom = 12 + 31 * jaw
  const chin = (x: number, y: number) => at(x - 3 * jaw, bottom + y)
  const rim = { color: gold.glow, width: 2 * scale, alpha }
  brush
    .moveTo(...at(-21, 0))
    .lineTo(...at(33, 0))
    .quadraticCurveTo(...chin(34, 7), ...chin(10, 13))
    .lineTo(...chin(4, 9))
    .lineTo(...chin(0, 14))
    .quadraticCurveTo(...chin(-17, 4), ...at(-21, 0))
    .fill({ color: c.glow, alpha })
    .stroke(rim)
  brush
    .moveTo(...chin(-6, 2))
    .quadraticCurveTo(...chin(10, 10), ...chin(25, 1))
    .lineTo(...chin(14, 10))
    .lineTo(...chin(7, 8))
    .lineTo(...chin(3, 11))
    .fill({ color: gold.glow, alpha })
  brush
    .moveTo(...at(-14, 3))
    .lineTo(...at(32, 3))
    .quadraticCurveTo(...chin(33, 3), ...chin(11, 5))
    .quadraticCurveTo(...chin(-10, 6), ...at(-14, 3))
    .fill({ color: ink, alpha })
  brush
    .moveTo(...chin(-3, 0))
    .quadraticCurveTo(...chin(9, -13 * jaw), ...chin(24, -1))
    .quadraticCurveTo(...chin(12, 5), ...chin(-3, 0))
    .fill({ color: c.glow, alpha: alpha * jaw })
  for (const [x, side] of [
    [-8, 1],
    [28, -1],
  ]) {
    brush
      .moveTo(...at(x, 7))
      .lineTo(...at(x + side * 9, 7))
      .quadraticCurveTo(...at(x + side * 4, 15), ...at(x + side * 6, 13 + 14 * jaw))
      .quadraticCurveTo(...at(x, 20), ...at(x, 7))
      .fill({ color: gold.core, alpha })
    const bx = x + side * 7
    brush
      .polygon([chin(bx, 0), chin(bx + side * 5, 1), chin(bx + side, -9 * jaw)])
      .fill({ color: gold.core, alpha })
  }
  brush.stamp(lionFace(c, gold, ink), ...at(0, 0), 96 * scale, 96 * scale, alpha)
  for (const x of [-7, 24])
    light(
      brush,
      gold,
      ...at(x, -11),
      34 * scale,
      10 * scale,
      alpha * (0.26 + jaw * 0.51),
      x < 0 ? 0.21 : -0.33,
    )
}
