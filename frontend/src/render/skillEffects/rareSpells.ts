import { AdventureActionMilliseconds, StrikeImpactDelayMilliseconds } from "../../motion/timings"
import { glint, mist, shockwave } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { EffectColors } from "./colors"
import { flames, stardust } from "./elements"
import { light, ribbon, sparks } from "./light"
import type { MagicFrame } from "./magic"
import { crystal } from "./motifs"
import { drawShape } from "./shapes"

// 墜星的三條軌跡在河面交錯。倒影先移向落點，再從落點濺出水花。
export const starfall = (
  b: Brush,
  c: EffectColors,
  { travel, impact, sky, body }: MagicFrame,
  strike: number,
) => {
  const gold = c.element("star"),
    water = c.element("arcane")
  const t = travel ?? 1,
    q = impact ?? 0
  const x = [34, -34, 0][strike % 3]
  const from = [76, -118, 56][strike % 3]
  const at = (u: number): Point => [mix(from, x, u), mix(sky, body, easeIn(u))]
  const a = easeOut(t * 4) * (1 - easeIn(q))
  const [px, y] = at(t)
  const tail = clamp(t - 0.49 * (1 - easeOut(q * 2.7)))
  const scale = strike === 2 ? 1.25 : 1
  light(b, water, x, -2, 202, 29, a)
  for (let i = 0; i < 6; i++) {
    const u = (i / 6 + t + q) % 1
    const dx = px + Math.sin(14 * i + u * 6) * 17 * u
    light(b, i % 2 ? water : gold, dx, -11 + u * 23, (52 - 25 * u) * t, 4, a * (1 - u))
  }
  if (impact === null || q < 0.37) {
    const shine = a * (1 - easeIn(q * 2.74))
    ribbon(b, gold, at(tail), at((tail + t) / 2), [px, y], 18 * scale, shine)
    for (const side of [-1, 1]) {
      const [sx, h] = at(tail)
      ribbon(b, water, [sx + side * 24, h], [sx + side * 9, y - 32], [px, y], 6, shine)
    }
    light(b, water, px, y, 126, 105, shine)
    drawShape(b, {
      shape: "star",
      colors: gold,
      x: px,
      y,
      radius: 23 * scale,
      rotation: t * 3 + strike,
      alpha: shine,
    })
    glint(b, gold, px, y, 62, shine, t)
  }
  if (impact === null) return
  shockwave(b, water, [x, -1], 90 * scale, 16, q, 13 + strike)
  for (let i = 0; i < 14; i++) {
    const d = (i % 2 ? 1 : -1) * (32 + i * 4)
    const p = (v: number): Point => [x + v * d, -4 * v * (1 - v) * (17 + 43 * Math.sin(i * 5) ** 2)]
    ribbon(b, water, p(clamp(q - 0.36)), p(clamp(q - 0.17)), p(q), 4, a)
    light(b, water, ...p(q), 10, 15, a)
  }
  stardust(b, gold, [x, body], scale, q, strike, false)
  glint(b, gold, x, body, 147 * scale, 1 - easeOut(q * 1.75), q * 0.6)
}

