import { clamp, easeOut, seeded, type Brush, type Point } from "./brush"
import type { ElementColors } from "./colors"
import { makeStamp, type Stamp } from "./stamps"

// 只快取一個光點的徑向衰減。光源、速度和方向由當幀的軌跡決定。
const lights = new WeakMap<ElementColors, Stamp>()
export const light = (
  brush: Brush,
  colors: ElementColors,
  x: number,
  y: number,
  width: number,
  height: number,
  alpha: number,
  angle = 0,
) => {
  if (alpha <= 0 || width <= 0 || height <= 0) return
  let image = lights.get(colors)
  if (!image) {
    image = makeStamp(96, (context) => {
      const softness = context.createRadialGradient(0, 0, 0, 0, 0, 48)
      softness.addColorStop(0, colors.core)
      softness.addColorStop(0.19, colors.core)
      softness.addColorStop(1, "transparent")
      context.fillStyle = softness
      context.fillRect(-48, -48, 96, 96)
      context.globalCompositeOperation = "source-in"
      const center = context.createRadialGradient(0, 0, 0, 0, 0, 48)
      center.addColorStop(0, colors.core)
      center.addColorStop(0.105, colors.core)
      center.addColorStop(0.32, colors.glow)
      center.addColorStop(1, colors.deep)
      context.fillStyle = center
      context.fillRect(-48, -48, 96, 96)
    })
    lights.set(colors, image)
  }
  brush.stamp(image, x, y, width, height, alpha, angle)
}

// 兩端收尖，沿速度法線加寬。外焰和細亮心共用彎曲路徑。
export const ribbon = (
  brush: Brush,
  colors: ElementColors,
  [x, y]: Point,
  [cx, cy]: Point,
  [tx, ty]: Point,
  width: number,
  alpha: number,
) => {
  const distance = Math.hypot(tx - x, ty - y)
  if (alpha <= 0 || distance < 0.1) return
  const nx = ((ty - y) * width) / distance
  const ny = ((x - tx) * width) / distance
  const band = (scale: number) =>
    brush
      .moveTo(x, y)
      .quadraticCurveTo(cx + nx * scale, cy + ny * scale, tx, ty)
      .quadraticCurveTo(cx - nx * scale, cy - ny * scale, x, y)
  if (width > 6) band(1.9).fill({ color: colors.glow, alpha: alpha * 0.28 })
  band(1).fill({ color: colors.glow, alpha: alpha * 0.9 })
  band(0.34).fill({ color: colors.core, alpha })
}

// 火星的尾端取同一路徑稍早的位置。越接近落點越短，飛越頂點時也會跟著轉向。
// 同層粒子合併成一次描邊，連擊時不需要逐顆切換畫筆。
export const sparks = (
  brush: Brush,
  colors: ElementColors,
  [x, y]: Point,
  age: number,
  size: number,
  seed: number,
  direction: number,
  spread: number,
  count: number,
) => {
  if (age <= 0 || age >= 1) return
  const random = seeded(seed)
  let visible = false
  for (let i = 0; i < count; i++) {
    const angle = direction + (random() - 0.5) * spread
    const speed = (36 + random() * 76) * size
    const start = random() * 0.1
    const duration = 0.45 + random() * 0.55
    const length = 0.035 + random() * 0.14
    const t = (age - start) / duration
    if (t <= 0 || t >= 1) continue
    const tail = clamp(t - length * (1 - t))
    const dx = Math.cos(angle) * speed
    const dy = Math.sin(angle) * speed
    const progress = easeOut(t * 0.76)
    const prior = easeOut(tail * 0.76)
    const gravity = 42 * duration * duration
    brush
      .moveTo(x + dx * prior, y + dy * prior + gravity * tail * tail)
      .lineTo(x + dx * progress, y + dy * progress + gravity * t * t)
    visible = true
  }
  if (!visible) return
  const alpha = 1 - age * age
  brush
    .stroke({ color: colors.glow, width: 4.2 * size, alpha: 0.32 * alpha })
    .stroke({ color: colors.core, width: 1.55 * size, alpha })
}
