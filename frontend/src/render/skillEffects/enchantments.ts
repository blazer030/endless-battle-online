import { glint, mist } from "./atmosphere"
import type { SupportPainter } from "./support"
import { clamp, easeIn, easeOut, mix, type Brush, type Point } from "./brush"
import type { ElementColors } from "./colors"
import { light, ribbon, sparks } from "./light"
import { crescent, crystal } from "./motifs"
import { drawShape } from "./shapes"

// 羽片從肩胛依序打開，內外緣的曲率不同，翼尖與散出的星屑同步拍動。
export const wings: SupportPainter = (
  brush,
  { layer, tall, progress: t, strength: a },
  c,
  colors,
) => {
  const y = -tall * 0.47
  const mint = colors.element("elemental")
  for (const sign of [-1, 1]) {
    if (layer === "front") {
      for (let i = 0; i < 6; i++) {
        const u = (t + i / 6) % 1
        const x = sign * (24 + 68 * u)
        glint(
          brush,
          i % 2 ? c : mint,
          x,
          y - 57 * Math.sin(4 * u + i * 0.53),
          14 + 23 * u,
          a * Math.sin(u * Math.PI),
          t + i,
        )
      }
      continue
    }
    const flap = Math.sin(t * 10) * 0.11
    for (let i = 6; i >= 0; i--) {
      const f = i / 6
      const spread = easeOut((t - i * 0.026) * 3.7) * (1 - easeIn((t - 0.71) / 0.29))
      const x = sign * (20 + spread * (72 - 24 * f + 11 * Math.sin(f * Math.PI)))
      const tip = y + 19 + (f * 108 - 100) * spread + x * sign * flap
      const base = sign * 12
      const bend = sign * (Math.abs(x) * 0.58)
      const mid = mix(y, tip, 0.42)
      const alpha = a * spread
      const tone = i % 3 === 0 ? mint : c
      light(brush, tone, bend, mid, 84, 61, alpha * 0.81)
      brush
        .moveTo(base, y + 16)
        .quadraticCurveTo(bend, mid - 26, x, tip)
        .quadraticCurveTo(x, tip + 31, base, y + 16)
        .fill({ color: tone.glow, alpha: alpha * 0.62 })
        .stroke({ color: tone.core, width: 1.9, alpha })
      ribbon(brush, tone, [base, y + 16], [bend, mid + 9], [x, tip], 6, alpha)
      glint(brush, tone, x, tip, 29, alpha * 0.81, flap)
    }
  }
}

// 戰歌用撥弦的豎琴。每條弦的震動從撥片走過該弦的時刻開始。
const lyre = (brush: Brush, c: ElementColors, x: number, y: number, t: number, a: number) => {
  const open = easeOut(t * 4)
  const w = 28 * open
  const h = 33 * open
  light(brush, c, x, y, 104, 132, a)
  for (let i = -2; i <= 2; i++) {
    const px = x + i * 6 * open
    const beat = clamp((t - 0.19 - 0.07 * i) * 2.8)
    const amplitude = Math.sin(beat * 19) * (1 - beat) * 4
    brush
      .moveTo(px, y - h * 0.56)
      .quadraticCurveTo(px + amplitude, y, px, y + h)
      .stroke({ color: c.deep, width: 2.8, alpha: a })
      .stroke({ color: c.core, width: 1.36, alpha: a })
    glint(brush, c, px, y - h * 0.56, 32, a * Math.sin(beat * Math.PI), t)
  }
  brush
    .moveTo(x - w, y - h)
    .quadraticCurveTo(x - w * 0.33, y - h * 0.5, x - w * 0.86, y)
    .quadraticCurveTo(x - w * 1.15, y + h, x, y + h)
    .quadraticCurveTo(x + w * 1.15, y + h, x + w * 0.86, y)
    .quadraticCurveTo(x + w * 0.33, y - h * 0.5, x + w, y - h)
    .moveTo(x - w * 0.83, y - h * 0.6)
    .lineTo(x + w * 0.83, y - h * 0.6)
    .stroke({ color: c.deep, width: 8, alpha: a })
    .stroke({ color: c.glow, width: 5, alpha: a })
    .stroke({ color: c.core, width: 2, alpha: a })
  for (const side of [-1, 1]) glint(brush, c, x + side * w, y - h, 34, a, side * t)
}

