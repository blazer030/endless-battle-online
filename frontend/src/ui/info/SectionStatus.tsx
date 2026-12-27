import { plainButton } from "../kit/classes"
import { focusRing, primaryFace } from "./classes"
import type { SectionData } from "./useSectionData"

// 還沒有資料時的內容：讀取中，或讀取失敗與重試
export const SectionStatus = ({ section }: { section: SectionData<unknown> }) =>
  section.loaded.status === "loading" ? (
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
  )
