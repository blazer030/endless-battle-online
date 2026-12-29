import { eclipse } from "./grasp"
import { summonMeteor } from "./meteor"
import { invocation } from "./radiance"
import { supportMotions } from "./boons"
import { glint, mist, shockwave } from "./atmosphere"
import {
  EffectAuraMoteMilliseconds,
  EffectAuraRingMilliseconds,
  EffectAuraRingStaggerMilliseconds,
  EffectSupportMilliseconds,
} from "../../motion/timings"
import { isBreathMotion } from "../../game/breathPoints"
import type {
  AuraEffect,
  EffectFigure,
  EffectFigures,
  SupportEffect,
} from "../../game/skillEffects"
import { clamp, easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { glowAt, sealFor } from "./stamps"
import { drawShape } from "./shapes"
import { drawInfusion } from "./elementalBlade"
import { facets, crystal } from "./motifs"
import { light, ribbon } from "./light"

// 前層在戰鬥圖上，後層在戰鬥圖後
export type EffectLayerName = "front" | "back"

// 畫法的座標：原點在受術者的腳底中線，正 x 軸指向施放者的攻擊方向
export type SupportFrame = Pick<EffectFigure, "tall" | "wide"> & {
  // 以受術者腳底為原點，施放者的吐息或出手位置。
  readonly from: Point
  readonly progress: number
  // 淡入淡出的不透明度
  readonly strength: number
  readonly layer: EffectLayerName
}

export type SupportPainter = (
  brush: Brush,
  frame: SupportFrame,
  palette: ElementColors,
  colors: EffectColors,
) => void

// 輔助特效走到幾成，與此刻的不透明度
export const supportProgress = (elapsed: number) => {
  const progress = clamp(elapsed / EffectSupportMilliseconds)
  return { progress, strength: clamp(progress / 0.15) * clamp((1 - progress) / 0.2) }
}

// 光沿著腳下的橢圓依次掃過，保留地面的透視。
const drawRing = (
  brush: Brush,
  radius: number,
  alpha: number,
  colors: ElementColors,
  phase: number,
) => {
  brush
    .ellipse(0, 0, radius, radius * 0.26)
    .stroke({ width: 5, color: colors.glow, alpha: 0.32 * alpha })
    .stroke({ width: 1.3, color: colors.core, alpha: 0.9 * alpha })
  for (let i = 0; i < 3; i++) {
    const angle = phase + (i * 2 * Math.PI) / 3
    light(
      brush,
      colors,
      radius * Math.cos(angle),
      radius * 0.26 * Math.sin(angle),
      34,
      9,
      alpha,
      Math.atan2(0.26 * Math.cos(angle), -Math.sin(angle)),
    )
  }
}

// 光點往身上聚，治療十字從腳邊升起
const drawHeal = (
  brush: Brush,
  { look: { shape } }: SupportEffect,
  { tall, wide, progress, strength, layer }: SupportFrame,
  colors: ElementColors,
  random: () => number,
) => {
  if (layer === "back") {
    // 戰歌的琴弦已在前景，伴奏的回復光只落在腳邊。
    if (shape === "note") return light(brush, colors, 0, -8, wide * 2.7, 57, strength)
    // 復甦的光霧往身體中央收回，亮度和上升的十字交錯。
    for (let i = 0; i < 7; i++) {
      const u = (progress + i / 7) % 1
      const side = i % 2 === 0 ? 1 : -1
      const x = side * wide * (1.34 - u * 0.6)
      mist(
        brush,
        colors,
        x,
        -u * tall,
        wide * 1.76,
        tall * 0.88,
        Math.sin(u * Math.PI) * strength * 0.58,
        side * (u * 2 - 1),
      )
    }
    const height = (tall + 76) * easeOut(progress * 3)
    // 光束寬窄、速度各異，從地面陸續升起。
    for (let i = 0; i < 11; i++) {
      const x = (random() - 0.5) * wide * 2.7
      const u = (random() + progress * 1.6) % 1
      const reach = height * (0.68 + random() * 0.55)
      light(
        brush,
        colors,
        x,
        -reach * u,
        4 + random() * 14,
        reach * Math.min(0.94, u * 2),
        Math.sin(Math.PI * u) * strength * 0.86,
      )
    }
    glowAt(
      brush,
      colors,
      0,
      -tall * 0.45,
      wide * 2.8,
      tall * 1.6,
      0.65 * strength * Math.sin(progress * Math.PI),
    )
    return
  }
  light(brush, colors, 0, -6, wide * 3.8, 19, strength)
  // 回復的十字從腳邊分批升起，左右錯開，留出人物正面。
  for (let index = 0; index < 4; index++) {
    const rise = clamp((progress - index * 0.11) / 0.6)
    const alpha = Math.sin(rise * Math.PI)
    const side = index % 2 === 0 ? 1 : -1
    const x = side * wide * (0.67 + 0.35 * Math.sin(rise * Math.PI * 2 + index))
    const y = -10 - tall * rise
    const diameter = 9 + 16 * alpha
    light(brush, colors, x, y, diameter, diameter, alpha * 0.7)
    light(brush, colors, x, y, diameter, 5, alpha)
    light(brush, colors, x, y, 5, diameter * 1.32, alpha)
    const half = diameter * 0.29
    brush
      .moveTo(x - half, y)
      .lineTo(x + half, y)
      .moveTo(x, y - half)
      .lineTo(x, y + half)
      .stroke({ color: colors.deep, width: 6, alpha: alpha * 0.86 })
      .stroke({ color: colors.core, width: 3.5, alpha })
  }
  if (shape === "note") return
  for (let mote = 0; mote < 10; mote++) {
    const angle = random() * Math.PI * 2
    const own = clamp((progress - random() * 0.45) / 0.5)
    const radius = 1.5 + random() * 2.6
    if (own <= 0 || own >= 1) continue
    const distance = mix(1.5, 0.25, easeIn(own))
    const x = Math.cos(angle) * wide * distance
    const y = -tall * 0.48 + Math.sin(angle) * tall * 0.5 * distance
    const pulse = Math.sin(own * Math.PI) * strength
    glint(brush, colors, x, y, radius * 6, pulse, own * 0.6)
    drawShape(brush, {
      shape,
      x,
      y,
      radius,
      rotation: progress * 5 + mote,
      alpha: pulse,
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
    glowAt(brush, colors, 0, -tall * 0.4, wide * 2.7, tall * 1.5, 0.54 * strength)
    for (let flame = 0; flame < 9; flame++) {
      const x = wide * (flame - 4) * 0.28
      const own = (progress * 2.6 + random()) % 1
      const height = tall * (0.55 + random() * 0.7)
      if (flame !== 4) {
        const wind = Math.sin(own * 6 + flame) * wide * 0.33
        const alpha = strength * Math.sin(own * Math.PI)
        if (shape === "flame" || shape === "orb")
          mist(
            brush,
            colors,
            x + wind,
            -height * own,
            wide * 1.4,
            height * 0.95,
            alpha,
            wind * 0.044,
          )
        else
          ribbon(
            brush,
            colors,
            [x, -4],
            [x + wind, -height * own * 0.6],
            [x * 1.26, -height * own],
            9,
            alpha,
          )
      }
      light(
        brush,
        colors,
        x,
        -tall * 0.8 * own,
        12 + random() * 12,
        Math.min(tall * 1.6 * own, height),
        strength * Math.sin(own * Math.PI),
        x * 0.002,
      )
    }
    return
  }
  for (let ring = 0; ring < 3; ring++) {
    const own = progress * 1.7 - ring * 0.33
    if (own > 0 && own < 1)
      drawRing(brush, wide * 0.6 + 48 * easeOut(own), (1 - own) * strength, colors, own * 5)
  }
  const pointed = shape === "bolt" || shape === "blade"
  for (let piece = 0; piece < 10; piece++) {
    const side = piece % 2 === 1 ? 1 : -1
    const x = side * wide * (0.55 + random() * 0.6)
    const own = (progress * 1.9 + random()) % 1
    const y = -6 - tall * 1.05 * own
    if (piece < 6) {
      const drift = Math.sin(piece + own * 5) * side * 15
      const alpha = strength * Math.sin(own * Math.PI)
      ribbon(brush, colors, [x, y + 34], [x + drift * 0.65, y + 13], [x + drift, y], 4, alpha)
      light(brush, colors, x + drift, y, 14, 37, alpha, drift * 0.032)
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
    glowAt(brush, colors, 0, centerY, radiusX * 2.4, radiusY * 2.4, strength * 0.36)
    dome().fill({ color: colors.glow, alpha: 0.18 * strength })
    return
  }
  drawRing(brush, wide + 20, strength * 0.8, colors, progress * 6)
  dome().fill({ color: colors.glow, alpha: 0.2 * strength })
  dome().stroke({ width: 8, color: colors.glow, alpha: 0.24 * strength })
  dome().stroke({ width: 1.8, color: colors.core, alpha: strength })
  brush.stamp(
    facets(colors),
    0,
    centerY,
    radiusX * 2,
    radiusY * 2,
    strength * (0.29 + 0.36 * Math.sin(progress * Math.PI)),
  )
  // 護罩邊緣的光帶向內收束
  const sweep = Math.cos(progress * Math.PI)
  light(
    brush,
    colors,
    0,
    centerY - radiusY * sweep,
    2 * radiusX * Math.sin(progress * Math.PI),
    18,
    strength * 0.64,
  )
  brush
    .ellipse(0, centerY - radiusY * sweep, radiusX * Math.sin(progress * Math.PI), 7)
    .stroke({ width: 1.6, color: colors.core, alpha: strength * 0.72 })
  // 球面高光反向繞行，受力時在朝敵側泛起漣漪。
  for (let i = 0; i < 2; i++) {
    const angle = i === 0 ? -2.8 + progress * 1.28 : 1.8 - progress * 2.64
    const x = Math.cos(angle) * radiusX
    const y = centerY + Math.sin(angle) * radiusY
    const tilt = Math.atan2(Math.cos(angle) * radiusY, -Math.sin(angle) * radiusX)
    light(brush, colors, x * 0.94, y, 66, 15, strength, tilt)
    glint(brush, colors, x, y, 28, strength, angle)
  }
  const ripple = clamp((progress - 0.3) / 0.35)
  if (ripple > 0 && ripple < 1) {
    light(brush, colors, radiusX * 0.9, centerY, 39, 74, 1 - ripple)
    shockwave(brush, colors, [radiusX * 0.9, centerY], 22, 51, ripple, 7)
  }
  for (let piece = 0; piece < 5; piece++) {
    const angle = (piece - 2) * 0.5 + (progress - 0.5) * 3
    light(
      brush,
      colors,
      Math.cos(angle) * radiusX,
      centerY + Math.sin(angle) * radiusY,
      32,
      32,
      strength,
    )
    drawShape(brush, {
      shape,
      x: Math.cos(angle) * radiusX,
      y: centerY + Math.sin(angle) * radiusY,
      radius: 3.5,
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
  const smoke = element === "smoke"
  for (let piece = 0; piece < 14; piece++) {
    const delay = random() * 0.32
    const u = clamp((progress - delay) / (1 - delay))
    const side = piece % 2 === 0 ? 1 : -1
    const origin = -tall * (0.08 + random() * 0.81)
    const width = 42 + random() * 54
    const reach = wide * (0.87 + random() * 1.28)
    if (u <= 0 || u >= 1) continue
    const speed = easeOut(u * 1.25)
    const sway = Math.sin(piece + u * 7)
    const x = side * reach * speed + 11 * sway
    const y = origin - 34 * u + 11 * Math.cos(piece + u * 4)
    const alpha = strength * (1 - u) * easeOut(u * 6)
    if (smoke) {
      const r = width * (0.68 + u * 0.95)
      mist(brush, colors, x, y, r * 1.28, r, alpha, side * 2 * u + piece)
    } else {
      ribbon(
        brush,
        colors,
        [x - side * wide * (1 - u), origin],
        [x - 15 * side, y + 17 * sway],
        [x, y],
        5,
        alpha,
      )
      light(brush, colors, x, y, 35, 15, alpha, side * sway * 0.56)
      if (piece % 2 === 0)
        drawShape(brush, {
          shape,
          x,
          y,
          radius: 6,
          rotation: shape === "blade" ? 0 : progress * 4 + piece,
          alpha,
          colors,
        })
    }
  }
  shockwave(brush, colors, [0, -4], wide * 1.96, 22, progress, 2, strength)
}

const parts = {
  heal: drawHeal,
  power: drawPower,
  ward: drawWard,
  veil: drawVeil,
}

export const drawSupport = (
  brush: Brush,
  effect: SupportEffect,
  figures: EffectFigures,
  elapsed: number,
  layer: EffectLayerName,
  colors: EffectColors,
) => {
  const { kind, element, motion } = effect.look
  const timing = supportProgress(elapsed)
  if (timing.strength <= 0 || (kind === "curse" && layer === "back")) return
  const figure = figures[effect.on]
  const caster = figures[effect.source]
  const facing = effect.source === "monster" ? -1 : 1
  const origin = isBreathMotion(motion) ? caster.breath : caster.casting
  const frame: SupportFrame = {
    tall: figure.tall,
    wide: figure.wide,
    layer,
    ...timing,
    from: [(origin.x - figure.x) * facing, origin.y - figure.feet],
  }
  if (kind === "power" && element === "elemental") {
    return drawInfusion(
      brush,
      colors,
      [(figure.casting.x - figure.x) * facing, figure.casting.y - figure.feet],
      frame,
    )
  }
  const palette = colors.element(element)
  if (motion) return supportMotions[motion](brush, frame, palette, colors)
  if (kind === "curse") return supportMotions.brand(brush, frame, palette, colors)
  parts[kind](brush, effect, frame, palette, seeded(kind.length * 41 + 7))
}

// 施放時腳下兩圈往外擴的光，十二顆光點從腳邊往上飄，到半個人高淡掉
export const drawAura = (
  brush: Brush,
  effect: AuraEffect,
  { tall, wide }: EffectFigure,
  elapsed: number,
  colors: EffectColors,
) => {
  const element = colors.element(effect.element)
  const imbued = effect.element === "elemental"
  const progress = clamp(elapsed / effect.endsAt)
  const diameter = 56 + 132 * easeOut(progress * 1.6)
  const strength = Math.sin(progress * Math.PI)
  if (effect.invocation === "eclipse")
    return eclipse(brush, colors, progress, effect.on === "hero" ? 1 : -1)
  if (effect.invocation === "meteor")
    return summonMeteor(brush, colors, tall, progress, effect.on === "hero" ? 1 : -1)
  if (effect.invocation)
    return invocation(
      brush,
      colors,
      effect.invocation,
      tall,
      progress,
      effect.on === "hero" ? 1 : -1,
    )
  if (effect.subtle) return glowAt(brush, element, 0, -2, wide * 2.7, 22, strength * 0.48)
  glowAt(brush, element, 0, -6, diameter * 1.1, 64, strength * 0.58)
  brush.stamp(sealFor(element), 0, 0, diameter, diameter * 0.32, strength)
  for (let ring = 0; ring < 2; ring++) {
    const own = (elapsed - ring * EffectAuraRingStaggerMilliseconds) / EffectAuraRingMilliseconds
    if (own < 0 || own >= 1) continue
    const ringColor = imbued ? colors.element(ring === 0 ? "fire" : "ice") : element
    const radius = 22 + 60 * easeOut(own)
    brush
      .ellipse(0, 0, radius, radius * 0.26)
      .stroke({ width: 5 * (1 - own) + 1.5, color: ringColor.deep, alpha: 0.8 * (1 - own) })
    brush
      .ellipse(0, 0, radius, radius * 0.26)
      .stroke({ width: 2, color: ringColor.glow, alpha: 1 - own })
  }
  const random = seeded(21)
  for (let mote = 0; mote < 12; mote++) {
    const side = mote % 2 === 1 ? 1 : -1
    const x = side * wide * (0.55 + random() * 0.6)
    const late = random() * (effect.endsAt - EffectAuraMoteMilliseconds)
    const own = (elapsed - late) / EffectAuraMoteMilliseconds
    const radius = 2 + random()
    if (own <= 0 || own >= 1) continue
    const sway = side * wide * (imbued ? 0.45 : 0.26) * Math.sin(own * 4 + mote)
    const y = -6 - tall * (imbued ? 0.92 : 0.5) * own
    const pulse = Math.sin(Math.PI * own)
    const moteColor = imbued ? colors.element(side === 1 ? "ice" : "fire") : element
    if (imbued) {
      const opacity = strength * pulse
      if (side === 1) brush.stamp(crystal(moteColor), x + sway, y, 9, 25, opacity, own * 0.72)
      else mist(brush, moteColor, x + sway, y, 40, 65, opacity, Math.sin(own * 7 + mote) * 0.38)
    }
    light(brush, moteColor, x + sway, y + 8, radius * 2, 38 * pulse, pulse * 0.76, sway * 0.02)
    glint(brush, moteColor, x + sway, y, radius * 6, pulse, own * 0.58)
  }
}
