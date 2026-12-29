import type { EffectElement, TrailColor } from "../../game/skillEffectTable"

// 一個元素的亮心、柔光與描邊
export type ElementColors = { readonly core: string; readonly glow: string; readonly deep: string }

export type EffectColors = {
  readonly element: (element: EffectElement) => ElementColors
  // 刀光的顏色與描邊；用元素色時是它的柔光與描邊
  readonly trail: (color: TrailColor) => { readonly fill: string; readonly edge: string }
  readonly part: (part: EffectPart) => string
}

export type EffectPart =
  | "bomb"
  | "arrowhead"
  | "tooth"
  | "debris"
  | "crack"
  | "dust"
  | "obsidian"
  | "amethyst"
  | "rupture"
  | "crimson"

// 色碼都在 theme.css（--effect-…），掛上特效層時讀一次；讀過的留著，每一幀不再問樣式
export const readEffectColors = (host: Element): EffectColors => {
  const style = getComputedStyle(host)
  const known = new Map<string, string>()
  const read = (name: string) => {
    const found = known.get(name) ?? style.getPropertyValue(`--effect-${name}`).trim()
    known.set(name, found)
    return found
  }
  const palette = new Map<EffectElement, ElementColors>()
  const element = (name: EffectElement) => {
    const cached = palette.get(name)
    if (cached) return cached
    const colors = {
      core: read(`${name}-core`),
      glow: read(`${name}-glow`),
      deep: read(`${name}-deep`),
    }
    palette.set(name, colors)
    return colors
  }
  return {
    element,
    trail: (color) => {
      if (color === "white" || color === "amber" || color === "gold")
        return { fill: read(`trail-${color}`), edge: read("trail-edge") }
      const { glow, deep } = element(color)
      return { fill: glow, edge: deep }
    },
    part: read,
  }
}
