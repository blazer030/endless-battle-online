import type { MagicLook } from "../../game/skillEffectTable"
import { glint, mist } from "./atmosphere"
import { clamp, easeOut, mix, type Brush, type Point } from "./brush"
import type { EffectColors, ElementColors } from "./colors"
import { light, ribbon } from "./light"
import { drawShape } from "./shapes"
import type { StrikeFrame } from "./physical"

const globule = (brush: Brush, c: ElementColors, [x, y]: Point, r: number, a: number) => {
  light(brush, c, x, y, r * 3.6, r * 3.6, a * 0.76)
  brush
    .circle(x, y, r)
    .fill({ color: c.deep, alpha: a * 0.81 })
    .stroke({ color: c.glow, width: 2, alpha: a })
  brush.ellipse(x - r * 0.24, y - r * 0.4, r * 0.42, r * 0.22).fill({ color: c.core, alpha: a })
  brush.circle(x + r * 0.42, y + r * 0.39, r * 0.18).fill({ color: c.glow, alpha: a })
}

export const spellFlight = (
  brush: Brush,
  look: MagicLook,
  { source, body, travel, impact }: StrikeFrame,
  strike: number,
  colors: EffectColors,
) => {
  const { flight, element } = look
  const t = travel ?? 1
  const fade = 1 - easeOut((impact ?? 0) * 2.46)
  const alpha = easeOut(t * 4) * fade
  if (alpha <= 0) return
  const c = colors.element(element)
  const side = strike % 2 === 0 ? 1 : -1
  const at = (u: number, lift: number): Point => [
    mix(source.x, 2, u),
    mix(source.y, body, u) - lift * 4 * u * (1 - u),
  ]
  switch (flight) {
    case "glob": {
      // 毒沫分成一串大小不等的氣泡，熔液則拖著會下墜的黏絲。
      const acid = element === "poison"
      for (let i = 6; i >= 0; i--) {
        const u = clamp(t - i * 0.041 * fade)
        const [x, y] = at(u, acid ? 45 + 19 * Math.sin(i * 4) : 31)
        const r = i === 0 ? (acid ? 12 : 17) : 9 - i * 0.81
        const h = y + (acid ? 0 : i * i * 0.75 * t)
        mist(brush, c, x, h, 42, 39, alpha * 0.68, i + t)
        if (!acid && i > 0) {
          ribbon(brush, c, [x, h], [x + 15, h + 4], at(t, 31), r * 1.6, alpha)
          light(brush, c, x, h + 7, r, 23, alpha)
        }
        globule(brush, c, [x, h], r, alpha)
      }
      return
    }
    case "mistBlades": {
      // 由霧氣裡凝出半月刃，第二片從相反方向切回。
      const [x, y] = at(t, side * 28)
      const angle = side * (t - 0.48) * 2
      const p = (dx: number, dy: number): Point => [
        x + dx * Math.cos(angle) - dy * Math.sin(angle),
        y + dx * Math.sin(angle) + dy * Math.cos(angle),
      ]
      for (let i = 0; i < 8; i++) {
        const u = clamp(t - i * 0.085)
        const [px, py] = at(u, side * 28)
        mist(brush, c, px, py + 27 * Math.sin(i * 2 + t * 4), 69, 56, alpha * (1 - i / 9), i + t)
      }
      brush
        .moveTo(...p(-26, -49))
        .quadraticCurveTo(...p(60, 0), ...p(-26, 49))
        .quadraticCurveTo(...p(26, 0), ...p(-26, -49))
        .fill({ color: c.glow, alpha })
        .stroke({ color: c.deep, width: 3, alpha })
        .stroke({ color: c.core, width: 1.6, alpha })
      ribbon(brush, c, p(-9, -54), p(62, 0), p(-9, 54), 4, alpha)
      glint(brush, c, ...p(16, 0), 52, alpha, angle)
      return
    }
    case "siren": {
      // 樂譜朝目標傳遞，音符沿波形前進，前緣凝成心形。
      const staff = (u: number): Point => {
        const [x, y] = at(u, 14)
        return [x, y + Math.sin(u * 9 - t * 6) * 16]
      }
      for (let j = -1; j <= 1; j++) {
        for (let i = 0; i <= 16; i++) {
          const [x, y] = staff(t * (1 - fade + (fade * i) / 16))
          if (!i) brush.moveTo(x, y + j * 6)
          else brush.lineTo(x, y + j * 6)
        }
      }
      brush
        .stroke({ color: c.deep, width: 3.5, alpha: alpha * 0.6 })
        .stroke({ color: c.glow, width: 1.75, alpha })
      for (let j = 0; j < 5; j++) {
        const [x, y] = staff(clamp(t - j * 0.18))
        drawShape(brush, {
          shape: "note",
          x,
          y: y - 4 * Math.sin(j * 4),
          radius: 10,
          colors: c,
          alpha: alpha * clamp(t * 5 - j),
        })
      }
      const [x, y] = staff(t)
      const gold = colors.element("star")
      light(brush, gold, x, y, 71, 71, alpha)
      brush
        .moveTo(x, y + 16)
        .quadraticCurveTo(x - 30, y - 5, x - 13, y - 13)
        .quadraticCurveTo(x - 5, y - 17, x, y - 7)
        .quadraticCurveTo(x + 5, y - 17, x + 13, y - 13)
        .quadraticCurveTo(x + 30, y - 5, x, y + 16)
        .fill({ color: gold.glow, alpha })
        .stroke({ color: gold.deep, width: 3, alpha })
        .stroke({ color: gold.core, width: 1.5, alpha })
      return
    }
    case "whispers": {
      // 低語分成三道幽影，尾跡在前進時相互纏繞。
      for (let i = -1; i <= 1; i++) {
        const along = (u: number): Point => {
          const [x, y] = at(u, 37 * i)
          return [x, y + 11 * Math.sin(u * 10 + i * 2)]
        }
        const u = clamp(t - Math.abs(i) * 0.13 * fade)
        const [x, y] = along(u)
        const tail = along(clamp(u - 0.37))
        const middle = along(clamp(u - 0.16))
        mist(brush, c, ...middle, 65, 49, alpha, t * 4 + i)
        ribbon(brush, c, tail, middle, [x, y], 14, alpha)
        brush
          .ellipse(x, y, 13, 16)
          .fill({ color: c.deep, alpha })
          .stroke({ color: c.glow, width: 2, alpha })
        for (const sign of [-1, 1])
          light(brush, c, x + 4 * sign + 2, y - 2, 7, 15, alpha, -sign * 0.38)
      }
    }
  }
}
