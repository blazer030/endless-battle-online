import { lock, breach, weaken, suppress, phalanx, judgment } from "./suppression"
import { whispers, lament, pollen, lullaby, heartSeal, demon } from "./illusions"
import { devour, siphon, interference, timeBite } from "./drains"
import { frost, stitch, bind, ink, wither } from "./bindings"
import { roar, echo } from "./warCries"
import type { SupportMotion } from "../../game/skillEffectTable"
import { raisedShield, sight } from "./armaments"
import { glint, mist, shockwave } from "./atmosphere"
import { clamp, easeIn, easeOut, mix, seeded, type Point } from "./brush"
import { discharge } from "./lightning"
import { brand, call, daze, growth, lantern, mend, moon, rewind, song, wings } from "./enchantments"
import { light, ribbon, sparks } from "./light"
import type { SupportPainter } from "./support"

// 反擊先接住來襲的刃，再從受力處反向劈開。堅守只架盾，不反斬。
const defend =
  (counter: boolean): SupportPainter =>
  (brush, { progress: t, strength: a, layer, wide, tall }, c, colors) => {
    const block = easeOut(t * 3)
    const parry = easeOut((t - 0.36) * 3)
    const x = wide * 0.8 + 12 - 14 * block + (counter ? 18 * parry : 0)
    const y = -tall * (0.3 + 0.16 * block)
    const height = Math.min(113, tall * 0.81 + 10)
    const metal = colors.element("arcane")
    if (layer === "back") {
      light(brush, c, x, y, height * 1.42, height * 1.68, a)
      return
    }
    const turn = counter ? parry : 0
    raisedShield(
      brush,
      metal,
      c,
      [x, y],
      height * block,
      0.87 - 0.3 * turn,
      0.35 - 0.54 * block + 0.4 * turn,
      a * (1 - turn * 0.52),
      t,
    )
    if (!counter) return
    const contact: Point = [x + height * 0.28, y - 7]
    const incoming = easeIn(t / 0.34)
    if (t < 0.38)
      ribbon(
        brush,
        c,
        [x + 120, y - 55],
        [x + 77, y - 35],
        [x + 122 - incoming * 96, y - 51 + incoming * 44],
        9,
        a,
      )
    const age = (t - 0.34) / 0.6
    if (age <= 0) return
    glint(brush, c, ...contact, 115, 1 - easeOut(age * 2.1), -0.35)
    sparks(brush, c, contact, age, 1, 98, -0.45, 3.6, 19)
    const tip: Point = [x + 21 + parry * 116, y + 28 - 94 * parry]
    ribbon(brush, c, [x - 11, y + 43], [x + 74 * parry, y + 39], tip, 16, a)
    ribbon(brush, c, [x + 17, y + 48], [x + 99 * parry, y + 30], tip, 4, a)
    light(brush, c, ...tip, 41, 19, a, -0.75)
  }

// 心眼從一線金光逐漸睜開，眼瞳掃過後在正中央收焦。
const insight: SupportPainter = (brush, { progress: t, strength: a, layer, tall }, c, colors) => {
  const open = easeOut((t - 0.08) * 3.4) * (1 - easeIn((t - 0.68) / 0.32))
  const y = -tall * 0.54
  const w = 48 * easeOut(t * 6)
  const h = 20 * open
  const dusk = colors.element("dark")
  if (layer === "back") {
    light(brush, c, 0, y, 234, 110, a * 0.9)
    return
  }
  const sweep = 1 - easeOut((t - 0.22) * 3)
  const x = 13 * Math.sin(8 * t) * sweep
  light(brush, c, 0, y, 247, 10, a)
  brush
    .moveTo(-w, y)
    .quadraticCurveTo(0, y - h * 2, w, y)
    .quadraticCurveTo(0, y + h * 2, -w, y)
    .fill({ color: dusk.deep, alpha: a * 0.91 })
    .stroke({ color: c.deep, width: 6, alpha: a })
    .stroke({ color: c.glow, width: 3.4, alpha: a })
    .stroke({ color: c.core, width: 1.4, alpha: a })
  for (const side of [-1, 1]) {
    ribbon(
      brush,
      c,
      [-w - 21, y + side * 4],
      [0, y + side * (h * 2.9 + 7)],
      [w + 21, y + side * 4],
      3,
      a * open,
    )
    glint(brush, c, side * w, y, 42, a, 0.45)
  }
  if (open <= 0) return
  brush
    .ellipse(x, y, 16, h * 0.86)
    .fill({ color: c.glow, alpha: a })
    .stroke({ color: c.core, width: 1.6, alpha: a })
  brush.ellipse(x, y, 4 + sweep * 6, h * 0.74).fill({ color: dusk.deep, alpha: a })
  glint(brush, c, x + 7, y - h * 0.46, 21, a, 0.48)
  light(brush, c, x, y, 8, 141, a * (1 - sweep) * (1 - t))
}

