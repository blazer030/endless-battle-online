import type { ReactNode, Ref } from "react"
import { plainButton } from "../kit/classes"
import { focusRing, primaryFace } from "./classes"
import type { SectionData } from "./useSectionData"

type Props = {
  listRef: Ref<HTMLElement>
  // 明細開著：清單留在原處淡掉、不能操作
  isBehindWindow: boolean
  section: SectionData<unknown>
  filter: ReactNode
  children: ReactNode
}

// 一個分頁的清單：篩選面板，下面是讀取狀態或內容
export const SectionList = ({ listRef, isBehindWindow, section, filter, children }: Props) => (
  <main
    ref={listRef}
    className={`mx-auto w-[min(1160px,calc(100%-16px))] pt-[10px] pb-[56px] transition-opacity duration-(--list-fade) md:w-[min(1160px,calc(100%-32px))] md:pt-[20px] md:pb-[72px] ${isBehindWindow ? "opacity-0" : ""}`}
    inert={isBehindWindow}
  >
    {filter}
    {section.loaded.status === "ready" ? (
      children
    ) : (
      <StatusPanel>
        {section.loaded.status === "loading" ? (
          "讀取中"
        ) : (
          <>
            <p className="m-0">讀取失敗</p>
            <button
              type="button"
              className={`${plainButton} ${focusRing} ${primaryFace} mt-[14px] h-[38px] px-[18px] font-[inherit]`}
              onClick={section.retry}
            >
              重試
            </button>
          </>
        )}
      </StatusPanel>
    )}
  </main>
)

// 取代清單的一句話
export const StatusPanel = ({ children }: { children: ReactNode }) => (
  <div
    className="mt-[10px] rounded-[10px] bg-black/70 py-[70px] text-center text-secondary-200 md:mt-[14px]"
    role="status"
  >
    {children}
  </div>
)
