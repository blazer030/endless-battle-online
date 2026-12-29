import { crystal } from "./motifs"
import { mist, glint } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { ElementColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import { glowAt } from "./stamps"

// 整股吐息裡，每條流線都有自己的速度和相位。收招時從施法端逐步斷流。
export const breath = (
  brush: Brush,
  colors: ElementColors,
  from: Point,
  to: Point,
  size: number,
  progress: number,
  since: number,
  toxic: boolean,
) => {
  const head = clamp(progress)
  const tail = easeIn(since)
  const alpha = (1 - tail) * easeOut(head * 2)
  if (alpha <= 0) return
  const random = seeded(811)
  const point = (u: number, offset: number): Point => [
    mix(from[0], to[0], u),
    mix(from[1], to[1], u) + u * size * (offset + 6 * Math.sin(9 * u - progress * 7)),
  ]
  const base = point(tail, 0)
  const end = point(head, 0)
  // 沼氣向外擴散，中央留出空隙。泡沫從噴口帶出，在前緣分散、破裂。
  if (toxic) {
    for (let i = 0; i < 20; i++) {
      const phase = (i / 20 + progress * 0.88) % 1
      const u = mix(tail, head, phase)
      const [x, y] = point(u, Math.sin(i * 7.54 + progress * 4) * 45 - 9)
      const r = 20 + u * 56
      const opacity = alpha * Math.sin(phase * Math.PI)
      mist(brush, colors, x, y, r * 1.39, r, opacity, i + phase * 2)
      if (i % 2 === 0) {
        const b = (3 + 6 * Math.sin(i * 7) ** 2) * easeOut(phase * 5)
        brush
          .circle(x, y, b)
          .fill({ color: colors.deep, alpha: opacity * 0.71 })
          .stroke({ color: colors.glow, width: 1.6, alpha: opacity })
        light(brush, colors, x - b * 0.32, y - b * 0.34, b, b, opacity)
      }
    }
    light(brush, colors, ...base, 32, 31, alpha)
    return
  }
  const mid = (tail + head) / 2
  const angle = Math.atan2(end[1] - base[1], end[0] - base[0])
  light(
    brush,
    colors,
    ...point(mid, 0),
    Math.hypot(end[0] - base[0], end[1] - base[1]) * 1.42,
    64 * size * head,
    alpha,
    angle,
  )
  // 吐息前緣帶著霧，噴流停止後，殘霧也沿原方向離開。
  for (let i = 0; i < 12; i++) {
    const u = (i / 12 + progress * 0.81) % 1
    const b = mix(tail, head, u)
    const side = i % 2 ? 1 : -1
    const width = (18 + 59 * b) * size
    const pos = point(b, side * (10 + Math.sin(progress * 9 + i) * 13))
    mist(
      brush,
      colors,
      ...pos,
      width * 1.6,
      width,
      alpha * 0.84 * Math.sin(Math.PI * u),
      angle + side * u * 2,
    )
  }
  for (let i = 0; i < 8; i++) {
    const offset = (random() - 0.5) * 53
    const phase = (progress * (0.86 + random() * 0.53) + random()) % 1
    const width = (3 + random() * 8) * size
    const b = mix(tail, head, phase)
    const a = Math.max(tail, b - (0.22 + random() * 0.48))
    const power = alpha * Math.sin(phase * Math.PI)
    const tip = point(b, offset)
    const control = point((a + b) / 2, offset + Math.sin(progress * 14 + i) * 22)
    ribbon(brush, colors, point(a, offset * 0.25), control, tip, width * (0.3 + b), power)
    light(brush, colors, ...tip, width * 3, width * 2, power, angle)
  }
  for (let i = 0; i < 9; i++) {
    const phase = (i / 9 + progress * 0.89) % 1
    const [x, y] = point(mix(tail, head, phase), Math.cos(i * 8) * 28)
    brush.stamp(
      crystal(colors),
      x,
      y,
      8,
      27,
      Math.sin(phase * Math.PI) * alpha,
      Math.PI / 2 + 0.45 * Math.cos(i * 6.8 + progress * 4),
    )
  }
  ribbon(brush, colors, base, point(mid, 10), end, size * 4 * head, alpha)
  light(brush, colors, ...base, 36 * size, 36 * size, alpha)
  light(brush, colors, ...end, 70 * size, 65 * size, alpha)
}

// 分批噴出的火舌向上翻捲，焰根先熄，末端的碎火繼續上升。
export const flames = (
  brush: Brush,
  colors: ElementColors,
  [x, y]: Point,
  size: number,
  t: number,
  seed: number,
) => {
  const random = seeded(407 + seed)
  const fade = 1 - easeIn(t)
  const open = easeOut(t * 3.5)
  glowAt(brush, colors, x, y - 18 * open, 125 * size, 132 * size, 0.53 * fade)
  for (let i = 0; i < 11; i++) {
    const across = (random() - 0.5) * 2
    const start = random() * 0.31
    const rise = (57 + random() * 64 - Math.abs(across) * 28) * size
    const width = (8 + random() * 18) * size
    const age = clamp((t - start) / (1 - start))
    if (age <= 0 || age >= 1) continue
    const reach = easeOut(age * 1.32)
    const height = rise * reach
    const swell = (1 - easeIn(age)) * easeOut(age * 3.8)
    const turn = Math.sin(i * 1.9 + age * 9)
    const lift = Math.min(4, y + 30 * size)
    const root: Point = [x + across * 17 * size, lift - height * easeIn(age)]
    const tip: Point = [x + (across * 46 + turn * 15) * size * reach, lift - height]
    const bend = x + (across * 54 - turn * 23) * size * reach
    const curl = x + (across * 27 + turn * 26) * size * reach
    const waist = mix(root[1], tip[1], 0.52)
    mist(
      brush,
      colors,
      tip[0],
      waist,
      width * 3,
      height * 1.42,
      0.82 * swell,
      across * 0.64 + turn * 0.32,
    )
    light(
      brush,
      colors,
      (root[0] + tip[0]) / 2,
      (root[1] + tip[1]) / 2,
      width * 2,
      height,
      swell * 0.68,
      across * 0.38,
    )
    // 焰身下段往外鼓，尖端逆向捲回，兩側的曲率相互獨立。
    const tongue = (w: number) =>
      brush
        .moveTo(...root)
        .quadraticCurveTo(bend - w, root[1] - height * 0.12, curl - w * 0.44, waist)
        .quadraticCurveTo(curl + turn * w, mix(waist, tip[1], 0.6), ...tip)
        .quadraticCurveTo(curl + (turn + 0.6) * w, mix(waist, tip[1], 0.6), curl + w * 0.38, waist)
        .quadraticCurveTo(bend + w, root[1] - height * 0.12, ...root)
    tongue(width * swell).fill({ color: colors.glow, alpha: swell * 0.78 })
    tongue(width * swell * 0.38).fill({ color: colors.core, alpha: swell * 0.91 })
    light(
      brush,
      colors,
      tip[0],
      tip[1] - 18 * age,
      width * 0.58,
      width * 1.12,
      swell * 0.88,
      turn * 0.55,
    )
  }
  sparks(brush, colors, [x, y - 6], t, size, seed + 33, -Math.PI / 2, 2.4, 21)
}

// 吸入時的螺旋漸漸收緊，內側旋轉較快，中心比外圍晚消散。
export const vortex = (
  brush: Brush,
  colors: ElementColors,
  [x, y]: Point,
  size: number,
  t: number,
) => {
  const radius = (18 + 45 * easeOut(t * 3)) * (1 - easeIn(t)) * size
  const fade = 1 - easeIn(t)
  brush.circle(x, y, radius * 0.61).fill({ color: colors.deep, alpha: 0.88 * fade })
  for (let i = 0; i < 9; i++) {
    const orbit = radius * (0.66 + (i % 3) * 0.24)
    const angle = i * 2.4 + t * (5 + (i % 3) * 2)
    const at = (offset: number, r: number): Point => [
      x + Math.cos(angle + offset) * orbit * r,
      y + Math.sin(angle + offset) * orbit * r * 0.68 - Math.cos(angle + offset) * orbit * r * 0.28,
    ]
    const head = at(0.92, 0.7)
    mist(brush, colors, ...at(0, 1), radius * 1.44, radius * 0.95, 0.88 * fade, angle)
    ribbon(brush, colors, at(-0.92, 1.42), at(0, 1.55), head, ((i % 3) + 1) * 2 * size, fade)
    light(brush, colors, ...head, 22, 18, fade)
  }
  light(brush, colors, x, y, radius * 2, 9 * size, fade, -0.28)
}

// 毒液沿不同拋物線濺開，氣泡先膨脹再破裂，底下的毒霧仍往上飄。
export const venom = (
  brush: Brush,
  colors: ElementColors,
  [x, y]: Point,
  size: number,
  t: number,
  seed: number,
  erupt: boolean,
) => {
  const random = seeded(seed + 291)
  const spread = easeOut(t * 2.3)
  const base = erupt ? -4 : y
  const fade = 1 - easeIn(t)
  glowAt(brush, colors, x, -3, 168 * size * spread, 32 * size, fade * 0.88)
  for (let i = 0; i < 9; i++) {
    const side = (i - 4) / 4
    const rise = (28 + random() * 50) * size
    const h = (44 + random() * 48) * size
    const u = clamp((t - random() * 0.14) * 1.17)
    const px = x + side * 54 * size * spread + Math.sin(u * 6 + i) * 11 * size
    const py = base - rise * u + Math.abs(side) * 13
    mist(
      brush,
      colors,
      px,
      py,
      h * (0.48 + u),
      h * (0.78 + u),
      0.93 * Math.sin(u * Math.PI),
      side * u * 3 + i,
    )
  }
  for (let i = 0; i < 16; i++) {
    const vx = (random() - 0.5) * 162 * size
    const vy = (55 + random() * 118) * size * (erupt ? 1.38 : 1)
    const radius = (2.5 + random() * 6) * size
    const u = (t - random() * 0.13) / (0.5 + random() * 0.38)
    if (u <= 0 || u >= 1) continue
    const px = x + vx * u
    const py = base - vy * u + 110 * size * u * u
    if (py > 1) continue
    const pop = easeOut((u - 0.77) / 0.23)
    const r = radius * (0.48 + 0.6 * u + pop)
    if (i % 3 === 0 && u < 0.6) {
      ribbon(
        brush,
        colors,
        [x, base],
        [x + vx * u * 0.5, base - vy * u * 0.5],
        [px, py],
        radius * 1.45,
        (1 - u / 0.6) * fade,
      )
    }
    if (pop === 0) brush.circle(px, py, r).fill({ color: colors.deep, alpha: 0.66 * fade })
    brush.circle(px, py, r).stroke({ color: colors.glow, width: 2 * size, alpha: fade * (1 - pop) })
    light(brush, colors, px - r * 0.32, py - r * 0.42, r * 1.14, r * 0.84, fade * (1 - pop))
  }
}

// 光柱從高處垂落，照到地面才激起向上折返的光塵。
export const shafts = (
  brush: Brush,
  colors: ElementColors,
  sky: number,
  size: number,
  t: number,
  seed: number,
) => {
  const random = seeded(seed + 84)
  const strength = 1 - easeIn(t)
  const width = (26 + 26 * easeOut(t * 2)) * size
  light(brush, colors, 2, sky * 0.51, width * 2.7, -sky * 1.04, strength * 0.78)
  for (let i = 0; i < 10; i++) {
    const u = clamp((t - random() * 0.19) * 1.25)
    const x = (random() - 0.5) * width * 2
    const tilt = 0.05 + random() * 0.1
    const thickness = (6 + random() * 24) * size
    if (u <= 0 || u >= 1) continue
    const alpha = easeOut(u * 5) * (1 - u)
    const h = -sky * (1 - u * u)
    light(brush, colors, x + tilt * h * 0.5, -h * 0.5, thickness, h * 1.03, alpha, tilt)
    light(brush, colors, x, -4, 39 * size, 10, alpha)
  }
  light(brush, colors, 2, -2, width * 4, 28, strength)
  sparks(brush, colors, [2, -3], t, size, seed + 64, -Math.PI / 2, 2.5, 18)
}

// 星屑沿著各自的放射線飛出，閃爍後受重力拖曳；闇屬性則向中心逆向收攏。
export const stardust = (
  brush: Brush,
  colors: ElementColors,
  [x, y]: Point,
  size: number,
  t: number,
  seed: number,
  inward: boolean,
) => {
  const random = seeded(seed + 35)
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4 + seed + (inward ? 2 * t : 0)
    const u = clamp((t - random() * 0.2) * 1.26)
    const reach = (26 + random() * 76) * size
    const span = (13 + random() * 23) * size
    const distance = reach * (inward ? 1 - easeIn(u) : easeOut(u * 0.8))
    const px = x + Math.cos(a) * distance
    const py = y + Math.sin(a) * distance * 0.83 + (inward ? -22 * (1 - u) : 33 * u * u)
    if (u <= 0 || u >= 1 || py > 2) continue
    const pulse = Math.sin(Math.PI * u) * (0.68 + 0.32 * Math.sin(13 * u + i))
    if (i % 3 === 0) glint(brush, colors, px, py, span * pulse, pulse, a + u)
    else light(brush, colors, px, py, span * (1 - u), 7, pulse, a)
  }
}