export const song =
  (mode: "melody" | "anthem" | "dance"): SupportPainter =>
  (brush, { layer, progress: t, strength: a, tall, wide }, c) => {
    const anthem = mode === "anthem"
    const dance = mode === "dance"
    const y = -tall * (anthem ? 0.45 : 0.4)
    const x = wide * 0.83
    if (layer === "back") {
      light(brush, c, 0, y, wide * 2.4, tall, 0.66 * a)
      return
    }
    if (anthem) lyre(brush, c, x, y + 12 * (1 - easeOut(t * 4)), t, a)
    const path = (u: number): Point => {
      if (anthem) return [x + u * 99, y - 11 - 62 * u + 14 * Math.sin(u * 6 - t * 8)]
      if (dance) return [Math.cos(u * 5.76 + t * 5) * 78, -tall * (0.08 + u * 0.82)]
      return [mix(-88, 126, u), y + Math.sin(u * 6.3 - t * 6) * 21 + 16 - 51 * u]
    }
    // 祝福之曲展開五線譜。舞曲的緞帶會變換方向，在折返處留下音符。
    if (!anthem) {
      const head = easeOut(t * 2.5)
      const tail = easeIn((t - 0.52) / 0.48)
      for (let line = 0; line < (dance ? 1 : 5); line++) {
        for (let j = 0; j <= 18; j++) {
          const [px, py] = path(mix(tail, head, j / 18))
          const off = dance ? 0 : (line - 2) * 5
          if (j === 0) brush.moveTo(px, py + off)
          else brush.lineTo(px, py + off)
        }
      }
      brush
        .stroke({ color: c.deep, width: dance ? 9 : 2.6, alpha: a * 0.63 })
        .stroke({ color: c.glow, width: dance ? 6 : 1.8, alpha: a * 0.84 })
        .stroke({ color: c.core, width: dance ? 3 : 1, alpha: a })
      glint(brush, c, ...path(head), 53, a, 0.35)
    }
    for (let i = 0; i < (anthem ? 5 : 7); i++) {
      const u = (i / (anthem ? 5 : 7) + t * (dance ? 1.4 : 0.61)) % 1
      const [px, py] = path(u)
      const wave = Math.sin(u * Math.PI)
      const alpha = a * wave * clamp((easeOut(t * 3) - u) * 7)
      const lift = py + Math.cos(2 * i + t * 6) * 11
      light(brush, c, px, lift, 26, 31, alpha * 0.79)
      drawShape(brush, { shape: "note", x: px, y: lift, radius: 7 + 7 * wave, alpha, colors: c })
      glint(brush, c, px - 8, lift - 16, 21, alpha, t)
    }
  }

// 呼喚聲傳到寵物時，掌印先按下掌心再依序亮起四趾。
export const call: SupportPainter = (brush, { layer, progress: t, strength: a, tall }, c) => {
  const y = -tall * 0.83 - 17 * easeOut(t)
  if (layer === "back") {
    light(brush, c, 0, y, 91, 117, a)
    return
  }
  const s = easeOut(t * 5) * (1 + 0.14 * Math.sin(t * 14))
  brush
    .moveTo(0, y - 9 * s)
    .quadraticCurveTo(-8 * s, y - 10 * s, -16 * s, y + 6 * s)
    .quadraticCurveTo(-20 * s, y + 18 * s, 0, y + 13 * s)
    .quadraticCurveTo(20 * s, y + 18 * s, 16 * s, y + 6 * s)
    .quadraticCurveTo(8 * s, y - 10 * s, 0, y - 9 * s)
    .fill({ color: c.glow, alpha: a })
    .stroke({ color: c.deep, width: 5, alpha: a })
    .stroke({ color: c.core, width: 2, alpha: a })
  for (let i = 0; i < 4; i++) {
    const px = (i - 1.5) * 12 * s
    const py = y - (i === 0 || i === 3 ? 10 : 20) * s
    const r = easeOut((t - 0.07 * i) * 7) * 5.4
    if (r <= 0) continue
    brush
      .ellipse(px, py, r, 1.4 * r)
      .fill({ color: c.glow, alpha: a })
      .stroke({ color: c.deep, width: 4, alpha: a })
      .stroke({ color: c.core, width: 2, alpha: a })
    glint(brush, c, px, py, 18, a * (1 - t), 0.45)
  }
  sparks(brush, c, [0, y], (t - 0.2) * 1.4, 0.68, 7, -1.54, 4.5, 14)
}

