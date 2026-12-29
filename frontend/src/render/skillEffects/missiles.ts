import type { Projectile } from "../../game/skillEffectTable"
import { EffectShotLeavesMilliseconds } from "../../motion/timings"
import { glint, mist } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, type Brush, type Point } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import type { StrikeFrame } from "./physical"

const ironBall = (
  brush: Brush,
  colors: EffectColors,
  c: ElementColors,
  [x, y]: Point,
  r: number,
  a: number,
) => {
  light(brush, c, x, y, r * 4, r * 4, a)
  brush
    .circle(x, y, r)
    .fill({ color: colors.part("bomb"), alpha: a })
    .stroke({ color: c.glow, width: 2, alpha: a })
  brush
    .circle(x - r * 0.18, y - r * 0.24, r * 0.64)
    .fill({ color: colors.part("dust"), alpha: a * 0.24 })
  brush.ellipse(x - r * 0.36, y - r * 0.46, r * 0.26, r * 0.16).fill({ color: c.core, alpha: a })
}

// 鏈節沿兩顆砲彈的連線交錯排列。兩球繞共同的重心翻轉，尾焰取自上一小段軌跡。
const chainShot = (
  brush: Brush,
  colors: EffectColors,
  c: ElementColors,
  at: (u: number) => Point,
  t: number,
  a: number,
) => {
  const [x, y] = at(t)
  const angle = t * Math.PI * 1.42 + 0.4
  const dx = Math.cos(angle),
    dy = Math.sin(angle)
  const radius = 23 + 12 * easeOut(t * 2)
  for (let i = -3; i <= 3; i++) {
    const u = (radius * i) / 4
    const px = x + u * dx,
      py = y + u * dy
    const width = i % 2 ? 1.5 : 3.6
    brush
      .moveTo(px - 6 * dx, py - 6 * dy)
      .quadraticCurveTo(px + dy * width * 2, py - dx * width * 2, px + 6 * dx, py + 6 * dy)
      .quadraticCurveTo(px - dy * width * 2, py + dx * width * 2, px - 6 * dx, py - 6 * dy)
      .stroke({ color: colors.part("bomb"), width: 4.5, alpha: a })
      .stroke({ color: colors.part("dust"), width: 1.6, alpha: a })
  }
  for (const side of [-1, 1]) {
    const ball: Point = [x + radius * dx * side, y + radius * dy * side]
    const past = (delta: number): Point => {
      const [px, py] = at(clamp(t - delta))
      return [
        px + radius * side * Math.cos(angle - delta * 4.46),
        py + radius * side * Math.sin(angle - delta * 4.46),
      ]
    }
    ribbon(brush, c, past(0.36), past(0.18), ball, 13, a * easeOut(t * 3))
    ironBall(brush, colors, c, ball, 13, a)
  }
}

// 弩箭的箭頭帶兩翼倒鉤。輕箭在兩次發射間改變拋射角。
const arrow = (
  brush: Brush,
  colors: EffectColors,
  c: ElementColors,
  [x, y]: Point,
  angle: number,
  heavy: boolean,
  a: number,
) => {
  const length = heavy ? 101 : 66
  const head = heavy ? 34 : 20
  const iron = colors.part("bomb")
  const w = heavy ? 15 : 7
  const sin = Math.sin(angle),
    cos = Math.cos(angle)
  const at = (d: number, h = 0): Point => [x - d * cos - h * sin, y - d * sin + h * cos]
  ribbon(brush, c, at(length * 1.42), at(length * 0.65), at(0), w * 0.94, a * 0.6)
  brush
    .line([at(length), at(2)])
    .stroke({ color: iron, width: heavy ? 10 : 6, alpha: a })
    .stroke({ color: colors.part("dust"), width: heavy ? 4 : 2, alpha: a })
  for (const side of [-1, 1]) {
    brush
      .polygon([
        at(length * 0.71),
        at(length * 0.9, side * w * 0.84),
        at(length, side * w * 0.84),
        at(length * 0.94),
      ])
      .fill({ color: c.glow, alpha: a })
      .stroke({ color: c.deep, width: 1.7, alpha: a })
    brush
      .polygon([at(0), at(head, w * side), at(head * 0.72)])
      .fill({ color: side === 1 ? c.deep : c.glow, alpha: a })
      .stroke({ color: iron, width: 1.6, alpha: a })
    if (heavy)
      brush
        .line([at(head, w * side), at(head * 0.9, side * w * 0.28)])
        .stroke({ color: c.core, width: 1.6, alpha: a })
  }
  glint(brush, c, x, y, heavy ? 49 : 21, a, angle + 0.37)
}

