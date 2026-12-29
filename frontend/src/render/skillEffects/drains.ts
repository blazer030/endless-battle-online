import { glint, mist } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, type Point } from "./brush"
import { light, ribbon, sparks } from "./light"
import { crescent, crystal } from "./motifs"
import { drawShape } from "./shapes"
import type { SupportPainter } from "./support"

// 食夢的月亮先在夢泡中浮起，吸進兩排尖牙之間後才破掉。
export const devour: SupportPainter = (b, { from, tall, progress: t, strength: a }, c, colors) => {
  const dark = colors.element("dark"),
    gold = colors.element("star")
  const x = from[0] + 16,
    y = from[1] - 20
  const gape = easeOut(t * 3) * (1 - easeOut((t - 0.68) * 3.5))
  const span = 6 + 27 * gape
  mist(b, dark, x, y, 129, 131, a, t)
  b.ellipse(x, y, 23, span).fill({ color: dark.deep, alpha: a * 0.87 })
  for (let i = 0; i < 5; i++) {
    const u = clamp((t - 0.061 * i) * 1.78)
    if (!u || u >= 1) continue
    const v = easeIn(u)
    const r = (i === 1 ? 23 : 13 - i) * easeOut(u * 6) * (1 - v * v)
    const px = mix(Math.cos(i * 4) * 34, x, v)
    const py =
      mix(-tall * (0.62 + 0.17 * Math.sin(i * 7)), y, v) - Math.sin(u * Math.PI) * (45 + i * 4)
    light(b, c, px, py, r * 3.8, r * 3.8, a)
    b.circle(px, py, r)
      .fill({ color: dark.deep, alpha: a * 0.83 })
      .stroke({ color: c.core, width: 1.7, alpha: a })
    b.stamp(crescent(gold), px, py, r * 2, r * 2, a, u)
    glint(b, c, px - r * 0.65, py - r * 0.73, r * 1.7, a, t)
  }
  for (const sign of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      const px = x + i * 9
      const py = y + sign * (span - 2 * i * i)
      const fang = (i % 2 ? 19 : 11) * gape * sign
      b.polygon([
        [px - 5, py],
        [px + 5, py],
        [px + 3, py - fang],
      ])
        .fill({ color: c.core, alpha: a })
        .stroke({ color: dark.glow, width: 1, alpha: a })
    }
    ribbon(
      b,
      dark,
      [x - 27, y + sign * (span - 16)],
      [x, y + sign * (span + 14)],
      [x + 27, y + sign * (span - 16)],
      8,
      a,
    )
  }
  sparks(b, gold, [x, y], (t - 0.68) * 3.3, 0.83, 31, 0, Math.PI * 2, 18)
}

// 星點在目標身上連出星座，再依序脫離飛回施放者。
export const siphon: SupportPainter = (b, { from, tall, progress: t, strength: a }, c, colors) => {
  const gold = colors.element("star")
  const points: Point[] = [
    [-41, -21],
    [-7, -44],
    [26, -19],
    [13, 7],
    [35, 32],
    [0, 47],
    [-33, 25],
  ]
  const y = -tall * 0.58
  let last: Point | undefined
  for (const [i, [dx, dy]] of points.entries()) {
    const u = clamp((t - 0.17 - i * 0.06) * 2.5)
    const at = (v: number): Point => [
      mix(dx, from[0], v),
      mix(y + dy, from[1], v) - (54 - i * 6) * Math.sin(v * Math.PI),
    ]
    const tip = at(u)
    const alpha = a * easeOut((t - i * 0.018) * 8) * (1 - easeIn(u))
    if (last && u === 0)
      b.line([last, tip])
        .stroke({ color: c.glow, width: 4, alpha: alpha * 0.6 })
        .stroke({ color: c.core, width: 1.5, alpha })
    if (u > 0) ribbon(b, c, at(clamp(u - 0.34)), at(clamp(u - 0.17)), tip, 9, alpha)
    drawShape(b, {
      shape: "star",
      x: tip[0],
      y: tip[1],
      radius: i % 2 ? 7 : 12,
      rotation: u * 4,
      colors: gold,
      alpha,
    })
    glint(b, c, ...tip, 45, alpha, 0.26)
    last = u === 0 ? tip : undefined
  }
  glint(b, gold, ...from, 91, a * easeOut((t - 0.48) * 4), t)
}

