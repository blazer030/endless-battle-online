import { pulse, riddle, starfall, inferno } from "./rareSpells"
import { meteor } from "./meteor"
import { radiance } from "./radiance"
import { spellFlight } from "./spellFlights"
import { glint, mist, shockwave } from "./atmosphere"
import { EffectBreathFadeMilliseconds, StrikeImpactDelayMilliseconds } from "../../motion/timings"
import type { StrikeEffect } from "../../game/skillEffects"
import { clamp, easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { ElementColors, EffectColors } from "./colors"
import { sizeScale, type StrikeFrame } from "./physical"
import { glowAt, sealFor } from "./stamps"
import { crystal } from "./motifs"
import { breath, flames, shafts, stardust, venom, vortex } from "./elements"
import { discharge, lightning } from "./lightning"
import { light, ribbon, sparks } from "./light"
import { elementalEdge, elementalSlash } from "./elementalBlade"
import { fireBreath } from "./fire"
import { drawShape } from "./shapes"

type MagicStrike = Extract<StrikeEffect, { kind: "Magic" }>

// sky 是舞台頂端的 y（往上是負的），從天而降的從那裡來
export type MagicFrame = StrikeFrame & { readonly sky: number }

const Upward = -Math.PI / 2

// 飛行末端在命中後留下一道餘光，尾端沿原路收回；同一顆彈體不會在命中幀突然消失。
const drawProjectile = (
  brush: Brush,
  { look, strike }: MagicStrike,
  { source, body, sky, travel, impact }: MagicFrame,
  colors: ElementColors,
) => {
  const falling = look.delivery === "fall"
  const size = sizeScale[look.size]
  const startX = falling ? (look.element === "holy" ? 6 : 89) : source.x
  const startY = falling ? sky - 10 : source.y
  const direction = strike % 2 === 0 ? 1 : -1
  const at = (u: number): Point => [
    mix(startX, 2, easeIn(u)),
    mix(startY, body, falling ? easeIn(u) : u) -
      (falling ? 0 : direction * 25 * Math.sin(u * Math.PI)),
  ]
  const t = travel ?? 1
  const fade = 1 - easeOut((impact ?? 0) * 2.8)
  if (fade <= 0) return
  const head = at(t)
  const tail = Math.max(0, t - 0.52 * fade)
  const base = at(tail)
  const middle = at((t + tail) * 0.5)
  const ctrl: Point = [
    2 * middle[0] - (base[0] + head[0]) / 2,
    2 * middle[1] - (base[1] + head[1]) / 2,
  ]
  const angle = Math.atan2(head[1] - ctrl[1], head[0] - ctrl[0])
  const strength = fade * easeOut(t * 3)
  const dist = Math.hypot(base[0] - head[0], base[1] - head[1])
  light(brush, colors, ...middle, dist * 1.24, 52 * size * strength, strength * 0.72, angle)
  const { element, shape } = look
  // 尾焰沿彈道脫落；冰、毒、火留下冷霧、毒氣和餘燼。
  const vapor =
    element === "fire" || element === "ice" || element === "poison" || element === "dark"
  for (let i = 0; i < 9; i++) {
    const phase = (i / 9 + t * 1.7) % 1
    const past = Math.max(0, t - 0.75 * phase)
    const [px, py] = at(past)
    const drift = Math.sin(i * 27 + phase * 4) * size * phase * 25
    const x = px - Math.sin(angle) * drift
    const y = py + Math.cos(angle) * drift - (vapor ? 19 * phase : 0)
    const opacity = strength * (1 - phase)
    if (vapor) {
      const r = size * (28 + 44 * phase)
      mist(brush, colors, x, y, r * 1.48, r, opacity, angle + phase * (i % 2 ? 2 : -2))
    } else if (i % 3 === 0) glint(brush, colors, x, y, 23 * size, opacity, t * 3 + i)
    else light(brush, colors, x, y, 42 * size, 4, opacity, angle + drift * 0.012)
  }
  ribbon(brush, colors, base, ctrl, head, 15 * size, strength)
  for (let i = 0; i < 8; i++) {
    const side = i % 2 === 0 ? 1 : -1
    const past = mix(tail, t, i / 9)
    const [x, y] = at(past)
    const swing = Math.sin(12 * past - 16 * t) * (9 - i) * 2 * size * side
    const px = x - Math.sin(angle) * swing
    const py = y + Math.cos(angle) * swing
    light(brush, colors, px, py, (15 + i * 3) * size, (6 + i) * size, strength, angle)
    if (i < 2) {
      const offset = side * 25 * size
      ribbon(
        brush,
        colors,
        [px, py],
        [ctrl[0] - Math.sin(angle) * offset, ctrl[1] + Math.cos(angle) * offset],
        head,
        2.5 * size,
        strength,
      )
    }
  }
  light(brush, colors, ...head, 82 * size, 68 * size, strength, angle)
  if (shape === "note") {
    for (let i = 0; i < 3; i++) {
      const u = (t * 1.8 + i / 3) % 1
      const [x, y] = at(Math.max(tail, t - u * 0.45))
      brush
        .ellipse(x, y, 7 * u * size, 32 * u * size)
        .stroke({ color: colors.core, width: 2, alpha: strength * (1 - u) })
    }
  }
  if (shape === "blade" || shape === "note" || shape === "bubble") {
    drawShape(brush, {
      shape,
      x: head[0],
      y: head[1],
      radius: 10 * size,
      rotation: angle,
      alpha: strength,
      colors,
    })
  } else if (shape === "star" || shape === "bolt") {
    light(brush, colors, ...head, 88 * size, 7 * size, strength, t * 3.4)
    light(brush, colors, ...head, 68 * size, 8 * size, strength, t * 3.4 + Math.PI / 2)
  }
}

// 送法：手邊先亮一顆，再照五種送法到目標；travel 從 0 到 1，1 是命中的那一刻
const drawDelivery = (
  brush: Brush,
  { look, strike }: MagicStrike,
  { source, body, sky }: MagicFrame,
  travel: number,
  colors: ElementColors,
) => {
  const { shape, element, delivery } = look
  const size = sizeScale[look.size]
  const target = { x: 2, y: body }
  // 法陣先在施法點張開，光沿手勢向外送出。
  const pulse = Math.sin(travel * Math.PI)
  const diameter = (30 + 48 * easeOut(travel * 2)) * size
  if (delivery !== "breath") {
    brush.stamp(sealFor(colors), source.x, source.y, diameter * 0.58, diameter, pulse, 0.1)
    glowAt(brush, colors, source.x, source.y, diameter, diameter, pulse * 0.55)
  }
  light(brush, colors, source.x, source.y, 45 * size, 45 * size, pulse)
  switch (delivery) {
    case "shoot":
      return
    case "fall": {
      if (shape === "bolt") {
        lightning(brush, colors, sky, body, travel, null, strike)
      } else if (element === "holy") {
        light(brush, colors, 2, (body + sky) / 2, 56 * size, (body - sky) * 2.4, travel * 0.76)
      }
      return
    }
    case "rise": {
      const random = seeded(31 + strike)
      light(brush, colors, target.x, 0, 149 * size * easeOut(travel), 29 * size, travel)
      for (let sprout = 0; sprout < 6; sprout++) {
        const x = target.x - 26 * size + random() * 52 * size
        const grown = clamp(travel * 1.5 - random() * 0.5)
        if (element === "fire") {
          light(
            brush,
            colors,
            x,
            -7 * grown,
            16 * size,
            (5 + 42 * grown) * size,
            grown,
            Math.sin(sprout + travel * 7) * 0.3,
          )
          continue
        }
        drawShape(brush, {
          shape,
          x,
          y: -3 - 8 * grown,
          radius: (2.5 + 3 * grown) * size,
          rotation: Upward,
          alpha: grown,
          colors,
        })
      }
      return
    }
    // 從四周繞著往目標身上聚
    case "onTarget": {
      const random = seeded(57 + strike)
      const distance = (74 - 68 * easeIn(travel)) * size
      const centerY = target.y - 6
      if (element === "thunder")
        discharge(brush, colors, [target.x, centerY], size * (1 - travel), 1 - travel, strike)
      if (element === "dark" || element === "ice") {
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + travel * 3
          mist(
            brush,
            colors,
            target.x + Math.cos(a) * distance,
            centerY + Math.sin(a) * distance * 0.64,
            88 * size,
            64 * size,
            pulse * 0.82,
            a + travel,
          )
        }
      }

      glowAt(brush, colors, target.x, centerY, distance * 2.8, distance * 2, pulse * 0.32)
      for (let piece = 0; piece < 8; piece++) {
        const angle = piece * 2.4 + travel * (3 + random() * 3)
        const radius = distance * (0.76 + random() * 0.45)
        const orbit = (offset: number, reach: number): Point => [
          target.x + Math.cos(angle + offset) * radius * reach,
          centerY + Math.sin(angle + offset) * radius * reach * 0.69 - 15 * (1 - travel),
        ]
        const tip = orbit(0, 1)
        ribbon(
          brush,
          colors,
          orbit(-1.4, 1.38),
          orbit(-0.7, 1.54),
          tip,
          ((piece % 3) + 1) * 1.85 * size,
          pulse,
        )
        light(brush, colors, ...tip, 22 * size, 18 * size, pulse)
        if (piece % 2 === 0)
          drawShape(brush, {
            shape,
            x: tip[0],
            y: tip[1],
            radius: 5 * size,
            rotation: angle,
            alpha: pulse,
            colors,
          })
      }
      return
    }
    // 吐息會延續到命中之後，另外畫。
    case "breath":
      return
  }
}

