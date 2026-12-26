import { EffectBreathFadeMilliseconds, StrikeImpactDelayMilliseconds } from "../../motion/timings"
import type { StrikeEffect } from "../../game/skillEffects"
import { clamp, easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { ElementColors, EffectColors } from "./colors"
import { sizeScale, type StrikeFrame } from "./physical"
import { drawShape } from "./shapes"

type MagicStrike = Extract<StrikeEffect, { kind: "Magic" }>

// sky 是舞台頂端的 y（往上是負的），從天而降的從那裡來
export type MagicFrame = StrikeFrame & { readonly sky: number; readonly elapsed: number }

const Upward = -Math.PI / 2

// 送法：手邊先亮一顆，再照五種送法到目標；travel 從 0 到 1，1 是命中的那一刻
const drawDelivery = (
  brush: Brush,
  { look, strike }: MagicStrike,
  { source, body, sky }: MagicFrame,
  travel: number,
  colors: ElementColors,
) => {
  const { shape, element, delivery } = look
  const size = sizeScale[look.size]
  const target = { x: 2, y: body }
  drawShape(brush, {
    shape: "orb",
    ...source,
    radius: 2 + 6 * Math.sin(travel * Math.PI),
    alpha: 1,
    colors,
  })
  const pointed = shape === "blade" || shape === "bolt"
  switch (delivery) {
    case "shoot": {
      const at = (share: number) => ({
        x: mix(source.x, target.x, easeIn(share)),
        y: mix(source.y, target.y, share) - 16 * Math.sin(share * Math.PI),
      })
      for (let tail = 3; tail >= 1; tail--) {
        drawShape(brush, {
          shape,
          ...at(Math.max(0, travel - tail * 0.08)),
          radius: 9 * size * (1 - tail * 0.2),
          alpha: 0.6 - tail * 0.12,
          colors,
        })
      }
      drawShape(brush, {
        shape,
        ...at(travel),
        radius: 9 * size,
        rotation: pointed
          ? Math.atan2(target.y - source.y, target.x - source.x)
          : (travel - 1) * 2.4,
        alpha: 1,
        colors,
      })
      return
    }
    case "fall": {
      // 聖光與閃電直直落下，帶一道光柱；其他的從後上方斜斜落下
      const straight = shape === "bolt" || element === "holy"
      const start = { x: straight ? 6 : 110, y: sky - 50 }
      const at = (share: number) => ({
        x: mix(start.x, target.x, easeIn(share)),
        y: mix(start.y, target.y, easeIn(share)),
      })
      const rotation = pointed ? Math.atan2(target.y - start.y, target.x - start.x) : travel * 6
      if (straight) {
        const pillar: Point[] = [
          [target.x - 13 * size, sky],
          [target.x + 13 * size, sky],
          [target.x + 20 * size, 0],
          [target.x - 20 * size, 0],
        ]
        brush.polygon(pillar).fill({ color: colors.glow, alpha: 0.4 * travel })
      }
      for (let tail = 4; tail >= 1; tail--) {
        drawShape(brush, {
          shape,
          ...at(Math.max(0, travel - tail * 0.06)),
          radius: 12 * size * (1 - tail * 0.15),
          rotation,
          alpha: 0.7 - tail * 0.14,
          colors,
        })
      }
      drawShape(brush, { shape, ...at(travel), radius: 12 * size, rotation, alpha: 1, colors })
      return
    }
    // 命中前地面先亮、冒出小的
    case "rise": {
      const random = seeded(31 + strike)
      brush
        .ellipse(target.x, 0, (16 + 22 * easeOut(travel)) * size, (4 + 6 * easeOut(travel)) * size)
        .fill({ color: colors.glow, alpha: 0.4 * travel })
      for (let sprout = 0; sprout < 6; sprout++) {
        const x = target.x - 26 * size + random() * 52 * size
        const grown = clamp(travel * 1.5 - random() * 0.5)
        drawShape(brush, {
          shape,
          x,
          y: -3 - 8 * grown,
          radius: (2.5 + 3 * grown) * size,
          rotation: Upward,
          alpha: grown,
          colors,
        })
      }
      return
    }
    // 從四周繞著往目標身上聚
    case "onTarget": {
      const random = seeded(57 + strike)
      const distance = (64 - 46 * easeIn(travel)) * size
      for (let piece = 0; piece < 9; piece++) {
        const angle = random() * Math.PI * 2 + travel * 3
        drawShape(brush, {
          shape,
          x: target.x + Math.cos(angle) * distance,
          y: target.y + Math.sin(angle) * distance * 0.7 - 6,
          radius: (5 + random() * 3) * size,
          rotation: travel * 4 + piece,
          alpha: Math.min(1, travel * 2.5),
          colors,
        })
      }
      return
    }
    // 從出手點開始畫、命中後才散，見 drawBreath
    case "breath":
      return
  }
}

// 噴出：從嘴邊到目標、越遠越寬的一道，命中後散掉
const drawBreath = (
  brush: Brush,
  { look }: MagicStrike,
  { source, body, elapsed }: MagicFrame,
  colors: ElementColors,
) => {
  const size = sizeScale[look.size]
  const progress = elapsed / StrikeImpactDelayMilliseconds
  const since = (elapsed - StrikeImpactDelayMilliseconds) / EffectBreathFadeMilliseconds
  const reach = Math.min(1, progress)
  const left = 1 - clamp((since - 0.23) / 0.77)
  const cone: Point[] = [
    [source.x, source.y - 3],
    [2 + 18 * size, body - 24 * size],
    [2 + 18 * size, body + 26 * size],
    [source.x, source.y + 3],
  ]
  brush.polygon(cone).fill({ color: colors.glow, alpha: 0.3 * reach * left })
  const random = seeded(77)
  for (let piece = 0; piece < 20; piece++) {
    const along = (random() + progress * 1.1) % 1
    const distance = along * reach
    const spread = (random() - 0.5) * 44 * size * distance
    if (along > progress) continue
    drawShape(brush, {
      shape: look.shape,
      x: mix(source.x, 14, distance),
      y: mix(source.y, body, distance) + spread,
      radius: (3 + 7 * distance) * size,
      rotation: piece + progress * 1.4,
      alpha: left,
      colors,
    })
  }
}

const drawErupt = (
  brush: Brush,
  { look }: MagicStrike,
  x: number,
  impact: number,
  alpha: number,
  random: () => number,
  colors: ElementColors,
) => {
  const size = sizeScale[look.size]
  brush.ellipse(x, 0, 34 * size, 8 * size).fill({ color: colors.glow, alpha: 0.3 * alpha })
  brush
    .ellipse(x, 0, 34 * size, 8 * size)
    .stroke({ width: 2, color: colors.deep, alpha: 0.8 * alpha })
  for (let piece = 0; piece < 7; piece++) {
    const pieceX = x - 30 * size + piece * 10 * size + (random() - 0.5) * 6
    const height = (24 + random() * 40) * size * easeOut(Math.min(1, impact * 2.2))
    drawShape(brush, {
      shape: look.shape,
      x: pieceX,
      y: -4 - height,
      radius: (5 + random() * 4) * size,
      alpha,
      colors,
    })
  }
}

const drawBurst = (
  brush: Brush,
  size: number,
  [x, y]: Point,
  impact: number,
  alpha: number,
  random: () => number,
  colors: ElementColors,
) => {
  const radius = (10 + 18 * easeOut(Math.min(1, impact * 1.8))) * size
  const flash = 1 - clamp(impact / 0.5)
  const spikes = Array.from({ length: 22 }, (_, index) => ({
    angle: (index / 22) * Math.PI * 2 + (random() - 0.5) * 0.2,
    distance:
      index % 2 === 1 ? radius * (0.42 + random() * 0.12) : radius * (0.7 + random() * 0.55),
  }))
  const outline = (share: number) =>
    spikes.map(({ angle, distance }): Point => [
      x + Math.cos(angle) * distance * share,
      y + Math.sin(angle) * distance * share,
    ])
  if (flash > 0) {
    brush.polygon(outline(1)).fill({ color: colors.glow, alpha: 0.5 * flash })
    brush.polygon(outline(1)).stroke({ width: 1.5, color: colors.deep, alpha: 0.9 * flash })
    if (impact < 0.3)
      brush.polygon(outline(0.45)).fill({ color: colors.core, alpha: 1 - impact / 0.3 })
  }
  const seconds = impact * 0.32
  for (let piece = 0; piece < 11; piece++) {
    const angle = random() * Math.PI * 2
    const speed = (70 + random() * 80) * size
    drawShape(brush, {
      shape: piece % 3 === 0 ? "star" : "orb",
      x: x + Math.cos(angle) * speed * seconds,
      y: y + Math.sin(angle) * speed * seconds + 180 * seconds * seconds,
      radius: (1.8 + random() * 1.8) * size,
      rotation: angle,
      alpha,
      colors,
    })
  }
}

// 往外飛散的碎片
const drawShatter = (
  brush: Brush,
  size: number,
  [x, y]: Point,
  impact: number,
  alpha: number,
  random: () => number,
  colors: ElementColors,
) => {
  const radius = (12 + 20 * easeOut(impact)) * size
  brush.circle(x, y, radius * 0.72).stroke({ width: 2, color: colors.glow, alpha })
  if (impact < 0.3) brush.circle(x, y, 10 * size * (1 - impact / 0.3)).fill({ color: colors.core })
  for (let piece = 0; piece < 8; piece++) {
    const angle = (piece / 8) * Math.PI * 2 + random() * 0.4
    const [cosine, sine] = [Math.cos(angle), Math.sin(angle)]
    const near: Point = [x + cosine * radius * 0.6, y + sine * radius * 0.6]
    const far: Point = [x + cosine * radius * 1.5, y + sine * radius * 1.5 + 24 * impact * impact]
    const [middleX, middleY] = [(near[0] + far[0]) / 2, (near[1] + far[1]) / 2]
    const shard: Point[] = [
      near,
      [middleX - sine * 3 * size, middleY + cosine * 3 * size],
      far,
      [middleX + sine * 3 * size, middleY - cosine * 3 * size],
    ]
    brush.polygon(shard).fill({ color: colors.glow, alpha })
    brush.polygon(shard).stroke({ width: 1, color: colors.deep, alpha })
  }
}

const drawImpact = (
  brush: Brush,
  effect: MagicStrike,
  body: number,
  impact: number,
  colors: ElementColors,
) => {
  const { look, strike } = effect
  const size = sizeScale[look.size]
  const random = seeded((strike * 3 + 5) * 17)
  const alpha = 1 - easeIn((impact - 0.35) / 0.65)
  // 連打的每一下錯開一點
  const center: Point = [2 + (strike % 3) * 8, body - (strike % 3) * 6]
  switch (look.impact) {
    case "erupt":
      drawErupt(brush, effect, center[0], impact, alpha, random, colors)
      break
    case "burst":
      drawBurst(brush, size, center, impact, alpha, random, colors)
      break
    case "shatter":
      drawShatter(brush, size, center, impact, alpha, random, colors)
      break
  }
  // 地面竄出的在命中時長出一排
  if (look.delivery !== "rise" || look.impact === "erupt") return
  const heights = seeded(strike + 3)
  for (let piece = 0; piece < 5; piece++) {
    drawShape(brush, {
      shape: look.shape,
      x: 2 - 28 * size + piece * 14 * size,
      y: 0 - (20 + heights() * 22) * size * easeOut(impact * 3),
      radius: 14 * size,
      rotation: Upward,
      alpha: 1 - easeIn((impact - 0.4) / 0.6),
      colors,
    })
  }
}

export const drawMagic = (
  brush: Brush,
  effect: MagicStrike,
  frame: MagicFrame,
  colors: EffectColors,
) => {
  const element = colors.element(effect.look.element)
  if (frame.travel !== null) drawDelivery(brush, effect, frame, frame.travel, element)
  if (effect.look.delivery === "breath") drawBreath(brush, effect, frame, element)
  if (frame.impact !== null) drawImpact(brush, effect, frame.body, frame.impact, element)
}
