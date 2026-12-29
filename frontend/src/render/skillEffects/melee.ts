import type { MeleeMotion, Trail } from "../../game/skillEffectTable"
import { MonsterLungeCrouchMilliseconds, StrikeImpactDelayMilliseconds } from "../../motion/timings"
import { glint, mist } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, type Brush, type Point } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import type { StrikeFrame } from "./physical"

// 與怪物撲擊共用蓄力和命中時刻。爪尖、槍頭等在同一幀抵達目標。
type Motion = (
  brush: Brush,
  frame: {
    y: number
    rush: number
    t: number
    alpha: number
    hit: number | null
    strike: number
  },
  c: ElementColors,
  colors: EffectColors,
) => void

// 破甲槍以斜角穿透，接觸時兩側各剝下一片甲。
const spear: Motion = (brush, { y, rush, t, alpha, hit }, c, colors) => {
  const x = mix(-104, 0, rush) + 55 * easeOut(t * 2.2) - 52 * easeIn(t)
  const at = (d: number, h = 0): Point => [x - d, y - (x - d) * 0.27 + h]
  const iron = colors.element("arcane")
  const gold = colors.element("star")
  ribbon(brush, c, at(141), at(70), at(0), 20, alpha * 0.64)
  brush
    .line([at(135), at(24)])
    .stroke({ color: iron.deep, width: 9, alpha })
    .stroke({ color: c.glow, width: 4, alpha })
  for (let i = 0; i < 3; i++)
    brush
      .line([at(39 + 5 * i, -6), at(35 + 5 * i, 6)])
      .stroke({ color: gold.glow, width: 3, alpha })
  brush
    .polygon([at(0), at(41, -12), at(35), at(36, 11)])
    .fill({ color: iron.deep, alpha })
    .stroke({ color: c.core, width: 2, alpha })
  brush.polygon([at(0), at(41, -12), at(35)]).fill({ color: c.glow, alpha })
  for (const sign of [-1, 1]) {
    ribbon(brush, gold, at(78, sign * 19), at(55, sign * 4), at(43), 6, alpha)
    if (hit === null) continue
    const split = easeOut(hit * 1.75)
    const px = 11 + 26 * split
    const py = y + sign * (11 + 31 * split)
    const a = alpha * (1 - hit)
    brush
      .polygon([
        [px - 11, py - 6 * sign],
        [px + 4, py - 11 * sign],
        [px + 13, py + 3 * sign],
        [px - 1, py + 11 * sign],
      ])
      .fill({ color: iron.deep, alpha: a })
      .stroke({ color: c.glow, width: 1.8, alpha: a })
    ribbon(brush, c, [px - 10, py], [px, py + 9 * sign], [px + 12, py], 4, a)
  }
  glint(brush, c, ...at(0), 57, alpha, -0.27)
}

// 蠍尾從地面向上拱起，末節朝下刺，毒液只在螫中後噴濺。
const stinger: Motion = (brush, { y, rush, t, alpha, hit }, c, colors) => {
  const lunge = rush + easeOut(t * 4) * 0.23 - easeIn(t) * 0.68
  const tip: Point = [-55 + 55 * lunge, y - 44 + 44 * lunge]
  const root = -78 + 22 * rush
  const joint = (v: number): Point => [
    mix(root, tip[0] - 13, v) - 34 * Math.sin(v * Math.PI),
    mix(-3, tip[1] - 31, v) - 59 * Math.sin(v * Math.PI * 0.82),
  ]
  const shell = colors.part("bomb")
  const [x, h] = joint(1)
  for (let i = 0; i < 10; i++) {
    const u = i / 10
    const [px, py] = joint(u)
    const [nx, ny] = joint(u + 0.1)
    const w = 17 - 8 * u
    brush
      .moveTo(px, py)
      .lineTo(nx, ny)
      .stroke({ color: c.deep, width: w + 4, alpha })
      .stroke({ color: c.glow, width: w + 1, alpha })
      .stroke({ color: shell, width: w - 2, alpha })
    brush
      .moveTo(px - 2, py - 1)
      .lineTo(nx - 2, ny - 1)
      .stroke({ color: c.deep, width: w * 0.39, alpha: alpha * 0.92 })
    light(brush, c, nx, ny, w * 1.3, 7, alpha, Math.atan2(ny - py, nx - px) + Math.PI / 2)
  }
  brush
    .moveTo(x - 7, h - 7)
    .quadraticCurveTo(x + 39, h + 1, ...tip)
    .quadraticCurveTo(x + 9, h + 12, x - 7, h + 7)
    .fill({ color: shell, alpha })
    .stroke({ color: c.glow, width: 2, alpha })
  light(brush, c, ...tip, 28, 42, alpha)
  if (hit === null) return
  for (let i = 0; i < 8; i++) {
    const u = clamp(hit * 1.77)
    const px = (12 + i * 8) * easeOut(u) - 7
    const py = y + (29 * Math.sin(i * 7) - 42) * u + 72 * u * u
    const r = (3 + (i % 3)) * (1 - u)
    brush
      .circle(px, py, r)
      .fill({ color: c.glow, alpha })
      .stroke({ color: c.deep, alpha, width: 1.5 })
    light(brush, c, px, py, 6 * r, 4 * r, alpha)
  }
}

