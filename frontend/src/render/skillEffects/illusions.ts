import { glint, mist } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, type Point } from "./brush"
import { light, sparks } from "./light"
import { drawShape } from "./shapes"
import type { SupportPainter } from "./support"

// 迷霧從施術者一側橫過視線，霧中幾隻眼睛先後睜開，再被下一股霧吞沒。
export const whispers: SupportPainter = (
  b,
  { tall, wide, progress: t, strength: a },
  c,
  colors,
) => {
  const dark = colors.element("dark")
  const y = -tall * 0.75
  for (let i = 0; i < 14; i++) {
    const u = (t * 0.96 + i / 14) % 1
    const alpha = Math.sin(u * Math.PI) * a
    const x = (wide + 67) * (u * 2 - 1)
    const h = y + Math.sin(i * 13 + u * 4) * 28
    mist(b, i % 3 ? c : dark, x, h, 140, 66, alpha * 0.86, u - 0.57)
  }
  for (let i = 0; i < 3; i++) {
    const u = clamp((t - 0.12 * i) * 1.45)
    const blink = easeOut(u * 5) * (1 - easeIn(u))
    const x = (i - 1) * (wide * 0.72 + 5) + 13 * u - 9
    const h = y + (i === 1 ? -17 : 7)
    const r = blink * (i === 1 ? 21 : 14)
    b.moveTo(x - r, h)
      .quadraticCurveTo(x, h - r, x + r, h)
      .quadraticCurveTo(x, h + r, x - r, h)
      .fill({ color: dark.deep, alpha: a })
      .stroke({ color: c.core, width: 1.6, alpha: a * blink })
    const px = x + r * 0.46 * Math.sin(u * 6)
    light(b, dark, px, h, 49, 17, a * blink)
    b.ellipse(px, h, 2.7 * blink, r * 0.42).fill({ color: c.core, alpha: a })
  }
}

// 怨靈拉著殘煙靠近，在耳邊張口長嘆。
export const lament: SupportPainter = (b, { tall, progress: t, strength: a }, c, colors) => {
  const shade = colors.part("bomb")
  for (let i = 0; i < 3; i++) {
    const u = clamp((t - i * 0.13) * 1.37)
    const alpha = a * Math.sin(Math.PI * u)
    const s = i % 2 ? 1 : -1
    const x = s * (75 - 46 * easeOut(u * 2)) + Math.sin(t * 7 + i) * 22
    const y = -tall * (0.18 + i * 0.13 + 0.57 * u)
    const w = 18 + 8 * alpha
    const at = (dx: number, dy: number): Point => [x + dx * w, y + dy * w]
    const tail: Point = [x + 35 * Math.sin(t * 7 + i), y + 93]
    mist(b, c, x, y + 15, 104, 147, alpha, t * 2)
    b.moveTo(...at(-1, 0))
      .quadraticCurveTo(...at(-1, -1.35), ...at(0, -1.24))
      .quadraticCurveTo(...at(1.12, -1.22), ...at(1, 0))
      .quadraticCurveTo(...at(0.35, 1.4), ...tail)
      .quadraticCurveTo(...at(-1.21, 1.4), ...at(-1, 0))
      .fill({ color: c.glow, alpha: alpha * 0.81 })
      .stroke({ color: c.core, width: 1.6, alpha })
    for (const side of [-1, 1])
      b.ellipse(...at(side * 0.4, -0.29), w * 0.15, w * 0.25).fill({ color: shade, alpha })
    b.ellipse(x, y + w * 0.36, w * 0.29, w * (0.14 + 0.47 * alpha)).fill({ color: shade, alpha })
    light(b, c, x, y - w * 0.79, w * 2.6, w, alpha * 0.67)
  }
}

// 蝶翼開闔，鱗粉留在飛過的位置，慢半拍落向角色眼前。
export const pollen: SupportPainter = (b, { tall, progress: t, strength: a }, gold, colors) => {
  const purple = colors.element("dark")
  const blue = colors.element("arcane")
  for (let i = 0; i < 3; i++) {
    const at = (u: number): Point => [
      -111 + u * 189 + 11 * Math.cos(i * 5 + u * 6),
      -tall * (0.55 + i * 0.17) - 29 * Math.sin(u * 8 + i * 4),
    ]
    const u = clamp(1.46 * t - i * 0.19)
    if (!u) continue
    const [x, y] = at(u)
    const flap = 0.21 + 0.79 * Math.abs(Math.cos(u * 14 + i))
    const c = i === 1 ? purple : blue
    light(b, gold, x, y, 81, 72, a)
    for (const side of [-1, 1]) {
      const p = (dx: number, dy: number): Point => [x + dx * flap * side, y + dy]
      b.moveTo(x, y)
        .quadraticCurveTo(...p(14, -24), ...p(30, -18))
        .quadraticCurveTo(...p(29, -2), ...p(14, 2))
        .quadraticCurveTo(...p(23, 11), ...p(13, 16))
        .quadraticCurveTo(...p(3, 17), x, y)
        .fill({ color: c.deep, alpha: a })
        .stroke({ color: gold.glow, width: 2, alpha: a })
      b.ellipse(...p(17, -8), 5 * flap, 4).fill({ color: c.glow, alpha: a })
      b.circle(...p(11, 8), 2.5).fill({ color: gold.core, alpha: a })
    }
    b.line([
      [x, y - 8],
      [x, y + 10],
    ]).stroke({ color: gold.core, width: 2, alpha: a })
    for (let j = 0; j < 20; j++) {
      const age = (j / 20 + t * 1.28) % 1
      const [px, h] = at(u - age * 0.42)
      const fx = px + Math.sin(i + j * 5) * 27,
        fy = h + age * (52 + Math.sin(j * 15) * 25)
      const opacity = a * (1 - age)
      if (j % 4 === 0) glint(b, gold, fx, fy, 22, opacity, age)
      b.circle(fx, fy, 1 + (j % 3)).fill({ color: j % 2 ? gold.core : c.glow, alpha: opacity })
    }
  }
}

