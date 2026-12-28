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
import { genericMarchLayers, marchLayers } from "../../render/marchLayers"
import { useEachFrame } from "./useEachFrame"

type ImageSize = { width: number; height: number }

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
  // 圖載入後才知道一輪多寬；記著載過的，回到同一個地點不用再等
  const [sizes, setSizes] = useState<Readonly<Record<string, ImageSize>>>({})
  const [attempt, setAttempt] = useState({ placeId, hasFailed: false })
  if (attempt.placeId !== placeId) setAttempt({ placeId, hasFailed: false })

  const own = marchLayers(placeId)
  const isOwnReady =
    !attempt.hasFailed && layerNames.every((layer) => sizes[own[layer]] !== undefined)
  const layers = isOwnReady ? own : genericMarchLayers
  const urls = new Set([...Object.values(own), ...Object.values(genericMarchLayers)])
  return (
    <div className="adventure-march" aria-hidden="true">
      {[...urls].map((url) => (
        <img
          key={url}
          className="adventure-march__probe"
          src={url}
          alt=""
          onLoad={({ currentTarget: { naturalWidth: width, naturalHeight: height } }) =>
            setSizes((current) => ({ ...current, [url]: { width, height } }))
          }
          onError={() => {
            if (Object.values(own).includes(url)) setAttempt({ placeId, hasFailed: true })
          }}
        />
      ))}
      {layerNames.map((layer) => {
        const url = layers[layer]
        const size = sizes[url]
        return (
          size !== undefined && (
            <MarchLayer
              key={layer}
              layer={layer}
              url={url}
              size={size}
              march={march}
              groundLine={groundLine}
            />
          )
        )
      })}
    </div>
  )
}
