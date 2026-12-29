import { finalHour, vampire } from "./rareStrikes"
import { drawMissile } from "./missiles"
import { drawMelee, isMeleeMotion } from "./melee"
import { crossCut, shieldBash, vitalStrike } from "./armaments"
import { mist, glint, shockwave } from "./atmosphere"
import { HeroStrikeDashMilliseconds, StrikeImpactDelayMilliseconds } from "../../motion/timings"
import type { StrikeEffect } from "../../game/skillEffects"
import type { EffectSize, Trail } from "../../game/skillEffectTable"
import { easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import { discharge } from "./lightning"
import { glowAt } from "./stamps"

export const sizeScale: Readonly<Record<EffectSize, number>> = { S: 0.8, M: 1, L: 1.4 }

// 畫法的座標：目標的腳底中線是 x 0、地面線是 y 0，出手的人在左邊；怪物出手時由外面左右鏡射。
// travel 是刀光或送法走到幾成，impact 是命中演到幾成；還沒開始或已經結束時是 null
export type StrikeFrame = {
  readonly source: { readonly x: number; readonly y: number }
  readonly body: number
  readonly elapsed: number
  readonly travel: number | null
  readonly impact: number | null
}

type PhysicalStrike = Extract<StrikeEffect, { kind: "Physical" }>
type Paint = { fill: string; edge: string }

const drawShot = (
  brush: Brush,
  { look, strike }: PhysicalStrike,
  { source, body, travel }: StrikeFrame,
  { fill, edge }: Paint,
  colors: EffectColors,
  element: ElementColors,
) => {
  if (travel === null) return
  const size = sizeScale[look.size]
  const from = { x: source.x, y: Math.min(source.y, -58) + ((strike % 3) - 1) * 9 }
  const to = { x: -8, y: body - 6 }
  const [x, y] = [mix(from.x, to.x, travel), mix(from.y, to.y, travel)]
  const angle = Math.atan2(to.y - from.y, to.x - from.x)
  const [cosine, sine] = [Math.cos(angle), Math.sin(angle)]
  const back = (distance: number): Point => [x - cosine * distance, y - sine * distance]
  const length = 16 * size
  const tail = Math.min(Math.hypot(x - from.x, y - from.y), 86 * size)
  const bomb = look.color === "amber" || (look.impact === "heavy" && look.color !== "white")
  for (let i = 0; i < 7; i++) {
    const u = (i / 7 + travel * 1.48) % 1
    const [px, py] = back(tail * u)
    const spread = (i % 2 ? 1 : -1) * u * size * (9 + 6 * Math.sin(5 * i))
    if (bomb) mist(brush, element, px, py + spread, 41 * size, 26 * size, (1 - u) * 0.87, angle + u)
    light(
      brush,
      element,
      px,
      py + spread,
      size * (25 + 13 * u),
      bomb ? 7 : 3,
      (1 - u) * 0.87,
      angle + spread * 0.012,
    )
  }
  ribbon(brush, element, back(tail), back(tail / 2), [x, y], 8 * size, 0.82)
  light(brush, element, x, y, length * 3, length * 1.6, 0.98, angle)
  // 橘色的是砲彈，其他的是箭
  if (bomb) {
    brush.circle(x, y, 8 * size).fill({ color: colors.part("bomb") })
    brush.circle(x, y, 8 * size).stroke({ width: 2, color: fill })
    light(brush, element, x + cosine * 4, y - 3 * size, 10 * size, 8 * size, 1, angle)
    return
  }
  const shaft = [back(length * 1.4), [x, y]] as const
  brush.line(shaft).stroke({ width: 4.5, color: edge })
  brush.line(shaft).stroke({ width: 2, color: fill })
  brush
    .polygon([
      [x + cosine * 9 * size, y + sine * 9 * size],
      [x - sine * 5 * size, y + cosine * 5 * size],
      [x + sine * 5 * size, y - cosine * 5 * size],
    ])
    .fill({ color: colors.part("arrowhead") })
}

// 刺擊的亮心沿槍尖延伸，兩側的氣流先向外撐開，再收回尖端。
const drawThrust = (
  brush: Brush,
  { look, strike }: PhysicalStrike,
  body: number,
  travel: number,
  alpha: number,
  element: ElementColors,
) => {
  const size = sizeScale[look.size]
  const y = body - 6 + ((strike % 3) - 1) * 8
  const tip = mix(-42, 54 * size, easeOut(travel * 2.5))
  const start = mix(-93, tip, easeIn(travel))
  const waist = mix(start, tip, 0.55)
  const bend = size * (8 + 27 * Math.sin(travel * Math.PI))
  for (const side of [-1, 0, 1]) {
    ribbon(
      brush,
      element,
      [start, y],
      [waist, y + side * bend],
      [tip, y],
      (side === 0 ? 11 : 2) * size,
      alpha,
    )
  }
  const flash = alpha * (1 - easeIn(travel))
  light(brush, element, tip, y, 66 * size, 26 * size, flash)
  for (let i = 0; i < 8; i++) {
    const phase = travel * 9 + (i * Math.PI) / 4
    const px = mix(start, tip, (i + 1) / 9)
    const swing = Math.sin(phase) * bend * 0.38
    light(brush, element, px, y + swing, 47 * size, 5, flash * 0.78, Math.cos(phase) * 0.24)
  }
}

// 拳風和角色的衝刺同步。每拳交替上下勾，拳尖穿過命中點後，尾端才追上來。
const drawPunch = (
  brush: Brush,
  { trail, strike, look }: PhysicalStrike,
  { elapsed, body, travel }: StrikeFrame,
  element: ElementColors,
) => {
  const before = (elapsed - StrikeImpactDelayMilliseconds) / HeroStrikeDashMilliseconds
  if (before < -1 || (before >= 0 && travel === null)) return
  const t = travel ?? 0
  const charge = easeIn(1 + before)
  const ram = trail === "ram"
  const size = sizeScale[look.size] * (ram ? 1.28 : 1)
  const side = ram ? 0 : strike % 2 ? -1 : 1
  const reach = strike === 0 ? 113 : 57
  const bend = side * (18 + (strike % 3) * 7)
  const y = body - 5 + side * 7
  const headX = mix(-reach, -6, charge) + 56 * easeOut(t * 1.45)
  const headY = y - bend * (1 - charge) - bend * t * 0.8
  const power = (0.24 + charge * 0.76) * (1 - easeOut(t * 1.3))
  const tailX = mix(-reach - 13 + 33 * charge * (strike === 0 ? 1 : 0), headX, easeIn(t * 1.4))
  if (power < 0.015 || tailX >= headX) return
  const waist = (tailX + headX) * 0.5
  light(brush, element, headX, headY, 86 * size, 65 * size, power)
  for (let i = -1; i <= 1; i++) {
    const lift = i * 17 * size
    const back: Point = [tailX, y - bend + lift]
    const middle: Point = [waist, y + bend * 0.55 + lift * (1 + charge)]
    ribbon(brush, element, back, middle, [headX, headY], (i === 0 ? 16 : 2.7) * size, power)
  }
  // 拳頭後方捲動的空氣沿著出拳方向展開。
  const h = (13 + 26 * charge + 24 * t) * size
  if (ram) {
    // 盾面先抵達，盾緣的風壓向上下排開。
    for (const sign of [-1, 1]) {
      const corner: Point = [headX - 13 * size, headY + sign * h]
      ribbon(
        brush,
        element,
        [tailX, headY + sign * h * 0.53],
        corner,
        [headX, headY],
        13 * size,
        power,
      )
      light(
        brush,
        element,
        headX - 7 * size,
        headY + sign * h * 0.4,
        18 * size,
        h * 1.5,
        power,
        sign * 0.22,
      )
    }
  } else {
    for (let i = 0; i < 4; i++) {
      const u = (i / 4 + charge * 0.65 + t) % 1
      const py = mix(y - bend, headY, u) + Math.sin(i * 4 + strike) * 19 * size * (1 - u)
      light(
        brush,
        element,
        mix(tailX, headX, u),
        py,
        37 * size,
        6,
        power * 0.87,
        side * (0.28 - u * 0.48),
      )
    }
  }
  const x = headX - 12 * size
  brush
    .moveTo(x - 22, headY - h)
    .quadraticCurveTo(x + 15, headY, x - 20, headY + h)
    .stroke({ color: element.glow, width: 6 * size, alpha: power * 0.56 })
    .stroke({ color: element.core, width: 1.6 * size, alpha: power })
}

// 上下兩排尖牙沿著弧線合攏，咬合後從牙根散去
const drawBite = (
  brush: Brush,
  size: number,
  [x, y]: Point,
  travel: number,
  alpha: number,
  element: ElementColors,
) => {
  const gap = mix(36, 0, easeOut(travel * 2.7)) * size
  const fade = alpha * (1 - easeIn(travel))
  for (const side of [-1, 1]) {
    const line = y + side * gap
    const root = line + side * size * 22
    ribbon(
      brush,
      element,
      [x - 38 * size, line],
      [x, root + side * 19 * size],
      [x + 38 * size, line],
      6 * size,
      fade,
    )
    for (let i = -2; i <= 2; i++) {
      const base = x + i * 12 * size
      const height = 1 - i * i * 0.14
      const tip = line - side * (Math.abs(i) === 1 ? 9 : 1) * size
      const depth = mix(line, root, height)
      if (Math.abs(i) === 1) {
        const gleam = fade * (1 - easeIn(travel * 1.3))
        light(
          brush,
          element,
          base,
          tip + side * 10 * size,
          14 * size,
          51 * size,
          gleam,
          -i * side * 0.19,
        )
      }
      brush
        .moveTo(base - 5 * size, depth)
        .quadraticCurveTo(base - 2 * size, tip, base - i * 2, tip)
        .quadraticCurveTo(base + 2 * size, tip, base + 5 * size, depth)
        .fill({ color: element.core, alpha: fade })
        .stroke({ color: element.glow, width: 1.5, alpha: fade })
    }
    light(brush, element, x, line, 84 * size, 14 * size, fade * easeOut(travel * 2))
  }
}

// 三爪先後落下，爪尖離開後抓痕從上端消散。
const drawClaw = (
  brush: Brush,
  size: number,
  [x, y]: Point,
  travel: number,
  alpha: number,
  flipped: boolean,
  element: ElementColors,
) => {
  const lean = flipped ? -1 : 1
  for (let i = -1; i <= 1; i++) {
    const t = travel - (i + 1) * 0.055
    if (t <= 0) continue
    const head = easeOut(t * 1.92)
    const tail = easeIn(t)
    const length = (i === 0 ? 104 : 86) * size
    const at = (u: number): Point => [
      x + i * 15 * size + lean * length * (0.34 - u * 0.99 + u * u * 0.38),
      y + (u - 0.5) * length - i * 4 * size,
    ]
    const from = at(tail)
    const to = at(head)
    const mid = at((head + tail) / 2)
    const ctrl: Point = [mid[0] * 2 - (from[0] + to[0]) / 2, mid[1]]
    light(brush, element, ...mid, 19 * size, length * (head - tail), alpha * 0.65, lean * 0.52)
    ribbon(brush, element, from, ctrl, to, 8 * size, alpha)
    glint(brush, element, ...to, 26 * size, alpha * (1 - easeIn(t * 1.85)), lean * 0.35)
  }
}

// 刀尖先劃過目標，內外兩道殘光依次追上。斬線與火星共用命中點。
export const crescentPath = (
  trail: Trail,
  size: number,
  [x, y]: Point,
  progress: number,
  flipped: boolean,
) => {
  const rotation = trail === "chop" ? 1.38 : trail === "sweep" ? -0.14 : flipped ? -0.82 : 0.8
  const c = Math.cos(rotation)
  const s = Math.sin(rotation)
  const radius = (trail === "sweep" ? 72 : 59) * size
  const at = (u: number, offset: number): Point => {
    const along = radius * u
    const across = radius * (u * u * 0.55 - 0.1) + offset
    return [x + along * c - across * s, y + along * s + across * c]
  }
  const alpha = 1 - easeIn(progress)
  const head = -1 + 2 * easeOut(progress * 1.95)
  const tail = -1 + 2 * easeIn(progress)
  return { at, alpha, head, tail, rotation }
}

const drawCrescent = (
  brush: Brush,
  trail: Trail,
  size: number,
  center: Point,
  progress: number,
  flipped: boolean,
  element: ElementColors,
) => {
  const { at, alpha, head, tail, rotation } = crescentPath(trail, size, center, progress, flipped)
  const tip = at(head, 0)
  light(brush, element, ...tip, 62 * size, 48 * size, alpha * 0.85 * (1 - easeIn(progress * 1.9)))
  // 刃面沿圓弧依序反光，細小的火屑偏離刀路。
  for (let j = 0; j < 9; j++) {
    const u = (j + 0.5) / 9
    const along = mix(tail, head, u)
    const lift = Math.sin(j * 53) * size * progress * 42
    const point = at(along, lift)
    const tilt = rotation + Math.atan(along * 1.1)
    const opacity = alpha * Math.sin(u * Math.PI) * Math.min(1, head - tail)
    light(brush, element, ...point, (j % 2 ? 46 : 24) * size, j % 2 ? 12 : 4, opacity, tilt)
  }
  for (const i of [-1, 0, 1]) {
    const a = tail + Math.abs(i) * 0.13
    const b = head - Math.abs(i) * 0.16
    if (b <= a) continue
    const offset = i * (9 + progress * 10) * size
    const from = at(a, offset)
    const to = at(b, offset)
    const mid = at((a + b) / 2, offset)
    const control: Point = [mid[0] * 2 - (from[0] + to[0]) / 2, mid[1] * 2 - (from[1] + to[1]) / 2]
    ribbon(brush, element, from, control, to, (i === 0 ? 12 : 1.8) * size * alpha, alpha)
  }
}

const drawTrail = (
  brush: Brush,
  effect: PhysicalStrike,
  { body }: StrikeFrame,
  travel: number,
  element: ElementColors,
) => {
  const { look, trail, strike } = effect
  const size = sizeScale[look.size]
  const alpha = 1 - easeIn((travel - 0.5) / 0.5)
  // 單數下偏一點、換個方向，連打才看得出一下一下
  const flipped = strike % 2 === 1
  const center: Point = flipped ? [-4, body - 12] : [-10, body - 6]
  switch (trail) {
    case "shield":
    case "snipe":
    case "shot":
      return
    case "cross":
      return crossCut(brush, element, body, strike, travel)
    case "cleave": {
      const fall = easeOut(travel * 3)
      const tip: Point = [mix(-47, 11, fall), mix(body - 104, 0, fall)]
      ribbon(brush, element, [-72, body - 90], [24, body - 54], tip, 32, alpha * (1 - travel))
      if (fall === 1) light(brush, element, tip[0], -3, 151, 46, alpha * (1 - travel))
      return drawCrescent(brush, "chop", size, center, travel, flipped, element)
    }
    case "thrust":
      return drawThrust(brush, effect, body, travel, alpha, element)
    case "fist":
    case "ram":
      return
    case "vampire":
    case "bite":
      return drawBite(brush, size, center, travel, alpha, element)
    case "claw":
      return drawClaw(brush, size, center, travel, alpha, flipped, element)
    case "finalHour":
    case "slash":
    case "chop":
    case "sweep":
      return drawCrescent(
        brush,
        trail === "finalHour" ? "slash" : trail,
        size,
        center,
        travel,
        flipped,
        element,
      )
  }
}

const drawImpact = (
  brush: Brush,
  { look, strike, trail }: PhysicalStrike,
  body: number,
  impact: number,
  element: ElementColors,
  colors: EffectColors,
) => {
  const size = sizeScale[look.size]
  const random = seeded(strike * 23 + 9)
  const origin: Point = [-6, body - 5 + (trail === "fist" ? (strike % 2 ? -7 : 7) : 0)]
  if (trail === "ram" && look.color === "thunder")
    discharge(brush, element, origin, size, impact, strike)
  if (look.impact !== "debris") {
    const flash = 1 - easeOut(impact * 2.4)
    const spread = (90 + 82 * easeOut(impact * 3)) * size
    const punch = trail === "fist" || trail === "ram" || trail === "shield"
    const direction = punch ? (strike % 2 ? 0.38 : -0.52) : -0.7
    glowAt(brush, element, origin[0], -2, spread * 1.18, 22 * size, flash * 0.7)
    light(brush, element, ...origin, spread, spread, flash)
    light(brush, element, ...origin, spread * 1.7, 15 * size, flash, direction * 0.32)
    if (punch)
      shockwave(
        brush,
        element,
        [origin[0] + 42 * easeOut(impact * 2), origin[1]],
        28 * size,
        65 * size,
        impact * 1.7,
        strike,
      )
    if (punch && impact < 0.44) {
      const reach = easeOut(impact / 0.44)
      const radius = (9 + 56 * reach) * size
      brush
        .ellipse(origin[0] + reach * 24, origin[1], radius * 0.44, radius)
        .stroke({ color: element.glow, width: 5 * (1 - reach) + 1, alpha: 1 - impact * 2 })
        .stroke({ color: element.core, width: 1.3, alpha: 1 - impact * 2 })
    }
    sparks(
      brush,
      element,
      origin,
      impact,
      size,
      strike * 23 + 9,
      direction,
      punch ? 3.2 : 5.8,
      punch ? 16 : 23,
    )
  }
  switch (look.impact) {
    case "spark":
      return
    // 地面裂開、揚起塵土
    case "heavy": {
      const alpha = 1 - easeIn((impact - 0.4) / 0.6)
      const spread = easeOut(impact * 4)
      for (let crack = 0; crack < 4; crack++) {
        const side = crack < 2 ? -1 : 1
        const length = (22 + random() * 26) * size * spread
        let [x, y] = [side * 40, 1 - (crack % 2) * 3]
        const points: Point[] = [[x, y]]
        for (let step = 0; step < 3; step++) {
          x += (side * length) / 3
          y += (random() - 0.5) * 6
          points.push([x, y])
        }
        brush
          .line(points)
          .stroke({ width: 2.5 - crack * 0.3, color: colors.part("crack"), alpha: 0.85 * alpha })
      }
      shockwave(brush, element, [0, -3], 94 * size, 19 * size, impact * 1.24, strike)
      for (let puff = 0; puff < 8; puff++) {
        const side = puff % 2 === 1 ? 1 : -1
        const x = side * (14 + random() * 50) * size * easeOut(impact * 1.6)
        const y = -4 - random() * 27 * impact
        const radius = (29 + random() * 28) * size * (0.56 + impact)
        mist(
          brush,
          colors.element("smoke"),
          x,
          y,
          radius * 1.42,
          radius * 0.85,
          alpha * spread * 0.84,
          side * impact,
        )
      }
      // 石屑離地後依重力落回，所有碎石共用一次填色。
      let airborne = false
      for (let i = 0; i < 12; i++) {
        const dx = (i % 2 ? 1 : -1) * (26 + random() * 74) * size
        const dy = -(88 + random() * 137) * size
        const r = (1.7 + random() * 3.7) * size * (1 - impact)
        const x = dx * impact
        const y = dy * impact + impact * impact * 215 * size
        if (y > 0) continue
        airborne = true
        const a = i + impact * 7
        const w = Math.cos(a) * r
        const h = Math.sin(a) * r
        brush
          .moveTo(x + w, y + h)
          .lineTo(x - h, y + w)
          .lineTo(x - w * 1.85, y - h * 1.85)
          .lineTo(x + w, y + h)
      }
      if (airborne) brush.fill({ color: colors.part("crack"), alpha: alpha * 0.85 })
      return
    }
    case "debris":
      light(brush, element, ...origin, 72 * size, 47 * size, 1 - easeOut(impact * 2.4))
      sparks(brush, element, origin, impact, size * 0.7, 9 + strike, -0.5, 2.5, 9)
  }
}

export const drawPhysical = (
  brush: Brush,
  effect: PhysicalStrike,
  frame: StrikeFrame,
  colors: EffectColors,
) => {
  const { look, trail } = effect
  const tone =
    look.color === "amber"
      ? "fury"
      : look.color === "white"
        ? "ice"
        : look.color === "gold"
          ? "star"
          : look.color
  const element = colors.element(tone)
  if (isMeleeMotion(trail)) {
    drawMelee(brush, trail, frame, effect.strike, element, colors)
    if (frame.impact !== null && look.impact === "heavy")
      drawImpact(brush, effect, frame.body, frame.impact, element, colors)
    return
  }
  if (trail === "finalHour") finalHour(brush, colors, frame)
  if (trail === "vampire") vampire(brush, colors, frame)
  if (trail === "snipe") return vitalStrike(brush, frame, colors)
  if (trail === "shield") shieldBash(brush, frame, colors)
  else if (trail === "shot" && look.projectile)
    drawMissile(brush, look.projectile, frame, effect.strike, element, colors)
  else if (trail === "shot")
    drawShot(brush, effect, frame, colors.trail(look.color), colors, element)
  else if (trail === "fist" || trail === "ram") drawPunch(brush, effect, frame, element)
  else if (frame.travel !== null) drawTrail(brush, effect, frame, frame.travel, element)
  if (frame.impact !== null) drawImpact(brush, effect, frame.body, frame.impact, element, colors)
}
