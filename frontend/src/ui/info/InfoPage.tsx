import type { CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import panorama from "../../assets/town/panorama-day.webp"
import { InfoListFadeMilliseconds, InfoPressMilliseconds } from "../../motion/timings"
import { JobSection } from "./JobSection"
import { useInfoRoute } from "./useInfoRoute"
import "./info.css"

type Props = { api: Pick<ApiClient, "getInfoJobs"> }

// 公開的遊戲資訊頁：一般網頁，不放在舞台上；768 以上是電腦版
export const InfoPage = ({ api }: Props) => {
  const location = useInfoRoute()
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
      <JobSection api={api} location={location} />
    </div>
  )
}
