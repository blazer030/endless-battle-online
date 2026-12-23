import sharp from "sharp"
import {
  AssetError,
  encodeWebp,
  OpaqueAlpha,
  readRaw,
  type Raw,
  type SpriteCategory,
} from "./process.ts"

// 設計端交付的格子資料檔（格內 px），欄位名照設計端
export type FrameData = {
  cellW: number
  cellH: number
  anchorY: number
  frames: number
  hover?: number
}

// 每格中線到圖案最左、最右的距離（格內 px）；沒跨過中線的那一邊是負數
export type FrameReach = [left: number, right: number]

// 寫進清單的格子資料；idleHeight、frameReach、rightReach 是量出來的（格內 px）
export type SpriteData = {
  cellWidth: number
  cellHeight: number
  columns: number
  frames: number
  anchorY: number
  hover?: number
  idleHeight: number
  frameReach: FrameReach[]
  rightReach: number
}

type Layout = { stripFrames: number; drink: boolean; columns: number }

// 職業：11 格＋喝藥格排成 6 欄 2 列（一排會超過部分裝置 4096 的貼圖上限）；怪物：5 格一排
const Layouts: Record<SpriteCategory, Layout> = {
  "job-battle-sprites": { stripFrames: 11, drink: true, columns: 6 },
  "monster-battle-sprites": { stripFrames: 5, drink: false, columns: 5 },
}

const isPositiveInteger = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value > 0

export const parseFrameData = (text: string): FrameData => {
  let value: Record<string, unknown> | null
  try {
    value = JSON.parse(text) as Record<string, unknown> | null
  } catch {
    throw new AssetError("--frames 的檔案不是 JSON")
  }
  const { cellW, cellH, anchorY, frames, hover } = value ?? {}
  if (!isPositiveInteger(cellW) || !isPositiveInteger(cellH) || !isPositiveInteger(frames))
    throw new AssetError("--frames 的 cellW、cellH、frames 要是正整數")
  if (typeof anchorY !== "number" || anchorY <= 0 || anchorY > 1)
    throw new AssetError("--frames 的 anchorY 要大於 0、不超過 1")
  if (hover !== undefined && (typeof hover !== "number" || hover < 0))
    throw new AssetError("--frames 的 hover 要是 0 以上的數字")
  return { cellW, cellH, anchorY, frames, ...(hover === undefined ? {} : { hover }) }
}

const requireSize = (name: string, raw: Raw, width: number, height: number) => {
  if (raw.width !== width || raw.height !== height)
    throw new AssetError(`${name}要是 ${width}×${height}，實際是 ${raw.width}×${raw.height}`)
}

// 圖裡的一格，left、top 是格的左上角
type Cell = { raw: Raw; left: number; top: number }

// 一格裡不透明的部分：最高的列、最左欄的左緣與最右欄的右緣（格內座標），整格透明時 null
const opaqueBounds = ({ raw, left, top: cellTop }: Cell, width: number, height: number) => {
  let top = Infinity
  let opaqueLeft = Infinity
  let opaqueRight = 0
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if ((raw.data[((cellTop + y) * raw.width + left + x) * 4 + 3] ?? 0) > OpaqueAlpha) {
        top = Math.min(top, y)
        opaqueLeft = Math.min(opaqueLeft, x)
        opaqueRight = Math.max(opaqueRight, x + 1)
      }
  return opaqueRight === 0 ? null : { top, left: opaqueLeft, right: opaqueRight }
}

// 量出待機高度與每格的左右伸；量不出正值的圖前端不會用，直接拒絕
const measureCells = (
  cells: readonly Cell[],
  cellWidth: number,
  cellHeight: number,
  anchorY: number,
): Pick<SpriteData, "idleHeight" | "frameReach" | "rightReach"> => {
  const bounds = cells.map((cell) => opaqueBounds(cell, cellWidth, cellHeight))
  const idle = bounds[0]
  if (idle == null) throw new AssetError("待機格（第 0 格）沒有不透明的部分")
  // anchorY 只有四位小數，收成整數列
  const idleHeight = Math.round(anchorY * cellHeight - idle.top)
  const frameReach = bounds.map((bound): FrameReach =>
    bound === null ? [0, 0] : [cellWidth / 2 - bound.left, bound.right - cellWidth / 2],
  )
  if (idleHeight <= 0)
    throw new AssetError(`待機格不透明的部分要高過腳底線，量到的 idleHeight 是 ${idleHeight}`)
  if (frameReach.every(([, right]) => right <= 0))
    throw new AssetError("每一格的右伸都不大於 0：至少一格要有超過中線右邊的部分")
  return { idleHeight, frameReach, rightReach: Math.max(...frameReach.map(([, right]) => right)) }
}