// 匕首從腳邊影子裡冒出。封喉則從高處橫切，刀尖拖著兩道反向的殘影。
const knife =
  (high: boolean): Motion =>
  (brush, { y, rush, t, alpha }, c, colors) => {
    const dark = colors.part("bomb")
    const reach = rush + easeOut(t * 2.7) * 0.66 - easeIn(t) * 0.35
    const h = high ? y * 1.76 : y
    const ox = high ? -66 : -42
    const oy = high ? h - 15 : -3
    if (!high)
      brush
        .ellipse(ox, oy, 55 * rush, 9)
        .fill({ color: dark, alpha })
        .stroke({ color: c.glow, width: 2, alpha })
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + t * 0.57) % 1
      mist(
        brush,
        c,
        mix(ox, 0, u),
        mix(oy, h, u) + Math.sin(i * 7) * 12,
        62,
        48,
        alpha * 0.9,
        i + t * 4,
      )
    }
    for (const side of [-1, 1]) {
      const x = mix(ox, 0, reach)
      const tipY = mix(oy, h, reach)
      const spread = side * (high ? 23 : 16)
      const tip: Point = [x + (high ? 12 : spread * 1.35), tipY + (high ? spread * 0.39 : 0)]
      const base: Point = [ox + (high ? 0 : spread), oy + (high ? spread : 0)]
      const cx = (tip[0] + base[0]) * 0.5
      const cy = (tip[1] + base[1]) * 0.5
      brush
        .moveTo(...base)
        .quadraticCurveTo(cx + spread, cy + spread, ...tip)
        .quadraticCurveTo(cx, cy, ...base)
        .fill({ color: dark, alpha })
        .stroke({ color: c.glow, width: 1.8, alpha })
      ribbon(brush, c, base, [cx + spread, cy + spread], tip, 5, alpha)
      glint(brush, c, ...tip, 34, alpha, high ? 0.26 : -0.79)
    }
  }

// 關節先抬高再依次踏下，各足的根部和落點分開。
const skitter: Motion = (brush, { y, rush, t, alpha, strike }, c, colors) => {
  const shell = colors.part("bomb")
  alpha *= 1 - easeIn((t - 0.25) * 2.5)
  if (alpha <= 0) return
  for (let i = 0; i < 4; i++) {
    const side = i % 2 === 0 ? 1 : -1
    const u = clamp(rush + t * 2 - i * 0.075)
    const x = side * (31 - i * 5) + Math.sin(strike + i) * 12
    const knee: Point = [x * 2.1 - 12, y - 61 + 12 * Math.sin(i + strike) + 25 * easeIn(u)]
    const tip: Point = [x, mix(y - 32, -6 - (i % 3) * 9, easeIn(u))]
    const root: Point = [-82, y + 13 * i - 40]
    brush
      .line([root, knee, tip])
      .stroke({ color: c.glow, width: 10, alpha })
      .stroke({ color: shell, width: 7, alpha })
    brush
      .circle(...knee, 6)
      .fill({ color: c.deep, alpha })
      .stroke({ color: c.core, width: 1.5, alpha })
    ribbon(brush, c, knee, [x + side * 19, y - 17], tip, 6, alpha)
    light(brush, c, ...tip, 23, 33, alpha)
  }
}

// 彎刀從護手外側掄起，第二刀反向切回。
const scimitar: Motion = (brush, { y, rush, t, alpha, strike }, c, colors) => {
  const sign = strike % 2 === 0 ? 1 : -1
  const turn = (mix(-1.76, -0.49, rush) + 1.07 * easeOut(t * 1.86)) * sign
  const cos = Math.cos(turn),
    sin = Math.sin(turn)
  const p = (d: number, w: number): Point => [
    -46 + d * cos - w * sin * sign,
    y - 10 + d * sin + w * cos * sign,
  ]
  const edge: Point = p(99, -28)
  ribbon(brush, c, p(0, 10), p(71, 47), edge, 27, alpha * 0.62)
  brush
    .moveTo(...p(0, 0))
    .quadraticCurveTo(...p(73, 13), ...edge)
    .quadraticCurveTo(...p(83, 28), ...p(0, 9))
    .fill({ color: c.glow, alpha })
    .stroke({ color: c.deep, width: 3, alpha })
    .stroke({ color: c.core, width: 1.4, alpha })
  brush.line([p(-23, 5), p(4, 5)]).stroke({ color: colors.part("crack"), width: 7, alpha })
  brush.line([p(3, -9), p(3, 18)]).stroke({ color: c.glow, width: 5, alpha })
  ribbon(brush, c, p(0, 35), p(87, 67), edge, 4, alpha)
  glint(brush, c, ...edge, 51, alpha, turn)
}