// 兩側的藤沿莖節抽長，葉片等節點長出後才打開。
export const growth: SupportPainter = (
  brush,
  { layer, progress: t, strength: a, tall, wide },
  c,
) => {
  if (layer === "back") {
    light(brush, c, 0, -tall * 0.4, wide * 2.9, tall * 1.45, a * 0.9)
    return
  }
  for (const side of [-1, 1]) {
    const stem = (u: number): Point => [
      side * wide * (0.6 + 0.47 * Math.sin(u * 9 + t * 2)),
      -tall * u * 0.92 - 3,
    ]
    const head = easeOut(t * 1.4)
    brush.moveTo(...stem(0))
    for (let j = 1; j <= 18; j++) brush.lineTo(...stem((head * j) / 18))
    brush
      .stroke({ color: c.deep, width: 6, alpha: a })
      .stroke({ color: c.glow, width: 2.4, alpha: a })
    glint(brush, c, ...stem(head), 32, a, t)
    for (let i = 1; i <= 6; i++) {
      const u = i / 7
      const s = easeOut((head - u) * 6)
      if (!s) continue
      const [x, y] = stem(u)
      const w = s * side * (i % 2 ? 24 : -19)
      brush
        .moveTo(x, y)
        .quadraticCurveTo(x + w * 0.12, y - s * 16, x + w, y - s * 18)
        .quadraticCurveTo(x + w * 0.73, y + 4 * s, x, y)
        .fill({ color: c.glow, alpha: a })
        .stroke({ color: c.deep, width: 2, alpha: a })
      ribbon(brush, c, [x, y], [x + w * 0.42, y - 4 * s], [x + w, y - 18 * s], 3, a)
    }
  }
}

// 月華的弦月升起後，光束斜落在傷處。
export const moon: SupportPainter = (
  brush,
  { progress: t, strength: a, tall, layer },
  c,
  colors,
) => {
  // 刻意錯開頭頂的招式名，月光隨月亮升起後才灑下。
  const rise = easeOut(t * 1.75)
  const x = 64 + 16 * rise
  const y = -tall * (0.62 + 0.56 * rise) - 12
  const cool = colors.element("arcane")
  const shine = a * easeOut((t - 0.16) * 2.6)
  if (layer === "back") {
    light(brush, cool, x, y, 141, 141, a * 0.92)
    for (let i = -1; i <= 1; i++) {
      const foot = i * 29
      light(
        brush,
        cool,
        (x + foot) / 2,
        y / 2,
        i === 0 ? 41 : 17,
        Math.hypot(y, x - foot) * 1.5,
        shine * 0.78,
        Math.atan2(x - foot, -y),
      )
    }
    return
  }
  const radius = 22 + 9 * rise
  brush.circle(x, y, radius).fill({ color: cool.deep, alpha: a * 0.48 })
  brush.stamp(crescent(c), x, y, radius * 2.26, radius * 2.26, a, Math.PI + 0.55)
  glint(brush, c, x - 9, y - 7, 33, a * (0.8 + 0.2 * Math.cos(13 * t)), 0.2)
  glint(brush, c, x + radius, y + 15, 29, shine, 0.36)
  glint(brush, c, x - 33, y - 22, 20, shine, -0.22)
  for (let i = 0; i < 9; i++) {
    const u = (i / 9 + t * 1.12) % 1
    const px = x * (1 - u) + Math.cos(i * 7) * 32 * u
    const py = (y + 16) * (1 - u)
    glint(brush, i % 2 ? c : cool, px, py, 18 + 13 * u, shine * Math.sin(Math.PI * u), t * 0.7)
  }
  light(brush, cool, 0, -4, 125, 23, shine)
}

export const lantern: SupportPainter = (
  brush,
  { progress: t, strength: a, layer, tall, wide },
  c,
) => {
  const y = -tall * (0.3 + 0.64 * easeOut(t * 1.44))
  const x = wide + Math.sin(t * 7) * 8
  if (layer === "back") {
    light(brush, c, x, y, 194, 176, a)
    return
  }
  const h = 16
  brush
    .polygon([
      [x - h, y - h],
      [x, y - h - 10],
      [x + h, y - h],
      [x + 11, y + h],
      [x - 11, y + h],
    ])
    .fill({ color: c.glow, alpha: a })
    .stroke({ color: c.deep, width: 3.5, alpha: a })
  brush
    .moveTo(x - h - 2, y - h)
    .lineTo(x + h + 2, y - h)
    .moveTo(x - 14, y + h)
    .lineTo(x + 14, y + h)
    .stroke({ color: c.deep, width: 5, alpha: a })
  light(brush, c, x, y, 26 + 6 * Math.sin(37 * t), 46, a)
  glint(brush, c, x, y, 68, a, t)
  sparks(brush, c, [x, y], t, 1, 33, -1.57, 2, 13)
}

// 逆轉時針和分針，刻度從外側依序拼回原位。
export const rewind: SupportPainter = (brush, { progress: t, strength: a, layer, tall }, c) => {
  if (layer === "back") return
  const y = -tall * 0.5
  const r = Math.min(48, tall * 0.42)
  const angle = -Math.PI * (0.5 + easeOut(t) * 3.8)
  brush
    .circle(0, y, r)
    .fill({ color: c.deep, alpha: a * 0.5 })
    .stroke({ color: c.glow, width: 3, alpha: a })
  for (let i = 0; i < 12; i++) {
    const theta = (i * Math.PI) / 6
    const radius = r + 26 * (1 - easeOut(t * 3 - i / 11))
    const x = Math.cos(theta),
      h = Math.sin(theta)
    brush.moveTo(x * radius, y + h * radius).lineTo(x * (radius - 7), y + h * (radius - 7))
  }
  brush.stroke({ color: c.core, width: 2, alpha: a })
  for (const [theta, d] of [
    [angle, r * 0.86],
    [angle / 4, r * 0.6],
  ]) {
    brush.moveTo(0, y).lineTo(d * Math.cos(theta), y + d * Math.sin(theta))
  }
  brush.stroke({ color: c.glow, width: 5, alpha: a }).stroke({ color: c.core, width: 2, alpha: a })
  glint(brush, c, 0, y, 31, a, angle)
}

