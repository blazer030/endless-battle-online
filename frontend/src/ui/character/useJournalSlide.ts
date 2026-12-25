import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react"
import { journalAt, revealed } from "../../game/journalSlide"
import { useStage } from "../stage/stageContext"

export type JournalSlide = {
  // 內容回到頂，手帳高度不變（換分頁、換職業）
  readonly toTop: () => void
  // 手帳往上滑到看得到 target 的下緣；給了 card 時，它的上緣不高過 header 的下緣
  readonly reveal: (target: Element, limit?: { card: Element; header: Element }) => void
}

// 角色頁的手帳往上滑：整頁一個原生捲動容器（滾輪、觸控、慣性都由瀏覽器處理），手帳用 sticky 停在頂；
// 捲動位置超過最大偏移的部分搬到手帳裡的內容（page 自己不能捲），所以手帳到頂後接著捲內容不會中斷
export const useJournalSlide = (fullOffset: number) => {
  const { scale } = useStage()
  const scroller = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const spacer = useRef<HTMLDivElement>(null)
  // 函式都讀這裡，舞台高變了（例如手機網址列收放）也不會重跑換分頁、展開技能的捲動
  const metrics = useRef({ fullOffset, scale })
  // 上次由這裡搬進紙頁的位置
  const moved = useRef(0)
  const [raised, setRaised] = useState(false)

  const apply = useCallback(() => {
    if (scroller.current === null || page.current === null) return
    const at = journalAt(scroller.current.scrollTop, metrics.current.fullOffset)
    page.current.scrollTop = at.content
    moved.current = page.current.scrollTop
    setRaised(at.raised)
  }, [])

  // 內容比紙頁長多少，捲動容器就多長多少
  const measure = useCallback(() => {
    if (page.current === null || spacer.current === null) return
    const { scrollHeight, clientHeight } = page.current
    spacer.current.style.height = `${scrollHeight - clientHeight}px`
    apply()
  }, [apply])

  // 鍵盤移焦點等讓紙頁自己捲了：捲動容器跟上。紙頁的捲動事件會晚一拍，不能拿捲動容器現在的位置比，
  // 否則會打斷還在進行的捲動
  const followPage = useCallback(() => {
    if (scroller.current === null || page.current === null) return
    if (Math.abs(page.current.scrollTop - moved.current) > 1)
      scroller.current.scrollTop = metrics.current.fullOffset + page.current.scrollTop
  }, [])

  // 舞台高變了：手帳在頂的留在頂，內容位置不變
  useLayoutEffect(() => {
    const before = metrics.current.fullOffset
    metrics.current = { fullOffset, scale }
    if (scroller.current === null || before === fullOffset) return
    const position = scroller.current.scrollTop
    if (journalAt(position, before).raised)
      scroller.current.scrollTop = position + fullOffset - before
  }, [fullOffset, scale])

  // 內容換了、長高縮短了就重量
  useLayoutEffect(() => {
    measure()
    const content = page.current?.firstElementChild
    if (content === null || content === undefined) return
    const observer = new ResizeObserver(measure)
    observer.observe(content)
    return () => observer.disconnect()
  })

  const toTop = useCallback(() => {
    if (scroller.current === null) return
    scroller.current.scrollTop = Math.min(scroller.current.scrollTop, metrics.current.fullOffset)
    measure()
  }, [measure])

  const reveal = useCallback<JournalSlide["reveal"]>(
    (target, limit) => {
      if (scroller.current === null) return
      measure()
      const position = scroller.current.scrollTop
      // 量到的是視窗 px，換回舞台 px
      const between = (upper: number, lower: number) => (lower - upper) / metrics.current.scale
      const after = revealed({
        ...journalAt(position, metrics.current.fullOffset),
        fullOffset: metrics.current.fullOffset,
        over: between(
          scroller.current.getBoundingClientRect().bottom,
          target.getBoundingClientRect().bottom,
        ),
        room:
          limit === undefined
            ? Infinity
            : between(
                limit.header.getBoundingClientRect().bottom,
                limit.card.getBoundingClientRect().top,
              ),
      })
      const top = after.offset + after.content
      if (Math.abs(top - position) < 1) return
      const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      scroller.current.scrollTo({ top, behavior: still ? "auto" : "smooth" })
    },
    [measure],
  )

  const slide = useMemo<JournalSlide>(() => ({ toTop, reveal }), [toTop, reveal])
  return { scroller, page, spacer, raised, apply, followPage, slide }
}
