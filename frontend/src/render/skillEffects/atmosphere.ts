import { clamp, easeOut, seeded, type Brush, type Point } from "./brush"
import type { ElementColors } from "./colors"
import { light } from "./light"
import { noiseField } from "./noise"
import { makeStamp, type Stamp } from "./stamps"

// 用火焰的亂流場切一小塊有濃淡的氣團，邊緣透光。每組色票只做一次，
// 逐幀只需讓氣團沿不同流線旋轉、膨脹和消散。
const clouds = new WeakMap<ElementColors, Stamp>()
export const mist = (
  brush: Brush,
  colors: ElementColors,
  x: number,
  y: number,
  width: number,
  height: number,
  alpha: number,
  angle: number,
) => {
  if (alpha < 0.01 || width <= 0 || height <= 0) return
  let cloud = clouds.get(colors)
  if (!cloud) {
    const field = noiseField()
    cloud = makeStamp(96, (ctx) => {
      const mask = ctx.createImageData(96, 96)
      for (let j = 0; j < 96; j++) {
        for (let i = 0; i < 96; i++) {
          const radial = ((i - 48) ** 2 + (j - 48) ** 2) / 2304
          const density = field[(j + 16) * 128 + i + 16]
          const edge = clamp((1 - radial) * 3)
          mask.data[(j * 96 + i) * 4 + 3] = 255 * edge * clamp(0.74 - radial + density * 0.56)
        }
      }
      ctx.putImageData(mask, 0, 0)
      const tint = ctx.createRadialGradient(0, 0, 0, 0, 0, 48)
      tint.addColorStop(0, colors.core)
      tint.addColorStop(0.34, colors.glow)
      tint.addColorStop(0.84, colors.deep)
      ctx.globalCompositeOperation = "source-in"
      ctx.fillStyle = tint
      ctx.fillRect(-48, -48, 96, 96)
    })
    clouds.set(colors, cloud)
  }
  brush.stamp(cloud, x, y, width, height, alpha, angle)
}

// 高光先拉長，隨著粒子冷卻縮回亮點。
export const glint = (
  brush: Brush,
  colors: ElementColors,
  x: number,
  y: number,
  reach: number,
  alpha: number,
  angle: number,
) => {
  if (alpha < 0.03) return
  light(brush, colors, x, y, reach * 0.6, reach * 0.6, alpha)
  light(brush, colors, x, y, reach, 4, alpha, angle)
  light(brush, colors, x, y, 5, reach * 1.46, alpha, angle)
}

// 衝擊波的前緣有速度差，外圈撕裂成弧，細亮邊和散射光共用同一段路徑。
export const shockwave = (
  brush: Brush,
  colors: ElementColors,
  [x, y]: Point,
  rx: number,
  ry: number,
  t: number,
  seed: number,
  strength = 1,
) => {
  if (t < 0 || t >= 1 || strength <= 0) return
  const random = seeded(157 + seed)
  const reach = 0.12 + 0.88 * easeOut(t)
  const fade = strength * (1 - t)
  for (let i = 0; i < 9; i++) {
    const start = (i * Math.PI * 2) / 9 + t * 0.36
    const arc = 0.72 - t * (0.18 + random() * 0.49)
    const radius = reach * (1 + (random() - 0.5) * t * 0.4)
    for (let j = 0; j <= 4; j++) {
      const a = start + (arc * j) / 4
      const px = x + rx * radius * Math.cos(a)
      const py = y + ry * radius * Math.sin(a)
      if (j === 0) brush.moveTo(px, py)
      else brush.lineTo(px, py)
    }
  }
  brush
    .stroke({ color: colors.glow, width: 1 + 9 * fade, alpha: 0.34 * fade })
    .stroke({ color: colors.core, width: 0.6 + 2 * fade, alpha: fade })
}
