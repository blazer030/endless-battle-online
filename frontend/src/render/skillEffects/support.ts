import {
  EffectAuraMoteMilliseconds,
  EffectAuraRingMilliseconds,
  EffectAuraRingStaggerMilliseconds,
  EffectSupportMilliseconds,
} from "../../motion/timings"
import type { AuraEffect, EffectFigure, SupportEffect } from "../../game/skillEffects"
import { clamp, easeIn, easeOut, mix, seeded, type Brush } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { drawShape } from "./shapes"

// 前層在戰鬥圖上，後層在戰鬥圖後
export type EffectLayerName = "front" | "back"

// 畫法的座標：被作用的人的腳底中線是 x 0、y 0，對手在右邊
type SupportFrame = Pick<EffectFigure, "tall" | "wide"> & {
  readonly progress: number
  // 淡入淡出的不透明度
  readonly strength: number
  readonly layer: EffectLayerName
}

// 輔助特效走到幾成，與此刻的不透明度
export const supportProgress = (elapsed: number) => {
  const progress = clamp(elapsed / EffectSupportMilliseconds)
  return { progress, strength: clamp(progress / 0.15) * clamp((1 - progress) / 0.2) }
}

const drawRing = (brush: Brush, radius: number, alpha: number, { glow, deep }: ElementColors) => {
  brush.ellipse(0, 0, radius, radius * 0.26).stroke({ width: 5, color: deep, alpha: 0.7 * alpha })
  brush.ellipse(0, 0, radius, radius * 0.26).stroke({ width: 2.2, color: glow, alpha })
}

// 光點從四周往身上聚，腳下的圈往內收
const drawHeal = (
  brush: Brush,
  { look: { shape } }: SupportEffect,
  { tall, wide, progress, strength, layer }: SupportFrame,
  colors: ElementColors,
  random: () => number,
) => {
  if (layer === "back") {
    brush.ellipse(0, -tall * 0.45, wide * 1.15, tall * 0.62).fill({
      color: colors.glow,
      alpha: 0.28 * strength * Math.sin(progress * Math.PI),
    })
    return
  }
  drawRing(brush, mix(wide + 44, wide * 0.7, easeOut(progress)), strength, colors)
  for (let mote = 0; mote < 14; mote++) {
    const angle = random() * Math.PI * 2
    const own = clamp((progress - random() * 0.45) / 0.5)
    const radius = 4 + random() * 3.5
    if (own <= 0 || own >= 1) continue
    const distance = mix(1.5, 0.25, easeIn(own))
    drawShape(brush, {
      shape,
      x: Math.cos(angle) * wide * distance,
      y: -tall * 0.48 + Math.sin(angle) * tall * 0.5 * distance,
      radius,
      rotation: progress * 5 + mote,
      alpha: Math.min(1, own * 4) * (1 - easeIn(own) * 0.5),
      colors,
    })
  }
}

// 圈往外擴，身邊的氣勢線往上衝
const drawPower = (
  brush: Brush,
  { look: { shape } }: SupportEffect,
  { tall, wide, progress, strength, layer }: SupportFrame,
  colors: ElementColors,
  random: () => number,
) => {
  if (layer === "back") {
    brush
      .ellipse(0, -tall * 0.4, wide * 1.1, tall * 0.6)
      .fill({ color: colors.glow, alpha: 0.22 * strength })
    for (let flame = 0; flame < 9; flame++) {
      const x = -wide * 1.05 + (wide * 2.1 * (flame + 0.5)) / 9
      const own = (progress * 2.6 + random()) % 1
      const height = tall * (0.45 + random() * 0.4)
      const y = -tall * 0.75 * own
      brush
        .polygon([
          [x - 7, y],
          [x, y - height],
          [x + 7, y],
        ])
        .fill({ color: colors.glow, alpha: 0.9 * strength * (1 - own) })
    }
    return
  }
  for (let ring = 0; ring < 3; ring++) {
    const own = progress * 1.7 - ring * 0.33
    if (own > 0 && own < 1) drawRing(brush, wide * 0.6 + 48 * easeOut(own), 1 - own, colors)
  }
  const pointed = shape === "bolt" || shape === "blade"
  for (let piece = 0; piece < 10; piece++) {
    const side = piece % 2 === 1 ? 1 : -1
    const x = side * wide * (0.55 + random() * 0.6)
    const own = (progress * 1.9 + random()) % 1
    const y = -6 - tall * 1.05 * own
    if (piece < 6) {
      brush
        .moveTo(x, y)
        .lineTo(x, y + 22)
        .stroke({
          width: 3.6,
          color: piece % 3 === 0 ? colors.core : colors.glow,
          alpha: strength * (1 - own * own),
        })
    } else {
      drawShape(brush, {
        shape,
        x,
        y,
        radius: 7,
        rotation: pointed ? -Math.PI / 2 : progress * 4,
        alpha: strength * (1 - own),
        colors,
      })
    }
  }
}