// 往外飛散的碎片
const drawShatter = (
  brush: Brush,
  size: number,
  [x, y]: Point,
  impact: number,
  alpha: number,
  random: () => number,
  colors: ElementColors,
) => {
  const shard = crystal(colors)
  for (let i = 0; i < 15; i++) {
    const angle = (i / 15) * Math.PI * 2 + random() * 0.26
    const delay = random() * 0.22
    const age = clamp((impact - delay) / (1 - delay))
    const distance = (25 + random() * 62) * size * easeOut(age * 0.85)
    const width = (2 + random() * 7) * size
    const dx = Math.cos(angle) * distance
    const dy = Math.sin(angle) * distance + 49 * age * age
    if (age === 0 || y + dy > 6) continue
    const scale = alpha * easeOut(age * 4)
    brush.stamp(shard, x + dx, y + dy, width, width * 2.6, scale, angle + Math.PI / 2 + age * 4)
    if (i % 3 === 0)
      light(brush, colors, x + dx, y + dy, 27 * size, 5 * size, scale, angle + age * 3)
  }
}

// 冰柱先後破土，碎片沿著不同方向散開；火焰往上捲，雷電則短促地向四周放電。
const drawElementImpact = (
  brush: Brush,
  { look, strike }: MagicStrike,
  [x, y]: Point,
  impact: number,
  sky: number,
  colors: ElementColors,
) => {
  const size = sizeScale[look.size]
  const fade = 1 - easeIn((impact - 0.26) / 0.74)
  switch (look.element) {
    case "ice": {
      const shard = crystal(colors)
      // 冷霧沿地面先衝出，再被破土的冰柱捲起。
      for (let i = 0; i < 8; i++) {
        const side = i % 2 ? 1 : -1
        const u = clamp(impact * 1.36 - i * 0.05)
        const px = x + side * (19 + i * 8) * size * easeOut(u)
        mist(
          brush,
          colors,
          px,
          -7 - u * (13 + i * 4),
          size * (55 + 58 * u),
          size * (30 + 46 * u),
          0.88 * Math.sin(u * Math.PI),
          side * u,
        )
      }
      const random = seeded(strike * 5 + 17)
      for (let index = -3; index <= 3; index++) {
        const side = Math.abs(index)
        const age = clamp((impact - side * 0.052 - random() * 0.12) * 1.33)
        const h = (92 - side * 13 + random() * 22) * size
        const width = (11 + random() * 14) * size
        const growth = easeOut(age * 3.4)
        const peel = easeIn((age - 0.33) / 0.67)
        const turn = index * 0.23 + peel * index * 0.17
        const base = x + index * 8 * size
        const height = h * growth * (1 - peel)
        const tipX = base + Math.sin(turn) * h * growth
        const tipY = -Math.cos(turn) * h * growth
        if (height <= 0) continue
        brush.stamp(
          shard,
          tipX - (Math.sin(turn) * height) / 2,
          tipY + (Math.cos(turn) * height) / 2,
          width * growth,
          height,
          fade * (1 - peel),
          turn,
        )
        const glint = (1 - peel) * growth
        light(brush, colors, tipX, tipY, 36, 6, glint, turn * 0.5)
        light(brush, colors, tipX, tipY, 7, 27, glint, turn * 0.5)
      }
      light(brush, colors, x, -10, 173 * size, 52 * size, fade)
      break
    }
    case "fire":
      flames(brush, colors, [x, y], size, impact, strike)
      break
    case "thunder":
      discharge(brush, colors, [x, y], size, impact, strike)
      break
    case "dark":
      vortex(brush, colors, [x, y], size, impact)
      stardust(brush, colors, [x, y], size, impact, strike, true)
      break
    case "holy":
      shafts(brush, colors, sky, size, impact, strike)
      stardust(brush, colors, [x, y], size, impact, strike, false)
      break
    case "poison":
      venom(brush, colors, [x, y], size, impact, strike, look.impact === "erupt")
      break
    case "star":
      stardust(brush, colors, [x, y], size, impact, strike, false)
      glint(brush, colors, x, y, 142 * size * fade, fade, impact * 2.4)
      break
    case "arcane": {
      const radius = size * (18 + 42 * easeOut(impact * 2))
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + impact * 3
        const point = (offset: number, r: number): Point => [
          x + Math.cos(a + offset) * radius * r,
          y + Math.sin(a + offset) * radius * r,
        ]
        const end = point(0, 1)
        ribbon(
          brush,
          colors,
          point(-1, 0.36),
          point(-0.24, 0.66),
          end,
          size * (look.shape === "blade" ? 13 : 5) * fade,
          fade,
        )
        glint(brush, colors, ...end, 22 * size, fade, a)
      }
      break
    }
  }
}