// 音符順著逐漸下垂的五線譜滑落，低音越來越慢。
export const lullaby: SupportPainter = (b, { tall, from, progress: t, strength: a }, c, colors) => {
  const ice = colors.element("ice")
  const head = easeOut(t * 1.57)
  const at = (u: number): Point => [
    mix(from[0], 47, u),
    mix(from[1], -tall * 0.81, u) -
      42 * Math.sin(u * 5 - t * 4) * Math.sin(u * Math.PI) +
      74 * easeIn(t) * u,
  ]
  for (let i = -2; i <= 2; i++) {
    for (let j = 0; j <= 21; j++) {
      const [x, y] = at((head * j) / 21)
      if (j) b.lineTo(x, y + i * 5)
      else b.moveTo(x, y + i * 5)
    }
  }
  b.stroke({ color: c.deep, width: 2.7, alpha: a * 0.7 }).stroke({
    color: c.glow,
    width: 1,
    alpha: a,
  })
  for (let i = 0; i < 7; i++) {
    const u = head - i * 0.135 * (1 - easeIn(t) * 0.42)
    if (u < 0) continue
    const [x, y] = at(u)
    drawShape(b, {
      shape: "note",
      x,
      y: y - 6 + (i % 3) * 6,
      radius: i % 2 ? 9 : 13,
      colors: i % 2 ? c : ice,
      alpha: a,
    })
  }
}

// 葬心封住聲音，兩瓣心在脈動時裂開，最後只剩橫過心口的封條。
export const heartSeal: SupportPainter = (b, { tall, progress: t, strength: a }, c, colors) => {
  const red = colors.element("fury")
  const y = -tall * 0.52
  const split = easeOut((t - 0.23) * 4.1)
  const seal = easeOut((t - 0.41) * 3)
  const pulse = (0.94 + 0.09 * Math.sin(t * 23)) * easeOut(t * 6)
  light(b, c, 0, y, 142, 145, a)
  for (const s of [-1, 1]) {
    const at = (dx: number, dy: number): Point => [
      s * (dx * pulse + split * (11 + dy * 0.11)),
      y + dy * pulse + t * split * 13,
    ]
    b.moveTo(...at(0, -21))
      .quadraticCurveTo(...at(37, -60), ...at(41, -13))
      .quadraticCurveTo(...at(44, 6), ...at(0, 38))
      .lineTo(...at(-s * 6, 13))
      .lineTo(...at(s * 6, 5))
      .lineTo(...at(-s * 5, -7))
      .lineTo(...at(0, -21))
      .fill({ color: red.deep, alpha: a })
      .stroke({ color: red.glow, width: 2.5, alpha: a })
    glint(b, red, ...at(21, -22), 27, a, t)
    const x = s * 60 * seal
    b.line([
      [x, y - 6],
      [0, y + 3],
      [-x, y + 9],
    ])
      .stroke({ color: c.deep, width: 10, alpha: seal * a })
      .stroke({ color: c.glow, width: 3, alpha: seal * a })
  }
  sparks(b, red, [0, y], (t - 0.23) * 1.46, 0.7, 18, 1.57, 1.2, 10)
}

// 鬼面從黑霧浮出，彎角向上挑，四枚獠牙隨上下顎咬合。
export const demon: SupportPainter = (b, { progress: t, strength: a, tall }, c, colors) => {
  const fire = colors.element("fire")
  const y = -tall * 0.54
  const r = 0.42 + 0.58 * easeOut(t * 3.2)
  const jaw = 22 * Math.sin(Math.PI * clamp((t - 0.13) * 1.6))
  mist(b, c, 0, y, 165, 158, a, t * 3)
  for (const side of [-1, 1]) {
    const at = (x: number, h: number): Point => [x * side * r, y + h * r]
    b.moveTo(...at(22, -22))
      .quadraticCurveTo(...at(46, -34), ...at(49, -62))
      .quadraticCurveTo(...at(56, -18), ...at(32, -7))
      .fill({ color: fire.glow, alpha: a })
      .stroke({ color: c.core, width: 2, alpha: a })
    b.polygon([at(0, -36), at(39, -22), at(35, 4), at(46, 13), at(19, 17), at(0, 7)])
      .fill({ color: c.deep, alpha: a })
      .stroke({ color: c.glow, width: 2, alpha: a })
    b.polygon([at(5, -4), at(32, -15), at(18, 0)]).fill({ color: fire.core, alpha: a })
    light(b, fire, ...at(18, -5), 41, 12, a, -side * 0.4)
    b.polygon([at(0, 19 + jaw), at(31, 11 + jaw), at(19, 29 + jaw), at(0, 36 + jaw)])
      .fill({ color: c.deep, alpha: a })
      .stroke({ color: c.glow, width: 2, alpha: a })
    b.polygon([at(16, 10), at(28, 12), at(19, 25)]).fill({ color: c.core, alpha: a })
    b.polygon([at(6, 19 + jaw), at(13, 17 + jaw), at(11, 8 + jaw)]).fill({
      color: c.core,
      alpha: a,
    })
  }
  sparks(b, fire, [0, y + 16], (t - 0.69) * 3.32, 1, 3, 0, Math.PI * 2, 21)
}
