import { HeroStrikeDashMilliseconds, StrikeImpactDelayMilliseconds } from "../../motion/timings"
import { glint } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, type Brush, type Point } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import { crest, shield } from "./motifs"
import type { StrikeFrame } from "./physical"

// 盾緣保留厚度，盾面轉向時紋章跟著縮窄，反光從上緣滑到下緣。
export const raisedShield = (
  brush: Brush,
  metal: ElementColors,
  gold: ElementColors,
  [x, y]: Point,
  height: number,
  facing: number,
  tilt: number,
  alpha: number,
  shine: number,
) => {
  const w = height * facing
  light(brush, metal, x, y, w * 1.9, height * 1.5, alpha * 0.85, tilt)
  brush.stamp(shield(metal), x - height * 0.07, y + 1, w, height, alpha * 0.85, tilt)
  brush.stamp(shield(metal), x, y, w, height, alpha, tilt)
  brush.stamp(crest(gold), x, y, w, height, alpha, tilt)
  const u = Math.cos(shine * Math.PI)
  const px = w * (0.35 - 0.15 * (1 - u))
  const py = -height * 0.36 * u
  glint(
    brush,
    metal,
    x + px * Math.cos(tilt) - py * Math.sin(tilt),
    y + py * Math.cos(tilt) + px * Math.sin(tilt),
    46,
    alpha,
    tilt,
  )
}

export const shieldBash = (
  brush: Brush,
  { source, body, travel, elapsed }: StrikeFrame,
  colors: EffectColors,
) => {
  const lead = elapsed - StrikeImpactDelayMilliseconds
  if (lead >= 0 && travel === null) return
  const metal = colors.element("arcane")
  const t = travel ?? 0
  const lift = easeOut(elapsed / (StrikeImpactDelayMilliseconds - HeroStrikeDashMilliseconds))
  const rush = easeIn(1 + lead / HeroStrikeDashMilliseconds)
  const recoil = easeOut((t - 0.1) * 1.6)
  const x = mix(source.x + 54 - 9 * lift, -28, rush) + 10 * easeOut(t * 8) - 27 * recoil
  const y = mix(source.y + 26 - 24 * lift, body - 7, rush) - 6 * recoil
  const alpha = lift * (1 - easeIn((t - 0.28) / 0.72))
  const force = rush * (1 - easeOut(t * 1.7))
  for (let i = -2; i <= 2; i++) {
    const dy = i * 17
    ribbon(
      brush,
      metal,
      [x - 116 + Math.abs(i) * 16, y + dy * 0.69],
      [x - 45, y + dy * 1.12],
      [x + 12, y + dy],
      i % 2 ? 3 : 8,
      force,
    )
  }
  raisedShield(
    brush,
    metal,
    colors.element("star"),
    [x, y],
    (76 + 23 * lift + 9 * rush) * (1 - 0.24 * recoil),
    0.84 - 0.25 * rush + 0.21 * recoil,
    -0.26 + 0.44 * rush - 0.35 * recoil,
    alpha,
    (lift + rush + t) / 3,
  )
  light(brush, colors.element("ice"), x + 26, y, 26, 123, force, 0.16)
}

