import sharp, { type Sharp } from "sharp"

export class AssetError extends Error {}

// 有固定畫布的單張圖
export const ImageCategories = [
  "portraits",
  "skills",
  "items",
  "monsters",
  "battlefields",
  "room-badges",
  "room-backgrounds",
  "job-scenes",
  "job-backgrounds",
  "job-seals",
] as const

export type ImageCategory = (typeof ImageCategories)[number]

// 已切好格的多格戰鬥圖，畫布大小跟著格子走，見 spriteSheet.ts
export const SpriteCategories = ["job-battle-sprites", "monster-battle-sprites"] as const

export type SpriteCategory = (typeof SpriteCategories)[number]

// 行進背景：來源已經調好，原檔照傳，見 marchBackground.ts
export const MarchBackgroundCategory = "march-backgrounds"

export const Categories = [
  ...ImageCategories,
  ...SpriteCategories,
  MarchBackgroundCategory,
] as const

export type Category = (typeof Categories)[number]

type Spec = { width: number; height: number; quality: number; maxBytes: number; alpha: boolean }

// 規格依 2026-11-08 試轉結果，見 docs/art/README.md
export const Specs: Record<ImageCategory, Spec> = {
  portraits: { width: 1200, height: 1200, quality: 80, maxBytes: 163_840, alpha: true },
  // 技能圖示是不透明方圖，顯示時放進圓角方框；見 tier-one-job-skills design
  skills: { width: 128, height: 128, quality: 85, maxBytes: 12_288, alpha: false },
  items: { width: 160, height: 160, quality: 85, maxBytes: 20_480, alpha: true },
  monsters: { width: 540, height: 540, quality: 80, maxBytes: 61_440, alpha: true },
  battlefields: { width: 1024, height: 1024, quality: 75, maxBytes: 153_600, alpha: false },
  // 房型徽章最大顯示 60、房間背景最寬 390（2 倍密度）；位元組上限是估計值，見 inn-screen design
  "room-badges": { width: 128, height: 128, quality: 85, maxBytes: 16_384, alpha: true },
  "room-backgrounds": { width: 800, height: 450, quality: 75, maxBytes: 61_440, alpha: false },
  // 職業場景、詳細背景照板子用的原圖尺寸；浮水印章只有一階職業；位元組上限是估計值，見 character-jobs design
  "job-scenes": { width: 734, height: 236, quality: 75, maxBytes: 40_960, alpha: false },
  "job-backgrounds": { width: 1008, height: 576, quality: 75, maxBytes: 122_880, alpha: false },
  "job-seals": { width: 160, height: 160, quality: 85, maxBytes: 16_384, alpha: true },
}

const IconFill = 0.88
const MonsterMaxHeight = 486
const MonsterMaxWidth = 513
const MonsterFeetY = 529
const PortraitTopY = 80
const PortraitFeetY = 1180
const PortraitAxisX = 600
const AxisFromRatio = 0.35
const AxisToRatio = 0.95
export const OpaqueAlpha = 24
const LowestQuality = 60
const QualityStep = 5

export const isSpriteCategory = (category: Category): category is SpriteCategory =>
  SpriteCategories.some((name) => name === category)

export const parseCategory = (text: string): Category => {
  const category = Categories.find((name) => name === text)
  if (category === undefined)
    throw new AssetError(`不認得的類別：${text}（可用：${Categories.join("、")}）`)
  return category
}

export const validateKey = (key: string): void => {
  if (!/^[a-z0-9-]+$/.test(key)) throw new AssetError(`鍵只能用小寫英文、數字與連字號：${key}`)
}

export const encodeWithinLimit = async (
  encode: (quality: number) => Promise<Buffer>,
  quality: number,
  maxBytes: number,
): Promise<{ bytes: Buffer; quality: number }> => {
  for (let current = quality; current >= LowestQuality; current -= QualityStep) {
    const bytes = await encode(current)
    if (bytes.length <= maxBytes) return { bytes, quality: current }
  }
  throw new AssetError(`品質降到 ${LowestQuality} 仍超過上限 ${maxBytes} bytes`)
}

// composite 要先落成像素，才能用不同品質重複編碼
export const encodeWebp = (pixels: Buffer, quality: number, maxBytes: number) =>
  encodeWithinLimit(
    (current) => sharp(pixels).webp({ quality: current, alphaQuality: 100, effort: 6 }).toBuffer(),
    quality,
    maxBytes,
  )

export type Raw = { data: Buffer; width: number; height: number }

export const readRaw = async (source: Buffer): Promise<Raw> => {
  const { data, info } = await sharp(source)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}

export type Box = { left: number; top: number; width: number; height: number }

export const opaqueBox = (raw: Raw): Box => {
  let left = Infinity
  let top = Infinity
  let right = -1
  let bottom = -1
  for (let y = 0; y < raw.height; y++)
    for (let x = 0; x < raw.width; x++)
      if ((raw.data[(y * raw.width + x) * 4 + 3] ?? 0) > OpaqueAlpha) {
        left = Math.min(left, x)
        top = Math.min(top, y)
        right = Math.max(right, x)
        bottom = Math.max(bottom, y)
      }
  if (right < 0) throw new AssetError("來源圖沒有不透明的部分")
  return { left, top, width: right - left + 1, height: bottom - top + 1 }
}

const scaledPiece = async (raw: Raw, box: Box, scale: number) => {
  const width = Math.max(1, Math.round(box.width * scale))
  const height = Math.max(1, Math.round(box.height * scale))
  const input = await sharp(raw.data, {
    raw: { width: raw.width, height: raw.height, channels: 4 },
  })
    .extract(box)
    .resize(width, height, { fit: "fill", kernel: "lanczos3" })
    .png()
    .toBuffer()
  return { input, width, height }
}

