import type { CSSProperties } from "react"
import { portraitFigure } from "../render/portraitFigure"
import { ContentImage } from "./ContentImage"
import "./PortraitFigure.css"

type Props = {
  portraitKey: string
  // 人物從頭頂到腳底的高，等於板子上立繪的高
  height: number
  alt: string
  className?: string
  // 立繪載入失敗、換成佔位圖時
  onPlaceholder?: () => void
}

// 立繪人物框：大小跟板子上裁到人物邊緣的立繪一樣，位置照板子排這個框
export const PortraitFigure = ({ portraitKey, height, alt, className, onPlaceholder }: Props) => {
  const figure = portraitFigure(portraitKey, height)
  const style = {
    width: `${figure.width}px`,
    height: `${height}px`,
    "--figure-image-left": `${figure.imageLeft}px`,
    "--figure-image-top": `${figure.imageTop}px`,
    "--figure-image-height": `${figure.imageHeight}px`,
  } as CSSProperties
  return (
    <span className={["portrait-figure", className].filter(Boolean).join(" ")} style={style}>
      <ContentImage
        className="portrait-figure__image"
        category="portraits"
        assetKey={portraitKey}
        alt={alt}
        onPlaceholder={onPlaceholder}
      />
    </span>
  )
}