// 外圈的倍率刻度與內圈的十字分開收攏，鎖住後中心點保持在同一處。
export const sight = (
  brush: Brush,
  colors: EffectColors,
  [cx, cy]: Point,
  zoom: number,
  release: number,
  alpha: number,
) => {
  if (alpha <= 0) return
  const lock = easeOut(zoom)
  const x = cx - 24 * (1 - lock)
  const y = cy + 16 * Math.sin(lock * 5) * (1 - lock)
  const r = 68 - 31 * lock + 22 * release
  const hot = colors.element("fury")
  const edge = hot.deep
  const line = hot.core
  const trace = () =>
    brush.stroke({ color: edge, width: 3.8, alpha }).stroke({ color: line, width: 1.35, alpha })
  brush.circle(x, y, r).fill({ color: edge, alpha: alpha * 0.14 })
  brush.circle(x, y, r)
  trace()
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16
    const dx = Math.cos(a),
      dy = Math.sin(a)
    const start = i % 8 === 0 ? 6 + 13 * (1 - lock) : r - (i % 4 === 0 ? 7 : 3)
    const end = i % 8 === 0 ? r + 13 : r
    brush.moveTo(x + start * dx, y + start * dy).lineTo(x + end * dx, y + end * dy)
  }
  trace()
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j <= 9; j++) {
      const a = (i * Math.PI) / 2 + 0.32 + j * 0.103 + 0.86 * (1 - lock) + release * 0.4
      const px = x + (r + 6) * Math.cos(a),
        py = y + (r + 6) * Math.sin(a)
      if (j === 0) brush.moveTo(px, py)
      else brush.lineTo(px, py)
    }
  }
  brush
    .stroke({ color: line, width: 5, alpha: alpha * 0.76 })
    .stroke({ color: edge, width: 3, alpha })
  light(brush, hot, x, y, 37, 37, alpha)
  brush
    .circle(x, y, 4)
    .fill({ color: colors.element("fire").deep, alpha })
    .stroke({ color: line, width: 1.5, alpha })
  if (zoom >= 1) glint(brush, hot, x, y, 48, alpha * (1 - release), Math.PI / 4)
}

// 瞄準之後沿視線穿刺。未中時只留下刀路，不噴出火星。
export const vitalStrike = (
  brush: Brush,
  { elapsed, body, travel, impact }: StrikeFrame,
  colors: EffectColors,
) => {
  const t = travel ?? 0
  const aim = elapsed / StrikeImpactDelayMilliseconds
  const hot = colors.element("fury")
  const gold = colors.element("star")
  const y = body - 5
  if (aim < 1 || travel !== null)
    sight(brush, colors, [0, y], aim * 1.6, easeIn(t), clamp(aim * 4) * (1 - easeIn(t * 1.28)))
  if (travel !== null) {
    const start = mix(-108, 72, easeIn(t))
    const tip = mix(4, 82, easeOut(t * 3))
    const alpha = 1 - easeIn(t)
    ribbon(brush, hot, [start, y - 14], [0, y], [tip, y + tip * 0.13], 11, alpha)
    light(brush, gold, tip, y + tip * 0.13, 99, 9, alpha, 0.13)
  }
  if (impact === null) return
  const flash = 1 - easeOut(impact * 2.2)
  glint(brush, gold, 0, y, 121, flash, -0.33)
  light(brush, hot, 0, y, 162, 68, flash, 0.13)
  sparks(brush, gold, [0, y], impact, 1, 71, 0.12, 1.78, 21)
}

// 一縱、一橫，第三擊從交點炸開。每一刀的殘光在下一刀抵達時再亮起。
export const crossCut = (
  brush: Brush,
  colors: ElementColors,
  body: number,
  strike: number,
  t: number,
) => {
  const step = strike % 3
  const y = body - 12
  for (let axis = 0; axis <= Math.min(step, 1); axis++) {
    const length = axis === 0 ? 83 : 93
    const sweep = axis === step ? easeOut(t * 3) : 1
    const from = axis === 0 ? [0, y - length] : [-length, y]
    const to = axis === 0 ? [0, y + length * 0.72] : [length, y]
    const tip: Point = [mix(from[0], to[0], sweep), mix(from[1], to[1], sweep)]
    const alpha = (axis === step ? 1 : 0.78) * (1 - easeIn(t))
    ribbon(brush, colors, [from[0], from[1]], [0, y], tip, step === 2 ? 17 : 10, alpha)
    glint(brush, colors, ...tip, 42, alpha * (1 - sweep), 0.34)
    light(brush, colors, 0, y, 191, 17, alpha, axis === 0 ? Math.PI / 2 : 0)
  }
  if (step === 2) glint(brush, colors, 0, y, 117, 1 - t, 0.75)
}
