import { useCallback, useLayoutEffect, useRef, useState, type FocusEvent } from "react"
import { panelAt, panelFade } from "../../game/panelSlide"
import { useStage } from "../stage/stageContext"
import { PanelBottom } from "./panelBox"

// 角色頁的面板往上滑：整頁一個原生捲動容器（滾輪、觸控、慣性都由瀏覽器處理），面板黏在舞台上、照捲動位置往上長；
// 捲動位置超過最大偏移的部分搬到面板裡的內容（page 自己不能捲），所以面板到頂後接著捲內容不會中斷。
// 偏移與兩個淡出比例寫在 frame 的 CSS 變數，捲動時不用重畫
export const usePanelSlide = (fullOffset: number) => {
  const { scale } = useStage()
  const frame = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const spacer = useRef<HTMLDivElement>(null)
  // 函式都讀這裡，舞台高變了（例如手機網址列收放）也不會重跑換分頁
  const metrics = useRef({ fullOffset, scale })
  // 上次由這裡搬進內容的位置
  const moved = useRef(0)
  const [covered, setCovered] = useState(false)

  const apply = useCallback(() => {
    if (scroller.current === null || page.current === null) return
    const at = panelAt(scroller.current.scrollTop, metrics.current.fullOffset)
    const fade = panelFade(at.offset, metrics.current.fullOffset)
    frame.current?.style.setProperty("--panel-offset", `${at.offset}px`)
    frame.current?.style.setProperty("--summary-fade", `${fade.summary}`)
    frame.current?.style.setProperty("--portrait-fade", `${fade.portrait}`)
    page.current.scrollTop = at.content
    moved.current = page.current.scrollTop
    setCovered(fade.summary === 0)
  }, [])

  // 內容比看得到的範圍長多少，捲動容器就多長多少
  const measure = useCallback(() => {
    if (page.current === null || spacer.current === null) return
    const { scrollHeight, clientHeight } = page.current
    spacer.current.style.height = `${scrollHeight - clientHeight}px`
    apply()
  }, [apply])

  // 鍵盤移焦點等讓內容自己捲了：捲動容器跟上。內容的捲動事件會晚一拍，不能拿捲動容器現在的位置比，
  // 否則會打斷還在進行的捲動
  const followPage = useCallback(() => {
    if (scroller.current === null || page.current === null) return
    if (Math.abs(page.current.scrollTop - moved.current) > 1)
      scroller.current.scrollTop = metrics.current.fullOffset + page.current.scrollTop
  }, [])

  // 鍵盤移到還沒露出來的列：瀏覽器不知道面板的下緣在哪，把面板往上滑到看得到
  const followFocus = useCallback(({ target }: FocusEvent) => {
    if (scroller.current === null || !target.matches(":focus-visible")) return
    const bottom = scroller.current.getBoundingClientRect().bottom
    const hidden =
      (target.getBoundingClientRect().bottom - bottom) / metrics.current.scale + PanelBottom
    if (hidden > 0) scroller.current.scrollTop += hidden
  }, [])

  // 舞台高變了：面板在頂的留在頂，內容位置不變
  useLayoutEffect(() => {
    const before = metrics.current.fullOffset
    metrics.current = { fullOffset, scale }
    if (scroller.current === null || before === fullOffset) return
    const position = scroller.current.scrollTop
    if (panelAt(position, before).raised)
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

  // 內容回到頂，面板高度不變（換分頁、換職業）
  const toTop = useCallback(() => {
    if (scroller.current === null) return
    scroller.current.scrollTop = Math.min(scroller.current.scrollTop, metrics.current.fullOffset)
    measure()
  }, [measure])

  return {
    // 左邊資料已經完全淡掉
    covered,
    toTop,
    // 角色頁最外層：立繪與左邊資料讀它的 CSS 變數
    frame,
    // 交給 CharacterPanel
    parts: { scroller, page, spacer, apply, followPage, followFocus },
  }
}

export type PanelParts = ReturnType<typeof usePanelSlide>["parts"]