export type ProcessOptions = { headY?: number }

type Composed = { image: Sharp; warnings: string[] }

const enlargeWarning = (scale: number): string[] =>
  scale > 1 ? [`原圖比規格小，已放大 ${scale.toFixed(2)} 倍`] : []

const blankCanvas = (spec: Spec) =>
  sharp({
    create: {
      width: spec.width,
      height: spec.height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })

const composeIcon = async (raw: Raw, spec: Spec): Promise<Composed> => {
  const box = opaqueBox(raw)
  const scale = Math.round(spec.width * IconFill) / Math.max(box.width, box.height)
  const piece = await scaledPiece(raw, box, scale)
  const image = blankCanvas(spec).composite([
    {
      input: piece.input,
      left: Math.floor((spec.width - piece.width) / 2),
      top: Math.floor((spec.height - piece.height) / 2),
    },
  ])
  return { image, warnings: enlargeWarning(scale) }
}

// 身體中線：人物高度 35%～95% 每一列不透明像素中點的中位數（以像素邊緣計，武器、披風不易拉歪）
const bodyAxis = (raw: Raw, top: number, bottom: number): number => {
  const span = bottom - top
  const centers: number[] = []
  for (
    let y = Math.round(top + span * AxisFromRatio);
    y <= Math.round(top + span * AxisToRatio);
    y++
  ) {
    let left = -1
    let right = -1
    for (let x = 0; x < raw.width; x++)
      if ((raw.data[(y * raw.width + x) * 4 + 3] ?? 0) > OpaqueAlpha) {
        if (left < 0) left = x
        right = x + 1
      }
    if (left >= 0) centers.push((left + right) / 2)
  }
  centers.sort((a, b) => a - b)
  const middle = Math.floor(centers.length / 2)
  return centers.length % 2 === 1
    ? (centers[middle] ?? 0)
    : ((centers[middle - 1] ?? 0) + (centers[middle] ?? 0)) / 2
}

const composePortrait = async (
  raw: Raw,
  spec: Spec,
  headY: number | undefined,
): Promise<Composed> => {
  const box = opaqueBox(raw)
  const bottom = box.top + box.height - 1
  const top = headY ?? box.top
  if (top < box.top || top >= bottom)
    throw new AssetError(`--head-y 必須在人物範圍內（${box.top}～${bottom - 1}）`)
  const scale = (PortraitFeetY - PortraitTopY) / (bottom - top)
  const piece = await scaledPiece(raw, box, scale)
  const left = Math.round(PortraitAxisX - (bodyAxis(raw, top, bottom) - box.left) * scale)
  const pieceTop = PortraitFeetY + 1 - piece.height
  const overflow = [
    left < 0 ? "左側" : null,
    left + piece.width > spec.width ? "右側" : null,
    pieceTop < 0 ? "上方" : null,
  ].filter((side) => side !== null)
  if (overflow.length > 0) throw new AssetError(`${overflow.join("、")}超出畫布`)
  const image = blankCanvas(spec).composite([{ input: piece.input, left, top: pieceTop }])
  return { image, warnings: enlargeWarning(scale) }
}

const composeMonster = async (raw: Raw, spec: Spec): Promise<Composed> => {
  const box = opaqueBox(raw)
  const scale = Math.min(MonsterMaxHeight / box.height, MonsterMaxWidth / box.width)
  const piece = await scaledPiece(raw, box, scale)
  const image = blankCanvas(spec).composite([
    {
      input: piece.input,
      left: Math.floor((spec.width - piece.width) / 2),
      top: MonsterFeetY + 1 - piece.height,
    },
  ])
  return { image, warnings: enlargeWarning(scale) }
}

const composeBattlefield = async (raw: Raw, spec: Spec): Promise<Composed> => {
  const scale = Math.max(spec.width / raw.width, spec.height / raw.height)
  const image = sharp(raw.data, {
    raw: { width: raw.width, height: raw.height, channels: 4 },
  }).resize(spec.width, spec.height, { fit: "cover", position: "centre", kernel: "lanczos3" })
  return { image, warnings: enlargeWarning(scale) }
}

const compose = async (
  category: ImageCategory,
  raw: Raw,
  spec: Spec,
  options: ProcessOptions,
): Promise<Composed> => {
  switch (category) {
    case "portraits":
      return composePortrait(raw, spec, options.headY)
    case "items":
    case "room-badges":
    case "job-seals":
      return composeIcon(raw, spec)
    case "monsters":
      return composeMonster(raw, spec)
    case "skills":
    case "battlefields":
    case "room-backgrounds":
    case "job-scenes":
    case "job-backgrounds":
      return composeBattlefield(raw, spec)
  }
}

export type Processed = { webp: Buffer; quality: number; warnings: string[] }

export const processImage = async (
  category: ImageCategory,
  source: Buffer,
  options: ProcessOptions = {},
): Promise<Processed> => {
  const spec = Specs[category]
  const raw = await readRaw(source)
  const composed = await compose(category, raw, spec, options)
  // 不透明的類別把透明區填黑，輸出才不會帶 alpha
  const flattened = await (spec.alpha ? composed.image : composed.image.flatten()).png().toBuffer()
  const { bytes, quality } = await encodeWebp(flattened, spec.quality, spec.maxBytes)
  return { webp: bytes, quality, warnings: composed.warnings }
}
