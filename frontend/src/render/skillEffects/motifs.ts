import { Brush, type BrushContext, type Point } from "./brush"
import type { ElementColors } from "./colors"
import { makeStamp, type Stamp } from "./stamps"

// 每個圖案只在第一次出現時畫出細節，播放時只改大小、方向和透明度。
// 圖案座標以中心為原點，範圍是 -100 到 100。
const motif = (paint: (context: BrushContext, colors: ElementColors) => void, size = 256) => {
  const images = new WeakMap<ElementColors, Stamp>()
  return (colors: ElementColors) => {
    const saved = images.get(colors)
    if (saved) return saved
    const image = makeStamp(size, (context) => {
      context.scale(size / 200, size / 200)
      paint(context, colors)
    })
    images.set(colors, image)
    return image
  }
}

// 多面冰晶，尖端朝上。用同一張圖做破土而出的冰柱和四散的碎片。
export const crystal = motif((context, { deep, glow, core }) => {
  const brush = new Brush(context)
  const tip: Point = [14, -96]
  const base: Point = [-8, 94]
  const facet: Point = [8, -22]
  brush
    .polygon([tip, [74, -8], [56, 74], base, [-60, 62], [-72, -24]])
    .fill({ color: glow })
    .stroke({ color: deep, width: 6 })
  brush.polygon([tip, facet, [-34, 66], [-72, -24]]).fill({ color: core, alpha: 0.95 })
  brush.polygon([tip, [74, -8], facet]).fill({ color: deep, alpha: 0.4 })
  brush.polygon([facet, [74, -8], [56, 74], base]).fill({ color: deep, alpha: 0.7 })
  brush.polygon([[-72, -24], facet, [-60, 62]]).fill({ color: glow, alpha: 0.8 })
  brush.line([tip, facet, base]).stroke({ color: core, width: 5 })
  brush.line([[-72, -24], facet, [74, -8]]).stroke({ color: core, width: 3 })
  brush
    .polygon([
      [67, 0],
      [60, 23],
      [-18, 54],
    ])
    .fill({ color: core, alpha: 0.8 })
}, 128)

// 護罩的六角切面只在外圈顯現，避免蓋住臉。
export const facets = motif((context, { core, glow }) => {
  context.beginPath()
  context.arc(0, 0, 98, 0, Math.PI * 2)
  context.clip()
  const brush = new Brush(context)
  for (let row = -3; row <= 3; row++) {
    for (let column = -3; column <= 3; column++) {
      const x = (column + Math.abs(row % 2) * 0.5) * 38
      const y = row * 33
      if (Math.hypot(x, y) < 50) continue
      brush
        .polygon(
          Array.from({ length: 6 }, (_, index): Point => {
            const angle = (index * Math.PI) / 3
            return [x + Math.sin(angle) * 21, y + Math.cos(angle) * 21]
          }),
        )
        .fill({ color: glow, alpha: 0.2 })
        .stroke({ color: core, width: 1.7, alpha: 0.8 })
    }
  }
})

// 盾的斜面和鉚釘隨盾身轉向，中央的紋章另外上色。
export const shield = motif((context, { core, glow, deep }) => {
  const brush = new Brush(context)
  const rim = (s: number) =>
    brush
      .moveTo(0, -92 * s)
      .quadraticCurveTo(45 * s, -65 * s, 89 * s, -65 * s)
      .quadraticCurveTo(88 * s, 46 * s, 0, 94 * s)
      .quadraticCurveTo(-88 * s, 46 * s, -89 * s, -65 * s)
      .quadraticCurveTo(-45 * s, -65 * s, 0, -92 * s)
  rim(1).fill({ color: deep }).stroke({ color: glow, width: 6 })
  rim(0.94).fill({ color: glow }).stroke({ color: core, width: 4 })
  rim(0.82).fill({ color: deep }).stroke({ color: deep, width: 5 })
  rim(0.76).stroke({ color: core, width: 2 })
  brush
    .moveTo(0, -69)
    .lineTo(0, 71)
    .quadraticCurveTo(-64, 34, -68, -48)
    .quadraticCurveTo(-26, -53, 0, -69)
    .fill({ color: glow, alpha: 0.42 })
  brush
    .polygon([
      [-64, -43],
      [-4, -61],
      [-53, 6],
    ])
    .fill({ color: core, alpha: 0.4 })
  brush
    .polygon([
      [4, 64],
      [11, 21],
      [53, 2],
    ])
    .fill({ color: glow, alpha: 0.35 })
  for (const side of [-1, 1]) {
    for (const [x, y] of [
      [75, -55],
      [67, -4],
      [44, 42],
    ]) {
      brush.circle(x * side, y, 5).fill({ color: deep })
      brush.circle(x * side - 1, y - 1, 3).fill({ color: core })
    }
  }
}, 192)

