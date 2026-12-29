import type { Radiance } from "../../game/skillEffectTable"
import { glint, mist, shockwave } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, type Brush, type Point } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import type { MagicFrame } from "./magic"
import { feather } from "./motifs"
import { drawShape } from "./shapes"

// 從羽根量到羽尖，羽軸沿著飛行方向。展翼、射出和飄落共用一套畫法。
const plume = (
  brush: Brush,
  c: ElementColors,
  [x, y]: Point,
  angle: number,
  length: number,
  width: number,
  alpha: number,
) => {
  if (alpha <= 0 || length <= 0) return
  brush.stamp(
    feather(c),
    x + Math.cos(angle) * length * 0.45,
    y + Math.sin(angle) * length * 0.45,
    width,
    length,
    alpha,
    angle + Math.PI / 2,
  )
}

// 六翼使者的三對羽翼依次展開，再向上揚。每根外羽比內羽晚半拍跟上翼尖。
const spreadWings = (brush: Brush, colors: EffectColors, tall: number, t: number) => {
  const ice = colors.element("ice")
  const gold = colors.element("holy")
  const a = easeOut(t * 5) * (1 - easeIn((t - 0.65) / 0.35))
  const lift = easeIn((t - 0.66) / 0.34)
  const y = -tall * 0.56
  light(brush, gold, 0, y, 220, 175, a * 0.84)
  for (const side of [-1, 1]) {
    for (let wing = 2; wing >= 0; wing--) {
      const open = easeOut((t - 0.065 * wing) * 2.62)
      const x = 14 * side
      const h = y + (wing - 1) * 14
      const tilt =
        -1.45 + (wing * 0.805 + 0.34) * open - 0.64 * lift + 0.075 * Math.sin(t * 9 + wing * 0.63)
      const reach = (wing === 0 ? 105 : wing === 1 ? 72 : 57) * (0.35 + 0.65 * open)
      const aWing = a * open
      const root: Point = [x, h]
      const tip: Point = [x + side * reach * Math.cos(tilt), h + reach * Math.sin(tilt)]
      const elbow: Point = [x + side * reach * 0.35, h - 12]
      ribbon(brush, gold, root, elbow, tip, 20, aWing)
      for (let i = 3; i >= 0; i--) {
        const phase = tilt + i * 0.081 + 0.036 * Math.sin(i + t * 12)
        const angle = side === 1 ? phase : Math.PI - phase
        const start: Point = [x + side * i * 2, h + 2 * i]
        plume(
          brush,
          i % 2 ? gold : ice,
          start,
          angle,
          reach * (1 - i * 0.103),
          wing === 0 ? 31 : 27,
          aWing,
        )
      }
      glint(brush, gold, ...tip, 30, aWing, tilt)
    }
  }
  for (let i = 0; i < 8; i++) {
    const u = (i / 8 + t * 0.78) % 1
    const x = (i % 2 ? 1 : -1) * (34 + 39 * u)
    glint(brush, ice, x, -tall * 1.6 * u, 13 + 19 * u, a * Math.sin(u * Math.PI), t + i)
  }
}

// 祝禱凝聚成放射狀的日輪。施展時在手邊，落下時照亮受擊者上方。
const sun = (
  brush: Brush,
  c: ElementColors,
  [x, y]: Point,
  r: number,
  a: number,
  phase: number,
) => {
  if (r <= 0 || a <= 0) return
  light(brush, c, x, y, r * 3.6, r * 3.6, a * 0.9)
  for (let i = 0; i < 16; i++) {
    const theta = (i * Math.PI) / 8 + phase
    const dx = Math.cos(theta),
      dy = Math.sin(theta)
    const reach = i % 4 === 0 ? 1.47 : i % 2 ? 0.84 : 1.15
    brush.moveTo(x + dx * r * 0.5, y + dy * r * 0.5).lineTo(x + dx * r * reach, y + dy * r * reach)
  }
  brush
    .stroke({ color: c.glow, width: 4, alpha: a * 0.68 })
    .stroke({ color: c.core, width: 1.55, alpha: a })
  brush
    .circle(x, y, r * 0.63)
    .stroke({ color: c.deep, width: 3.2, alpha: a * 0.7 })
    .stroke({ color: c.core, width: 1.7, alpha: a })
  glint(brush, c, x, y, r * 2.5, a, 0)
}

