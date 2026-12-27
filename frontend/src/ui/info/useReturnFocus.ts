import { useEffect, useRef } from "react"

// 從清單打開的明細關掉後（不論怎麼關），焦點回到 data-opener 是那個 id 的按鈕
export const useReturnFocus = (isOpen: boolean) => {
  const listRef = useRef<HTMLElement>(null)
  const openerId = useRef<string | null>(null)
  useEffect(() => {
    if (isOpen || openerId.current === null) return
    listRef.current
      ?.querySelector<HTMLElement>(`[data-opener="${openerId.current}"]`)
      ?.focus({ preventScroll: true })
    openerId.current = null
  }, [isOpen])
  const rememberOpener = (id: string) => {
    openerId.current = id
  }
  return { listRef, rememberOpener }
}
