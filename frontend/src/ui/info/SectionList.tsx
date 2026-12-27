import type { ReactNode, Ref } from "react"
import { mainLayout } from "./classes"
import { SectionStatus } from "./SectionStatus"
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
    className={`${mainLayout} transition-opacity duration-(--list-fade) ${isBehindWindow ? "opacity-0" : ""}`}
    inert={isBehindWindow}
  >
    {filter}
    {section.loaded.status === "ready" ? (
      children
    ) : (
      <StatusPanel>
        <SectionStatus section={section} />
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
