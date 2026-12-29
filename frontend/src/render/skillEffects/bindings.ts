import { glint, mist } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, type Point } from "./brush"
import { light, sparks } from "./light"
import { crystal } from "./motifs"
import { drawShape } from "./shapes"
import type { SupportPainter } from "./support"

// 霜息先掠過膝邊，再從接觸地面的地方結出一排高低不一的冰柱。
export const frost: SupportPainter = (
  b,
  { from, tall, wide, progress: t, strength: a },
  ice,
  colors,
) => {
  const air = colors.element("arcane")
  const head = easeOut(t * 2.4)
  const tail = easeIn((t - 0.39) * 2.3)
  const plume = (u: number): Point => [
    mix(from[0], 21, u),
    mix(from[1], -tall * 0.19, u) - Math.sin(u * Math.PI) * 14,
  ]
  if (head > tail) {
    for (let i = 0; i < 17; i++) {
      const age = (i / 17 + t * 1.8) % 1
      const u = mix(tail, head, age)
      const [x, y] = plume(u)
      const width = 21 + 67 * u
      const h = y + Math.sin(i * 7.72 + u * 6) * width * 0.38
      const alpha = a * Math.sin(age * Math.PI) * (1 - tail)
      mist(b, ice, x, h, width * 1.54, width, alpha, age * 3)
      if (i % 3 === 0)
        drawShape(b, {
          shape: "flake",
          x,
          y: h,
          radius: 4 + 5 * u,
          rotation: age * 6,
          alpha,
          colors: ice,
        })
    }
    for (let i = 0; i < 9; i++) {
      const u = (i / 9 + t * 2) % 1
      const [x, y] = plume(mix(tail, head, u))
      const dy = Math.sin(i * 13 + u * 7) * (4 + 26 * u)
      light(b, ice, x, y + dy, 28 + u * 22, 6, a * (1 - tail) * Math.sin(Math.PI * u), dy * 0.014)
    }
  }
  const freeze = easeOut((t - 0.17) * 3)
  light(b, ice, 0, -3, 193 * freeze, 38, a * freeze)
  for (let i = -4; i <= 4; i++) {
    const rise = easeOut((t - 0.16 - (i + 4) * 0.035) * 4.4)
    if (!rise) continue
    const x = i * wide * 0.18
    const r = (0.31 + Math.sin(3.4 * i + 0.2) ** 2 * 0.26) * tall * rise
    const tilt = i * 0.124
    b.stamp(crystal(i % 3 ? ice : air), x, -r * 0.43, 24 * rise, r, a, tilt)
    glint(b, ice, x + Math.sin(tilt) * r * 0.49, -r * 0.87, 28, a * (1 - t), tilt)
  }
}

// 針從一側入布、另一側穿出，兩股線交錯收緊；已經縫好的線跟著縮短。
export const stitch: SupportPainter = (
  b,
  { tall, wide, progress: t, strength: a },
  steel,
  colors,
) => {
  const thread = colors.element("fury")
  const tight = easeOut((t - 0.48) * 3.4)
  const span = (wide * 0.6 + 12) * (1 - tight * 0.48)
  const y = -tall * 0.75
  const row = tall * 0.128
  for (const side of [-1, 1]) {
    const hole = (i: number): Point => [span * side * (i % 2 ? -1 : 1), y + row * i]
    for (let i = 0; i < 5; i++) {
      const u = clamp((t - 0.05 * Number(side === 1)) * 7 - i)
      if (!u) continue
      const start = hole(i),
        end = hole(i + 1)
      const x = mix(start[0], end[0], u)
      const h = mix(start[1], end[1], u)
      const bend = (1 - tight) * Math.sin(Math.PI * u) * 17
      b.moveTo(...start)
        .quadraticCurveTo((x + start[0]) / 2, h - row - bend + row * 0.5 * tight, x, h)
        .stroke({ color: thread.deep, width: 5, alpha: a })
        .stroke({ color: thread.glow, width: 2.8, alpha: a })
        .stroke({ color: steel.core, width: 1, alpha: a })
      b.circle(...start, 2.7).fill({ color: thread.deep, alpha: a })
      if (u < 1) {
        const dir = Math.sign(end[0] - start[0])
        const tip: Point = [x + dir * 35, h + 5]
        b.polygon([[x, h - 2], tip, [x, h + 2]])
          .fill({ color: steel.core, alpha: a })
          .stroke({ color: steel.deep, width: 1, alpha: a })
        b.ellipse(x, h, 5, 2).stroke({ color: steel.core, width: 1.7, alpha: a })
        glint(b, steel, ...tip, 30, a, u)
      }
    }
    light(b, thread, span * side, y + 2 * row, 23, 117, tight * a * 0.76)
  }
  sparks(b, steel, [0, -tall * 0.5], (t - 0.65) * 3, 0.7, 102, 0, Math.PI * 2, 13)
}

