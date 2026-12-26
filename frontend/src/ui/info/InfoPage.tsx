import type { CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import panorama from "../../assets/town/panorama-day.webp"
import { InfoListFadeMilliseconds, InfoPressMilliseconds } from "../../motion/timings"
import { plainButton, serif } from "../kit/classes"
import { focusRing, primaryFace } from "./classes"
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
      <header className="sticky top-0 z-10 bg-grey-900 transition-[opacity,visibility] duration-(--list-fade) max-md:group-has-[[role=dialog]]:invisible max-md:group-has-[[role=dialog]]:opacity-0">
        <div className="mx-auto flex w-[min(1160px,calc(100%-32px))] flex-wrap items-center md:h-[64px] md:flex-nowrap md:gap-[44px]">
          <span
            className={`flex h-[56px] flex-1 items-center whitespace-nowrap md:h-auto md:flex-none md:items-baseline md:gap-[10px] ${serif} text-[20px] leading-none font-black tracking-[.1em] md:text-[22px]`}
          >
            無盡戰記
            <span className="hidden font-[family-name:var(--font-script)] text-[18px] font-normal tracking-normal text-tertiary-300 md:inline">
              Endless Battle Online
            </span>
          </span>
          <nav
            className="order-1 flex h-[48px] basis-full self-stretch md:order-none md:h-auto md:flex-1 md:basis-auto md:gap-[6px]"
            aria-label="資訊分類"
          >
            <button
              type="button"
              className={`${plainButton} ${focusRing} relative flex-1 bg-transparent font-[inherit] text-[15px] font-bold text-secondary-50 after:absolute after:inset-x-[24px] after:bottom-0 after:h-[3px] after:rounded-[2px] after:bg-tertiary-300 md:flex-none md:px-[18px] md:text-[16px] md:after:inset-x-[18px]`}
              aria-current="page"
              onClick={() => location.open({ view: "list", jobId: null })}
            >
              職業
            </button>
          </nav>
          <a
            className={`${focusRing} ${primaryFace} inline-flex h-[36px] items-center px-[14px] md:h-[38px] md:px-[18px]`}
            href="/"
          >
            進入遊戲
          </a>
        </div>
      </header>
      <JobSection api={api} location={location} />
    </div>
  )
}