// 罩住全身的半透明護罩，亮起時面向對手那側盪開一圈
const drawWard = (
  brush: Brush,
  { look: { shape } }: SupportEffect,
  { tall, wide, progress, strength, layer }: SupportFrame,
  colors: ElementColors,
) => {
  const grown = easeOut(progress / 0.2)
  const radiusX = (wide * 1.25 + 10) * grown
  const radiusY = (tall * 0.6 + 10) * grown
  const centerY = -tall * 0.5
  const dome = () => brush.ellipse(0, centerY, radiusX, radiusY)
  if (layer === "back") {
    dome().fill({ color: colors.glow, alpha: 0.3 * strength })
    return
  }
  drawRing(brush, wide + 20, strength * 0.8, colors)
  dome().fill({ color: colors.glow, alpha: 0.2 * strength })
  dome().stroke({ width: 6, color: colors.deep, alpha: 0.8 * strength })
  dome().stroke({ width: 3, color: colors.glow, alpha: strength })
  // 左上的兩段反光
  for (const [from, to] of [
    [-2.5, -1.75],
    [-1.6, -1.45],
  ]) {
    brush
      .line(
        Array.from({ length: 11 }, (_, index) => {
          const angle = mix(from, to, index / 10)
          return [
            Math.cos(angle) * radiusX * 0.86,
            centerY + Math.sin(angle) * radiusY * 0.86,
          ] as const
        }),
      )
      .stroke({ width: 5, color: colors.core, alpha: 0.9 * strength })
  }
  const ripple = clamp((progress - 0.3) / 0.35)
  if (ripple > 0 && ripple < 1) {
    for (const late of [0, 0.35]) {
      const own = clamp(ripple - late)
      if (own > 0)
        brush
          .ellipse(radiusX * 0.8, centerY, 5 + 13 * own, 10 + 30 * own)
          .stroke({ width: 3.4 * (1 - own) + 0.5, color: colors.core, alpha: 1 - own })
    }
  }
  for (let piece = 0; piece < 5; piece++) {
    const angle = (piece - 2) * 0.5
    drawShape(brush, {
      shape,
      x: Math.cos(angle) * radiusX,
      y: centerY + Math.sin(angle) * radiusY,
      radius: 6,
      rotation: shape === "blade" ? angle : progress * 3,
      alpha: strength,
      colors,
    })
  }
}

// 身邊飄過一陣；人物變淡由戰鬥圖自己畫
const drawVeil = (
  brush: Brush,
  { look: { shape, element } }: SupportEffect,
  { tall, wide, progress, strength, layer }: SupportFrame,
  colors: ElementColors,
  random: () => number,
) => {
  if (layer === "back") return
  for (let piece = 0; piece < 12; piece++) {
    const own = clamp((progress - random() * 0.35) / 0.65)
    const angle = random() * Math.PI * 2
    const x = Math.cos(angle) * wide * (0.5 + 0.9 * easeOut(own))
    const y = -8 - tall * random() * 0.75 - 14 * own
    const share = random()
    if (own <= 0 || own >= 1) continue
    if (element === "smoke") {
      brush
        .circle(x, y, (11 + share * 12) * (0.6 + 0.7 * own))
        .fill({ color: colors.glow, alpha: 0.72 * (1 - own) })
    } else {
      drawShape(brush, {
        shape,
        x,
        y,
        radius: 5 + share * 3,
        rotation: shape === "blade" ? 0 : progress * 4 + piece,
        alpha: 1 - own,
        colors,
      })
    }
  }
  drawRing(brush, wide + 20 * progress, strength * 0.6, colors)
}