// 兩條觸手自地底反向交纏，末梢繼續捲曲，吸盤沿著真正長出的部分排列。
export const bind: SupportPainter = (b, { tall, wide, progress: t, strength: a }, c, colors) => {
  const shadow = colors.element("dark")
  const tighten = easeOut((t - 0.34) * 2.9)
  for (const side of [-1, 1]) {
    const head = easeOut((t - (side === 1 ? 0.08 : 0)) * 1.7)
    const point = (u: number): Point => [
      side *
        ((wide + 13 - 22 * tighten) * Math.cos(u * 8.1 + 0.11) +
          u ** 3 * 18 * Math.sin(u * 18 + t * 4)),
      -tall * (0.84 + side * 0.11) * u - 7 + 17 * u ** 3 * Math.sin(u * 17 + t * 7),
    ]
    mist(b, shadow, ...point(0), 94, 54, a, t * side)
    // 沿法線收尖，整條外緣只填色一次，避免每個接點留下小圓圈。
    const spine = Array.from({ length: 31 }, (_, i) => {
      const u = (head * i) / 30
      const [x, y] = point(u)
      const [aheadX, aheadY] = point(u + 0.008)
      const w = (1 + 10 * (1 - u) ** 0.66) / Math.max(0.01, Math.hypot(aheadX - x, aheadY - y))
      return { x, y, dx: (aheadY - y) * w, dy: (x - aheadX) * w }
    })
    const strip = (width: number) => {
      for (const dir of [-1, 1]) {
        for (let i = 0; i < spine.length; i++) {
          const { x, y, dx, dy } = spine[dir === 1 ? i : spine.length - 1 - i]
          const px = x + width * dx * dir,
            py = y + width * dy * dir
          if (dir === -1 && i === 0) b.moveTo(px, py)
          else b.lineTo(px, py)
        }
      }
      return b
    }
    strip(1).fill({ color: c.deep, alpha: a }).stroke({ color: shadow.deep, width: 3, alpha: a })
    strip(0.63).fill({ color: c.glow, alpha: a * 0.71 })
    for (let i = 2; i < spine.length; i += 3) {
      const { x, y } = spine[i]
      b.circle(x, y, 4.6 * (1 - i / 32))
        .fill({ color: shadow.deep, alpha: a })
        .stroke({ color: c.core, width: 1.3, alpha: a })
    }
    light(b, c, ...point(head), 32, 36, a)
  }
}