// 龍尾甩過地面，尾巴各節依次跟進，背棘沿尾部變短。
const tail: Motion = (brush, { y, rush, t, alpha }, c, colors) => {
  const edge = colors.part("crack")
  const wave = rush * 0.79 + easeOut(t * 1.43) * 0.73
  const at = (u: number): Point => [
    -89 + u * (48 + 83 * wave),
    y + 3 - 45 * Math.sin(2.7 * u - wave * 2 + 1.36) * Math.sqrt(u),
  ]
  for (let i = 0; i < 11; i++) {
    const u = i / 11
    const a = at(u),
      b = at(u + 1 / 11)
    const w = 34 - 25 * u
    brush
      .line([a, b])
      .stroke({ color: edge, width: w + 4, alpha })
      .stroke({ color: c.deep, width: w, alpha })
      .stroke({ color: c.glow, width: w * 0.6, alpha })
    brush
      .polygon([
        [a[0] - 6, a[1] - w * 0.29],
        [a[0] + w * 0.29, a[1] - w * 1.16],
        [b[0], b[1] - w * 0.29],
      ])
      .fill({ color: c.core, alpha })
      .stroke({ color: edge, width: 1.4, alpha })
  }
  const tip = at(1)
  ribbon(brush, c, at(0.32), [21, y - 68], tip, 9, alpha)
  glint(brush, c, ...tip, 49, alpha, -0.61)
}

const gauntlet: Motion = (brush, { y, rush, t, alpha, strike }, c, colors) => {
  const side = strike % 2 ? 1 : -1
  const x = -81 * (1 - rush) + 17 * easeOut(t * 3) - 59 * easeIn(t)
  const h = y + side * 11 - 59 * (1 - rush) + 14 * easeOut(t * 3)
  const edge = colors.part("bomb")
  for (let i = -1; i <= 1; i++) {
    ribbon(
      brush,
      c,
      [x - 84, h - 41 + i * 15],
      [x - 31, h - 14 + i * 25],
      [x, h + i * 20],
      9,
      alpha,
    )
  }
  brush
    .polygon([
      [x - 49, h - 36],
      [x - 4, h - 23],
      [x - 3, h + 24],
      [x - 59, h + 8],
    ])
    .fill({ color: edge, alpha })
    .stroke({ color: c.glow, width: 3, alpha })
  for (let i = -1; i <= 2; i++) {
    const px = x - (i - 1) ** 2 * 1.8
    const py = h + i * 12 - 7
    brush
      .polygon([
        [px - 18, py - 9],
        [px + 4, py - 7],
        [px + 9, py],
        [px + 3, py + 8],
        [px - 18, py + 5],
      ])
      .fill({ color: c.deep, alpha })
      .stroke({ color: edge, width: 2, alpha })
    brush
      .line([
        [px - 16, py - 6],
        [px + 3, py - 4],
        [px + 6, py],
      ])
      .stroke({ color: c.glow, width: 4, alpha })
      .stroke({ color: c.core, width: 1, alpha })
  }
  brush
    .line([
      [x - 36, h - 17],
      [x - 29, h + 3],
      [x - 17, h + 8],
    ])
    .stroke({ color: edge, width: 18, alpha })
    .stroke({ color: c.glow, width: 13, alpha })
    .stroke({ color: c.deep, width: 7, alpha })
  glint(brush, c, x + 4, h - 14, 47, alpha, 0.27)
}

const motions: Record<MeleeMotion, Motion> = {
  spear,
  stinger,
  shadow: knife(false),
  silence: knife(true),
  skitter,
  scimitar,
  tail,
  gauntlet,
}
export const isMeleeMotion = (trail: Trail): trail is MeleeMotion => Object.hasOwn(motions, trail)

export const drawMelee = (
  brush: Brush,
  trail: MeleeMotion,
  { body, elapsed, travel, impact }: StrikeFrame,
  strike: number,
  c: ElementColors,
  colors: EffectColors,
) => {
  const rush = clamp(
    (elapsed - MonsterLungeCrouchMilliseconds) /
      (StrikeImpactDelayMilliseconds - MonsterLungeCrouchMilliseconds),
  )
  if (rush === 0) return
  const y = body - 6
  if (travel !== null || elapsed < StrikeImpactDelayMilliseconds) {
    const t = travel ?? 0
    const alpha = easeOut(rush) * (1 - easeIn((t - 0.34) / 0.66))
    motions[trail](brush, { y, rush: easeIn(rush), t, alpha, hit: impact, strike }, c, colors)
  }
  if (impact === null || trail === "tail" || trail === "gauntlet") return
  const origin: Point = [0, trail === "silence" ? y * 1.76 : trail === "skitter" ? -12 : y]
  light(brush, c, ...origin, 76, 64, 1 - easeOut(impact * 2.6))
  sparks(brush, c, origin, impact, 0.8, 11 + strike, trail === "stinger" ? 0.51 : -1, 2.5, 14)
}