// 爆氣的外焰拔地而起，前景只有火舌和向兩側彈出的碎屑，保留角色輪廓。
const eruption =
  (charged: boolean): SupportPainter =>
  (brush, { progress: t, strength: a, layer, tall, wide }, c) => {
    if (layer === "back") {
      const rise = easeOut(t * 3.6)
      for (let i = -5; i <= 5; i++) {
        const x = i * wide * 0.22
        const wave = Math.sin(t * 24 + i * 9)
        const height = rise * tall * (1.35 + 0.16 * wave - 0.086 * Math.abs(i))
        const tip = x * 1.38 + 14 * Math.cos(t * 14 + i)
        mist(brush, c, x, -height * 0.51, wide * 1.5, height * 1.52, a * 0.88, wave * 0.21)
        brush
          .moveTo(x - 20, -3)
          .quadraticCurveTo(x - 8 + wave * 12, -height * 0.5, tip, -height)
          .quadraticCurveTo(x + 23 + wave * 10, -height * 0.4, x + 20, -3)
          .fill({ color: c.glow, alpha: 0.51 * a })
        ribbon(brush, c, [x, -3], [x + wave * 14, -height * 0.72], [tip, -height], 15, a)
      }
      return
    }
    light(brush, c, 0, -6, wide * 3.3, 25, a)
    if (charged) discharge(brush, c, [0, -tall * 0.51], 1.2, t, 15)
    shockwave(brush, c, [0, -3], wide * 1.7, 17, t * 1.7, 14, a)
    for (const side of [-1, 1]) {
      const x = wide * 0.7 * side
      for (let i = 0; i < 3; i++) {
        const age = (t * 1.5 + i / 3) % 1
        const y = -tall * 0.74 * age
        const dx = side * age * (34 + 11 * Math.sin(12 * age + i))
        const alpha = Math.sin(age * Math.PI) * a
        ribbon(brush, c, [x, -3], [x + dx * 0.35, y * 0.42], [x + dx, y], 7, alpha)
        light(brush, c, x + dx, y, 13, 39, alpha, 0.34 * side)
      }
      sparks(brush, c, [x, -7], t, 1.4, 27, -Math.PI / 2 + side * 0.43, 0.84, 15)
    }
  }

// 急影沿移動方向分三次錯開，殘線在落點追上前緣。
const sprint: SupportPainter = (brush, { progress: t, strength: a, tall, layer }, c) => {
  if (layer === "back") return
  const random = seeded(39)
  for (let i = 0; i < 21; i++) {
    const delay = random() * 0.42
    const u = clamp((t - delay) / 0.58)
    const sign = i % 3 === 1 ? -1 : 1
    const y = -tall * (0.08 + random() * 0.83)
    const x = sign * mix(-88, 116, u)
    const span = sign * (40 + random() * 84)
    const alpha = a * Math.sin(u * Math.PI)
    ribbon(
      brush,
      c,
      [x - span, y + 17],
      [x - span * 0.5, y - 2],
      [x, y],
      i % 4 === 0 ? 9 : 2,
      alpha,
    )
    light(brush, c, x, y, 58, 6, alpha)
  }
}