// 魔力干擾使晶核錯位，斷續的電弧在裂片間跳動。
export const interference: SupportPainter = (b, { tall, progress: t, strength: a }, c, colors) => {
  const dark = colors.element("dark"),
    bolt = colors.element("thunder")
  const y = -tall * 0.51
  const split = easeOut((t - 0.17) * 4)
  const flicker = Math.floor(t * 19)
  const pulse = Math.sin(t * 23)
  light(b, c, 0, y, 172, 143, a)
  for (let i = -1; i <= 1; i++) {
    const x = i * split * (33 + pulse * 11)
    const h = y + Math.sin(t * 21 + i * 4) * 13
    const size = i ? split * 32 : 48 - 22 * split
    b.stamp(crystal(i === 1 ? dark : c), x, h, size, size * 1.95, a, i * (0.1 + t))
    glint(b, bolt, x, h, 35, a, t)
  }
  for (let j = 0; j < 6; j++) {
    const theta = (j * Math.PI) / 3 + 0.53 * pulse
    const dx = Math.cos(theta),
      dy = Math.sin(theta)
    for (let i = 0; i <= 10; i++) {
      const r = 16 + i * (4.5 + Math.sin(j * 8 + flicker) * 1.6)
      const off = Math.sin(i * 67 + flicker * 12 + j) * 6 + Math.cos(i * 92 + j) * 5
      const px = dx * r + off * dy,
        py = y + dy * r - off * dx
      if (i) b.lineTo(px, py)
      else b.moveTo(px, py)
    }
  }
  b.stroke({ color: dark.deep, width: 5, alpha: a * split })
    .stroke({ color: bolt.glow, width: 3, alpha: a * split })
    .stroke({ color: c.core, width: 1.3, alpha: a * split })
  for (let i = 0; i < 9; i++) {
    const x = Math.cos(i * 3 + flicker * 7) * 49
    light(b, i % 2 ? dark : c, x, y + i * 13 - 54, 38 + 36 * Math.cos(i * 4), 5, a)
  }
}

// 砂漏被截斷，沙粒從缺口流失，兩截玻璃向外傾倒。
export const timeBite: SupportPainter = (b, { progress: t, strength: a, tall }, c, colors) => {
  const gold = colors.element("star")
  const y = -tall * 0.55
  const split = easeOut((t - 0.32) * 2.36)
  light(b, c, 0, y, 145, 153, a)
  for (const side of [-1, 1]) {
    const angle = side * split * 0.63
    const at = (x: number, h: number): Point => [
      x * Math.cos(angle) - h * Math.sin(angle) + side * 24 * split,
      y + side * (h * Math.cos(angle) + x * Math.sin(angle) + 9 * split),
    ]
    b.moveTo(...at(-4, 0))
      .quadraticCurveTo(...at(-29, 18), ...at(-23, 39))
      .lineTo(...at(23, 39))
      .quadraticCurveTo(...at(29, 18), ...at(4, 0))
      .lineTo(...at(-4, 0))
      .fill({ color: c.deep, alpha: 0.7 * a })
      .stroke({ color: c.core, width: 2.2, alpha: a })
    const h = side < 0 ? 32 * (1 - easeIn(t)) : 13 * (1 - split)
    b.polygon(
      side < 0
        ? [at(0, 0), at(-h * 0.68, h), at(h * 0.68, h)]
        : [at(-21, 37), at(0, 37 - h), at(21, 37)],
    ).fill({ color: gold.glow, alpha: a })
    b.line([at(-30, 42), at(30, 42)])
      .stroke({ color: gold.deep, width: 9, alpha: a })
      .stroke({ color: gold.glow, width: 5, alpha: a })
    glint(b, c, ...at(-22, 32), 36, a, angle)
  }
  for (let i = 0; i < 32; i++) {
    const u = (i / 32 + t * 1.5) % 1
    const x = Math.sin(i * 17) * u * 56 * split - 24 * split
    const py = y + u * (33 + split * 71) - 9 * split
    b.circle(x, py, 1.7)
  }
  b.fill({ color: gold.core, alpha: a })
  sparks(b, gold, [0, y], (t - 0.35) * 1.7, 1.07, 41, Math.PI / 2, 2.8, 20)
}