export const invocation = (
  brush: Brush,
  colors: EffectColors,
  kind: Extract<Radiance, "plumes" | "sanctuary">,
  tall: number,
  t: number,
  side: number,
) => {
  if (t <= 0 || t >= 1) return
  if (kind === "plumes") return spreadWings(brush, colors, tall, t)
  const c = colors.element("holy")
  const rise = easeOut(t * 1.6)
  const x = side * 77
  const y = -tall * (0.58 + 0.35 * rise) - 47 * easeIn(t)
  const alpha = easeOut(t * 3) * (1 - easeIn((t - 0.62) / 0.38))
  light(brush, c, x, y * 0.62, 33, -y * 1.65, alpha * 0.78)
  sun(brush, c, [x, y], 34 * rise, alpha, t * 0.84)
  for (let i = 0; i < 6; i++) {
    const u = (t + i / 6) % 1
    const dx = (1 - u) * 44 * Math.sin(i * 7 + t * 3)
    glint(brush, c, x + dx, y * u, 23, alpha * Math.sin(u * Math.PI), u)
  }
}

// 祈禱師和吟遊詩人的普攻只在目標附近綻開。星芒碎成小菱光，琴音沿弦振動再散開。
const normal = (
  brush: Brush,
  colors: EffectColors,
  { source, body, travel, impact }: MagicFrame,
  music: boolean,
) => {
  const c = colors.element("holy")
  const accent = colors.element(music ? "arcane" : "star")
  const t = travel ?? 1
  const fade = 1 - easeOut((impact ?? 0) * 3.4)
  const at = (v: number): Point => [
    mix(source.x, 0, v),
    mix(source.y, body, v) -
      (music ? 13 * Math.sin(7 * v - t * 3) : 20 * Math.sin(v * Math.PI)) * Math.sin(v * Math.PI),
  ]
  if (fade > 0) {
    const tip = at(t)
    const start = clamp(t - 0.43 * fade)
    const alpha = fade * easeOut(t * 6)
    light(brush, c, ...tip, 54, 54, alpha)
    if (music) {
      for (const side of [-1, 0, 1]) {
        for (let i = 0; i <= 10; i++) {
          const [x, y] = at(mix(start, t, i / 10))
          if (i === 0) brush.moveTo(x, y + side * 5)
          else brush.lineTo(x, y + side * 5)
        }
      }
      brush
        .stroke({ color: accent.deep, width: 2.6, alpha: alpha * 0.68 })
        .stroke({ color: accent.core, width: 1.3, alpha })
      drawShape(brush, { shape: "note", x: tip[0], y: tip[1], radius: 15, colors: c, alpha })
    } else {
      ribbon(brush, c, at(start), at((start + t) / 2), tip, 6, alpha)
      for (let i = 0; i < 5; i++) {
        const [x, y] = at(mix(t, start, (i + 1) / 6))
        glint(brush, accent, x, y + Math.sin(i * 4 + t * 8) * i * 2, 17, alpha * (1 - i / 5), i)
      }
      const [x, y] = tip
      brush
        .polygon([
          [x, y - 16],
          [x + 8, y],
          [x, y + 16],
          [x - 8, y],
        ])
        .fill({ color: accent.glow, alpha })
        .stroke({ color: accent.deep, width: 2, alpha })
      glint(brush, c, x, y, 52, alpha, 0.08)
    }
  }
  if (impact === null) return
  const open = easeOut(impact * 1.6)
  const alpha = 1 - easeIn(impact)
  glint(brush, c, 0, body, 94, 1 - easeOut(impact * 2.68), music ? 0.34 : 0)
  for (let i = 0; i < (music ? 4 : 7); i++) {
    const angle = music ? -2.93 + i * 0.89 : (i * 2 * Math.PI) / 7 + 0.73
    const x = Math.cos(angle) * open * 47
    const y = body + Math.sin(angle) * open * 42 + (music ? -29 * impact : 14 * impact * impact)
    if (music)
      drawShape(brush, {
        shape: "note",
        x,
        y,
        radius: 8 - (i % 2) * 2,
        colors: i % 2 ? accent : c,
        alpha,
      })
    else glint(brush, accent, x, y, (i % 2 ? 22 : 29) * alpha, alpha, impact * 0.63)
  }
}