const drawImpact = (
  brush: Brush,
  effect: MagicStrike,
  sky: number,
  body: number,
  impact: number,
  colors: ElementColors,
) => {
  const { look, strike } = effect
  const size = sizeScale[look.size]
  const random = seeded((strike * 3 + 5) * 17)
  const alpha = 1 - easeIn((impact - 0.35) / 0.65)
  const center: Point = [2, body]
  const flash = 1 - easeOut(impact * 1.6)
  if (look.delivery === "fall" && look.shape === "bolt") {
    lightning(brush, colors, sky, body, 1, impact, strike)
    if (look.element === "thunder") {
      discharge(brush, colors, center, size, impact, strike)
      return
    }
  }
  const glow = (1 - impact) ** 2
  glowAt(brush, colors, 2, -4, 210 * size, 32 * size, glow * 0.85)
  drawElementImpact(brush, effect, center, impact, sky, colors)
  light(brush, colors, ...center, 153 * size, 134 * size, flash)
  light(brush, colors, ...center, 226 * size, 13 * size, flash)
  if (look.impact === "shatter" && look.element === "ice")
    drawShatter(brush, size, center, impact, alpha, random, colors)
  if (
    look.shape === "note" ||
    (look.impact === "burst" && !["fire", "dark", "thunder", "poison"].includes(look.element))
  ) {
    const sonic = look.shape === "note"
    const radius = (sonic ? 81 : 66) * size
    shockwave(brush, colors, center, radius, radius * 0.85, impact * 1.23, strike)
    shockwave(
      brush,
      colors,
      center,
      radius * 0.82,
      radius * 0.71,
      (impact - 0.15) * 1.45,
      strike + 11,
      0.82,
    )
    if (sonic)
      shockwave(
        brush,
        colors,
        center,
        radius * 0.54,
        radius * 0.48,
        (impact - 0.3) * 1.5,
        strike + 9,
        0.72,
      )
  }
  if (look.element === "star" || look.element === "arcane")
    sparks(brush, colors, center, impact, size, strike + 19, 0, Math.PI * 2, 22)
}