// 從頭上往下沉到對手身上，腳下一圈往內縮
const drawCurse = (
  brush: Brush,
  { look: { shape } }: SupportEffect,
  { progress, strength, layer }: SupportFrame,
  colors: ElementColors,
  random: () => number,
) => {
  if (layer === "back") return
  drawRing(brush, mix(66, 34, easeOut(progress * 1.4)), strength, colors)
  brush.ellipse(0, 0, 40, 10).fill({ color: colors.deep, alpha: 0.3 * strength })
  const pointed = shape === "bolt" || shape === "blade"
  for (let piece = 0; piece < 11; piece++) {
    const x = -38 + 76 * ((piece * 0.618) % 1)
    const own = clamp((progress - random() * 0.4) / 0.55)
    const share = random()
    if (own <= 0 || own >= 1) continue
    const y = -128 + 112 * own
    const alpha = Math.sin(own * Math.PI)
    if (piece < 5) {
      brush
        .moveTo(x, y - 24)
        .lineTo(x, y)
        .stroke({ width: 3.4, color: colors.deep, alpha: 0.7 * alpha })
      brush
        .polygon([
          [x - 6, y],
          [x + 6, y],
          [x, y + 9],
        ])
        .fill({ color: colors.deep, alpha: 0.85 * alpha })
    } else {
      drawShape(brush, {
        shape,
        x,
        y,
        radius: 5.5 + share * 3,
        rotation: pointed ? Math.PI / 2 : progress * 3 + piece,
        alpha,
        colors,
      })
    }
  }
}

const parts = {
  heal: drawHeal,
  power: drawPower,
  ward: drawWard,
  veil: drawVeil,
  curse: drawCurse,
}

export const drawSupport = (
  brush: Brush,
  effect: SupportEffect,
  figure: EffectFigure,
  elapsed: number,
  layer: EffectLayerName,
  colors: EffectColors,
) =>
  parts[effect.look.kind](
    brush,
    effect,
    { tall: figure.tall, wide: figure.wide, layer, ...supportProgress(elapsed) },
    colors.element(effect.look.element),
    seeded(effect.look.kind.length * 41 + 7),
  )

// 施放時腳下兩圈往外擴的光，十二顆光點從腳邊往上飄，到半個人高淡掉
export const drawAura = (
  brush: Brush,
  effect: AuraEffect,
  { tall, wide }: EffectFigure,
  elapsed: number,
  colors: EffectColors,
) => {
  const element = colors.element(effect.element)
  for (let ring = 0; ring < 2; ring++) {
    const own = (elapsed - ring * EffectAuraRingStaggerMilliseconds) / EffectAuraRingMilliseconds
    if (own < 0 || own >= 1) continue
    const radius = 22 + 60 * easeOut(own)
    brush
      .ellipse(0, 0, radius, radius * 0.26)
      .stroke({ width: 5 * (1 - own) + 1.5, color: element.deep, alpha: 0.8 * (1 - own) })
    brush
      .ellipse(0, 0, radius, radius * 0.26)
      .stroke({ width: 2, color: element.glow, alpha: 1 - own })
  }
  const random = seeded(21)
  for (let mote = 0; mote < 12; mote++) {
    const side = mote % 2 === 1 ? 1 : -1
    const x = side * wide * (0.55 + random() * 0.6)
    const late = random() * (effect.endsAt - EffectAuraMoteMilliseconds)
    const own = (elapsed - late) / EffectAuraMoteMilliseconds
    const radius = 2 + random()
    if (own <= 0 || own >= 1) continue
    drawShape(brush, {
      shape: "orb",
      x,
      y: -6 - tall * 0.5 * own,
      radius,
      alpha: Math.min(1, own * 5) * (1 - own),
      colors: element,
    })
  }
}
