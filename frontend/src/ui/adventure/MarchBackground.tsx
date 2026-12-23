import { useLayoutEffect, useRef, useState } from "react"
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
import { marchLayers } from "../../render/marchLayers"

type ImageSize = { width: number; height: number }

type LayerProps = { layer: LayerName; url: string; march: March; groundLine: number }

// 一層：左右重複的圖，每一幀照走過的距離往左移。圖載入後才知道一輪多寬
const MarchLayer = ({ layer, url, march, groundLine }: LayerProps) => {
  const [size, setSize] = useState<ImageSize | null>(null)
  const strip = useRef<HTMLDivElement>(null)
  const box = size === null ? null : layerBox(layer, size, groundLine)
  const width = box?.width ?? 0
  useLayoutEffect(() => {
    if (width === 0) return
    let request = 0
    const draw = () => {
      const { distance } = marchAt(march, performance.now())
      if (strip.current !== null) {
        const shift = layerShift(distance, LayerRatio[layer], width)
        strip.current.style.transform = `translateX(${shift}px)`
      }
      request = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(request)
  }, [march, layer, width])
  return (
    <>
      <img
        className="adventure-march__probe"
        src={url}
        alt=""
        onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) =>
          setSize({ width: naturalWidth, height: naturalHeight })
        }
      />
      {box !== null && (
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
      )}
    </>
  )
}

// 舞台背景：遠山、中景、地面三層，跟著行進捲動
export const MarchBackground = ({
  placeId,
  march,
  groundLine,
}: {
  placeId: number
  march: March
  groundLine: number
}) => {
  const layers = marchLayers(placeId)
  return (
    <div className="adventure-march" aria-hidden="true">
      {layerNames.map((layer) => (
        <MarchLayer
          key={layers[layer]}
          layer={layer}
          url={layers[layer]}
          march={march}
          groundLine={groundLine}
        />
      ))}
    </div>
  )
}
