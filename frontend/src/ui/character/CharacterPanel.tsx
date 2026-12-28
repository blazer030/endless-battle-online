import type { CSSProperties, ReactNode } from "react"
import { fullOffsetOf, PanelRaisedTop } from "../../game/panelSlide"
import {
  PanelAppearMilliseconds,
  PlaceholderPulseMilliseconds,
  TalkScrimMilliseconds,
} from "../../motion/timings"
import { useBehindTalk } from "../kit/behindTalk"
import { PutAway } from "../stage/PutAway"
import { PanelBottom } from "./panelBox"
import type { PanelParts } from "./usePanelSlide"

type Props = {
  // 內容是哪一頁
  label: string
  // 職業清單開著時收起，捲動位置留著
  open: boolean
  stageHeight: number
  panelTop: number
  parts: PanelParts
  // 面板後面不動的左邊資料
  summary: ReactNode
  // 面板上面固定不捲的部分
  header: ReactNode
  children: ReactNode
}

// 蓋住整個舞台的捲動層：左邊資料不動，下面的面板往上滑、到頂才捲內容（usePanelSlide）
export const CharacterPanel = ({
  label,
  open,
  stageHeight,
  panelTop,
  parts: { scroller, page, spacer, apply, followPage, followFocus },
  summary,
  header,
  children,
}: Props) => (
  <div
    className={`kit-panel absolute inset-0 ${open ? "" : "invisible opacity-0"}`}
    style={
      {
        "--appear": `${PanelAppearMilliseconds}ms`,
        "--focus": `${TalkScrimMilliseconds}ms`,
        "--pulse": `${PlaceholderPulseMilliseconds}ms`,
      } as CSSProperties
    }
    {...useBehindTalk()}
    inert={!open}
  >
    <PutAway when={!open}>
      <div
        ref={scroller}
        className="absolute inset-0 [scrollbar-width:none] overflow-x-hidden overflow-y-auto overscroll-contain [overflow-anchor:none]"
        data-testid="character-scroll"
        onScroll={apply}
      >
        <div className="sticky top-0" style={{ height: stageHeight }}>
          {summary}
          <section
            className="absolute inset-x-[8px] overflow-clip rounded-[10px] bg-black/74 text-secondary-50"
            style={{ top: `calc(${panelTop}px - var(--panel-offset, 0px))`, bottom: PanelBottom }}
          >
            <div className="absolute inset-0 overflow-clip [mask:linear-gradient(0deg,transparent_0,var(--color-black)_14px)]">
              {/* 高度固定是到頂時的高，還沒到頂時下面的部分被面板裁掉 */}
              <div
                className="flex flex-col"
                style={{ height: stageHeight - PanelRaisedTop - PanelBottom }}
              >
                {header}
                <div
                  key={label}
                  ref={page}
                  className="min-h-0 flex-1 overflow-hidden [overflow-anchor:none]"
                  role="tabpanel"
                  aria-label={label}
                  onScroll={followPage}
                  onFocus={followFocus}
                >
                  {children}
                </div>
              </div>
            </div>
          </section>
        </div>
        <div style={{ height: fullOffsetOf(panelTop) }} />
        <div ref={spacer} />
      </div>
    </PutAway>
  </div>
)
