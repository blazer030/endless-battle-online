import { useEffect, useMemo, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import panorama from "../../assets/town/panorama-day.webp"
import { resolveItemRoute } from "../../game/infoItemPage"
import { resolveMonsterRoute, starLevels } from "../../game/infoMonsterPage"
import { detailId, sectionStarts, withoutDetail, type InfoSection } from "../../game/infoPath"
import { InfoListFadeMilliseconds, InfoPressMilliseconds } from "../../motion/timings"
import { DetailWindow } from "./DetailWindow"
import { GuideSection } from "./GuideSection"
import { InfoHeader } from "./InfoHeader"
import { ItemSection } from "./ItemSection"
import { JobSection } from "./JobSection"
import { MonsterSection } from "./MonsterSection"
import { useInfoRoute } from "./useInfoRoute"
import { useSectionData, type SectionData } from "./useSectionData"
import "./info.css"

type Props = {
  api: Pick<ApiClient, "getInfoJobs" | "getInfoMonsters" | "getInfoItems" | "getInfoGuide">
}

const dataOf = <Data,>({ loaded }: SectionData<Data>) =>
  loaded.status === "ready" ? loaded.data : null

// 公開的遊戲資訊頁：一般網頁，不放在舞台上；768 以上是電腦版
export const InfoPage = ({ api }: Props) => {
  const { route: opened, list: listUnder, ...navigation } = useInfoRoute()
  const { open, replace, canGoBack, goBack } = navigation
  // 怪物與道具的明細互相連，開著其中一個就兩份都要
  const isLinked =
    (opened.section === "monsters" || opened.section === "items") && detailId(opened) !== null
  const isNeeded = (section: InfoSection) =>
    opened.section === section || listUnder?.section === section
  const jobs = useSectionData(api.getInfoJobs, isNeeded("jobs"))
  const monsters = useSectionData(api.getInfoMonsters, isLinked || isNeeded("monsters"))
  const items = useSectionData(api.getInfoItems, isLinked || isNeeded("items"))
  const guide = useSectionData(api.getInfoGuide, isNeeded("guide"))
  const monsterData = dataOf(monsters)
  const itemData = dataOf(items)

  // 明細下面是同一個分頁的清單時，明細跟著那個清單的大區或分類
  const isOverOwnList = listUnder?.section === opened.section
  const route = useMemo(() => {
    if (opened.section === "monsters" && monsterData !== null)
      return resolveMonsterRoute(monsterData, opened, isOverOwnList)
    if (opened.section === "items" && itemData !== null)
      return resolveItemRoute(itemData, opened, isOverOwnList)
    return opened
  }, [opened, monsterData, itemData, isOverOwnList])

  // 對上資料之後的網址；已經一樣時不會動
  useEffect(() => replace(route), [route, replace])

  const list = useMemo(() => {
    const kept = listUnder ?? withoutDetail(route)
    // 明細的星數可能是所在大區沒有的，清單只用大區有的
    return kept.section === "monsters" && monsterData !== null
      ? resolveMonsterRoute(monsterData, kept, true)
      : kept
  }, [listUnder, route, monsterData])
  const isBehindWindow =
    detailId(route) !== null &&
    { jobs, monsters, items, guide }[route.section].loaded.status === "ready"

  // 怪物清單與開在上面的明細共用一個星數。搜尋中可以選所在大區沒有的，清單的網址寫不了，記在這裡
  const [searchStars, setSearchStars] = useState<number | null>(null)
  const isInListArea = (stars: number) =>
    list.section === "monsters" &&
    monsterData !== null &&
    starLevels(monsterData, list.area ?? monsterData.areas[0]?.id ?? "", "").includes(stars)
  const keepSearchStars = (stars: number) => setSearchStars(isInListArea(stars) ? null : stars)

  // 從地點連過來時重來一次，不留著清單上的搜尋文字
  const [listVisit, setListVisit] = useState(0)
  const openArea = (area: string) => {
    open({ ...sectionStarts.monsters, area })
    setListVisit(listVisit + 1)
    document.documentElement.scrollTop = 0
  }
  const openItem = (itemId: string) => {
    const isOverItems = list.section === "items"
    const next = { ...(isOverItems ? list : sectionStarts.items), itemId }
    open(itemData === null ? next : resolveItemRoute(itemData, next, isOverItems), list)
  }
  const openMonster = (monsterId: string, stars?: number) => {
    const isOverMonsters = list.section === "monsters"
    const under = isOverMonsters ? list : sectionStarts.monsters
    const next = { ...under, monsterId, stars: stars ?? under.stars }
    open(monsterData === null ? next : resolveMonsterRoute(monsterData, next, isOverMonsters), list)
  }

  return (
    <div
      className="group relative isolate min-h-dvh bg-secondary-900 text-[14px] leading-[1.6] text-secondary-50 md:text-[15px]"
      style={
        {
          "--list-fade": `${InfoListFadeMilliseconds}ms`,
          "--press": `${InfoPressMilliseconds}ms`,
        } as CSSProperties
      }
    >
      <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden>
        <div
          className="absolute -inset-[8px] bg-cover bg-center blur-[3px]"
          style={{ backgroundImage: `url(${panorama})` }}
        />
        <div className="absolute inset-0 bg-black/18" />
      </div>
      <InfoHeader
        section={list.section}
        isBehindWindow={isBehindWindow}
        onOpen={(section) => open(sectionStarts[section])}
      />
      {route.section === "jobs" && (
        <JobSection section={jobs} route={route} navigation={navigation} />
      )}
      {list.section === "monsters" && (
        <MonsterSection
          key={listVisit}
          section={monsters}
          route={list}
          isBehindWindow={isBehindWindow}
          onChange={replace}
          searchStars={searchStars}
          onStarsChange={(stars) => {
            keepSearchStars(stars)
            if (isInListArea(stars)) replace({ ...list, stars })
          }}
          onSearchStarsClear={() => setSearchStars(null)}
          onOpen={openMonster}
        />
      )}
      {list.section === "items" && (
        <ItemSection
          section={items}
          route={list}
          isBehindWindow={isBehindWindow}
          onChange={replace}
          onOpen={openItem}
        />
      )}
      {route.section === "guide" && (
        <GuideSection
          section={guide}
          route={route}
          onSelect={(topic) => open({ section: "guide", topic })}
        />
      )}
      {(route.section === "monsters" || route.section === "items") && isBehindWindow && (
        <DetailWindow
          route={route}
          monsters={monsterData}
          items={itemData}
          onStarsChange={(stars) => {
            if (route.section !== "monsters") return
            keepSearchStars(stars)
            replace({ ...route, stars })
          }}
          onOpenItem={openItem}
          onOpenMonster={openMonster}
          onOpenArea={openArea}
          onClose={() => open(list)}
          onBack={canGoBack ? goBack : undefined}
        />
      )}
    </div>
  )
}