// 虛弱印記從兩側扣住目標，烙印完成後精氣沿裂口下墜。
export const brand: SupportPainter = (
  brush,
  { progress: t, strength: a, layer, tall, wide },
  c,
  colors,
) => {
  if (layer === "back") return
  const close = easeOut(t * 2.35)
  const y = -tall * 0.52 + easeIn(t) * 15
  const span = (wide + 21) * (1 - close)
  mist(brush, c, 0, y, 126, 113, a, t * 2)
  for (const side of [-1, 1]) {
    const x = side * span
    brush
      .moveTo(x + side * 38, y - 27)
      .lineTo(x + side * 19, y + 11)
      .lineTo(x + side * 32, y + 2)
      .lineTo(x, y + 36)
      .moveTo(x + side * 19, y - 31)
      .lineTo(x, y - 14)
      .lineTo(x + side * 12, y)
      .lineTo(x, y + 16)
    brush
      .stroke({ color: c.deep, width: 9, alpha: a })
      .stroke({ color: c.glow, width: 4, alpha: a })
      .stroke({ color: c.core, width: 1.3, alpha: a })
  }
  // 印記閉合後，兩股精氣從中央裂口向外流失。
  for (const side of [-1, 1]) {
    const color = colors.element(side === 1 ? "arcane" : "fire")
    for (let i = 0; i < 3; i++) {
      const u = clamp((t - 0.32 - i * 0.074) * 1.98)
      if (u <= 0 || u >= 1) continue
      const at = (v: number): Point => [
        side * (6 + (68 - 8 * i) * easeOut(v)),
        y - (21 + i * 12) * Math.sin(Math.PI * v) + 51 * v * v,
      ]
      const alpha = a * Math.sin(Math.PI * u)
      ribbon(brush, color, at(clamp(u - 0.37)), at(clamp(u - 0.18)), at(u), 6, alpha)
      glint(brush, color, ...at(u), 36, alpha, u)
    }
  }
  glint(brush, c, 0, y, 81, a * close * (1 - t), 0.63)
  sparks(brush, c, [0, y], (t - 0.35) * 1.67, 0.68, 16, 1.57, 1.38, 17)
}

export const daze: SupportPainter = (
  brush,
  { progress: t, strength: a, layer, tall },
  c,
  colors,
) => {
  if (layer === "back") return
  const gold = colors.element("star")
  const temple = -tall * 0.9
  glint(brush, c, 0, temple, 128, (1 - easeIn(t * 3.5)) * a, 0.61)
  sparks(brush, gold, [0, temple], t * 2.1, 0.84, 23, -Math.PI / 2, 3.7, 14)
  for (let i = 0; i < 5; i++) {
    const theta = t * 9 + i * Math.PI * 0.4
    const x = Math.cos(theta) * 42
    const y = temple + Math.sin(theta) * 12 + 6 * Math.sin(t * 18)
    ribbon(brush, c, [Math.cos(theta - 1) * 42, y - 21], [x, y - 16], [x, y], 4, a)
    drawShape(brush, {
      shape: "star",
      x,
      y,
      radius: 10 + Math.sin(theta) * 4,
      rotation: t * 6 + i,
      alpha: a,
      colors: gold,
    })
  }
}

// 晶泉癒合由裂片回填，輪流照亮晶面。
export const mend: SupportPainter = (brush, { progress: t, strength: a, layer, tall, wide }, c) => {
  if (layer === "back") {
    light(brush, c, 0, -tall * 0.44, wide * 3, tall * 1.45, a)
    return
  }
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI * 0.2
    const join = easeOut((t - i * 0.031) * 1.8)
    const x = wide * Math.sin(angle) * (1.64 - join)
    const y = -tall * 0.51 + tall * 0.47 * Math.cos(angle) * (1.48 - 0.75 * join)
    const alpha = a * (1 - easeIn((t - 0.57) * 2.4))
    brush.stamp(crystal(c), x, y, 12 + join * 10, 27 + join * 12, alpha, angle + join * 0.67)
    glint(brush, c, x, y, 39, alpha * Math.sin(join * 2), angle)
  }
}
