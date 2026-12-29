import { HeroStandingX, MonsterStandingX } from "../../game/battleSprites"
import { AdventureActionMilliseconds, StrikeImpactDelayMilliseconds } from "../../motion/timings"
import { glint, mist, shockwave } from "./atmosphere"
import { Brush, clamp, easeIn, easeOut, mix, seeded, type Point } from "./brush"
import type { EffectColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import type { StrikeFrame } from "./physical"
import { makeStamp, type Stamp } from "./stamps"
import type { EffectLayerName } from "./support"

// 黑日的輪廓在掌後延續，瞳孔隨每次握緊收縮。
const eye = (
  b: Brush,
  c: EffectColors,
  x: number,
  y: number,
  r: number,
  open: number,
  a: number,
  phase: number,
) => {
  const gold = c.element("star"),
    dark = c.element("dark")
  const ink = c.part("obsidian")
  light(b, dark, x, y, r * 5, r * 5, a)
  // 同色的日芒合併填色，避免連打期間每幀重複切換畫筆。
  for (const major of [true, false]) {
    for (let i = 0; i < 24; i++) {
      if ((i % 3 === 0) !== major) continue
      const t = (i * Math.PI) / 12 + phase * 0.23
      const at = (d: number, s = 0): Point => [
        x + Math.cos(t + s) * r * d,
        y + Math.sin(t + s) * r * d,
      ]
      const len = major ? 1.52 : 1.08 + 0.09 * Math.sin(i * 4 + phase * 3)
      b.polygon([at(0.86, -0.076), at(len), at(0.86, 0.076)])
    }
    b.fill({ color: major ? gold.glow : dark.glow, alpha: a })
  }
  b.circle(x, y, r).fill({ color: ink, alpha: a }).stroke({ color: gold.glow, width: 2, alpha: a })
  b.circle(x, y, r * 0.89).stroke({ color: dark.glow, width: 1, alpha: a * 0.8 })
  const h = open * r
  b.moveTo(x - r, y)
    .quadraticCurveTo(x, y - h, x + r, y)
    .quadraticCurveTo(x, y + h, x - r, y)
    .fill({ color: gold.glow, alpha: a })
    .stroke({ color: gold.core, width: 1.4, alpha: a })
  b.ellipse(x, y, r * 0.34, h * 0.48).fill({ color: ink, alpha: a })
  light(b, gold, x, y, r * 3, 7, a)
  b.polygon([
    [x, y - h * 0.4],
    [x + r * 0.09, y],
    [x, y + h * 0.4],
    [x - r * 0.09, y],
  ]).fill({ color: gold.core, alpha: a })
}

// 施放時在兩者之間撕開夜空，日蝕向受術的一側移動。
export const eclipse = (b: Brush, c: EffectColors, t: number, facing: number) => {
  if (t <= 0 || t >= 1) return
  const dark = c.element("dark"),
    gold = c.element("star")
  const a = easeOut(t * 5)
  const x = facing * (MonsterStandingX - HeroStandingX) * mix(0.475, 1, easeIn(t)),
    y = -211
  const radius = (24 + 32 * Math.sin(t * Math.PI)) * easeOut(t * 4)
  for (let i = 0; i < 11; i++) {
    const u = (t + i / 11) % 1
    mist(
      b,
      dark,
      x + Math.cos(i * 17) * 146 * u,
      y + Math.sin(i * 19) * 75 * u,
      148,
      106,
      a * (1 - u),
      i + t,
    )
  }
  for (let i = 0; i < 22; i++) {
    const u = (t * 1.3 + i / 22) % 1
    const angle = i * 2.4 + t * 0.5
    const point = (s: number): Point => [
      x + Math.cos(angle + s * 0.3) * s * 202,
      y + Math.sin(angle + s * 0.3) * s * 150,
    ]
    ribbon(
      b,
      i % 2 ? dark : gold,
      point(u),
      point(u + 0.11),
      point(u + 0.23),
      2 + u * 3,
      a * Math.sin(Math.PI * u),
    )
  }
  eye(b, c, x, y, radius, easeOut((t - 0.18) * 3.1), a, t)
  glint(b, gold, x, y, 235, a * (1 - easeOut(Math.abs(t - 0.51) * 3)), Math.PI / 2)
  const wake = easeIn((t - 0.4) * 1.67)
  light(b, dark, x, 0, 255 * wake, 42, wake)
}

// 只快取指節的切面和金邊。關節位置、彎曲角度及指尖掠過的弧線逐幀計算。
const stones = new WeakMap<EffectColors, readonly Stamp[]>()
const armor = (c: EffectColors) => {
  const cached = stones.get(c)
  if (cached) return cached
  const ink = c.part("obsidian"),
    dark = c.element("dark"),
    gold = c.element("star")
  const parts = [false, true].map((tip) =>
    makeStamp(128, (ctx) => {
      const b = new Brush(ctx)
      const top: Point = tip ? [62, -13] : [55, 0]
      b.polygon([
        [-62, 0],
        [-48, -49],
        [4, -56],
        [47, tip ? -23 : -41],
        top,
        [37, tip ? 22 : 44],
        [-26, 55],
        [-54, 40],
      ])
        .fill({ color: ink })
        .stroke({ color: ink, width: 5 })
        .stroke({ color: gold.glow, width: 2.8 })
      b.polygon([
        [-53, -17],
        [-45, -44],
        [3, -52],
        [41, tip ? -22 : -36],
        top,
        [10, -9],
        [-27, 9],
      ]).fill({ color: c.part("amethyst") })
      b.polygon([
        [-46, -42],
        [3, -51],
        [41, tip ? -21 : -36],
        [-9, -34],
      ]).fill({ color: dark.glow })
      b.polygon([
        [-48, 26],
        [-30, 46],
        [31, tip ? 21 : 38],
        [-9, 16],
      ]).fill({ color: dark.deep })
      b.line([
        [-33, -42],
        [-17, -14],
        [-25, 8],
        [-4, 30],
      ]).stroke({ color: c.part("rupture"), width: 4 })
      b.line([
        [18, -42],
        [43, -9],
        [20, tip ? 21 : 39],
      ]).stroke({ color: gold.glow, width: 4 })
      if (tip) b.polygon([[-9, -9], [11, -25], top, [6, 3]]).fill({ color: gold.core })
    }),
  )
  stones.set(c, parts)
  return parts
}

const finger = (b: Brush, c: EffectColors, joints: Point[], width: number, a: number) => {
  const parts = armor(c)
  const gold = c.element("star")
  b.line(joints)
    .stroke({ color: c.part("obsidian"), width: width * 0.69, alpha: a })
    .stroke({ color: gold.glow, width: width * 0.46, alpha: a })
  for (let i = 1; i < joints.length; i++) {
    const [x, y] = joints[i - 1],
      [tx, ty] = joints[i]
    const claw = i === joints.length - 1
    b.stamp(
      parts[claw ? 1 : 0],
      (x + tx) / 2,
      (y + ty) / 2,
      Math.hypot(tx - x, ty - y) + 10,
      width * (1.21 - i * 0.11),
      a,
      Math.atan2(ty - y, tx - x),
    )
    if (claw) glint(b, gold, tx, ty, 24, a * 0.78, i)
  }
}

const palm = (
  b: Brush,
  c: EffectColors,
  layer: EffectLayerName,
  lift: number,
  close: number,
  a: number,
  phase: number,
) => {
  const dark = c.element("dark"),
    gold = c.element("star"),
    ink = c.part("obsidian")
  const base = 118 * (1 - lift) + 6 * close
  if (layer === "back") {
    mist(b, dark, 0, -75, 280, 273, a, phase)
    b.polygon([
      [-43, base - 3],
      [-72, base - 73],
      [-29, base - 112],
      [78, base - 96],
      [68, base - 31],
      [31, base - 3],
    ])
      .fill({ color: ink, alpha: a })
      .stroke({ color: gold.glow, width: 2, alpha: a })
    light(b, dark, 0, base - 70, 194, 161, a)
    for (let i = -3; i <= 3; i++) {
      const x = 22 * i
      b.line([
        [x, base - 84],
        [x * 0.4, base - 37],
        [x * 0.54, base],
      ]).stroke({ color: dark.glow, width: 1.7, alpha: a * 0.7 })
    }
  }
  // 四指從掌後展開，指根留在背層，末兩節越過角色正面。拇指從另一側扣住食指。
  for (let i = 0; i < 4; i++) {
    const u = clamp(close * 1.24 - i * 0.071)
    const lean = i - 1.5
    const height = 1 - 0.115 * lean * lean
    const root: Point = [-23 + 30 * i, base - 69 + lean * lean * 6]
    const knuckle: Point = [mix(-42 + 40 * i, -31 + 27 * i, u), base - 80 - height * (46 + 19 * u)]
    if (layer === "back") {
      finger(b, c, [root, knuckle], 43, a)
      continue
    }
    const mid: Point = [
      mix(-45 + 40 * i, -36 + 26 * i, u) - 9 * Math.sin(u * Math.PI),
      knuckle[1] + mix(-34 * height, 41 * height, u),
    ]
    const curl = easeOut(u)
    const tip: Point = [
      mix(-31 + 35 * i, -29 + 21 * i, curl),
      mid[1] + mix(-22 * height, 37 * height, curl),
    ]
    finger(b, c, [knuckle, mid, tip], 35, a)
    if (u > 0 && u < 1)
      ribbon(
        b,
        gold,
        [knuckle[0], knuckle[1] - 35],
        [mid[0] + 9, mid[1] - 31],
        tip,
        6,
        a * Math.sin(u * Math.PI),
      )
  }
  if (layer === "back") return
  const thumb: Point[] = [
    [-20, base - 24],
    [-66, base - 50],
    [-88 + 30 * close, base - 98 + 36 * close],
    [-75 + 96 * close, base - 138 + 84 * close],
  ]
  finger(b, c, thumb, 46, a)
  b.ellipse(0, -1, 96, 12)
    .fill({ color: ink, alpha: a * 0.73 })
    .stroke({ color: gold.glow, width: 1.7, alpha: 0.81 * a })
  light(b, dark, 0, 0, 246, 44, a)
  for (let i = 0; i < 8; i++) {
    const u = (i / 8 + phase * 0.48) % 1
    mist(b, dark, Math.cos(i * 13) * 77, -u * 37, 85, 53, a * (1 - u), u * 3)
  }
}

// 終握從指縫迸出放射狀裂痕，殘片沿各自方向翻飛。
const rupture = (b: Brush, c: EffectColors, y: number, t: number) => {
  const gold = c.element("star"),
    ink = c.part("obsidian")
  const random = seeded(417)
  const burst = easeOut(t * 2.5)
  const fade = 1 - easeIn(t)
  const branches: Point[][] = []
  const fissures: Point[][] = []
  const shards: Point[][] = []
  for (let i = 0; i < 12; i++) {
    const theta = (i * Math.PI) / 6 + random() * 0.32
    const reach = 118 + random() * 159
    const dx = Math.cos(theta),
      dy = Math.sin(theta)
    const at = (r: number, d: number): Point => [dx * r - dy * d, y + dy * r + dx * d]
    const center: Point[] = []
    for (let j = 0; j <= 8; j++) {
      const r = (j * reach * burst) / 8
      const offset = j ? (random() - 0.5) * 22 : 0
      center.push(at(r, offset))
      if (j === 4 || j === 6) {
        const d = j === 4 ? 1 : -1
        branches.push([
          at(r, offset),
          at(r + 16, offset + d * 24 * burst),
          at(r + 28, offset + d * 19 * burst),
          at(r + 55, offset + d * 33 * burst),
        ])
      }
    }
    const edge = center.map(([x, h], j): Point => [
      x - dy * (8 - j) * fade,
      h + dx * (8 - j) * fade,
    ])
    b.polygon([...center, ...edge.reverse()])
    fissures.push(center)
    const r = reach * easeOut(t),
      tilt = 18 * Math.cos(t * 7 + i)
    shards.push([at(r - 13, 0), at(r, tilt), at(r + 16, tilt / 2), at(r + 4, -4)])
  }
  b.fill({ color: ink, alpha: fade })
  for (const branch of branches) b.line(branch)
  b.stroke({ color: ink, width: 4, alpha: fade }).stroke({
    color: gold.glow,
    width: 1.3,
    alpha: fade,
  })
  for (const line of fissures) b.line(line)
  b.stroke({ color: c.part("rupture"), width: 4 * fade, alpha: fade }).stroke({
    color: gold.core,
    width: 1.9 * fade,
    alpha: fade,
  })
  for (const shard of shards) b.polygon(shard)
  b.fill({ color: ink, alpha: fade }).stroke({ color: gold.glow, width: 1.5, alpha: fade })
  shockwave(b, gold, [0, y], 279, 210, t * 1.7, 23)
  light(b, gold, 0, y, 101 + 396 * burst, 18 * (1 - t), 1 - t)
  glint(b, gold, 0, y, 260, 1 - easeIn(t * 1.6), 0.42)
}

export const grasp = (
  b: Brush,
  c: EffectColors,
  frame: StrikeFrame,
  strike: number,
  layer: EffectLayerName,
) => {
  const { elapsed, impact, body } = frame
  const y = body - 28
  const since = elapsed - StrikeImpactDelayMilliseconds
  const last = strike === 2
  const gold = c.element("star"),
    dark = c.element("dark")
  // 連打平分一個動作，讓前一握鬆手，下一握才接管同一隻手。每下的命中光仍各自計時。
  const beat = AdventureActionMilliseconds / 3
  const lead = strike === 0 ? StrikeImpactDelayMilliseconds : beat * 0.54
  const release = beat * 0.46
  const t = clamp(1 + since / lead)
  const power = last ? 1.55 : 0.9 + strike * 0.26
  const phase = 1 + (strike + elapsed / beat) * 0.69
  if (since >= -lead && (last || since < release)) {
    const lift = strike === 0 ? easeOut(t * 2.36) : 1
    const hold = last ? 1 : 1 - easeIn((since / release - 0.29) * 1.41)
    const close = easeIn(strike === 0 ? (t - 0.53) * 2.13 : t) * hold * (0.91 + 0.045 * strike)
    const fade = last ? 1 - easeIn((impact ?? since / beat) * 2.13) : 1
    const a = lift * fade
    if (layer === "back") {
      eye(b, c, 0, -211, 24 + 8 * lift, 1 - close * 0.88, fade, phase)
      if (last && impact !== null) light(b, gold, 0, -90, 410, 378, 1 - easeOut(impact * 1.47))
      light(b, dark, 0, -80, 236, 300, a)
    }
    if (a > 0) palm(b, c, layer, lift, close, a, phase)
    if (layer === "front" && a > 0) {
      const flare = close * a
      light(b, gold, 0, y, 115, 91, flare * 0.8)
      for (let i = -1; i <= 1; i++)
        ribbon(b, gold, [i * 19, -167], [i * 22, -121], [i * 16, y], 6, flare * 0.92)
    }
  }
  if (layer === "back" || impact === null) return
  const q = impact
  if (last) rupture(b, c, y, q)
  else {
    glint(b, gold, 0, y, power * 149, 1 - easeOut(q * 2), strike * 1.1 + 0.58)
    light(b, dark, 0, y, 233, 32, 1 - easeIn(q * 1.52))
  }
  shockwave(b, gold, [0, -2], 142 * power, 25 * power, q * 1.27, 19 + strike)
  sparks(b, gold, [0, y], q, power, 214 + strike, 0, Math.PI * 2, last ? 46 : 20)
  sparks(b, dark, [0, -2], q, power, 148 + strike, -Math.PI / 2, 3.4, 19)
}