// 滅世之炎的三道地裂先後點燃。黑焰沿赤紅的脊線往上捲，外側火舌脫離後繼續上升。
export const inferno = (
  b: Brush,
  c: EffectColors,
  { travel, impact, sky }: MagicFrame,
  strike: number,
) => {
  const fire = c.element("fire"),
    red = c.part("crimson"),
    ink = c.part("obsidian")
  const x = [-46, 45, 0][strike % 3]
  const t = travel ?? 1,
    q = impact ?? 0
  const strength = easeOut(t * 2.2) * (1 - easeIn(q))
  const h = Math.min(-sky, strike === 2 ? 267 : 188)
  light(b, fire, x, -6, 128, 38, strength)
  const random = seeded(776 + strike)
  b.moveTo(x - 49 * t, 0)
  for (let j = 1; j <= 10; j++) b.lineTo(x + t * (j * 9.8 - 49), random() * 14 - 7)
  b.stroke({ color: ink, width: 11, alpha: strength })
    .stroke({ color: red, width: 6, alpha: strength })
    .stroke({ color: fire.core, width: 2, alpha: strength })
  const rise = travel === null ? easeOut(q * 4.3) : easeIn(t) * 0.19
  const height = h * (travel === null ? 0.19 + 0.81 * rise : rise)
  for (let i = 0; i < 7; i++) {
    const u = (i / 7 + t + q * 1.5) % 1
    const dx = x + Math.sin(i * 13 + u * 8) * 21
    const y = -height * u - 7
    mist(b, fire, dx, y, 73, 25 + height * 0.37, strength * (1 - u * 0.72), u + i)
    light(b, fire, dx, y, 13, 11 + height * 0.31, strength, 0.21 * Math.sin(i + q))
  }
  for (let i = 0; i < 12; i++) {
    const drift = (i / 12 + t + q * 1.52) % 1
    const dx = x + Math.sin(i * 2 + drift * 4) * (19 + 31 * drift)
    const y = -drift * (height + 66)
    b.moveTo(dx, y).lineTo(dx + 2, y + 4 * drift)
  }
  b.stroke({ color: red, alpha: strength, width: 2.1 })
  if (impact === null) return
  flames(b, fire, [x, -26], 0.95, q, strike)
  for (let i = -2; i <= 2; i++) {
    const reach = height * (1 - 0.23 * Math.abs(i))
    const base = -reach * q * q
    const dx = x + 10 * i
    const sway = Math.sin(9 * q + i * 2) * 24
    const edge = (w: number) =>
      b
        .moveTo(dx, base)
        .quadraticCurveTo(
          dx + w + sway,
          base - (reach + base) * 0.22,
          dx + w - sway * 0.6,
          base - (reach + base) * 0.52,
        )
        .quadraticCurveTo(dx - sway, base - (reach + base) * 0.81, dx + 13 * i + sway, -reach)
        .quadraticCurveTo(
          dx - w - sway,
          base - (reach + base) * 0.69,
          dx - w - sway * 0.6,
          base - (reach + base) * 0.51,
        )
        .quadraticCurveTo(dx - w + sway, base - (reach + base) * 0.32, dx, base)
    edge(9 * strength)
      .fill({ color: ink, alpha: strength * 0.95 })
      .stroke({ color: red, width: 2.8, alpha: strength })
    if (i % 2 === 0) edge(2.6 * strength).fill({ color: fire.glow, alpha: strength })
  }
  light(b, fire, x, -32, 90, 145, strength)
  sparks(b, fire, [x, -16], q, 1.41, 82 + strike, -Math.PI / 2, 1.22, 29)
}

// 零號脈衝。培養槽內的光束逐次增強，弧形玻璃在壓力波抵達時四散。
export const pulse = (
  b: Brush,
  c: EffectColors,
  { body, travel, impact }: MagicFrame,
  strike: number,
) => {
  const ice = c.element("ice"),
    mint = c.element("elemental"),
    dark = c.element("thunder")
  const t = travel ?? 1,
    q = impact ?? 0
  const y = body - 29
  const x = 0
  const last = strike === 2
  const build = strike === 0 ? easeOut(t * 3) : 1
  // 下一次蓄力已開始時，等上一道脈衝命中才讓新的裂縫顯現。
  const overlap = 1 - AdventureActionMilliseconds / 3 / StrikeImpactDelayMilliseconds
  const charge = strike === 0 ? t : clamp((t - overlap) / (1 - overlap))
  const a = build * (1 - easeOut(q * 4.2)) * easeOut(charge * 5)
  const r = 52 * build
  const height = 66 * build
  const scan = y + (strike === 1 ? -1 : 1) * height * (1 - 2 * charge)
  if (a > 0) {
    for (const s of [-1, 1]) {
      const h = y + s * height
      b.ellipse(x, h, r, 11)
        .fill({ color: dark.deep, alpha: a * 0.27 })
        .stroke({ color: mint.glow, width: 3, alpha: a })
        .stroke({ color: ice.core, width: 1.2, alpha: a })
      b.line([
        [x + s * r, y - height],
        [x + s * r, y + height],
      ]).stroke({ color: mint.glow, width: 3, alpha: a })
    }
    light(b, mint, x, y, 2.4 * r, 2.8 * height, a * 0.93)
    b.ellipse(x, scan, r, 10).stroke({ color: ice.glow, width: 2.4, alpha: a })
    light(b, ice, x, scan, 156, 17, a)
    for (let i = 0; i < strike; i++) {
      const s = i === 0 ? 1 : -1
      b.line([
        [s * 45, y - 62],
        [s * 31, y - 32],
        [s * 36, y - 21],
        [s * 10, y + 4],
        [s * 14, y + 27],
        [s * 2, y + 47],
      ])
        .stroke({ color: dark.deep, width: 4, alpha: a })
        .stroke({ color: ice.core, width: 1.7, alpha: a })
    }
    for (let i = -4; i <= 4; i++)
      light(b, ice, x + i * 8, y, 4, 117, a * (0.54 + 0.36 * Math.sin(i * 5 + t * 13)))
  }
  if (impact === null) return
  const wave = easeOut(q * 2)
  const fade = 1 - q * q
  const radius = 62 + strike * 16
  shockwave(b, mint, [x, y], radius * 1.32, radius, q * 1.2, 6)
  if (last)
    for (let i = 0; i < 18; i++) {
      const angle = i * 2.4 + strike
      const d = wave * radius * (0.7 + 0.43 * Math.cos(37 * i))
      const px = x + Math.cos(angle) * d,
        py = y + d * Math.sin(angle) + 67 * q * q
      b.stamp(crystal(i % 2 ? ice : mint), px, py, 10, 18 + (i % 4) * 5, fade, angle + q * 4)
    }
  glint(b, ice, x, y, 104 + strike * 37, 1 - easeOut(q * 1.6), q)
  light(b, mint, x, y, 249, 15, 1 - q)
  sparks(b, ice, [x, y], q, 1, 3 + strike, 0, 2 * Math.PI, 15)
}

