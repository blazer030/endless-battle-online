import { useCallback, useLayoutEffect, useRef, useState } from "react"
import { scrollHints } from "../../game/bag"

type Hints = { readonly top: boolean; readonly bottom: boolean }

// 可捲區域上下還有沒有內容：捲動時重算，trigger 變了（換分類、讀完、擴充、打開詳情）也重算
export const useScrollHints = <T extends HTMLElement>(trigger: unknown) => {
  const ref = useRef<T>(null)
  const [hints, setHints] = useState<Hints>({ top: false, bottom: false })
  const update = useCallback(() => {
    const element = ref.current
    if (element === null) return
    const next = scrollHints(element)
    setHints((current) =>
      current.top === next.top && current.bottom === next.bottom ? current : next,
    )
  }, [])
  useLayoutEffect(update, [trigger, update])
  // 捲到指定位置並重算（例如回到列表時捲回原本的位置）
  const scrollTo = useCallback(
    (top: number) => {
      if (ref.current === null) return
      ref.current.scrollTop = top
      update()
    },
    [update],
  )
  return { ref, hints, onScroll: update, scrollTo }
}

// 給可捲區域的屬性：CSS 依 data-more-top／data-more-bottom 淡出上下緣
export const hintAttributes = (hints: Hints) => ({
  "data-more-top": hints.top,
  "data-more-bottom": hints.bottom,
})
