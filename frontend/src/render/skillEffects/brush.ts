export type Point = readonly [x: number, y: number]

export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const easeOut = (value: number) => 1 - (1 - clamp(value)) ** 3
export const easeIn = (value: number) => clamp(value) ** 2
export const mix = (from: number, to: number, share: number) => from + (to - from) * share

// 固定種子的亂數：同一個特效每一幀擺在同樣的位置
export const seeded = (seed: number) => {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

type Ink = { color: string; alpha?: number }

// Canvas 2D 的小包裝：先描一段路徑，再上色或描邊；上完就換下一段
export class Brush {
  private readonly context: CanvasRenderingContext2D
  private fresh = true

  constructor(context: CanvasRenderingContext2D) {
    this.context = context
    context.lineJoin = "round"
    context.lineCap = "round"
  }

  circle(x: number, y: number, radius: number) {
    return this.ellipse(x, y, radius, radius)
  }

  ellipse(x: number, y: number, radiusX: number, radiusY: number) {
    const width = Math.max(0, radiusX)
    this.begin()
    this.context.moveTo(x + width, y)
    this.context.ellipse(x, y, width, Math.max(0, radiusY), 0, 0, Math.PI * 2)
    return this
  }

  moveTo(x: number, y: number) {
    this.begin()
    this.context.moveTo(x, y)
    return this
  }

  lineTo(x: number, y: number) {
    this.context.lineTo(x, y)
    return this
  }

  quadraticCurveTo(controlX: number, controlY: number, x: number, y: number) {
    this.context.quadraticCurveTo(controlX, controlY, x, y)
    return this
  }

  line(points: readonly Point[]) {
    points.forEach(([x, y], index) => (index === 0 ? this.moveTo(x, y) : this.lineTo(x, y)))
    return this
  }

  polygon(points: readonly Point[]) {
    this.line(points)
    this.context.closePath()
    return this
  }

  fill({ color, alpha = 1 }: Ink) {
    this.context.globalAlpha = clamp(alpha)
    this.context.fillStyle = color
    this.context.fill()
    this.fresh = true
    return this
  }

  stroke({ color, alpha = 1, width }: Ink & { width: number }) {
    this.context.globalAlpha = clamp(alpha)
    this.context.strokeStyle = color
    this.context.lineWidth = width
    this.context.stroke()
    this.fresh = true
    return this
  }

  private begin() {
    if (this.fresh) this.context.beginPath()
    this.fresh = false
  }
}