export const drawMagic = (
  brush: Brush,
  effect: MagicStrike,
  frame: MagicFrame,
  colors: EffectColors,
) => {
  if (effect.look.impact === "starfall") return starfall(brush, colors, frame, effect.strike)
  if (effect.look.impact === "pulse") return pulse(brush, colors, frame, effect.strike)
  if (effect.look.impact === "inferno") return inferno(brush, colors, frame, effect.strike)
  if (effect.look.impact === "riddle")
    return riddle(brush, colors, frame, effect.source === "monster" ? -1 : 1)
  if (effect.look.impact === "meteor") return meteor(brush, colors, frame, effect.strike)
  if (effect.look.impact === "edge") return elementalEdge(brush, colors, frame)
  if (effect.look.radiance)
    return radiance(brush, colors, effect.look.radiance, frame, effect.strike)
  if (effect.look.element === "elemental")
    return elementalSlash(brush, colors, frame, sizeScale[effect.look.size], effect.strike)
  const element = colors.element(effect.look.element)
  if (effect.look.delivery === "breath" && effect.look.element === "fire") {
    fireBreath(
      brush,
      colors,
      [frame.source.x, frame.source.y],
      [2, frame.body],
      sizeScale[effect.look.size],
      frame.elapsed / StrikeImpactDelayMilliseconds,
      (frame.elapsed - StrikeImpactDelayMilliseconds) / EffectBreathFadeMilliseconds,
      effect.hit,
      effect.strike,
    )
    return
  }
  if (effect.look.flight) {
    spellFlight(brush, effect.look, frame, effect.strike, colors)
    if (frame.impact !== null)
      drawImpact(brush, effect, frame.sky, frame.body, frame.impact, element)
    return
  }
  if (frame.travel !== null) drawDelivery(brush, effect, frame, frame.travel, element)
  const { delivery, shape, size } = effect.look
  if (delivery === "shoot" || (delivery === "fall" && shape !== "bolt")) {
    drawProjectile(brush, effect, frame, element)
  }
  if (delivery === "breath") {
    breath(
      brush,
      element,
      [frame.source.x, frame.source.y],
      [2, frame.body],
      sizeScale[size],
      frame.elapsed / StrikeImpactDelayMilliseconds,
      (frame.elapsed - StrikeImpactDelayMilliseconds) / EffectBreathFadeMilliseconds,
      effect.look.element === "poison",
    )
  }
  if (frame.impact !== null) drawImpact(brush, effect, frame.sky, frame.body, frame.impact, element)
}
