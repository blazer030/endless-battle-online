import {
  EffectTrailMilliseconds,
  HeroStrikeDashMilliseconds,
  StrikeImpactDelayMilliseconds,
} from "../../motion/timings"
import { glint, mist, shockwave } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import { crystal } from "./motifs"
import { crescentPath, type StrikeFrame } from "./physical"
import type { SupportFrame } from "./support"

// 取同一條曲線上的前緣、腰身、尾端。收招時尾端沿原路追上，兩端都收尖。
const stream = (
  brush: Brush,
  color: ElementColors,
  at: (t: number) => Point,
  tail: number,
  head: number,
  width: number,
  alpha: number,
) => {
  const start = at(tail)
  const end = at(head)
  const mid = at((head + tail) * 0.5)
  const control: Point = [
    2 * mid[0] - (start[0] + end[0]) * 0.5,
    2 * mid[1] - (start[1] + end[1]) * 0.5,
  ]
  ribbon(brush, color, start, control, end, width, alpha)
  return end
}

// 普攻的冰火貼著物理斬擊的同一條弧線。命中前沒有脫離武器的飛彈。
export const elementalEdge = (
  brush: Brush,
  colors: EffectColors,
  { body, elapsed, impact }: StrikeFrame,
) => {
  if (impact === null) return
  const t = clamp((elapsed - StrikeImpactDelayMilliseconds) / EffectTrailMilliseconds)
  const fire = colors.element("fire")
  const ice = colors.element("ice")
  const center: Point = [-10, body - 6]
  const { at, tail, head, alpha, rotation } = crescentPath("slash", 1, center, t, false)
  if (t < 1) {
    const angle = rotation + Math.atan(head * 1.1)
    for (const side of [-1, 1]) {
      const tone = side < 0 ? fire : ice
      const edge = (u: number) => at(u, side * (5 + 5 * t))
      const end = head + 0.13 * (1 - t)
      stream(brush, tone, edge, tail - 0.14 * alpha, end, 10 * alpha, alpha)
      for (let i = 0; i < 4; i++) {
        const u = (i / 4 + t * 1.25) % 1
        const [x, y] = at(mix(head, tail, u), side * (8 + u * 23 * t))
        if (side < 0) mist(brush, fire, x, y, 33, 21, (1 - u) * alpha, angle)
        else brush.stamp(crystal(ice), x, y, 5, 17, (1 - u) * alpha, angle + Math.PI / 2)
      }
    }
    // 從擺臂處揮下短暫的劍光，劍尖先行，殘痕留在目標上。
    const tilt = -1.21 + 2.08 * easeOut(t * 1.76)
    const fade = 1 - easeIn(t * 1.48)
    const blade = (r: number, w: number): Point => [
      -42 + r * Math.cos(tilt) - w * Math.sin(tilt),
      -72 + r * Math.sin(tilt) + w * Math.cos(tilt),
    ]
    const tip = blade(79, 0)
    const wind = colors.element("elemental")
    light(brush, wind, ...blade(37, 0), 114, 34, fade, tilt)
    for (const sign of [-1, 1]) {
      const c = sign < 0 ? ice : wind
      brush
        .polygon([blade(0, 0), blade(11, sign * 7), blade(62, sign * 4), tip])
        .fill({ color: c.glow, alpha: fade })
        .stroke({ color: c.deep, width: 1, alpha: fade })
      ribbon(brush, c, blade(8, -sign * 14), blade(5, 0), blade(10, sign * 14), 4, fade)
    }
    ribbon(brush, ice, blade(2, 0), blade(38, 0), tip, 5, fade)
    glint(brush, wind, ...tip, 38, fade, tilt)
  }
  sparks(brush, fire, center, impact, 0.7, 14, 0.05, 1.9, 9)
  sparks(brush, ice, center, impact, 0.7, 32, 1.62, 1.8, 8)
}