export const drawMissile = (
  brush: Brush,
  projectile: Projectile,
  { source, body, elapsed, travel, impact }: StrikeFrame,
  strike: number,
  c: ElementColors,
  colors: EffectColors,
) => {
  const t = travel ?? (impact === null ? 0 : 1)
  const fade = 1 - easeOut((impact ?? 0) * 1.9)
  const alpha = easeOut(elapsed / EffectShotLeavesMilliseconds) * fade
  if (alpha <= 0) return
  const muzzle: Point = [source.x, source.y - 9]
  const lift = projectile === "chain" ? 33 : projectile === "arrow" ? (strike % 2 ? 6 : 30) : 7
  const at = (u: number): Point => [
    mix(muzzle[0], 0, u),
    mix(muzzle[1], body - 8, u) - lift * 4 * u * (1 - u),
  ]
  const flash = alpha * (1 - easeIn(t * 1.45))
  if (projectile === "volley" || projectile === "chain") {
    light(brush, c, ...muzzle, 90, 73, flash)
    mist(brush, colors.element("smoke"), muzzle[0] + t * 22, muzzle[1] - t * 24, 87, 78, alpha, t)
    sparks(brush, c, muzzle, t, 0.72, 3 + strike, 0, 2.8, 18)
  }
  if (projectile === "chain") return chainShot(brush, colors, c, at, t, alpha)
  if (projectile === "volley") {
    const ghost = colors.element("elemental")
    for (let i = -1; i <= 1; i++) {
      const point = (u: number): Point => {
        const [x, y] = at(u)
        return [
          x - Math.abs(i) * 20 * Math.sin(Math.PI * u),
          y + i * (33 - u * 18) + 8 * Math.sin(strike * 3 + u * 4),
        ]
      }
      const orb = point(t)
      const back = point(clamp(t - 0.42))
      mist(brush, ghost, ...back, 59, 33, alpha, t + i)
      ribbon(brush, ghost, back, point(clamp(t - 0.21)), orb, 10, alpha)
      ironBall(brush, colors, ghost, orb, i === 0 ? 9 : 6, alpha)
    }
    return
  }
  const heavy = projectile === "ballista"
  const [x, y] = at(t)
  const angle = Math.atan2(body - 8 - muzzle[1] - lift * 4 * (1 - 2 * t), -muzzle[0])
  if (!heavy) {
    const [mx, my] = muzzle
    const tension = 23 * (1 - easeOut(t * 3))
    brush
      .moveTo(mx - 14, my - 42)
      .quadraticCurveTo(mx + 39, my, mx - 14, my + 42)
      .stroke({ color: c.deep, width: 5, alpha: flash })
      .stroke({ color: c.core, width: 2, alpha: flash })
    brush
      .line([
        [mx - 14, my - 42],
        [mx - 14 - tension, my],
        [mx - 14, my + 42],
      ])
      .stroke({ color: c.core, width: 1.4, alpha: flash })
  } else {
    for (const side of [-1, 1])
      ribbon(brush, c, [x - 113, y + side * 31], [x - 50, y + side * 23], [x, y], 5, alpha * 0.85)
  }
  arrow(brush, colors, c, [x + 18 * easeOut((impact ?? 0) * 7), y], angle, heavy, alpha)
}
