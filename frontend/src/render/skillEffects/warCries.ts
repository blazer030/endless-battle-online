import { glint, mist, shockwave } from "./atmosphere"
import { clamp, easeIn, easeOut, type Point } from "./brush"
import { light, ribbon, sparks } from "./light"
import { lion } from "./lion"
import { warHelm } from "./motifs"
import type { SupportPainter } from "./support"

// 獅鬃先蓄勢，張口的瞬間把氣浪向前推出。前後兩層共用鬃毛的根部。
export const roar: SupportPainter = (
  brush,
  { tall, progress: t, strength: a, layer },
  c,
  colors,
) => {
  const gold = colors.element("star")
  const rise = easeOut(t * 4)
  const shout = easeOut((t - 0.19) * 4.7)
  const release = easeIn((t - 0.56) / 0.44)
  const jaw = shout * (1 - release)
  const alpha = a * (1 - release)
  const scale = 0.42 + 0.38 * rise + 0.21 * shout + 0.16 * release
  const x = 34 + 35 * rise + 20 * shout + 14 * release
  const y = -tall * 0.58 + 19 - 27 * rise - 8 * shout
  const at = (dx: number, dy: number): Point => [x + scale * dx, y + scale * dy]
  if (layer === "back") {
    light(brush, c, x, y, 220 * scale, 189 * scale, alpha)
    for (let i = 0; i < 7; i++) {
      const phase = (i / 7 + t * 1.6) % 1
      const py = -tall * phase
      const px = 18 + 47 * Math.cos(i * 4) - 24 * phase
      mist(brush, c, px, py, 72, 124, Math.sin(phase * Math.PI) * alpha, -0.36)
    }
    shockwave(brush, c, [0, -4], 83, 17, (t - 0.16) * 1.42, 10, a)
    sparks(brush, gold, [8, -6], t, 1.57, 12, -1.72, 2, 24)
    return
  }
  for (let i = 0; i < 9; i++) {
    const angle = i * 0.68 + 0.18 * Math.sin(i + t * 8)
    const r = 53 + 12 * Math.sin(t * 18 + i * 4)
    const outer = at(r * Math.cos(angle) - 12, r * Math.sin(angle) - 7)
    mist(brush, c, ...outer, 64, 77, alpha * 0.84, angle + t * 2)
    ribbon(brush, gold, at(0, 0), at(32 * Math.cos(angle), 31 * Math.sin(angle)), outer, 15, alpha)
  }
  lion(brush, colors, c, { at, scale, alpha, jaw, t })
  const burst = clamp((t - 0.2) / 0.76)
  if (burst <= 0) return
  const reach = easeOut(burst)
  const power = a * (1 - burst) * shout
  const throat = at(10, 12 + 15 * jaw)
  const mouth = at(26 + 17 * reach, 14 + 12 * jaw)
  light(brush, c, ...throat, 37, 35, power * 0.78)
  ribbon(brush, c, throat, at(21, 12 + 15 * jaw), mouth, 6, power * 0.77)
  light(brush, c, ...mouth, 48, 31, power * 0.86)
  for (let i = -4; i <= 4; i++) {
    const angle = i * 0.28
    const r = (i % 2 ? 39 : 58) * reach
    const tip: Point = [mouth[0] + r * Math.cos(angle), mouth[1] + r * Math.sin(angle)]
    const bend: Point = [mouth[0] + r * 0.36, mouth[1] + i * (9 + 3 * Math.sin(t * 34 + i)) * reach]
    ribbon(brush, i % 2 ? gold : c, mouth, bend, tip, i % 2 ? 3 : 8, power)
  }
  shockwave(brush, c, [mouth[0] + reach * 22, mouth[1]], 23, 72, burst, 61, power)
  sparks(brush, gold, mouth, burst, 0.87, 16, 0, 2.9, 19)
}

// 殘旗軍魂的呼聲由近到遠傳開，每一聲帶起一副空盔和一條逐漸消散的魂尾。
export const echo: SupportPainter = (
  brush,
  { tall, progress: t, strength: a, layer },
  c,
  colors,
) => {
  const cold = colors.element("ice")
  const y = -tall * 0.66
  if (layer === "back") {
    mist(brush, c, 32, y, 204, 145, a, t)
    light(brush, c, 18, -7, 185, 41, a)
    return
  }
  for (let i = 2; i >= 0; i--) {
    const u = clamp((t - 0.145 * i) / 0.71)
    if (u <= 0 || u >= 1) continue
    const rise = easeOut(u * 1.35)
    const fade = a * Math.sin(Math.PI * u) ** 0.65
    const x = 15 + (46 + i * 32) * rise + 10 * u
    const h = y + 42 - (i % 2 === 0 ? 45 : 95) * rise - 9 * Math.sin(u * 6)
    const size = (63 - i * 6) * (0.56 + 0.62 * rise)
    const base: Point = [15 + i * 12, -5]
    for (const side of [-1, 1]) {
      const end: Point = [x + side * size * 0.21, h + 4]
      const mid: Point = [x - 41 + side * 31 + 10 * Math.sin(t * 15 + i), h + 55]
      ribbon(brush, c, base, mid, end, 20, fade * 0.84)
      mist(brush, c, x - 12 * side, h + 19, 69, 98, fade * 0.8, 0.63 * side - u)
    }
    light(brush, c, x, h, size * 1.53, size * 1.91, fade)
    brush.stamp(warHelm(c), x, h, size, size, fade, 0.17 - 0.33 * u)
    glint(brush, cold, x + size * 0.13, h, size * 0.51, fade, 0.1)
    const breath = clamp((u - 0.18) * 1.4)
    if (!breath) continue
    for (const side of [-1, 1]) {
      const tip: Point = [x + 39 * breath, h + side * 29 * breath]
      ribbon(
        brush,
        c,
        [x + 8, h + 10],
        [x + 27, h + 12 + 14 * side * Math.sin(11 * u)],
        tip,
        6,
        fade * (1 - breath),
      )
    }
    sparks(brush, cold, [x + 10, h + 6], breath, 0.6, i + 5, -0.18, 1.74, 7)
  }
}