// 聖光由上而下穿過目標，命中後才展開十字光芒。金色光點沿弧線回到施放者身上。
const sanctuary = (
  brush: Brush,
  colors: EffectColors,
  { source, body, sky, travel, impact }: MagicFrame,
) => {
  const c = colors.element("holy")
  const gold = colors.element("star")
  const t = travel ?? 1
  const age = impact ?? 0
  const h = sky * 0.75
  const a = easeOut(t * 4) * (1 - easeIn(age))
  const base = mix(h, body, easeIn(t)) - body * easeOut(age * 5)
  const width = (14 + 20 * t + 47 * easeOut(age * 4)) * (1 - easeIn(age))
  sun(brush, c, [0, h], 53 * easeOut(t * 3), a * (1 - age), t * 0.59 + age * 0.83)
  light(brush, c, 0, (h + base) * 0.5, width * 2.6, (base - h) * 1.76, a * 0.73)
  for (let i = -2; i <= 2; i++) {
    const px = i * width * 0.23
    const y = base - (1 - t) * Math.abs(i) * 26
    const p = a * (i === 0 ? 1 : 0.64)
    brush
      .moveTo(px * 0.14, h)
      .lineTo(px, y)
      .stroke({ color: gold.glow, width: i === 0 ? 18 : 7, alpha: p * 0.59 })
      .stroke({ color: c.core, width: i === 0 ? 8 : 2, alpha: p })
  }
  light(brush, c, 0, base, width * 1.58, width, a)
  if (impact === null) return
  const spread = easeOut(age * 4)
  for (let i = 0; i < 8; i++) {
    const u = (age * 1.32 + i / 8) % 1
    const x = (i % 2 ? 1 : -1) * (23 + 19 * Math.sin(i * 4 + u * 2))
    glint(brush, c, x, mix(h, 0, u), 15, a * Math.sin(u * Math.PI), age)
  }
  const center = body - 43
  const arm = 68 * spread
  light(brush, c, 0, -3, 192, 46, a)
  light(brush, c, 0, center, arm * 3.4, 45, a)
  ribbon(brush, c, [-arm, center], [0, center], [arm, center], 19, a)
  ribbon(brush, c, [0, center - 63], [0, center], [0, -5], 18, a)
  glint(brush, c, 0, center, 81, a, 0.78)
  shockwave(brush, gold, [0, -3], 75, 16, age * 1.4, 83)
  sparks(brush, gold, [0, -3], age, 1.28, 41, -Math.PI / 2, 1.74, 22)
  for (let i = 0; i < 3; i++) {
    const v = clamp((age - 0.081 * i) / 0.78)
    if (v <= 0 || v >= 1) continue
    const at = (u: number): Point => [
      source.x * u,
      mix(body, source.y, u) - (33 + 17 * i) * Math.sin(u * Math.PI),
    ]
    const alpha = Math.sin(Math.PI * v)
    ribbon(brush, gold, at(clamp(v - 0.33)), at(clamp(v - 0.165)), at(v), 5, alpha)
    glint(brush, c, ...at(v), 32, alpha, 0.26)
  }
  light(brush, c, source.x, source.y, 74, 78, Math.sin(Math.PI * easeIn(age)))
}

