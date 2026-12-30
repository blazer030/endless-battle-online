import { createHash } from "node:crypto"
import sharp from "sharp"

// 固定的八色雜訊，少量像素就能讓實際轉出的 WebP 超過上限。固定尺寸的畫布只填前幾列。
export const noiseImage = (width: number, height: number, rows = height): Promise<Buffer> => {
  const pixels = Buffer.alloc(width * height * 3)
  const noise = createHash("shake256", { outputLength: width * rows * 3 })
    .update("asset-test")
    .digest()
  for (let i = 0; i < noise.length; i++) pixels[i] = noise[i]! >= 128 ? 255 : 0
  return sharp(pixels, { raw: { width, height, channels: 3 } })
    .png()
    .toBuffer()
}

// 測試用的合成圖：透明畫布上放一塊（或多塊）實心不透明矩形
// alpha 沒給時完全不透明
export type Block = { left: number; top: number; width: number; height: number; alpha?: number }

export const syntheticImage = async (
  width: number,
  height: number,
  blocks: readonly Block[],
): Promise<Buffer> => {
  const layers = await Promise.all(
    blocks.map(async (block) => ({
      input: await sharp({
        create: {
          width: block.width,
          height: block.height,
          channels: 4,
          background: { r: 120, g: 80, b: 40, alpha: block.alpha ?? 1 },
        },
      })
        .png()
        .toBuffer(),
      left: block.left,
      top: block.top,
    })),
  )
  return sharp({
    create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite(layers)
    .png()
    .toBuffer()
}

// 一排同樣大小的格，每格正中央一塊 10×10，紅色值照 reds（用來認出是哪一格）
export const frameStrip = async (
  cellWidth: number,
  cellHeight: number,
  reds: readonly number[],
): Promise<Buffer> => {
  const layers = await Promise.all(
    reds.map(async (red, index) => ({
      input: await sharp({
        create: {
          width: 10,
          height: 10,
          channels: 4,
          background: { r: red, g: 80, b: 40, alpha: 1 },
        },
      })
        .png()
        .toBuffer(),
      left: index * cellWidth + Math.floor(cellWidth / 2) - 5,
      top: Math.floor(cellHeight / 2) - 5,
    })),
  )
  return sharp({
    create: {
      width: cellWidth * reds.length,
      height: cellHeight,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(layers)
    .png()
    .toBuffer()
}

export const pixelAt = async (
  image: Buffer,
  x: number,
  y: number,
): Promise<{ red: number; alpha: number }> => {
  const { data, info } = await sharp(image)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const offset = (y * info.width + x) * 4
  return { red: data[offset] ?? 0, alpha: data[offset + 3] ?? 0 }
}

export type Measured = {
  width: number
  height: number
  hasAlpha: boolean
  opaque: { left: number; top: number; right: number; bottom: number } | null
  rowSpan: (y: number) => { left: number; right: number } | null
}

// 量輸出圖：尺寸、是否有透明、alpha > 24 的外框（right、bottom 是最後一個不透明像素的座標）
export const measure = async (image: Buffer): Promise<Measured> => {
  const { data, info } = await sharp(image)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  let left = Infinity
  let top = Infinity
  let right = -1
  let bottom = -1
  let hasAlpha = false
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      const alpha = data[(y * info.width + x) * 4 + 3] ?? 0
      if (alpha < 255) hasAlpha = true
      if (alpha > 24) {
        left = Math.min(left, x)
        top = Math.min(top, y)
        right = Math.max(right, x)
        bottom = Math.max(bottom, y)
      }
    }
  return {
    width: info.width,
    height: info.height,
    hasAlpha,
    opaque: right < 0 ? null : { left, top, right, bottom },
    rowSpan: (y) => rowSpan(data, info.width, y),
  }
}

// 某一列不透明像素的左右邊界（以像素邊緣計：left 是第一個不透明像素的左緣、right 是最後一個的右緣）
const rowSpan = (data: Buffer, width: number, y: number) => {
  let left = -1
  let right = -1
  for (let x = 0; x < width; x++)
    if ((data[(y * width + x) * 4 + 3] ?? 0) > 24) {
      if (left < 0) left = x
      right = x + 1
    }
  return left < 0 ? null : { left, right }
}
