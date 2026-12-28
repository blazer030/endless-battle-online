import sharp from "sharp"
import { Specs, type ImageCategory } from "./process.ts"
import type { SpriteData } from "./spriteSheet.ts"

const line = (x1: number, y1: number, x2: number, y2: number, color: string) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" stroke-dasharray="8 6"/>`

// 預覽圖：棋盤底（看得出透明）＋輔助線，給人眼確認對齊
const guides = (category: ImageCategory, width: number, height: number): string => {
  switch (category) {
    case "portraits":
      return [
        line(0, 80, width, 80, "#d33"),
        line(0, 1180, width, 1180, "#d33"),
        line(width / 2, 0, width / 2, height, "#36c"),
      ].join("")
    case "monsters":
      return line(0, 529, width, 529, "#d33")
    case "items":
    case "skills":
    case "room-badges":
    case "job-seals": {
      const inner = Math.round(width * 0.88)
      const offset = (width - inner) / 2
      return `<rect x="${offset}" y="${offset}" width="${inner}" height="${inner}" fill="none" stroke="#36c" stroke-width="1" stroke-dasharray="4 3"/>`
    }
    case "battlefields":
    case "room-backgrounds":
    case "job-scenes":
    case "job-backgrounds":
      return ""
  }
}

const renderOverlay = (webp: Buffer, width: number, height: number, lines: string) => {
  const cell = Math.max(8, Math.round(width / 40))
  const checker = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
      `<defs><pattern id="c" width="${cell * 2}" height="${cell * 2}" patternUnits="userSpaceOnUse">` +
      `<rect width="${cell * 2}" height="${cell * 2}" fill="#eee"/>` +
      `<rect width="${cell}" height="${cell}" fill="#ccc"/><rect x="${cell}" y="${cell}" width="${cell}" height="${cell}" fill="#ccc"/>` +
      `</pattern></defs><rect width="100%" height="100%" fill="url(#c)"/></svg>`,
  )
  const overlay = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${lines}</svg>`,
  )
  return sharp(checker)
    .composite([{ input: webp }, { input: overlay }])
    .png()
    .toBuffer()
}

export const renderPreview = (category: ImageCategory, webp: Buffer): Promise<Buffer> => {
  const { width, height } = Specs[category]
  return renderOverlay(webp, width, height, guides(category, width, height))
}

// 行進背景：紅線是站立線
const StandingLineY = 742

export const renderMarchPreview = (webp: Buffer, width: number, height: number): Promise<Buffer> =>
  renderOverlay(webp, width, height, line(0, StandingLineY, width, StandingLineY, "#d33"))

// 戰鬥圖：藍線是格界、紅線是每一列的腳底線
export const renderSpritePreview = (webp: Buffer, sprite: SpriteData): Promise<Buffer> => {
  const { cellWidth, cellHeight, columns, frames, anchorY } = sprite
  const width = cellWidth * columns
  const rows = Math.ceil(frames / columns)
  const height = cellHeight * rows
  const lines = [
    ...Array.from({ length: columns - 1 }, (_, index) =>
      line((index + 1) * cellWidth, 0, (index + 1) * cellWidth, height, "#36c"),
    ),
    ...Array.from({ length: rows }, (_, row) => {
      const feet = (row + anchorY) * cellHeight
      return line(0, feet, width, feet, "#d33")
    }),
  ]
  return renderOverlay(webp, width, height, lines.join(""))
}