// 劍身送出一冷一熱兩股氣流，從施法點分離，再沿兩側弧線於命中瞬間交會。
export const elementalSlash = (
  brush: Brush,
  colors: EffectColors,
  { source, body, travel, impact }: StrikeFrame,
  size: number,
  strike: number,
) => {
  const fire = colors.element("fire")
  const ice = colors.element("ice")
  const wind = colors.element("elemental")
  const center: Point = [-6, body - 5]
  const t = travel ?? 1
  const since = impact ?? 0
  const trail = easeOut(t * 4) * (1 - easeOut(since * 3))
  if (trail > 0) {
    const head = t * t * (2 - t)
    // 衝刺時把尾焰留在出劍的前方，避免掃過臉。
    const dash = easeIn(1 - ((1 - t) * StrikeImpactDelayMilliseconds) / HeroStrikeDashMilliseconds)
    const tail = Math.max(0, head - 0.72 * trail, head * dash * 0.79)
    const point = (u: number, side: number): Point => [
      mix(source.x, center[0], u),
      mix(source.y, center[1], u) + Math.sin(Math.PI * u) * size * (side * 40 - 10),
    ]
    light(brush, wind, source.x, source.y, 62 * size, 55 * size, Math.sin(t * Math.PI))
    stream(brush, wind, (u) => point(u, 0), tail, head, 4 * size, trail)
    for (const side of [-1, 1]) {
      const heat = side < 0
      const color = heat ? fire : ice
      const at = (u: number) => point(u, side)
      const tip = stream(brush, color, at, tail, head, 14 * size, trail)
      const count = 7
      for (let i = 0; i < count; i++) {
        const age = (i / count + t * 1.55) % 1
        const u = mix(head, tail, age)
        const [x, y] = at(u)
        const lift = age * size * (Math.sin(i * 79 + age * 4) * 18 + (heat ? -12 : 8))
        const opacity = trail * (1 - age)
        const angle = Math.atan2(
          center[1] - source.y + Math.cos(Math.PI * u) * Math.PI * size * (side * 40 - 10),
          center[0] - source.x,
        )
        if (heat) mist(brush, color, x, y + lift, 54 * size, 38 * size, opacity, angle + age * 2)
        else brush.stamp(crystal(ice), x, y + lift, 7 * size, 22 * size, opacity, age - 0.8)
        light(brush, color, x, y + lift, 26 * size, 8 * size, opacity, angle)
      }
      light(brush, color, ...tip, 62 * size, 48 * size, trail)
      glint(brush, color, ...tip, 30 * size, trail, side * t)
    }
  }
  if (impact === null) return
  const [x, y] = center
  const open = easeOut(impact * 3)
  const fade = 1 - easeIn(impact)
  const flash = 1 - easeOut(impact * 2.25)
  // 寒鋒由下往上切過火刃，霜晶跟著劍尖向外飛，餘燼向另一側上捲。
  const crest = (u: number): Point => [
    x + size * (u * 134 - 70 + Math.sin(Math.PI * u) * 19),
    y + size * (49 - u * 141 + Math.sin(Math.PI * u) * 18),
  ]
  const edge = 0.23 + 0.77 * open
  const tip = stream(brush, ice, crest, easeIn(impact), edge, 18 * size * fade, fade)
  glint(brush, ice, ...tip, 42 * size, fade, -0.4)
  light(brush, wind, x, -4, 169 * size, 23 * size, fade * (1 - impact))
  const random = seeded(571 + strike)
  for (let i = 0; i < 9; i++) {
    const u = clamp((impact - random() * 0.16) * 1.21)
    const dx = (19 + random() * 58) * size
    const dy = (34 + random() * 94) * size
    const width = (5 + random() * 8) * size
    const alpha = easeOut(u * 6) * (1 - easeIn(u))
    if (alpha <= 0) continue
    const reach = easeOut(u * 0.88)
    const px = x + dx * reach
    const py = y - dy * reach + 62 * u * u
    const tilt = dx / dy + u * 0.67
    brush.stamp(crystal(ice), px, py, width, width * 3.6, alpha, tilt)
    if (i % 2 === 0) glint(brush, ice, px, py, 21 * size, alpha, tilt)
    const turn = Math.sin(u * 8 + i)
    const fx = x - dx * reach * 0.72 + turn * u * 11
    const fy = y - dy * 0.83 * reach
    mist(brush, fire, fx, fy, width * 4.1, width * 6.1, alpha, turn * 0.5 - 0.52)
    ribbon(
      brush,
      fire,
      [x - dx * u * u, y - dy * 0.48 * u],
      [fx + turn * 17, fy + 29],
      [fx, fy - 10],
      width * alpha,
      alpha,
    )
  }
  sparks(brush, fire, center, impact, size, 11 + strike, -2.28, 1.66, 17)
  shockwave(brush, wind, center, 88 * size, 36 * size, impact * 1.4, strike, 0.85)
  light(brush, ice, x, y, 130 * size, 99 * size, flash)
  glint(brush, fire, x, y, 119 * size, flash, 0.77)
}