// 魔力奔流由腳下湧出，左右水柱向外翻捲，亮點沿同一條拋物線甩出。
const torrent: SupportPainter = (
  brush,
  { progress: t, strength: a, tall, wide, layer },
  c,
  colors,
) => {
  const glow = colors.element("thunder")
  const front = layer === "front"
  for (let i = 0; i < (front ? 4 : 6); i++) {
    const side = i % 2 === 0 ? 1 : -1
    const u = clamp((t - 0.032 * i) / 0.77)
    const h = tall * (front ? 0.47 : 1.05) * (1 + 0.13 * Math.cos(i * 1.85))
    const span = (wide + 25) * (1 + i * 0.039)
    const at = (v: number): Point => [
      side * (span * (0.23 + 0.81 * v) + 12 * Math.sin(i + v * 5 + t * 5)),
      -h * 4 * v * (1 - v) - 3,
    ]
    const from = at(easeIn(u))
    const to = at(easeOut(u))
    const middle = at((easeIn(u) + easeOut(u)) / 2)
    const control: Point = [
      2 * middle[0] - (from[0] + to[0]) / 2,
      2 * middle[1] - (from[1] + to[1]) / 2,
    ]
    const alpha = a * Math.sin(Math.PI * u)
    if (!front) {
      mist(brush, glow, ...middle, 65, h * 0.88, alpha * 0.75, -0.25 * side)
      glint(brush, c, ...to, 43, alpha, 0.4 * side)
    }
    ribbon(brush, i % 3 ? c : glow, from, control, to, front ? 5 : 15, alpha)
    for (let j = 0; j < 4; j++) {
      const age = (j / 4 + u * 1.41) % 1
      const [x, y] = at(age)
      light(
        brush,
        c,
        x + j * 4 * side,
        y - j * 7,
        9 + j * 2,
        28,
        alpha * Math.sin(age * Math.PI),
        (0.5 - age) * side,
      )
    }
  }
  if (front) {
    light(brush, c, 0, -3, wide * 2.45, 52, a)
    for (let i = 0; i < 3; i++) {
      const u = clamp((t - i * 0.13) / 0.71)
      const y = -tall * u
      const sign = i % 2 === 1 ? 1 : -1
      const width = wide * (1.4 - 0.52 * u)
      const alpha = Math.sin(Math.PI * u) * a
      ribbon(brush, c, [-sign * width, y - 2], [0, y + 31], [sign * width, y - 28], 8, alpha)
      light(brush, glow, sign * width, y - 28, 33, 18, alpha, -sign * 0.54)
    }
  }
}

// 魔劍從劍柄向劍尖鍍上一層元素，最後從刃口向外散去。
const enchant: SupportPainter = (brush, { progress: t, strength: a, tall, layer }, c) => {
  const h = tall * 0.82
  const lift = easeOut(t * 2.1)
  const x = 24 + 19 * lift
  const y = -h * (0.1 + lift * 0.88)
  if (layer === "back") {
    light(brush, c, x, y + h * 0.4, 103, h * 2, a, 0.32)
    return
  }
  const base: Point = [7, -h * 0.08]
  const tip: Point = [x, y]
  brush
    .polygon([base, [x * 0.44, -h * 0.41], tip, [x * 0.89, -h * 0.38]])
    .fill({ color: c.deep, alpha: a })
    .stroke({ color: c.glow, width: 3, alpha: a })
  ribbon(brush, c, base, [x * 0.5, y * 0.46], tip, 8, a)
  ribbon(brush, c, [-8, -h * 0.33], [17, -h * 0.27], [46, -h * 0.19], 7, a)
  glint(brush, c, ...tip, 61, a, t)
  sparks(brush, c, [x * 0.73, y * 0.74], t, 0.94, 22, -1, 2, 16)
}

const focus: SupportPainter = (brush, { layer, progress, strength, tall }, _, colors) => {
  if (layer === "front")
    sight(brush, colors, [0, -tall * 0.52], progress * 2.5, easeIn((progress - 0.68) * 3), strength)
}

export const supportMotions: Record<SupportMotion, SupportPainter> = {
  devour,
  siphon,
  interference,
  timeBite,
  whispers,
  lament,
  pollen,
  lullaby,
  heartSeal,
  demon,
  lock,
  breach,
  weaken,
  suppress,
  phalanx,
  judgment,
  frost,
  stitch,
  bind,
  ink,
  wither,
  roar,
  echo,
  counter: defend(true),
  guard: defend(false),
  insight,
  eruption: eruption(false),
  overload: eruption(true),
  sprint,
  torrent,
  enchant,
  focus,
  wings,
  anthem: song("anthem"),
  melody: song("melody"),
  dance: song("dance"),
  call,
  growth,
  mend,
  moon,
  lantern,
  brand,
  daze,
  rewind,
}
