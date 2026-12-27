import { useCallback, useEffect, useState } from "react"
import {
  detailId,
  infoPath,
  parseInfoPath,
  withoutDetail,
  type InfoRoute,
} from "../../game/infoPath"

type HistoryState = {
  // 這一筆紀錄之前連續看過幾個明細；大於 0 才有返回鈕
  readonly infoDepth: number
  // 明細下面的清單，跟明細的網址可能是不同分頁；沒有就是網址自己的清單
  readonly infoList?: string
  // 哪一次開啟頁面記下的清單；重新整理後就不算數
  readonly infoVisit?: number
  // 搜尋怪物時選的、清單的網址寫不了的星數
  readonly infoSearchStars?: number | null
}

type Location = {
  readonly route: InfoRoute
  readonly depth: number
  // null 是照網址
  readonly list: InfoRoute | null
  readonly searchStars: number | null
}

const readState = (): Partial<HistoryState> => {
  const state: unknown = window.history.state
  return typeof state === "object" && state !== null ? state : {}
}

const currentAddress = () => window.location.pathname + window.location.search

const parseAddress = (address: string) => {
  const { pathname, search } = new URL(address, window.location.origin)
  return parseInfoPath(pathname, search)
}

const readLocation = (visit: number): Location => {
  const { infoDepth, infoList, infoVisit, infoSearchStars } = readState()
  return {
    route: parseInfoPath(window.location.pathname, window.location.search),
    depth: typeof infoDepth === "number" ? infoDepth : 0,
    list: infoVisit === visit && typeof infoList === "string" ? parseAddress(infoList) : null,
    searchStars: typeof infoSearchStars === "number" ? infoSearchStars : null,
  }
}

const sameLocation = (left: Location, right: Location) =>
  left.depth === right.depth &&
  left.searchStars === right.searchStars &&
  infoPath(left.route) === infoPath(right.route) &&
  (left.list && infoPath(left.list)) === (right.list && infoPath(right.list))

export type InfoNavigation = Omit<ReturnType<typeof useInfoRoute>, "route" | "list" | "searchStars">

// 網址就是狀態：換畫面加一筆瀏覽紀錄，瀏覽器的上一頁跟返回鈕是同一件事
export const useInfoRoute = () => {
  const [visit] = useState(() => Math.random())
  const [location, setLocation] = useState(() => readLocation(visit))
  const { route, depth, list, searchStars } = location

  const read = useCallback(() => {
    const next = readLocation(visit)
    setLocation((current) => (sameLocation(current, next) ? current : next))
  }, [visit])

  // 下面的清單是同一個分頁時，篩選（例如星數）跟著一起換
  const replace = useCallback(
    (next: InfoRoute) => {
      if (infoPath(next) === currentAddress()) return
      const follows = readLocation(visit).list?.section === next.section
      const state = follows
        ? { ...readState(), infoList: infoPath(withoutDetail(next)) }
        : window.history.state
      window.history.replaceState(state, "", infoPath(next))
      read()
    },
    [read, visit],
  )

  // 記在目前這一筆紀錄，上一頁才回得到當時的
  const setSearchStars = (stars: number | null) => {
    window.history.replaceState({ ...readState(), infoSearchStars: stars }, "")
    read()
  }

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

  // listUnder：打開明細時留在下面不動的清單
  const open = (next: InfoRoute, listUnder?: InfoRoute) => {
    if (infoPath(next) === infoPath(route)) return
    const isDetail = detailId(next) !== null
    const state: HistoryState = {
      infoDepth: isDetail && detailId(route) !== null ? depth + 1 : 0,
      infoSearchStars: searchStars,
      ...(isDetail &&
        listUnder !== undefined && { infoList: infoPath(listUnder), infoVisit: visit }),
    }
    window.history.pushState(state, "", infoPath(next))
    // 換分頁或機制的類別從頭看起；上一頁由瀏覽器捲回原處
    if (!isDetail && (next.section === "guide" || next.section !== (list ?? route).section))
      document.documentElement.scrollTop = 0
    read()
  }

  return {
    route,
    list,
    searchStars,
    setSearchStars,
    canGoBack: depth > 0,
    open,
    replace,
    goBack: () => window.history.back(),
  }
}
