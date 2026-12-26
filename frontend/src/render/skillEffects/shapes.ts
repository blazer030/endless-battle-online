import type { EffectShape } from "../../game/skillEffectTable"
import type { Brush, Point } from "./brush"
import type { ElementColors } from "./colors"

type Shape = {
  shape: EffectShape
  x: number
  y: number
  radius: number
  // 弧度；火焰、音符與泡泡不轉
  rotation?: number
  alpha: number
  colors: ElementColors
}

const starPoints = (x: number, y: number, radius: number, rotation: number): Point[] =>
  Array.from({ length: 10 }, (_, index) => {
    const angle = rotation - Math.PI / 2 + (index * Math.PI) / 5
    const distance = index % 2 === 1 ? radius / 2 : radius
    return [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance]
  })

// 一顆法術的形狀：外圍兩層柔光，中間深色描邊、亮心
export const drawShape = (
  brush: Brush,
  { shape, x, y, radius, rotation = 0, alpha, colors: { core, glow, deep } }: Shape,
) => {
  if (alpha <= 0) return
  brush.circle(x, y, radius * 2).fill({ color: glow, alpha: 0.2 * alpha })
  brush.circle(x, y, radius * 1.45).fill({ color: glow, alpha: 0.3 * alpha })
  const cosine = Math.cos(rotation)
  const sine = Math.sin(rotation)
  // 沿著方向走多遠、偏多少
  const at = (along: number, aside: number): Point => [
    x + cosine * along * radius - sine * aside * radius,
    y + sine * along * radius + cosine * aside * radius,
  ]
  switch (shape) {
    case "flake":
      for (const [width, color] of [
        [3.4, deep],
        [1.6, core],
      ] as const) {
        for (let arm = 0; arm < 3; arm++) {
          const angle = rotation + (arm * Math.PI) / 3
          const [dx, dy] = [Math.cos(angle) * radius, Math.sin(angle) * radius]
          brush
            .moveTo(x - dx, y - dy)
            .lineTo(x + dx, y + dy)
            .stroke({ width, color, alpha })
        }
      }
      return
    case "flame": {
      const tip = y - radius * 1.7
      const outline = () =>
        brush
          .moveTo(x, tip)
          .quadraticCurveTo(x + radius * 1.15, y - radius * 0.2, x, y + radius)
          .quadraticCurveTo(x - radius * 1.15, y - radius * 0.2, x, tip)
      outline().fill({ color: glow, alpha })
      outline().stroke({ width: 1.5, color: deep, alpha })
      brush
        .moveTo(x, y - radius * 0.6)
        .quadraticCurveTo(x + radius * 0.5, y + radius * 0.1, x, y + radius * 0.6)
        .quadraticCurveTo(x - radius * 0.5, y + radius * 0.1, x, y - radius * 0.6)
        .fill({ color: core, alpha })
      return
    }
    case "bolt": {
      const points = [at(-1.4, 0), at(-0.5, 0.5), at(-0.1, -0.3), at(0.6, 0.35), at(1.4, 0)]
      brush.line(points).stroke({ width: 4.5, color: deep, alpha })
      brush.line(points).stroke({ width: 2, color: core, alpha })
      return
    }
    case "blade": {
      const points = [at(1.5, 0), at(0, 0.32), at(-1.2, 0), at(0, -0.32)]
      brush.polygon(points).fill({ color: glow, alpha })
      brush.polygon(points).stroke({ width: 1.5, color: deep, alpha })
      brush.line([at(-0.9, 0), at(1.2, 0)]).stroke({ width: 1.2, color: core, alpha })
      return
    }
    case "note": {
      const [headX, headY] = [x - radius * 0.35, y + radius * 0.55]
      const stem = headX + radius * 0.5
      brush
        .moveTo(stem, headY)
        .lineTo(stem, y - radius * 1.1)
        .quadraticCurveTo(
          headX + radius * 1.2,
          y - radius * 0.7,
          headX + radius * 1.1,
          y - radius * 0.1,
        )
        .stroke({ width: 3.2, color: deep, alpha })
      brush.ellipse(headX, headY, radius * 0.6, radius * 0.45).fill({ color: glow, alpha })
      brush
        .ellipse(headX, headY, radius * 0.6, radius * 0.45)
        .stroke({ width: 1.5, color: deep, alpha })
      return
    }
    case "bubble":
      brush.circle(x, y, radius).fill({ color: glow, alpha: 0.6 * alpha })
      brush.circle(x, y, radius).stroke({ width: 1.5, color: deep, alpha })
      brush.circle(x - radius * 0.35, y - radius * 0.35, radius * 0.28).fill({ color: core, alpha })
      return
    case "star":
    case "orb": {
      const outline = () =>
        shape === "star"
          ? brush.polygon(starPoints(x, y, radius, rotation))
          : brush.circle(x, y, radius)
      outline().fill({ color: glow, alpha })
      outline().stroke({ width: 1.5, color: deep, alpha })
      brush.circle(x, y, radius * 0.42).fill({ color: core, alpha })
    }
  }
}