// 地、水、火、木、風、毒的六股光從身邊被汲取，依序注入出手點。
// 混色表現職業意象；戰鬥事件只有倍率，不據此推算實際的攻防屬性。
const essences = ["star", "ice", "fire", "life", "elemental", "poison"] as const
export const drawInfusion = (
  brush: Brush,
  colors: EffectColors,
  hand: Point,
  { tall, wide, progress, strength, layer }: SupportFrame,
) => {
  const [x, y] = hand
  const wind = colors.element("elemental")
  const charge = easeOut((progress - 0.3) * 1.86)
  if (layer === "back") {
    light(brush, wind, 0, -tall * 0.48, wide * 3.3, tall * 1.72, strength * 0.55)
    light(brush, wind, 0, -3, wide * 3.8, 31, strength)
  }
  for (let i = 0; i < essences.length; i++) {
    if ((i % 2 === 0) !== (layer === "front")) continue
    const color = colors.element(essences[i])
    const u = clamp((progress - 0.03 * i) * 1.59)
    const alpha = strength * (1 - easeIn(u * u))
    if (alpha <= 0) continue
    const angle = (i * Math.PI) / 3 - 0.44
    const at = (a: number): Point => {
      const radius = 1 - a * a
      const theta = angle + a * 2.1
      return [
        x * a * a + Math.cos(theta) * (wide + 44) * radius,
        mix(-tall * 0.52, y, a * a) + Math.sin(theta) * tall * 0.56 * radius,
      ]
    }
    const tail = Math.max(-0.24, u - 0.47)
    const tip = stream(brush, color, at, tail, u, 10 * alpha, alpha)
    for (let j = 0; j < 4; j++) {
      const v = (j / 4 + u * 1.7) % 1
      const [px, py] = at(mix(u, tail, v))
      light(brush, color, px, py, 22, 17, alpha * (1 - v))
    }
    glint(brush, color, ...tip, 28, alpha, angle + u)
  }
  if (layer === "back" || charge <= 0) return
  // 注滿時光從劍鍔掃到劍尖，留下短暫的冰火兩側刃。
  const power = charge * strength
  const end: Point = [x + 49 * charge, y - 36 * charge]
  const grip: Point = [x - 35 * charge, y + 4 * charge]
  // 從手邊接到武器出手點，兩邊的殘火與霜氣持續往劍尖流。
  ribbon(brush, wind, grip, [x, y + 6 * charge], end, 6, power)
  light(brush, wind, x, y, 108 * charge, 33, power, -0.58)
  for (const side of [-1, 1]) {
    const color = colors.element(side > 0 ? "ice" : "fire")
    const edge: Point = [x + side * 4, y + side * 6]
    ribbon(
      brush,
      color,
      edge,
      [x + 22 * charge + side * 6, y - 17 * charge + side * 9],
      end,
      8,
      power,
    )
    ribbon(
      brush,
      color,
      grip,
      [x - 9 * charge, y + 4 * charge],
      [x + side * 10 * charge, y + side * 15 * charge],
      5,
      power,
    )
    for (let i = 0; i < 6; i++) {
      const a = (i / 6 + progress * 2.35) % 1
      const drift = side * (11 + Math.sin(5 * i + progress * 13) * 5) * Math.sin(a * Math.PI)
      const px = mix(x, end[0], a) + drift * 0.56
      const py = mix(y, end[1], a) + drift
      const pulse = power * Math.sin(a * Math.PI)
      if (side < 0) mist(brush, color, px, py, 30, 23, pulse, -a)
      else brush.stamp(crystal(color), px, py, 4, 13, pulse, 0.9 + a * 0.2)
      light(brush, color, px, py, 23, 6, pulse, -0.58)
    }
  }
  glint(brush, wind, ...end, 40 + 14 * Math.sin(16 * progress), power, 0.88)
  shockwave(brush, wind, hand, 48, 46, (progress - 0.56) * 2.35, 3, strength)
}
