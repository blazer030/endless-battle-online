import type { StrikeEffect } from "../../game/skillEffects"
import type { EffectSize, Trail } from "../../game/skillEffectTable"
import { easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { EffectColors } from "./colors"

export const sizeScale: Readonly<Record<EffectSize, number>> = { S: 0.8, M: 1, L: 1.4 }

// 畫法的座標：目標的腳底中線是 x 0、地面線是 y 0，出手的人在左邊；怪物出手時由外面左右鏡射。
// travel 是刀光或送法走到幾成，impact 是命中演到幾成；還沒開始或已經結束時是 null
export type StrikeFrame = {
  readonly source: { readonly x: number; readonly y: number }
  readonly body: number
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
  brush
    .line([back(length * 3.2), back(length)])
    .stroke({ width: 5 * size, color: fill, alpha: 0.45 })
  // 橘色的是砲彈，其他的是箭
  if (look.color === "amber" || (look.impact === "heavy" && look.color !== "white")) {
    brush.circle(x, y, 8 * size).fill({ color: colors.part("bomb") })
    brush.circle(x, y, 8 * size).stroke({ width: 2, color: fill })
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

const drawThrust = (
  brush: Brush,
  { look, strike }: PhysicalStrike,
  body: number,
  travel: number,
  alpha: number,
  { fill, edge }: Paint,
  colors: EffectColors,
) => {
  const size = sizeScale[look.size]
  const start = -96
  const y = body - 6 + ((strike % 3) - 1) * 8
  const tip = mix(start, 34 * size, easeOut(Math.min(1, travel * 2.5)))
  const width = 9 * size * (1 - travel * 0.6)
  const spear: Point[] = [
    [start, y - 1],
    [tip - 18, y - width],
    [tip, y],
    [tip - 18, y + width],
    [start, y + 1],
  ]
  brush.polygon(spear).fill({ color: fill, alpha: 0.88 * alpha })
  brush.polygon(spear).stroke({ width: 1.5, color: edge, alpha: 0.8 * alpha })
  brush
    .moveTo(start + 20, y)
    .lineTo(tip - 6, y)
    .stroke({ width: 2, color: colors.trail("white").fill, alpha })
}

// 拳印；撞擊是同一種、大一半、正中央
const drawFist = (
  brush: Brush,
  { look, strike, trail }: PhysicalStrike,
  body: number,
  travel: number,
  alpha: number,
  { fill, edge }: Paint,
) => {
  const random = seeded(strike * 7 + 5)
  const rams = trail === "ram"
  const big = rams ? 1.5 : 1
  const x = -14 + (random() - 0.5) * (rams ? 0 : 22)
  const y = body - 8 + (random() - 0.5) * (rams ? 0 : 26)
  const radius = (14 + 10 * easeOut(travel)) * sizeScale[look.size] * 1.4 * big
  const burst = Array.from({ length: 14 }, (_, index): Point => {
    const angle = (index / 14) * Math.PI * 2
    const distance = index % 2 === 1 ? radius * 0.5 : radius * (0.8 + random() * 0.4)
    return [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance]
  })
  brush.polygon(burst).fill({ color: fill, alpha: 0.85 * alpha })
  brush.polygon(burst).stroke({ width: 1.5, color: edge, alpha: 0.85 * alpha })
  for (let line = 0; line < 3 + big; line++) {
    const lineY = y - 8 * big + line * 8
    brush
      .moveTo(x - radius - 6 - line * 4, lineY)
      .lineTo(x - radius - 24 * big - line * 4, lineY)
      .stroke({ width: 2.4, color: fill, alpha: 0.8 * alpha })
  }
}

// 上下兩排牙咬合
const drawBite = (
  brush: Brush,
  size: number,
  [x, y]: Point,
  travel: number,
  alpha: number,
  { fill, edge }: Paint,
  colors: EffectColors,
) => {
  const gap = mix(22, 1.5, easeOut(travel * 2.4)) * size
  for (const side of [-1, 1]) {
    // across 是 -1（左）到 1（右），height 是離咬合線多遠；牙齦中間鼓起
    const at = (across: number, height: number): Point => [
      x + across * 30 * size,
      y + side * (gap + (9 * (1 - across * across) + height) * size),
    ]
    const across = Array.from({ length: 13 }, (_, index) => -1 + index / 6)
    const gum = [
      ...across.map((value) => at(value, 15)),
      ...across.toReversed().map((value) => at(value, 9)),
    ]
    const teeth = [-0.8, -0.4, 0, 0.4, 0.8].map((value, index) => [
      at(value - 0.17, 10),
      at(value + 0.17, 10),
      at(value, index === 1 || index === 3 ? -9 : -1),
    ])
    for (const tooth of teeth) brush.polygon(tooth).stroke({ width: 4, color: edge, alpha })
    brush.polygon(gum).stroke({ width: 4, color: edge, alpha })
    brush.polygon(gum).fill({ color: fill, alpha })
    for (const tooth of teeth) brush.polygon(tooth).fill({ color: colors.part("tooth"), alpha })
  }
}

// 三道平行的抓痕
const drawClaw = (
  brush: Brush,
  size: number,
  [x, y]: Point,
  travel: number,
  alpha: number,
  flipped: boolean,
  { fill, edge }: Paint,
) => {
  const lean = flipped ? -1 : 1
  const drawn = easeOut(travel * 2.2)
  const length = 34 * size
  for (const line of [-1, 0, 1]) {
    const centerX = x + line * 14 * size
    const centerY = y + Math.abs(line) * 3
    const top: Point = [centerX + lean * length * 0.55, centerY - length]
    const end: Point = [
      mix(top[0], centerX - lean * length * 0.55, drawn),
      mix(top[1], centerY + length, drawn),
    ]
    const middle: Point = [(top[0] + end[0]) / 2 - lean * 7 * size, (top[1] + end[1]) / 2]
    const width = 4.5 * size
    const scratch = () =>
      brush
        .moveTo(...top)
        .quadraticCurveTo(middle[0] - width, middle[1], ...end)
        .quadraticCurveTo(middle[0] + width, middle[1], ...top)
    scratch().stroke({ width: 3, color: edge, alpha: 0.9 * alpha })
    scratch().fill({ color: fill, alpha: 0.95 * alpha })
  }
}

// 月牙形的刀光；斜劈、縱劈、橫掃只差角度與長寬
const drawCrescent = (
  brush: Brush,
  trail: Trail,
  size: number,
  [x, y]: Point,
  travel: number,
  alpha: number,
  flipped: boolean,
  { fill, edge }: Paint,
) => {
  const sweeps = trail === "sweep"
  const rotation = trail === "chop" ? 1.45 : sweeps ? 0.12 : flipped ? 2.35 : 0.8
  const radius = (sweeps ? 54 : 46) * size
  const squash = sweeps ? 0.45 : 0.72
  const centerY = y + (sweeps ? 8 : 0)
  const [cosine, sine] = [Math.cos(rotation), Math.sin(rotation)]
  const start = -1.25
  const end = mix(start, 1.25, easeOut(travel * 2.4))
  const at = (angle: number, distance: number): Point => {
    const along = Math.sin(angle) * distance
    const aside = -Math.cos(angle) * distance * squash + radius * squash * 0.55
    return [x + along * cosine - aside * sine, centerY + along * sine + aside * cosine]
  }
  const steps = Array.from({ length: 15 }, (_, index) => index / 14)
  const crescent = [
    ...steps.map((step) => at(mix(start, end, step), radius)),
    ...steps
      .toReversed()
      .map((step) => at(mix(start, end, step), radius * (1 - 0.36 * Math.sin(step * Math.PI)))),
  ]
  brush.polygon(crescent).stroke({ width: 3, color: edge, alpha: 0.85 * alpha })
  brush.polygon(crescent).fill({ color: fill, alpha: 0.95 * alpha })
}

const drawTrail = (
  brush: Brush,
  effect: PhysicalStrike,
  { body }: StrikeFrame,
  travel: number,
  colors: EffectColors,
) => {
  const { look, trail, strike } = effect
  const size = sizeScale[look.size]
  const paint = colors.trail(look.color)
  const alpha = 1 - easeIn((travel - 0.5) / 0.5)
  // 單數下偏一點、換個方向，連打才看得出一下一下
  const flipped = strike % 2 === 1
  const center: Point = flipped ? [-4, body - 12] : [-10, body - 6]
  switch (trail) {
    case "shot":
      return
    case "thrust":
      return drawThrust(brush, effect, body, travel, alpha, paint, colors)
    case "fist":
    case "ram":
      return drawFist(brush, effect, body, travel, alpha, paint)
    case "bite":
      return drawBite(brush, size, center, travel, alpha, paint, colors)
    case "claw":
      return drawClaw(brush, size, center, travel, alpha, flipped, paint)
    case "slash":
    case "chop":
    case "sweep":
      return drawCrescent(brush, trail, size, center, travel, alpha, flipped, paint)
  }
}

const drawImpact = (
  brush: Brush,
  { look, strike }: PhysicalStrike,
  body: number,
  impact: number,
  colors: EffectColors,
) => {
  const size = sizeScale[look.size]
  const random = seeded(strike * 23 + 9)
  switch (look.impact) {
    case "spark": {
      const seconds = impact * 0.3
      const { fill } = colors.trail(look.color)
      for (let spark = 0; spark < 11; spark++) {
        const angle = -1.3 + random() * 1.9
        const speed = (60 + random() * 90) * size
        const x = -6 + Math.cos(angle) * speed * seconds
        const y = body - 6 + Math.sin(angle) * speed * seconds + 260 * seconds * seconds
        brush
          .moveTo(x, y)
          .lineTo(x - Math.cos(angle) * 8 * size, y - Math.sin(angle) * 8 * size)
          .stroke({
            width: 2.6,
            color: spark % 3 === 0 ? colors.trail("white").fill : fill,
            alpha: 1 - impact,
          })
      }
      return
    }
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
      for (let puff = 0; puff < 5; puff++) {
        const side = puff % 2 === 1 ? 1 : -1
        const x = side * (14 + random() * 40) * spread
        const y = -6 - random() * 10 - 10 * impact
        brush
          .circle(x, y, (6 + random() * 6) * (0.6 + impact))
          .fill({ color: colors.part("dust"), alpha: 0.7 * alpha })
      }
      return
    }
    case "debris":
      for (let puff = 0; puff < 6; puff++) {
        const angle = -0.9 + random() * 1.8
        const distance = (18 + random() * 26) * size
        const radius = (7 + random() * 9) * size * (0.5 + 0.7 * easeOut(impact))
        const x = 4 + Math.cos(angle) * distance * easeOut(impact)
        const y = body + 6 + Math.sin(angle) * distance * 0.7 * easeOut(impact) - 10 * impact
        brush
          .circle(x, y, radius)
          .fill({ color: colors.part("debris"), alpha: 0.9 * (1 - easeIn(impact)) })
      }
  }
}

export const drawPhysical = (
  brush: Brush,
  effect: PhysicalStrike,
  frame: StrikeFrame,
  colors: EffectColors,
) => {
  if (effect.trail === "shot")
    drawShot(brush, effect, frame, colors.trail(effect.look.color), colors)
  else if (frame.travel !== null) drawTrail(brush, effect, frame, frame.travel, colors)
  if (frame.impact !== null) drawImpact(brush, effect, frame.body, frame.impact, colors)
}