// 書頁翻面時露出字跡，紙張在碰到護具後化成往下流的墨痕。
export const ink: SupportPainter = (
  b,
  { from, tall, wide, progress: t, strength: a },
  c,
  colors,
) => {
  const paper = colors.element("holy")
  const shadow = colors.part("bomb")
  for (let i = 0; i < 5; i++) {
    const u = clamp((t - i * 0.084) * 2.18)
    if (!u) continue
    const dx = (i % 2 ? 1 : -1) * wide * (0.25 + i * 0.11)
    const dy = -tall * (0.86 - i * 0.128)
    const x = mix(from[0], dx, u)
    const y = mix(from[1], dy, u) - Math.sin(Math.PI * u) * (51 + i * 8)
    const fade = a * (1 - easeIn((u - 0.77) * 4.4))
    const w = 17 * Math.cos(5.8 * u + i * 2)
    const corner = 5 * Math.sin(9 * u + i)
    const at = (sx: number, sy: number): Point => [
      x + sx * w + sy * corner,
      y + sy * 20 + sx * corner,
    ]
    if (fade > 0) {
      light(b, c, x, y, 76, 76, fade)
      b.polygon([at(-1, -1), at(1, -1), at(1, 0.57), at(0.41, 1), at(-1, 1)])
        .fill({ color: paper.core, alpha: fade })
        .stroke({ color: paper.deep, width: 1.8, alpha: fade })
      b.polygon([at(1, 0.57), at(0.41, 0.57), at(0.41, 1)]).fill({ color: paper.glow, alpha: fade })
      for (let j = 0; j < 5; j++)
        b.moveTo(...at(-0.67, -0.66 + j * 0.28)).lineTo(
          ...at(j % 2 ? 0.32 : 0.66, -0.66 + j * 0.28),
        )
      b.stroke({ color: shadow, width: 2, alpha: fade })
    }
    const seep = easeOut((u - 0.61) * 2.63)
    if (!seep) continue
    mist(b, c, dx, dy, 64, 92, a * seep, t + i)
    for (let j = -1; j <= 1; j++) {
      const h = dy + seep * (29 + Math.cos(j * 5 + i) * 17)
      const px = dx + j * 9
      b.moveTo(px, dy)
        .lineTo(px, h)
        .stroke({ color: shadow, width: 5, alpha: a })
        .stroke({ color: c.glow, width: 2, alpha: a })
      b.circle(px, h, 3).fill({ color: c.deep, alpha: a })
    }
  }
}

// 生氣被抽離，枝條從翠綠變焦枯，葉片沿著下垂的枝梢碎成灰。
export const wither: SupportPainter = (b, { progress: t, strength: a, tall, wide }, c, colors) => {
  const dry = colors.element("star")
  const wilt = easeIn((t - 0.12) * 1.42)
  for (const s of [-1, 1]) {
    const at = (u: number): Point => [
      s * (wide * 0.43 + u * 34 + Math.sin(6 * u) * 12),
      -tall * 0.86 * u * (1 - 0.56 * wilt * u),
    ]
    const head = easeOut(t * 4)
    b.moveTo(...at(0))
    for (let i = 1; i <= 15; i++) b.lineTo(...at((i * head) / 15))
    b.stroke({ color: colors.part("crack"), width: 5, alpha: a }).stroke({
      color: c.glow,
      width: 2,
      alpha: a * (1 - wilt),
    })
    for (let i = 0; i < 6; i++) {
      const u = (i + 1) / 6
      if (head < u) continue
      const [x, y] = at(u)
      const fall = easeIn((t - 0.28 - i * 0.036) * 1.82)
      const d = s * (i % 2 ? 1 : -1)
      const end: Point = [x + 24 * d * (1 - fall), y - 25 + 51 * wilt + fall * 26]
      const p = wilt + fall > 0.33 ? dry : c
      b.moveTo(x, y)
        .quadraticCurveTo(x + 26 * d, y - 4, ...end)
        .quadraticCurveTo(x, y - 12, x, y)
        .fill({ color: p.deep, alpha: a * (1 - fall) })
        .stroke({ color: p.glow, width: 2, alpha: a * (1 - fall) })
      light(b, p, ...end, 40, 22, a * (1 - fall))
      for (let j = 0; j < 4; j++) {
        const px = end[0] + Math.sin(j * 4 + i) * 24 * fall
        const py = end[1] + (18 + j * 17) * fall
        b.circle(px, py, 1.3 + (j % 2)).fill({ color: colors.part("crack"), alpha: a * fall })
      }
    }
  }
}
