import { glint, mist, shockwave } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, type Point } from "./brush"
import { light, ribbon, sparks } from "./light"
import { shield } from "./motifs"
import type { SupportPainter } from "./support"

// 鎖定先掃描再定住，光束從怪物的出手點連到目標，四個角同時扣合。
export const lock: SupportPainter = (
  b,
  { from, tall, wide, progress: t, strength: a },
  c,
  colors,
) => {
  const red = colors.element("fury")
  const u = easeOut(t * 1.72)
  const y = mix(-tall, -tall * 0.59, u)
  const half = wide * (1.16 - 0.59 * u)
  const h = tall * (0.55 - 0.32 * u)
  const x = 38 * Math.sin(u * 2 * Math.PI) * (1 - u)
  const sweep = y + h * Math.sin(4 * Math.PI * u)
  b.line([from, [x, sweep]])
    .stroke({ color: red.deep, width: 4, alpha: a * 0.6 })
    .stroke({ color: red.glow, width: 1.9, alpha: a })
  light(b, red, x, sweep, half * 3, 11, a)
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      b.moveTo(x + sx * (half - 16), y + sy * h)
        .lineTo(x + sx * half, y + sy * h)
        .lineTo(x + sx * half, y + sy * (h - 17))
    }
  b.stroke({ color: red.deep, width: 7, alpha: a })
    .stroke({ color: red.glow, width: 4, alpha: a })
    .stroke({ color: c.core, width: 1.5, alpha: a })
  glint(b, red, x, sweep, 46 + 12 * Math.sin(29 * t), a, 0)
  b.circle(x, sweep, 5 + 12 * (1 - u)).stroke({ color: red.deep, width: 2, alpha: a })
}

// 破陣計揮下令旗，三面盾依序脫離防線。
export const breach: SupportPainter = (b, { from, tall, progress: t, strength: a }, c, colors) => {
  const gold = colors.element("star")
  const metal = colors.element("smoke")
  const swing = easeOut(t * 2.1)
  const tilt = -0.42 + 1.07 * swing
  const at = (x: number, h: number): Point => [
    from[0] + 32 + x * Math.cos(tilt) - h * Math.sin(tilt),
    from[1] + x * Math.sin(tilt) + h * Math.cos(tilt),
  ]
  b.line([at(0, 25), at(0, -89)])
    .stroke({ color: gold.deep, width: 5, alpha: a })
    .stroke({ color: gold.core, width: 2, alpha: a })
  b.polygon([
    at(0, -83),
    at(29, -86 + 9 * Math.sin(t * 10)),
    at(60, -77),
    at(41, -58),
    at(57, -36),
    at(21, -47),
    at(0, -44),
  ])
    .fill({ color: c.deep, alpha: a })
    .stroke({ color: gold.glow, width: 2, alpha: a })
  b.polygon([at(7, -63), at(18, -69), at(27, -62), at(16, -52)]).fill({
    color: gold.glow,
    alpha: a,
  })
  glint(b, gold, ...at(0, -88), 41, a, tilt)
  for (let i = -1; i <= 1; i++) {
    const hit = clamp((t - 0.26 - 0.105 * (i + 1)) * 2.14)
    const x = i * (38 + 40 * easeOut(hit))
    const y = -tall * 0.52 - 49 * Math.sin(hit * Math.PI) + hit * 68
    const opacity = a * (1 - easeIn(hit))
    b.stamp(shield(metal), x, y, 50, 66, opacity, i * hit * 1.6 + hit * 0.72)
    if (hit > 0) {
      const cut = 1 - easeIn(hit * 1.85)
      ribbon(
        b,
        c,
        [i * 38 - 21, -tall * 0.52 + 37],
        [i * 38, -tall * 0.52],
        [i * 38 + 25, -tall * 0.52 - 44],
        12,
        cut * a,
      )
      sparks(b, gold, [i * 38, -tall * 0.52], hit, 0.82, i + 7, -1.47, 2.7, 12)
    }
  }
}

// 弱化把兵刃折斷，兩截以斷口為軸向兩側翻開。
export const weaken: SupportPainter = (b, { progress: t, strength: a, tall }, c, colors) => {
  const steel = colors.element("ice")
  const split = easeOut((t - 0.29) * 2.2)
  const y = -tall * 0.53
  mist(b, c, 0, y, 135, 122, a, t)
  for (const s of [-1, 1]) {
    const angle = 0.77 - split * s * 1.25
    const at = (x: number, h: number): Point => [
      s * split * 27 + x * Math.cos(angle) - h * Math.sin(angle),
      y + 39 * easeIn(t) + x * Math.sin(angle) + h * Math.cos(angle),
    ]
    const outline = { color: c.deep, width: 3, alpha: a }
    if (s === 1) {
      b.polygon([
        at(-11, 4),
        at(-11, -36),
        at(0, -61),
        at(11, -36),
        at(11, -5),
        at(2, -1),
        at(-3, -8),
      ])
        .fill({ color: steel.core, alpha: a })
        .stroke(outline)
      b.polygon([at(0, -59), at(8, -35), at(8, -6), at(1, -3)]).fill({ color: c.glow, alpha: a })
    } else {
      b.polygon([at(-11, 4), at(-3, -8), at(2, -1), at(11, -5), at(11, 29), at(-11, 29)])
        .fill({ color: steel.glow, alpha: a })
        .stroke(outline)
      b.line([at(0, 27), at(0, 51)]).stroke({ color: c.deep, width: 10, alpha: a })
      b.line([at(-22, 24), at(0, 31), at(22, 24)])
        .stroke({ color: c.deep, width: 11, alpha: a })
        .stroke({ color: c.glow, width: 5, alpha: a })
    }
    glint(b, c, ...at(0, 0), 43, a, t)
  }
  sparks(b, steel, [0, y], (t - 0.29) * 1.5, 0.9, 23, 0, Math.PI * 2, 18)
}

