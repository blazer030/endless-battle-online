import { glint, mist, shockwave } from "./atmosphere"
import { Brush, clamp, easeIn, easeOut, mix, seeded, type Point } from "./brush"
import type { EffectColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import type { MagicFrame } from "./magic"
import { makeStamp, sealFor, type Stamp } from "./stamps"

// 暗色岩殼包住熔岩。稜面和裂隙只生成一次，岩體翻轉時沿用同一張圖。
const rocks = new WeakMap<EffectColors, Stamp>()
const meteorite = (colors: EffectColors) => {
  const saved = rocks.get(colors)
  if (saved) return saved
  const rock = makeStamp(160, (ctx) => {
    const fire = colors.element("fire")
    const gold = colors.element("star")
    const basalt = colors.part("bomb")
    const ember = colors.element("fury").deep
    const b = new Brush(ctx)
    const random = seeded(617)
    const rim: Point[] = []
    const mantle: Point[] = []
    for (let i = 0; i < 15; i++) {
      const a = (i * Math.PI * 2) / 15
      const r = 53 + random() * 21
      rim.push([Math.cos(a) * r, Math.sin(a) * r])
      const s = 29 + random() * 18
      mantle.push([Math.cos(a + 0.12) * s - 5, Math.sin(a + 0.12) * s - 6])
    }
    b.polygon(rim).fill({ color: basalt }).stroke({ color: fire.glow, width: 7 })
    for (let i = 0; i < rim.length; i++) {
      const next = (i + 1) % rim.length
      const a = rim[i],
        d = rim[next],
        u = mantle[i],
        v = mantle[next]
      b.polygon([a, d, u]).fill({ color: i % 3 ? ember : fire.deep, alpha: 0.32 + random() * 0.63 })
      b.polygon([u, v, d]).fill({
        color: i % 2 ? colors.element("smoke").deep : ember,
        alpha: random() * 0.6,
      })
      b.polygon([u, v, [-8, 2]]).fill({
        color: i % 3 ? ember : colors.part("dust"),
        alpha: random() * 0.34,
      })
      if (i % 3 !== 1) {
        const seam: Point = [mix(a[0], u[0], 0.7) + random() * 9, mix(a[1], u[1], 0.7)]
        const end: Point = i % 2 ? v : [u[0] * 0.66, u[1] * 0.4]
        b.line([a, seam, u, end])
          .stroke({ color: fire.deep, width: 6, alpha: 0.85 })
          .stroke({ color: fire.glow, width: 2.8 })
          .stroke({ color: gold.core, width: 0.85 })
        b.polygon([a, [seam[0] - 4, seam[1] + 4], u, [seam[0] + 4, seam[1] - 4]]).fill({
          color: fire.glow,
          alpha: 0.83,
        })
      }
    }
    b.line([rim[8], mantle[8], [-16, -4], [0, -9], [4, 8], mantle[2], rim[2]])
      .stroke({ color: fire.deep, width: 9 })
      .stroke({ color: fire.glow, width: 5 })
      .stroke({ color: gold.core, width: 2.3 })
    for (let i = 0; i < 46; i++) {
      const a = random() * Math.PI * 2,
        r = 10 + random() * 44
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r
      b.polygon([
        [x, y],
        [x + random() * 9, y - 4],
        [x + random() * 6, y + random() * 9],
      ]).fill({ color: i % 6 ? basalt : fire.glow, alpha: 0.68 })
    }
  })
  rocks.set(colors, rock)
  return rock
}

// 撞擊剝落的斷面較暗，只有受熱的一邊發亮。
const fragments = new WeakMap<EffectColors, Stamp>()
const shard = (colors: EffectColors) => {
  const cached = fragments.get(colors)
  if (cached) return cached
  const chip = makeStamp(48, (ctx) => {
    const b = new Brush(ctx)
    const c = colors.element("fire")
    b.polygon([
      [-22, 1],
      [-6, -17],
      [15, -14],
      [22, 0],
      [7, 15],
      [-12, 12],
    ])
      .fill({ color: colors.part("bomb") })
      .stroke({ color: c.deep, width: 2 })
    b.polygon([
      [-22, 1],
      [-6, -17],
      [15, -14],
      [8, -6],
      [-6, -4],
    ]).fill({ color: colors.element("fury").deep })
    b.polygon([
      [8, -6],
      [15, -14],
      [22, 0],
      [7, 15],
    ]).fill({ color: colors.element("smoke").deep })
    b.polygon([
      [-22, 1],
      [-12, 12],
      [7, 15],
      [-10, 6],
    ]).fill({ color: c.glow })
  })
  fragments.set(colors, chip)
  return chip
}

// 施放只召來星辰。實戰會隔回合才出現攻擊事件，墜落不依賴施法者或之前的畫面。
export const summonMeteor = (
  brush: Brush,
  colors: EffectColors,
  tall: number,
  t: number,
  side: number,
) => {
  const gold = colors.element("star")
  const fire = colors.element("fire")
  const a = easeOut(t * 4) * (1 - easeIn((t - 0.72) / 0.28))
  if (a <= 0) return
  const open = easeOut(t * 2.3)
  const x = side * 98
  const y = -tall * 0.88 - 24 - 57 * open
  light(brush, fire, 0, -4, 186, 36, a)
  brush.stamp(sealFor(gold), 0, -3, 134 * open, 37 * open, a)
  const r = 60 * open
  light(brush, fire, x, y, r * 3.8, r * 2.1, a)
  brush
    .ellipse(x, y, r * 0.84, r * 0.33)
    .fill({ color: colors.element("fury").deep, alpha: a * 0.92 })
    .stroke({ color: gold.core, width: 2, alpha: a })
  brush.stamp(sealFor(gold), x, y, 2.2 * r, 0.9 * r, a)
  for (let i = 0; i < 8; i++) {
    const u = (i / 8 + t * 0.8) % 1
    const angle = i * 2.4 + t * 5
    const dx = Math.cos(angle) * r * (1 - u)
    const point: Point = [x + dx, y + (1 - u) * (tall * 0.77 + Math.sin(angle) * 28)]
    const alpha = Math.sin(u * Math.PI) * a
    light(brush, fire, ...point, 18, 52, alpha, dx * 0.01)
    const size = 7 + 4 * (i % 3)
    brush.stamp(shard(colors), ...point, size, size, alpha, angle)
  }
  glint(brush, gold, x, y, 88 * open, a, t * 0.92)
  light(brush, gold, x, y, 32, 160, a * open)
  light(brush, fire, x, y, 186, 16, a)
}

// 以飛行方向為軸，尾焰沿後方拖長，火星和剝落的岩屑在兩側分流。
const descent = (brush: Brush, colors: EffectColors, { body, sky, travel, impact }: MagicFrame) => {
  const t = travel ?? 1
  const age = impact ?? 0
  const fade = 1 - easeIn(age * 3.3)
  if (fade <= 0) return
  const fire = colors.element("fire"),
    gold = colors.element("star")
  const progress = t * (0.59 + t * 0.41)
  const y0 = sky - 13
  const x0 = -Math.min(163, (body - y0) * 0.66)
  const x = x0 * (1 - progress)
  const y = mix(y0, body, progress) - body * easeOut(age * 4.1)
  const angle = Math.atan2(body - y0, -x0)
  const dx = Math.cos(angle),
    dy = Math.sin(angle)
  const at = (back: number, side: number): Point => [
    x - back * dx - side * dy,
    y - back * dy + side * dx,
  ]
  const r = (19 + 22 * t) * (1 - 0.38 * easeOut(age * 4))
  const a = fade * easeOut(t * 5)
  const length = (101 + 126 * t) * fade
  const time = t + age * 1.4
  const rock = shard(colors)
  light(brush, fire, ...at(length * 0.32, 0), length * 2.1, r * 4.7, a, angle)
  for (let i = 0; i < 14; i++) {
    const u = (i / 14 + time * 1.62) % 1
    const offset = (i % 2 ? 1 : -1) * (0.58 + Math.sin(i * 17 + u * 3) * 0.4)
    const p = at(length * u, r * offset)
    const diameter = r * (2.7 - u * 1.45)
    mist(
      brush,
      i % 3 ? fire : colors.element("fury"),
      ...p,
      diameter * 1.64,
      diameter,
      a * (1 - u * u),
      angle + u * offset,
    )
  }
  for (let i = -4; i <= 4; i++) {
    const side = i * r * 0.23
    const wave = Math.sin(time * 19 + i * 4)
    const tail = length * (0.89 + wave * 0.16 - Math.abs(i) * 0.078)
    ribbon(
      brush,
      i % 2 ? fire : gold,
      at(0, side),
      at(tail * 0.49, side + wave * 24),
      at(tail, side * 0.68 + wave * 19),
      i % 2 ? 4 : 12,
      a * 0.81,
    )
  }
  // 脫離岩面的熱流沿著彈道捲起，逐漸冷卻成暗紅色煙團。
  for (let i = 0; i < 11; i++) {
    const u = (i / 11 + time * 1.9) % 1
    const swirl = Math.sin(7 * i + 9 * u)
    const pos = at(length * u, r * (0.88 * swirl + 0.3 * Math.sin(31 * i)))
    const w = r * (1 - u * 0.65)
    mist(
      brush,
      i % 2 ? gold : fire,
      ...pos,
      w * 2.54,
      w * 1.54,
      a * (1 - u * u),
      angle + swirl * 0.4,
    )
  }
  for (let i = 0; i < 16; i++) {
    const u = (i / 16 + time * 0.81) % 1
    const side = (i % 2 ? 1 : -1) * r * (0.77 + u * 0.85 + Math.sin(i * 3) * 0.25)
    const back = length * u
    const pos = at(back, side)
    const alpha = a * (1 - u)
    light(brush, gold, ...pos, 32 + u * 44, 4, alpha, angle)
    if (i % 3 === 0) {
      const w = 15 - u * 8
      brush.stamp(rock, ...pos, w, w * 0.74, alpha, i + time * 3)
    }
  }
  // 前緣的白熱弧保持朝下，只有裡面的岩殼在翻滾。
  const solid = a * (1 - easeIn(age * 5))
  light(brush, fire, x, y, r * 4.8, r * 4.8, solid)
  brush.stamp(meteorite(colors), x, y, r * 2.15, r * 2.15, solid, 0.7 + time * 2.1)
  for (const sign of [-1, 1]) {
    const edge = at(-r, 0)
    ribbon(brush, gold, edge, at(-r, sign * r * 1.37), at(r * 1.43, sign * r * 1.1), 7, solid)
  }
  light(brush, gold, ...at(-r * 0.87, 0), r * 2.7, r * 0.98, solid, angle - Math.PI / 2)
  light(brush, fire, 0, -3, 175, 32, a * progress)
}

// 裂隙先沿地面外擴，隕石碎塊帶著火尾拋起，再落回地面。
const crater = (brush: Brush, colors: EffectColors, age: number, strike: number) => {
  const fire = colors.element("fire")
  const gold = colors.element("star")
  const a = 1 - easeIn(age)
  const spread = easeOut(age * 3.4)
  const random = seeded(911 + strike)
  light(brush, fire, 0, -5, 243, 63, a)
  brush
    .ellipse(0, -2, spread * 63, spread * 11)
    .fill({ color: colors.part("crack"), alpha: a * 0.82 })
  for (let i = 0; i < 10; i++) {
    const theta = ((i + 0.32) * Math.PI) / 5
    const reach = (75 + random() * 55) * spread
    const dx = Math.cos(theta) * reach * 0.25
    const dy = Math.sin(theta) * reach * 0.051
    brush.moveTo(0, -2)
    for (let j = 1; j <= 4; j++)
      brush.lineTo(
        dx * j + (random() - 0.5) * 20 * spread,
        dy * j - 2 + (random() - 0.5) * 10 * spread,
      )
  }
  brush
    .stroke({ color: colors.part("crack"), width: 5, alpha: a })
    .stroke({ color: fire.glow, width: 3, alpha: a })
    .stroke({ color: gold.core, width: 1.4, alpha: a })
  shockwave(brush, fire, [0, -2], 142, 28, age * 1.28, strike, a)
  shockwave(brush, gold, [0, -2], 104, 18, (age - 0.08) * 1.42, strike + 3, a)
  const rock = shard(colors)
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1
    const u = clamp((age - random() * 0.08) * (1 + random() * 0.52))
    const h = 32 + random() * 98
    const reach = 39 + random() * 129
    const size = 7 + random() * 16
    if (u <= 0 || u >= 1) continue
    const at = (v: number): Point => [side * reach * v, -8 - 4 * v * (1 - v) * h]
    const pos = at(u)
    const alpha = (1 - easeIn(u)) * a
    const past = clamp(u - 0.21)
    ribbon(brush, fire, at(past), at((past + u) / 2), pos, size * 0.58, alpha)
    light(brush, fire, ...pos, size * 2.9, size * 2.8, alpha)
    brush.stamp(rock, ...pos, size, size * (0.55 + (i % 3) * 0.15), alpha, i + u * side * 6)
  }
}

