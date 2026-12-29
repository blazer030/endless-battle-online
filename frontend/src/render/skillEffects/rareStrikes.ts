import { StrikeImpactDelayMilliseconds } from "../../motion/timings"
import { glint, mist } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, type Brush, type Point } from "./brush"
import type { EffectColors } from "./colors"
import { light, ribbon } from "./light"
import type { StrikeFrame } from "./physical"

// 終刻。兩根指針在十二點重合後靜止，錶盤被斬成兩半，刻度先後剝落。
export const finalHour = (b: Brush, c: EffectColors, { body, elapsed, impact }: StrikeFrame) => {
  if (elapsed >= StrikeImpactDelayMilliseconds && impact === null) return
  const gold = c.element("star"),
    ink = c.part("obsidian")
  const t = clamp(elapsed / StrikeImpactDelayMilliseconds),
    q = impact ?? 0
  const split = easeOut(q * 1.4)
  const y = body - 34
  const a = easeOut(t * 4) * (1 - easeIn(q))
  const r = 76 * easeOut(t * 3)
  light(b, gold, 0, y, 188, 174, a * 0.47)
  for (const s of [-1, 1]) {
    const at = (u: number, d: number): Point => {
      const theta = u * Math.PI + 0.95 + s * split * 0.55
      return [
        s * (Math.cos(theta) * d - split * 40),
        y + (Math.sin(theta) * d + split * 19) * s + 43 * q * q,
      ]
    }
    for (let i = 0; i <= 32; i++) {
      const p = at(i / 32, r)
      if (i) b.lineTo(...p)
      else b.moveTo(...p)
    }
    b.fill({ color: ink, alpha: a * 0.55 })
      .stroke({ color: ink, width: 7, alpha: a })
      .stroke({ color: gold.glow, width: 4, alpha: a })
      .stroke({ color: gold.core, width: 1.3, alpha: a })
    for (let i = 0; i < 30; i++) {
      const u = (i + 0.54) / 30
      const d = r * (0.92 + q * q * Math.abs(Math.cos(i * 5)) * 1.2)
      b.moveTo(...at(u, d)).lineTo(...at(u, d - (i % 5 === 0 ? 15 : 5)))
    }
    b.stroke({ color: gold.glow, alpha: a, width: 2.5 })
  }
  for (const len of [35, 58]) {
    const angle = (len === 35 ? -2 : 5) * (1 - easeOut(t * 1.24))
    const x = Math.sin(angle) * len,
      h = y - Math.cos(angle) * len
    b.line([
      [0, y],
      [x, h],
    ])
      .stroke({ color: ink, width: 6, alpha: a })
      .stroke({ color: gold.core, width: 3, alpha: a })
    glint(b, gold, x, h, 31, a, angle)
  }
  glint(b, gold, 0, y, 67, a, 0)
}

// 無淵伯爵的披風散成蝙蝠。咬合命中才抽走生命，光珠沿弧線回到施術者。
export const vampire = (
  b: Brush,
  c: EffectColors,
  { source, body, elapsed, impact }: StrikeFrame,
) => {
  const t = elapsed / StrikeImpactDelayMilliseconds
  const ink = c.part("obsidian"),
    red = c.part("crimson"),
    fire = c.element("fury")
  for (let i = 0; i < 5; i++) {
    const u = clamp((t - i * 0.083) * 0.92)
    if (u <= 0 || u >= 1) continue
    const x = mix(source.x, (i - 2) * 37, easeOut(u))
    const y = mix(source.y, body - 13, u) - Math.sin(u * Math.PI) * (42 + 17 * (i % 3))
    const a = Math.sin(u * Math.PI)
    const flap = Math.sin(u * 15 + i)
    mist(b, c.element("dark"), x, y, 86, 59, a * 0.82, u + i)
    for (const s of [-1, 1]) {
      const at = (dx: number, dy: number): Point => [x + s * dx, y + dy + dx * 0.61 * flap]
      b.moveTo(x, y)
        .quadraticCurveTo(...at(11, -17), ...at(25, -10))
        .quadraticCurveTo(...at(14, -4), ...at(16, 4))
        .quadraticCurveTo(...at(8, -3), ...at(8, 9))
        .quadraticCurveTo(...at(3, 5), x, y + 11)
        .fill({ color: ink, alpha: a })
        .stroke({ color: red, width: 1.5, alpha: a })
    }
    b.polygon([
      [x - 5, y - 6],
      [x, y - 2],
      [x + 5, y - 6],
      [x, y + 13],
    ]).fill({ color: ink, alpha: a })
  }
  if (impact === null) return
  const life = { core: fire.core, glow: red, deep: fire.deep }
  for (let i = 0; i < 7; i++) {
    const u = clamp((impact - 0.046 * i) * 1.42)
    if (!u || u >= 1) continue
    const at = (v: number): Point => [
      mix(Math.sin(i * 7) * 25, source.x, v),
      mix(body, source.y, v) - Math.sin(v * Math.PI) * (28 + 11 * i),
    ]
    const head = at(u)
    const a = Math.sin(u * Math.PI)
    ribbon(b, life, at(clamp(u - 0.28)), at(clamp(u - 0.12)), head, 7, a)
    light(b, fire, ...head, 37, 39, a)
    b.circle(...head, 5)
      .fill({ color: red, alpha: a })
      .stroke({ color: fire.core, alpha: a, width: 1.3 })
  }
  glint(b, fire, source.x, source.y, 82, Math.sin(clamp((impact - 0.63) * 2.7) * Math.PI), 0)
}