// 三段攻擊各落下一對羽刃。左右交替後在第三擊交叉落下，命中後只飄散短羽，讓下一對仍看得清楚。
const plumes = (
  brush: Brush,
  colors: EffectColors,
  { body, sky, travel, impact }: MagicFrame,
  strike: number,
) => {
  const ice = colors.element("ice")
  const gold = colors.element("holy")
  const side = strike % 2 === 0 ? -1 : 1
  const finale = strike % 3 === 2
  const age = impact ?? 0
  const t = travel ?? 1
  for (let i = 0; i < 2; i++) {
    const u = clamp((t - i * 0.13) / (1 - i * 0.13))
    const startX = finale ? (i === 0 ? -116 : 74) : side * (i === 0 ? 88 : 32)
    const startY = sky + 19 + i * 21
    const endX = finale ? (i === 0 ? 10 : -10) : (i ? 13 : -13) * side
    const sway = finale ? (i === 0 ? -20 : 17) : (i === 0 ? 17 : -15) * side
    const at = (v: number): Point => [
      mix(startX, endX, v) + sway * Math.sin(v * Math.PI),
      mix(startY, body, v),
    ]
    const v = 0.38 * u + 0.62 * easeIn(u)
    const [x, y] = at(v)
    const angle = Math.atan2(body - startY, endX - startX + sway * Math.PI * Math.cos(v * Math.PI))
    const alpha = easeOut(u * 5) * (1 - easeOut(age * 2.9))
    const c = i ? gold : ice
    const length = (finale ? 88 : 74) + u * 24
    if (alpha > 0) {
      const tip: Point = [x + Math.cos(angle) * age * 148, y + Math.sin(angle) * age * 148]
      const base: Point = [tip[0] - length * Math.cos(angle), tip[1] - length * Math.sin(angle)]
      const trail = at(clamp(v - 0.56))
      mist(brush, c, ...base, 51, 84, alpha * 0.8, angle - Math.PI / 2)
      ribbon(brush, c, trail, at(clamp(v - 0.28)), tip, 14, alpha * 0.78)
      light(brush, c, x, y, 115, 45, alpha * 0.64, angle)
      plume(brush, c, base, angle, length, 32, alpha)
      glint(brush, c, ...tip, 39, alpha, angle)
    }
  }
  if (impact === null) return
  light(brush, ice, 0, body, 128, 89, 1 - easeOut(age * 2.35))
  sparks(brush, gold, [0, body], age, 0.96, 42 + strike, -Math.PI * 0.52, 3.35, 15)
  for (let i = 0; i < 6; i++) {
    const sign = i % 2 === 0 ? 1 : -1
    const v = clamp(age * 1.13)
    const x = sign * (18 + i * 9) * easeOut(v * 1.3) + 9 * Math.sin(i + v * 5)
    const y = body - (26 + i * 7) * Math.sin(Math.PI * v) + 48 * v * v
    const a = 1 - easeIn(v)
    plume(
      brush,
      i % 3 ? ice : gold,
      [x, y],
      sign * (v * 4.1 + i * 0.56) - 1.1,
      17 + i * 3,
      12 + 3 * Math.sin(i + v * 8),
      a,
    )
    glint(brush, ice, x, y, 21, a * 0.8, v)
  }
}

export const radiance = (
  brush: Brush,
  colors: EffectColors,
  style: Radiance,
  frame: MagicFrame,
  strike: number,
) => {
  switch (style) {
    case "prayer":
    case "chord":
      return normal(brush, colors, frame, style === "chord")
    case "sanctuary":
      return sanctuary(brush, colors, frame)
    case "plumes":
      return plumes(brush, colors, frame, strike)
  }
}
