import { useRef, useState } from "react"
import { StageWidth } from "../../game/battleSprites"
import {
  layerBox,
  layerNames,
  LayerRatio,
  layerShift,
  marchAt,
  type LayerName,
  type March,
} from "../../game/march"
import { genericMarchLayers, marchLayers, type MarchLayers } from "../../render/marchLayers"
import { useEachFrame } from "./useEachFrame"

type ImageSize = { width: number; height: number }

// 載到的圖有多大；圖載入後才知道一輪多寬
type ImageSizes = Readonly<Record<string, ImageSize>>

const sizeOf = ({ naturalWidth, naturalHeight }: HTMLImageElement): ImageSize => ({
  width: naturalWidth,
  height: naturalHeight,
})

// 三層一起畫，少一張就還不能用
const areLoaded = (layers: MarchLayers, sizes: ImageSizes) =>
  layerNames.every((layer) => sizes[layers[layer]] !== undefined)

type LayerProps = {
  layer: LayerName
  url: string
  size: ImageSize
  march: March
  groundLine: number
}

// 一層：左右重複的圖，每一幀照走過的距離往左移
const MarchLayer = ({ layer, url, size, march, groundLine }: LayerProps) => {
  const strip = useRef<HTMLDivElement>(null)
  const box = layerBox(layer, size, groundLine)
  useEachFrame((now) => {
    if (strip.current === null) return
    const shift = layerShift(marchAt(march, now).distance, LayerRatio[layer], box.width)
    strip.current.style.transform = `translateX(${shift}px)`
  })
  return (
    <div
      ref={strip}
      className="adventure-march__layer"
      style={{
        top: box.top,
        width: StageWidth + box.width,
        height: box.height,
        backgroundImage: `url("${url}")`,
        backgroundSize: `${box.width}px ${box.height}px`,
      }}
    />
  )
}

// 舞台背景：遠山、中景、地面三層，跟著行進捲動。
// 當地的三層都載到才換上；載入中或有一張失敗就整組用通用的，不混著用
export const MarchBackground = ({
  placeId,
  march,
  groundLine,
}: {
  placeId: number
  march: March
  groundLine: number
}) => {
  const [genericSizes, setGenericSizes] = useState<ImageSizes>({})
  // 當地的圖只算這次進這個地點載到的：離開後瀏覽器可能丟掉，回來要重新等
  const [visit, setVisit] = useState<{
    placeId: number
    sizes: ImageSizes
    hasFailed: boolean
  }>({ placeId, sizes: {}, hasFailed: false })
  if (visit.placeId !== placeId) setVisit({ placeId, sizes: {}, hasFailed: false })

  const own = marchLayers(placeId)
  const isOwnReady = !visit.hasFailed && areLoaded(own, visit.sizes)
  const [layers, sizes] = isOwnReady ? [own, visit.sizes] : [genericMarchLayers, genericSizes]
  const genericUrls = Object.values(genericMarchLayers)
  const ownUrls = Object.values(own).filter((url) => !genericUrls.includes(url))
  return (
    <div className="adventure-march" aria-hidden="true">
      {ownUrls.map((url) => (
        <img
          key={url}
          className="adventure-march__probe"
          src={url}
          alt=""
          onLoad={({ currentTarget }) => {
            const size = sizeOf(currentTarget)
            setVisit((current) => ({ ...current, sizes: { ...current.sizes, [url]: size } }))
          }}
          onError={() => setVisit((current) => ({ ...current, hasFailed: true }))}
        />
      ))}
      {genericUrls.map((url) => (
        <img
          key={url}
          className="adventure-march__probe"
          src={url}
          alt=""
          onLoad={({ currentTarget }) => {
            const size = sizeOf(currentTarget)
            setGenericSizes((current) => ({ ...current, [url]: size }))
          }}
        />
      ))}
      {areLoaded(layers, sizes) &&
        layerNames.map((layer) => (
          <MarchLayer
            key={layer}
            layer={layer}
            url={layers[layer]}
            size={sizes[layers[layer]]}
            march={march}
            groundLine={groundLine}
          />
        ))}
    </div>
  )
}
