import { useCallback, useEffect, useState } from "react"
import { detailId, infoPath, parseInfoPath, type InfoRoute } from "../../game/infoPath"

// 這一筆紀錄之前連續看過幾個明細；大於 0 才有返回鈕
type HistoryState = { readonly infoDepth: number }

type Location = { readonly route: InfoRoute; readonly depth: number }

const readDepth = (state: unknown) =>
  typeof state === "object" &&
  state !== null &&
  "infoDepth" in state &&
  typeof state.infoDepth === "number"
    ? state.infoDepth
    : 0

const currentAddress = () => window.location.pathname + window.location.search

const readLocation = (): Location => ({
  route: parseInfoPath(window.location.pathname, window.location.search),
  depth: readDepth(window.history.state),
})

const sameLocation = (left: Location, right: Location) =>
  left.depth === right.depth && infoPath(left.route) === infoPath(right.route)

export type InfoNavigation = Omit<ReturnType<typeof useInfoRoute>, "route">

// 網址就是狀態：換畫面加一筆瀏覽紀錄，瀏覽器的上一頁跟返回鈕是同一件事
export const useInfoRoute = () => {
  const [location, setLocation] = useState(readLocation)
  const { route, depth } = location

  const read = useCallback(() => {
    const next = readLocation()
    setLocation((current) => (sameLocation(current, next) ? current : next))
  }, [])

  const replace = useCallback(
    (next: InfoRoute) => {
      if (infoPath(next) === currentAddress()) return
      window.history.replaceState(window.history.state, "", infoPath(next))
      read()
    },
    [read],
  )

  useEffect(() => {
    window.addEventListener("popstate", read)
    return () => window.removeEventListener("popstate", read)
  }, [read])

  // 不認得的網址改成它代表的畫面，不留在瀏覽紀錄
  useEffect(() => {
    const canonical = infoPath(route)
    if (currentAddress() !== canonical)
      window.history.replaceState(window.history.state, "", canonical)
  }, [route])

  const open = (next: InfoRoute) => {
    if (infoPath(next) === infoPath(route)) return
    const isFromDetail = detailId(route) !== null && detailId(next) !== null
    const state: HistoryState = { infoDepth: isFromDetail ? depth + 1 : 0 }
    window.history.pushState(state, "", infoPath(next))
    // 換分頁從頭看起；上一頁由瀏覽器捲回原處
    if (next.section !== route.section) document.documentElement.scrollTop = 0
    read()
  }

  return { route, canGoBack: depth > 0, open, replace, goBack: () => window.history.back() }
}
