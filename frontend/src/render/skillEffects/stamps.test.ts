import { expect, test, vi } from "vitest"
import { Brush } from "./brush"
import { readEffectColors } from "./colors"
import { drawShape } from "./shapes"
import { makeStamp } from "./stamps"

test("particle sprites are reused across frames and sizes but not across shapes or elements", () => {
  const context = {
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    createRadialGradient: () => ({ addColorStop: vi.fn() }),
  }
  const canvas = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue(context as unknown as CanvasRenderingContext2D)
  try {
    const brush = new Brush(document.createElement("canvas").getContext("2d")!)
    const colors = readEffectColors(document.body)
    const orb = {
      shape: "orb",
      x: 1,
      y: 2,
      radius: 8,
      alpha: 1,
      colors: colors.element("ice"),
    } as const
    drawShape(brush, orb)
    drawShape(brush, { ...orb, x: 30, radius: 3, alpha: 0.3, colors: colors.element("ice") })
    drawShape(brush, { ...orb, shape: "star" })
    drawShape(brush, { ...orb, colors: colors.element("fire") })
    drawShape(brush, { ...orb, alpha: 0 })
    const images = context.drawImage.mock.calls.map(([image]) => image)
    expect(images).toHaveLength(4)
    expect(images[0]).toBe(images[1])
    expect(new Set(images).size).toBe(3)
  } finally {
    canvas.mockRestore()
  }
})

test("the offscreen surface is painted at its center before it becomes a bitmap", () => {
  const translate = vi.fn()
  const bitmap = {}
  const paint = vi.fn()
  vi.stubGlobal(
    "OffscreenCanvas",
    class {
      getContext() {
        return { translate }
      }
      transferToImageBitmap() {
        expect(paint).toHaveBeenCalledOnce()
        return bitmap
      }
    },
  )
  try {
    expect(makeStamp(64, paint)).toBe(bitmap)
    expect(translate).toHaveBeenCalledWith(32, 32)
  } finally {
    vi.unstubAllGlobals()
  }
})