// 謎問的砂粒沿三角封印聚成問號，命中時裂成砂金。
export const riddle = (
  b: Brush,
  c: EffectColors,
  { travel, impact, body }: MagicFrame,
  facing: number,
) => {
  const gold = c.element("star"),
    ink = c.part("obsidian")
  const t = travel ?? 1,
    q = impact ?? 0
  const split = easeOut(q * 1.64)
  const a = easeOut(t * 3) * (1 - easeIn(q * 1.6))
  const y = body - 35
  const r = 72 * easeOut(t * 3)
  const at = (i: number, d: number): Point => {
    const theta = (i * 2 * Math.PI) / 3 + 0.89 * (1 - easeOut(t * 1.43))
    return [Math.sin(theta) * d, -Math.cos(theta) * d]
  }
  light(b, gold, 0, y, 174, 155, a)
  for (let i = 0; i < 3; i++) {
    const [x, dy] = at(i, split * 71 + 46 * (1 - easeOut(t * 1.48)))
    const h = y + dy
    const tip = at(i, r)
    const point = (j: number): Point => [
      x + tip[0] * 0.51 + at(j, r)[0] * 0.49,
      h + tip[1] * 0.51 + at(j, r)[1] * 0.49,
    ]
    b.polygon([[x + tip[0], h + tip[1]], point(i + 1), [x, h + r * 0.16], point(i - 1)])
      .fill({ color: ink, alpha: a * 0.8 })
      .stroke({ color: gold.glow, width: 2, alpha: a })
    glint(b, gold, x + tip[0], h + tip[1], 48, a, t)
  }
  const opacity = a * easeOut((t - 0.16) * 3)
  b.moveTo(-facing * 16, y - 12)
    .quadraticCurveTo(-facing * 15, y - 38, facing * 10, y - 28)
    .quadraticCurveTo(facing * 26, y - 18, facing * 8, y - 4)
    .quadraticCurveTo(0, y + 1, 0, y + 10)
    .stroke({ color: gold.glow, width: 10, alpha: opacity })
    .stroke({ color: gold.core, width: 4, alpha: opacity })
  b.circle(0, y + 23, 5).fill({ color: gold.glow, alpha: opacity })
  for (let i = 0; i < 38; i++) {
    const u = (t * 1.4 + i / 38) % 1
    const d = 119 - 86 * u + 140 * split
    const x = Math.sin(i * 9 + u) * d
    const h = y + Math.cos(i * 5 + u) * d * 0.71 + 36 * q
    b.circle(x, h, (i % 3) + 0.5).fill({
      color: i % 2 ? gold.glow : gold.core,
      alpha: Math.sin(Math.PI * u) * a,
    })
  }
  if (impact === null) return
  glint(b, gold, 0, y, 202, 1 - easeOut(q * 2), q)
  sparks(b, gold, [0, y], q, 1.25, 471, 0, 2 * Math.PI, 34)
}
