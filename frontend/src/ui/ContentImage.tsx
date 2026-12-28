import { useState, type CSSProperties } from "react"
import { contentArtCandidates, type ContentImageCategory } from "../render/contentAssets"

type Props = {
  category: ContentImageCategory
  assetKey: string
  alt: string
  className?: string
  style?: CSSProperties
  // 缺圖或載入失敗時改用這張，沒給時用該類的佔位圖
  placeholder?: string
  // 圖載入失敗、換成佔位圖時
  onPlaceholder?: () => void
}

// 內容圖：R2 的圖載入失敗時換成該類佔位圖
export const ContentImage = ({
  category,
  assetKey,
  alt,
  className,
  style,
  placeholder,
  onPlaceholder,
}: Props) => {
  const candidates = contentArtCandidates(category, assetKey, placeholder)
  const [failed, setFailed] = useState({ key: `${category}/${assetKey}`, count: 0 })
  const current = `${category}/${assetKey}`
  const index = failed.key === current ? failed.count : 0
  const src = candidates[Math.min(index, candidates.length - 1)]
  return (
    <img
      className={className}
      style={style}
      src={src}
      alt={alt}
      data-asset={current}
      // 最後一個一定是佔位圖
      data-placeholder={index >= candidates.length - 1 ? "" : undefined}
      onError={() => {
        setFailed({ key: current, count: index + 1 })
        if (index + 1 === candidates.length - 1) onPlaceholder?.()
      }}
    />
  )
}
