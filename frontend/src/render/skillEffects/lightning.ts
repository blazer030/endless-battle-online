import { clamp, easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { ElementColors } from "./colors"
import { light, sparks } from "./light"
import { glowAt, makeStamp, type Stamp } from "./stamps"

// 讓光暈在主幹周圍平緩衰減。沿電弧疊合小面積的光源，避免每幀模糊整張畫布。
const halos = new WeakMap<ElementColors, Stamp>()
const corona = (colors: ElementColors) => {
  const cached = halos.get(colors)
  if (cached) return cached
  const halo = makeStamp(64, (ctx) => {
    const mask = ctx.createRadialGradient(0, 0, 0, 0, 0, 32)
    mask.addColorStop(0, colors.core)
    mask.addColorStop(1, "transparent")
    ctx.fillStyle = mask
    ctx.fillRect(-32, -32, 64, 64)
    ctx.globalCompositeOperation = "destination-in"
    ctx.fillRect(-32, -32, 64, 64)
    ctx.globalCompositeOperation = "source-in"
    const tint = ctx.createRadialGradient(0, 0, 0, 0, 0, 32)
    tint.addColorStop(0, colors.core)
    tint.addColorStop(0.31, colors.glow)
    tint.addColorStop(0.86, colors.deep)
    ctx.fillStyle = tint
    ctx.fillRect(-32, -32, 64, 64)
  })
  halos.set(colors, halo)
  return halo
}

// 每次把整段電弧分成兩段。前幾層決定大方向，最細的折點隨離子通道抖動。
const bolt = (from: Point, to: Point, divisions: number, seed: number, phase: number) => {
  const random = seeded(818 + seed * 227)
  const points: Point[] = [from]
  const split = (a: Point, b: Point, depth: number) => {
    if (depth === 0) {
      points.push(b)
      return
    }
    const jitter = depth <= 2 ? Math.sin(phase + points.length * 1.7) * 0.19 : 0
    const offset = (random() - 0.5) * (depth <= 2 ? 0.44 : depth <= 4 ? 0.65 : 0.35) + jitter
    const f = 0.4 + random() * 0.2
    const mid: Point = [
      mix(a[0], b[0], f) + (b[1] - a[1]) * offset,
      mix(a[1], b[1], f) - (b[0] - a[0]) * offset,
    ]
    split(a, mid, depth - 1)
    split(mid, b, depth - 1)
  }
  split(from, to, divisions)
  return points
}

// 沿同一條路徑漸進放電，預放電還沒走過的折點不亮。
const trace = (brush: Brush, points: Point[], progress: number) => {
  const last = (points.length - 1) * clamp(progress)
  brush.moveTo(...points[0])
  for (let i = 1; i <= last; i++) brush.lineTo(...points[i])
  const index = Math.floor(last)
  if (last > index) {
    const [x, y] = points[index]
    const [dx, dy] = points[index + 1]
    brush.lineTo(mix(x, dx, last - index), mix(y, dy, last - index))
  }
}

// 細岔比主幹晚亮、也先消散。小枝接在大枝實際經過的折點上。
const forks = (
  brush: Brush,
  colors: ElementColors,
  main: Point[],
  reach: number,
  power: number,
  seed: number,
  phase: number,
) => {
  if (power <= 0.01) return
  const random = seeded(952 + seed)
  let drawn = false
  for (let i = 0; i < 8; i++) {
    const index = 4 + 7 * i + Math.floor(random() * 4)
    const age = clamp((reach - index / (main.length - 1)) * 5)
    if (age <= 0) break
    const side = i % 2 === 0 ? -1 : 1
    const start = main[index]
    const span = (36 + random() * 56) * side
    const end: Point = [start[0] + span, start[1] + 26 + random() * 55]
    const branch = bolt(start, end, 4, seed + 37 + i, phase)
    trace(brush, branch, age)
    if (age > 0.37) {
      const twig = branch[6]
      trace(
        brush,
        bolt(twig, [twig[0] + span * 0.23, twig[1] + 15 + random() * 35], 3, 75 + i, phase),
        (age - 0.37) / 0.63,
      )
    }
    drawn = true
  }
  if (!drawn) return
  brush
    .stroke({ color: colors.deep, width: 5, alpha: 0.11 * power })
    .stroke({ color: colors.glow, width: 2, alpha: 0.41 * power })
    .stroke({ color: colors.core, width: 0.85, alpha: power * 0.9 })
}

// 先有細小的先導閃電，接地的瞬間才沿整條通道亮起。只有落點周圍受光。
export const lightning = (
  brush: Brush,
  colors: ElementColors,
  sky: number,
  body: number,
  travel: number,
  impact: number | null,
  seed: number,
) => {
  const t = impact ?? 0
  const connected = impact !== null
  const reach = connected ? 1 : easeIn((travel - 0.36) / 0.64)
  const pulse = connected ? 1 - easeOut(t * 2.3) : 0
  const residual = connected ? 1 - easeOut(t * 1.2) : 0
  const power = connected ? residual * 0.67 + pulse * 0.72 : reach * 0.65
  const phase = travel * 5 + t * 42
  const from: Point = [seed % 2 ? 34 : -38, sky]
  const to: Point = [2, body]
  glowAt(brush, colors, from[0], sky, 248, 156, connected ? 0.52 * power : travel * 0.3)
  if (reach <= 0 || power < 0.012) return
  const main = bolt(from, to, 6, seed, phase)
  const halo = corona(colors)
  for (let i = 0; i < main.length * reach; i += 3) {
    const [x, y] = main[i]
    brush.stamp(halo, x, y, 37 + 19 * pulse, 50 + 24 * pulse, power * 0.58)
  }
  forks(brush, colors, main, reach, power * (1 - easeIn(t * 3)), seed, phase)
  trace(brush, main, reach)
  const width = 0.89 + pulse * 2.4
  brush
    .stroke({ color: colors.glow, width: width * 3.1, alpha: power * 0.16 })
    .stroke({ color: colors.glow, width: width * 1.7, alpha: power * 0.58 })
    .stroke({ color: colors.core, width, alpha: power })
  if (!connected) return
  brush.stamp(halo, 2, body, 148, 149, pulse * 0.85)
  glowAt(brush, colors, 2, -4, 197, 27, power * 0.64)
  brush.stamp(halo, 2, body, 252, 9, pulse * 0.94)
  // 殘留的電荷偶爾跳向原通道旁邊的路徑，讓輪廓在熄滅前斷開。
  const echo = 1 - clamp(Math.abs(t - 0.23) / 0.18)
  if (echo > 0) {
    trace(brush, bolt(from, to, 6, seed + 33, phase), 1)
    brush
      .stroke({ color: colors.glow, width: 4, alpha: echo * 0.44 })
      .stroke({ color: colors.core, width: 1.2, alpha: echo })
  }
}

// 電荷先爬過受擊方，再沿地面向兩側散出去。每股都有不同的落點和存續時間。
export const discharge = (
  brush: Brush,
  colors: ElementColors,
  origin: Point,
  size: number,
  t: number,
  seed: number,
) => {
  const random = seeded(39 + seed)
  for (let i = 0; i < 7; i++) {
    const delay = i * 0.07
    const age = (t - delay) / (0.29 + random() * 0.26)
    const side = i % 2 ? 1 : -1
    const reach = (28 + random() * 42) * size
    const up = i % 3 === 1
    const end: Point = [
      origin[0] + side * reach,
      up ? origin[1] - (20 + random() * 38) * size : -2 - random() * 8,
    ]
    if (age <= 0 || age >= 1) continue
    const travel = easeOut(age * 2.7)
    const joint: Point = [origin[0] + side * reach * 0.33, up ? origin[1] - 8 : -11]
    const power = 1 - easeIn(age)
    const a = bolt(origin, joint, 3, i + seed, age * 18)
    const b = bolt(joint, end, 4, i + seed + 47, age * 18)
    trace(brush, a, travel * 2)
    if (travel > 0.5) trace(brush, b, travel * 2 - 1)
    brush
      .stroke({ color: colors.deep, width: 6, alpha: 0.12 * power })
      .stroke({ color: colors.glow, width: 2.8, alpha: 0.58 * power })
      .stroke({ color: colors.core, width: 1.04, alpha: power })
    if (!up && travel > 0.8) light(brush, colors, ...end, 46 * size, 12 * size, power * 0.78)
  }
  sparks(brush, colors, [0, -4], t, size * 0.81, seed + 76, -Math.PI / 2, Math.PI * 0.85, 16)
}