export const crest = motif((context, { core, glow, deep }) => {
  const brush = new Brush(context)
  brush
    .polygon([
      [0, -62],
      [16, -30],
      [55, -19],
      [18, -7],
      [0, 53],
      [-18, -7],
      [-55, -19],
      [-16, -30],
    ])
    .fill({ color: glow })
    .stroke({ color: deep, width: 4 })
  brush
    .polygon([
      [0, -59],
      [0, -18],
      [-49, -19],
      [-14, -28],
    ])
    .fill({ color: core })
  brush
    .polygon([
      [0, -18],
      [14, -7],
      [0, 47],
    ])
    .fill({ color: core })
  brush
    .polygon([
      [0, -36],
      [13, -19],
      [0, 2],
      [-13, -19],
    ])
    .fill({ color: deep })
    .stroke({ color: core, width: 3 })
}, 128)

// 取兩個圓的交點，外弧繞長邊、內弧反向走短邊，兩個月尖恰好接合。
export const crescent = motif((ctx, { glow, core }) => {
  const r = 88
  const inner = 78
  const shift = 43
  const cut = (r * r - inner * inner + shift * shift) / (2 * shift)
  const outerAngle = Math.acos(cut / r)
  const innerAngle = Math.acos((cut - shift) / inner)
  ctx.beginPath()
  ctx.arc(0, 0, r, outerAngle, Math.PI * 2 - outerAngle)
  ctx.arc(shift, 0, inner, -innerAngle, innerAngle, true)
  ctx.closePath()
  const light = ctx.createLinearGradient(-r, -r, 0, r)
  light.addColorStop(0, core)
  light.addColorStop(0.53, glow)
  light.addColorStop(1, core)
  ctx.fillStyle = light
  ctx.fill()
  ctx.lineWidth = 5
  ctx.strokeStyle = core
  ctx.stroke()
}, 160)

// 中空的戰盔，眉甲往前延伸，面甲下緣逐片碎裂。
export const warHelm = motif((ctx, { core, glow, deep }) => {
  const b = new Brush(ctx)
  b.moveTo(-66, -4)
    .quadraticCurveTo(-61, -84, 6, -73)
    .quadraticCurveTo(65, -62, 65, -9)
    .lineTo(52, 47)
    .lineTo(35, 67)
    .lineTo(31, 44)
    .lineTo(22, 78)
    .lineTo(5, 52)
    .lineTo(-19, 73)
    .lineTo(-22, 43)
    .lineTo(-49, 56)
    .lineTo(-60, 19)
    .fill({ color: deep })
    .stroke({ color: glow, width: 6 })
  b.polygon([
    [-67, -11],
    [-63, -25],
    [28, -11],
    [69, -25],
    [71, -15],
    [39, 1],
    [31, 39],
    [18, -1],
  ])
    .fill({ color: glow })
    .stroke({ color: core, width: 3 })
  b.polygon([
    [-35, -8],
    [12, 1],
    [9, 10],
    [-18, 9],
  ]).fill({ color: core })
  b.polygon([
    [44, 1],
    [64, -9],
    [53, 7],
    [42, 9],
  ]).fill({ color: core })
  b.polygon([
    [0, -65],
    [13, -90],
    [34, -60],
    [30, -26],
  ])
    .fill({ color: glow })
    .stroke({ color: core, width: 3 })
  b.line([
    [-39, 8],
    [-29, 29],
    [-31, 49],
  ]).stroke({ color: glow, width: 7 })
  b.line([
    [-13, 24],
    [-3, 47],
    [3, 24],
  ]).stroke({ color: glow, width: 4 })
}, 160)

// 羽軸朝上，兩側有不同長度的羽枝，外緣刻出缺口。展翼與飛落共用這張圖。
export const feather = motif((ctx, { core, glow, deep }) => {
  const b = new Brush(ctx)
  b.moveTo(1, 79)
    .quadraticCurveTo(-47, 63, -61, 23)
    .lineTo(-28, 40)
    .lineTo(-65, 9)
    .quadraticCurveTo(-76, -33, -24, -94)
    .quadraticCurveTo(1, -60, 31, -29)
    .lineTo(12, -24)
    .lineTo(44, -17)
    .quadraticCurveTo(60, 7, 55, 31)
    .lineTo(24, 24)
    .lineTo(51, 43)
    .quadraticCurveTo(47, 68, 1, 79)
    .fill({ color: core })
    .stroke({ color: deep, width: 4 })
  b.moveTo(-24, -88)
    .quadraticCurveTo(-14, -37, 39, -10)
    .lineTo(17, -8)
    .quadraticCurveTo(55, 26, 6, 67)
    .quadraticCurveTo(-27, -8, -24, -88)
    .fill({ color: glow, alpha: 0.76 })
  for (let i = 0; i < 5; i++) {
    const y = -43 + i * 23
    b.moveTo(-9, y + 11)
      .lineTo(-46, y - 16)
      .moveTo(-9, y + 13)
      .lineTo(17, y - 7)
  }
  b.stroke({ color: deep, width: 2, alpha: 0.49 })
  b.moveTo(9, 96)
    .quadraticCurveTo(-23, 18, -24, -86)
    .stroke({ color: deep, width: 7, alpha: 0.77 })
    .stroke({ color: core, width: 3 })
}, 160)