export const meteor = (brush: Brush, colors: EffectColors, frame: MagicFrame, strike: number) => {
  const { impact: age, body } = frame
  if (age !== null) crater(brush, colors, age, strike)
  descent(brush, colors, frame)
  if (age === null) return
  const fire = colors.element("fire"),
    gold = colors.element("star")
  const power = 1 - easeIn(age)
  const flash = 1 - easeOut(age * 2.8)
  const open = easeOut(age * 3.4)
  for (let i = 0; i < 11; i++) {
    const fan = (i - 5) / 5
    const x = (fan * (94 + 18 * Math.sin(i * 21)) + Math.sin(i + 7 * age) * age * 21) * open
    const height = (146 + 45 * Math.sin(i * 23) - 73 * Math.abs(fan)) * open
    const y = -height * (1 - age * 0.72)
    const angle = fan + 0.43 * Math.sin(i + age * 11)
    const width = (87 - 41 * age) * open
    mist(brush, fire, x, y * 0.7, width, 1.47 * width, power, angle)
    mist(
      brush,
      colors.element("fury"),
      x * 0.91,
      y * 0.69,
      width * 0.79,
      width * 1.3,
      power * 0.78,
      angle * 1.6,
    )
    ribbon(
      brush,
      i % 2 ? gold : fire,
      [fan * 28, -3],
      [x * 0.43 + angle * 22, y * 0.46],
      [x, y],
      width * 0.19 * power,
      power * 0.87,
    )
    mist(
      brush,
      i % 2 ? fire : gold,
      x,
      y * 0.82,
      width * 0.63,
      width * 0.92,
      power * 0.9,
      angle + age * 2,
    )
  }
  sparks(brush, fire, [0, -8], age, 1.7, 48 + strike, -Math.PI / 2, Math.PI, 36)
  sparks(brush, gold, [0, -11], age, 1.2, 73 + strike, -1.59, 2.72, 18)
  light(brush, fire, 0, body * 0.56, 211, 167, power * 0.78)
  light(brush, gold, 0, -12, 311, 23, flash)
  glint(brush, gold, 0, body * 0.72, 193, flash, -0.23)
}
