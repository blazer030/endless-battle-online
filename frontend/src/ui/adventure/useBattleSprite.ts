import { useMemo, useState } from "react"
import {
  battleSprite,
  genericBattleSprite,
  type BattleSprite,
  type BattleSpriteCategory,
} from "../../render/contentAssets"

export type LoadingSprite = {
  sheet: BattleSprite
  loaded: boolean
  onLoad: () => void
  onError: () => void
}

// 一個職業或一隻怪物的戰鬥圖：載入失敗時連格子資料一起換成通用的
export const useBattleSprite = (category: BattleSpriteCategory, key: string): LoadingSprite => {
  const own = useMemo(() => battleSprite(category, key), [category, key])
  const generic = useMemo(() => genericBattleSprite(category), [category])
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null)
  const sheet = own.url === failedUrl ? generic : own
  return {
    sheet,
    loaded: sheet.url === loadedUrl,
    onLoad: () => setLoadedUrl(sheet.url),
    onError: () => {
      if (!sheet.generic) setFailedUrl(sheet.url)
    },
  }
}
