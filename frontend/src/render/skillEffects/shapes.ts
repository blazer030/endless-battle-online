import type { EffectShape } from "../../game/skillEffectTable"
import { Brush, type Point } from "./brush"
import { makeStamp, paintGlow, type Stamp } from "./stamps"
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

// 每層的色票隨舞台一起釋放。位置、旋轉、大小與透明度不進快取鍵。
const particles = new WeakMap<ElementColors, Map<EffectShape, Stamp>>()
const Radius = 20

export const drawShape = (
  brush: Brush,
  { shape, x, y, radius, rotation = 0, alpha, colors }: Shape,
) => {
  if (alpha <= 0 || radius <= 0) return
  let images = particles.get(colors)
  if (!images) {
    images = new Map()
    particles.set(colors, images)
  }
  let image = images.get(shape)
  if (!image) {
    image = makeStamp(Radius * 5, (context) => {
      paintGlow(context, colors.glow, Radius * 2.5)
      paintShape(new Brush(context), shape, colors)
    })
    images.set(shape, image)
  }
  const spin = shape === "flake" || shape === "blade" || shape === "bolt" || shape === "star"
  brush.stamp(image, x, y, radius * 5, radius * 5, alpha, spin ? rotation : 0)
}

const paintShape = (brush: Brush, shape: EffectShape, { core, glow, deep }: ElementColors) => {
  // 小圖半徑為 20，尖端與外暈可超出。
  switch (shape) {
    case "flake":
      for (const [width, color] of [
        [5, deep],
        [2.5, core],
      ] as const) {
        for (let arm = 0; arm < 6; arm++) {
          const angle = (arm * Math.PI) / 3
          const x = Math.cos(angle),
            y = Math.sin(angle)
          brush
            .moveTo(0, 0)
            .lineTo(x * 21, y * 21)
            .moveTo(x * 15 - y * 6, y * 15 + x * 6)
            .lineTo(x * 10, y * 10)
            .lineTo(x * 15 + y * 6, y * 15 - x * 6)
        }
        brush.stroke({ width, color })
      }
      return
    case "flame": {
      const outline = () =>
        brush
          .moveTo(0, 20)
          .quadraticCurveTo(-23, 14, -12, -13)
          .lineTo(-7, -5)
          .quadraticCurveTo(3, -20, -4, -34)
          .quadraticCurveTo(10, -20, 10, -5)
          .lineTo(16, -12)
          .quadraticCurveTo(22, 14, 0, 20)
      outline().fill({ color: glow })
      outline().stroke({ color: deep, width: 2.5 })
      brush
        .moveTo(0, 16)
        .quadraticCurveTo(-12, 12, 4, -10)
        .quadraticCurveTo(3, 1, 8, 5)
        .quadraticCurveTo(9, 15, 0, 16)
        .fill({ color: core })
      return
    }
    case "bolt": {
      const points = [
        [-29, 2],
        [4, -10],
        [-1, 2],
        [29, -3],
        [-7, 10],
        [-2, 0],
      ] as const
      brush.polygon(points).stroke({ width: 5, color: deep })
      brush.polygon(points).fill({ color: core })
      return
    }
    case "blade": {
      const points = [
        [30, 0],
        [0, 7],
        [-24, 0],
        [0, -7],
      ] as const
      brush.polygon(points).stroke({ width: 4, color: deep })
      brush.polygon(points).fill({ color: glow })
      brush
        .polygon([
          [30, 0],
          [0, -7],
          [-24, 0],
        ])
        .fill({ color: core })
      return
    }
    case "note":
      brush
        .moveTo(3, 11)
        .lineTo(3, -22)
        .quadraticCurveTo(17, -14, 15, -2)
        .stroke({ width: 5, color: deep })
      brush.ellipse(-7, 11, 12, 9).fill({ color: glow })
      brush.ellipse(-7, 11, 12, 9).stroke({ width: 3, color: deep })
      brush.ellipse(-10, 8, 4, 2).fill({ color: core })
      return
    case "bubble":
      brush.circle(0, 0, 20).stroke({ width: 3, color: deep })
      brush.circle(-7, -7, 5.5).fill({ color: core })
      brush.circle(9, 9, 2.5).fill({ color: core })
      return
    case "star": {
      const points = Array.from({ length: 10 }, (_, index): Point => {
        const angle = -Math.PI / 2 + (index * Math.PI) / 5
        const distance = index % 2 ? 10 : 22
        return [Math.cos(angle) * distance, Math.sin(angle) * distance]
      })
      brush.polygon(points).stroke({ width: 4, color: deep })
      brush.polygon(points).fill({ color: core })
      return
    }
    case "orb":
      brush.circle(0, 0, 19).stroke({ width: 2.5, color: deep })
      brush.circle(0, 0, 10).fill({ color: core })
      brush.circle(-9, -10, 3.5).fill({ color: core })
  }
}
