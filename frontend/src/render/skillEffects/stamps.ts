import type { Brush, BrushContext } from "./brush"
import type { ElementColors } from "./colors"

// 小圖以中心為原點，只在第一次用到這種圖形與色票時描一次。
export const makeStamp = (size: number, paint: (context: BrushContext) => void) => {
  // 固定為點陣圖，讓後續每幀都能直接取用。舊版瀏覽器保留離屏的普通畫布。
  if (
    typeof OffscreenCanvas !== "undefined" &&
    typeof OffscreenCanvas.prototype.transferToImageBitmap === "function"
  ) {
    const surface = new OffscreenCanvas(size, size)
    const context = surface.getContext("2d")
    if (context) {
      context.translate(size / 2, size / 2)
      paint(context)
      return surface.transferToImageBitmap()
    }
  }
  const image = document.createElement("canvas")
  image.width = image.height = size
  const context = image.getContext("2d")!
  context.translate(size / 2, size / 2)
  paint(context)
  return image
}

export type Stamp = ReturnType<typeof makeStamp>

export const paintGlow = (context: BrushContext, color: string, radius: number) => {
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius)
  gradient.addColorStop(0, color)
  gradient.addColorStop(0.35, color)
  gradient.addColorStop(1, "transparent")
  context.fillStyle = gradient
  context.fillRect(-radius, -radius, radius * 2, radius * 2)
  // transparent 內含黑色。只留漸層的透明度再著色，讓外緣在亮背景上也保持元素色。
  context.globalCompositeOperation = "source-in"
  context.fillStyle = color
  context.fillRect(-radius, -radius, radius * 2, radius * 2)
  context.globalCompositeOperation = "source-over"
}

const lights = new WeakMap<ElementColors, Stamp>()
export const glowAt = (
  brush: Brush,
  colors: ElementColors,
  x: number,
  y: number,
  width: number,
  height: number,
  alpha: number,
) => {
  if (alpha <= 0) return
  let image = lights.get(colors)
  if (!image) {
    image = makeStamp(128, (context) => paintGlow(context, colors.glow, 64))
    lights.set(colors, image)
  }
  brush.stamp(image, x, y, width, height, alpha)
}

// 由同心圓、刻度和菱形組成的法陣。先在圓形座標裡描好，再隨腳下光圈一起壓扁。
const seals = new WeakMap<ElementColors, Stamp>()
export const sealFor = (colors: ElementColors) => {
  const cached = seals.get(colors)
  if (cached) return cached
  const seal = makeStamp(320, (context) => {
    context.strokeStyle = colors.glow
    context.fillStyle = colors.core
    context.lineWidth = 4
    context.beginPath()
    context.arc(0, 0, 114, 0, Math.PI * 2)
    context.stroke()
    for (let i = 0; i < 12; i++) {
      context.rotate(Math.PI / 6)
      context.beginPath()
      context.arc(0, 0, 139, 0.09, 0.43)
      context.moveTo(114, 0)
      context.lineTo(57, 99)
      context.stroke()
      context.beginPath()
      context.moveTo(156, 0)
      context.lineTo(132, 8)
      context.lineTo(118, 0)
      context.lineTo(132, -8)
      context.fill()
      context.fillRect(120, 29, 10, 5)
    }
  })
  seals.set(colors, seal)
  return seal
}
