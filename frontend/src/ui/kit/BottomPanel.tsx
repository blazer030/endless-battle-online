import type { CSSProperties, ReactNode } from "react"
import { PanelAppearMilliseconds, TalkScrimMilliseconds } from "../../motion/timings"
import { PutAway } from "../stage/PutAway"
import { useBehindTalk } from "./behindTalk"
import { plainButton, sans, serif } from "./classes"
import { CloseIcon } from "./icons"
import "./kit.css"

type Heading = {
  title: string
  // 標題後面的字
  note?: ReactNode
  onClose: () => void
}

type Props = {
  label: string
  open?: boolean
  // 固定高度；沒給就跟內容一樣高
  height?: number
  // 蓋上來的明細：有標題與關閉鈕，底色深一點
  heading?: Heading
  children: ReactNode
}

// 貼在舞台底的黑色面板：地圖的選單，與換掉它的明細。收起時淡出但留在畫面上
export const BottomPanel = ({ label, open = true, height, heading, children }: Props) => (
  <section
    className={`kit-panel absolute inset-x-[8px] bottom-[8px] flex flex-col rounded-[10px] ${heading ? "bg-black/80" : "bg-black/74"} ${sans} text-secondary-50 ${open ? "" : "invisible opacity-0"} ${heading ? `starting:opacity-0 motion-safe:starting:translate-y-[16px] ${open ? "" : "motion-safe:translate-y-[16px]"}` : ""}`}
    style={
      {
        height,
        "--appear": `${PanelAppearMilliseconds}ms`,
        "--focus": `${TalkScrimMilliseconds}ms`,
      } as CSSProperties
    }
    {...useBehindTalk()}
    aria-label={label}
    inert={!open}
  >
    <PutAway when={!open}>
      {heading && (
        <div className="flex h-[48px] flex-none items-center gap-[10px] pr-[4px] pl-[14px]">
          <h2 className={`m-0 ${serif} text-[18px] leading-[1.4] font-bold`}>{heading.title}</h2>
          {heading.note !== undefined && (
            <span className="text-[14px] font-bold text-secondary-200 tabular-nums">
              {heading.note}
            </span>
          )}
          <button
            type="button"
            className={`${plainButton} ml-auto grid size-[44px] place-items-center bg-transparent text-secondary-50 opacity-85 active:opacity-50`}
            aria-label="關閉"
            onClick={heading.onClose}
          >
            <CloseIcon />
          </button>
        </div>
      )}
      {children}
    </PutAway>
  </section>
)
