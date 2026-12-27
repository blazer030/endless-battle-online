import type { CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import panorama from "../../assets/town/panorama-day.webp"
import { detailId, sectionStarts } from "../../game/infoPath"
import { InfoListFadeMilliseconds, InfoPressMilliseconds } from "../../motion/timings"
import { InfoHeader } from "./InfoHeader"
import { JobSection } from "./JobSection"
import { MonsterSection } from "./MonsterSection"
import { useInfoRoute } from "./useInfoRoute"
import { useSectionData } from "./useSectionData"
import "./info.css"

type Props = { api: Pick<ApiClient, "getInfoJobs" | "getInfoMonsters"> }

// 公開的遊戲資訊頁：一般網頁，不放在舞台上；768 以上是電腦版
export const InfoPage = ({ api }: Props) => {
  const { route, ...navigation } = useInfoRoute()
  const jobs = useSectionData(api.getInfoJobs, route.section === "jobs")
  const monsters = useSectionData(api.getInfoMonsters, route.section === "monsters")
  const shown = { jobs, monsters }[route.section]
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
        section={route.section}
        isBehindWindow={shown.loaded.status === "ready" && detailId(route) !== null}
        onOpen={(section) => navigation.open(sectionStarts[section])}
      />
      {route.section === "jobs" ? (
        <JobSection section={jobs} route={route} navigation={navigation} />
      ) : (
        <MonsterSection section={monsters} route={route} navigation={navigation} />
      )}
    </div>
  )
}
