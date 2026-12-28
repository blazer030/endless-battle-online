import sharp from "sharp"
import { AssetError } from "./process.ts"

// 冒險舞台捲動的三層
export const MarchLayerNames = ["far", "mid", "ground"] as const

const MinHeight = 821
const MaxHeight = 823
const MinWidth = 1024
const MaxWidth = 2048
const MaxBytes = 204_800

// 只檢查、不轉檔：設計已經調過品質，遠景再壓一次會出現直線
export const checkMarchBackground = async (
  source: Buffer,
): Promise<{ width: number; height: number }> => {
  const metadata = await sharp(source)
    .metadata()
    .catch(() => null)
  if (metadata?.format !== "webp") throw new AssetError("行進背景的來源要是 WebP")
  const { width, height } = metadata
  if (height < MinHeight || height > MaxHeight)
    throw new AssetError(`行進背景的高要在 ${MinHeight} 到 ${MaxHeight} 之間，來源是 ${height}`)
  if (width < MinWidth || width > MaxWidth)
    throw new AssetError(`行進背景的寬要在 ${MinWidth} 到 ${MaxWidth} 之間，來源是 ${width}`)
  if (source.length > MaxBytes)
    throw new AssetError(
      `行進背景不能超過 ${MaxBytes.toLocaleString()} bytes，來源是 ${source.length.toLocaleString()}`,
    )
  return { width, height }
}