// 重量一張排好版的圖，格子的排法照 sprite，其餘欄位不變
export const remeasureSheet = async (png: Buffer, sprite: SpriteData): Promise<SpriteData> => {
  const { cellWidth, cellHeight, columns, frames, anchorY, hover } = sprite
  const raw = await readRaw(png)
  requireSize("原檔", raw, cellWidth * columns, cellHeight * Math.ceil(frames / columns))
  const cells = Array.from({ length: frames }, (_, index) => ({
    raw,
    left: (index % columns) * cellWidth,
    top: Math.floor(index / columns) * cellHeight,
  }))
  return {
    cellWidth,
    cellHeight,
    columns,
    frames,
    anchorY,
    ...(hover === undefined ? {} : { hover }),
    ...measureCells(cells, cellWidth, cellHeight, anchorY),
  }
}

export const SpriteQuality = 80
export const GenericSpriteMaxBytes = 409_600
const SpriteMaxBytes: Record<SpriteCategory, number> = {
  "job-battle-sprites": 409_600,
  "monster-battle-sprites": 307_200,
}

export const encodeSpriteSheet = (category: SpriteCategory, png: Buffer) =>
  encodeWebp(png, SpriteQuality, SpriteMaxBytes[category])

export type SpriteSource = { strip: Buffer; frames: FrameData; drink?: Buffer }

// 戰鬥圖已經切好格、對好腳底：只檢查、排版與量數字，不裁切也不縮放
export const layOutSpriteSheet = async (
  category: SpriteCategory,
  source: SpriteSource,
): Promise<{ png: Buffer; sprite: SpriteData }> => {
  const { cellW, cellH, anchorY, frames, hover } = source.frames
  const layout = Layouts[category]
  if (frames !== layout.stripFrames)
    throw new AssetError(`${category} 的橫排圖要是 ${layout.stripFrames} 格，實際是 ${frames} 格`)
  if (layout.drink && source.drink === undefined)
    throw new AssetError(`${category} 要用 --drink 給喝藥格`)
  if (!layout.drink && source.drink !== undefined)
    throw new AssetError(`${category} 不能給 --drink`)

  const strip = await readRaw(source.strip)
  requireSize("橫排圖", strip, cellW * frames, cellH)
  const cells = Array.from({ length: frames }, (_, index) => ({
    raw: strip,
    left: index * cellW,
    top: 0,
  }))
  if (source.drink !== undefined) {
    const drink = await readRaw(source.drink)
    requireSize("喝藥格", drink, cellW, cellH)
    cells.push({ raw: drink, left: 0, top: 0 })
  }

  const rows = Math.ceil(cells.length / layout.columns)
  const width = cellW * layout.columns
  const height = cellH * rows
  // 逐列照抄像素，不經過合成，半透明的白邊才不會有誤差
  const data = Buffer.alloc(width * height * 4)
  cells.forEach(({ raw, left }, index) => {
    const targetLeft = (index % layout.columns) * cellW
    const targetTop = Math.floor(index / layout.columns) * cellH
    for (let y = 0; y < cellH; y++) {
      const from = (y * raw.width + left) * 4
      raw.data.copy(data, ((targetTop + y) * width + targetLeft) * 4, from, from + cellW * 4)
    }
  })

  return {
    png: await sharp(data, { raw: { width, height, channels: 4 } })
      .png()
      .toBuffer(),
    sprite: {
      cellWidth: cellW,
      cellHeight: cellH,
      columns: layout.columns,
      frames: cells.length,
      anchorY,
      ...(hover === undefined ? {} : { hover }),
      ...measureCells(cells, cellW, cellH, anchorY),
    },
  }
}