// 重壓從肩線落下，兩旁鐵柱插地後才鎖住橫梁。
export const suppress: SupportPainter = (
  b,
  { wide, tall, progress: t, strength: a },
  c,
  colors,
) => {
  const steel = colors.element("smoke")
  const drop = easeIn(t * 2.36)
  const y = -tall * (1.28 - 0.94 * drop) + Math.sin(t * 39) * drop * (1 - t) * 5
  const w = wide * 0.83
  for (const s of [-1, 1]) {
    const x = s * w
    const pin = -tall * 0.72 * (1 - easeIn(t * 3.6))
    b.polygon([
      [x - 6, pin - 80],
      [x + 6, pin - 80],
      [x + 6, pin - 9],
      [x, pin + 4],
      [x - 6, pin - 9],
    ])
      .fill({ color: steel.deep, alpha: a })
      .stroke({ color: steel.glow, width: 2, alpha: a })
    mist(b, c, x, pin, 61, 64, drop * a, t * s)
  }
  b.line([
    [-w - 11, y],
    [w + 11, y],
  ])
    .stroke({ color: c.deep, width: 21, alpha: a })
    .stroke({ color: c.glow, width: 15, alpha: a })
  for (const x of [-w, 0, w]) {
    b.line([
      [x - 12, y - 36],
      [x, y - 24],
      [x + 12, y - 36],
    ])
      .stroke({ color: c.deep, width: 10, alpha: a })
      .stroke({ color: c.glow, width: 5, alpha: a })
    b.circle(x, y, 4.5)
      .fill({ color: steel.deep, alpha: a })
      .stroke({ color: steel.core, width: 1.4, alpha: a })
  }
  light(b, c, 0, y + 10, 150, 20, a)
  shockwave(b, c, [0, -3], 86, 18, (t - 0.4) * 2, 44, a)
}

// 三支矛由不同角度交錯突入，撞擊處迸出電芒。
export const phalanx: SupportPainter = (b, { progress: t, strength: a, tall }, c, colors) => {
  const gold = colors.element("star")
  const h = -tall * 0.53
  for (let i = -1; i <= 1; i++) {
    const u = clamp((t - 0.1 * (i + 1)) * 2.15)
    const drive = easeOut(u * 1.6)
    const angle = i * 0.58
    const at = (r: number, d: number): Point => [
      r * Math.cos(angle) - d * Math.sin(angle) - 82 + drive * 102,
      h + r * Math.sin(angle) + d * Math.cos(angle) + i * 10,
    ]
    const alpha = a * (1 - easeIn(u))
    b.line([at(-114, 0), at(-13, 0)])
      .stroke({ color: gold.deep, width: 6, alpha })
      .stroke({ color: gold.glow, width: 2, alpha })
    b.polygon([at(-42, 0), at(-25, -9), at(8, 0), at(-25, 9)])
      .fill({ color: gold.glow, alpha })
      .stroke({ color: gold.deep, width: 2, alpha })
    b.polygon([at(-41, 0), at(-25, -8), at(6, 0)]).fill({ color: gold.core, alpha })
    glint(b, c, ...at(8, 0), 52, alpha, angle)
    sparks(b, c, [0, h], (u - 0.2) * 1.3, 0.9, 21 + i, -0.6, 3.2, 11)
  }
}

// 明王的金刃斬裂大盾，左右兩半從裂痕向外崩落。
export const judgment: SupportPainter = (b, { progress: t, strength: a, tall }, gold, colors) => {
  const c = colors.element("fury")
  const y = -tall * 0.58
  const fall = easeIn(t * 3.25)
  const split = easeOut((t - 0.31) * 2.12)
  for (const s of [-1, 1]) {
    const at = (x: number, h: number): Point => [
      s * (x + 32 * split - h * split * 0.53),
      y + h + 46 * easeIn(split) + x * split * 0.35,
    ]
    b.moveTo(...at(0, -48))
      .lineTo(...at(43, -32))
      .quadraticCurveTo(...at(45, 20), ...at(0, 51))
      .lineTo(...at(6, 13))
      .lineTo(...at(-s * 6, 7))
      .lineTo(...at(s * 8, -6))
      .lineTo(...at(-s * 3, -9))
      .lineTo(...at(0, -48))
      .fill({ color: c.deep, alpha: a })
      .stroke({ color: gold.glow, width: 4, alpha: a })
    b.polygon([at(11, -31), at(34, -23), at(28, 6), at(14, 19)]).fill({ color: c.glow, alpha: a })
  }
  const tip = y - 108 + fall * 134
  light(b, gold, 0, tip, 93, 70, a)
  ribbon(b, gold, [0, tip - 144], [0, tip - 66], [0, tip + 26], 29, a * (1 - easeIn(split)))
  glint(b, gold, 0, tip, 129, a, 0)
  sparks(b, gold, [0, y], (t - 0.25) * 1.38, 1.3, 692, 0, Math.PI * 2, 27)
}
