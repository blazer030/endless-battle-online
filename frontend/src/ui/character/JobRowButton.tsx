import type { CSSProperties } from "react"
import type { JobRow } from "../../game/jobPages"
import { contentArtKeys } from "../../render/contentAssets"
import { ContentImage } from "../ContentImage"
import { PortraitFigure } from "../PortraitFigure"

const portraitKeys = new Set(contentArtKeys("portraits"))

// 熟練度這一級的進度條；練滿時整條金色（清單列與職業詳情共用）
export const JobBar = ({ ratio, max }: { ratio: number; max: boolean }) => (
  <span className={`job-bar${max ? " job-bar--max" : ""}`}>
    <i style={{ width: `${Math.round(ratio * 1000) / 10}%` }} />
  </span>
)

// 列表大頭的立繪高（人物頭頂到腳底）
const BustHeight = 330

type Props = { row: JobRow; onOpen: (jobId: string) => void }

// 職業列表與職業詳細共用的一列：底圖是職業場景，左邊立繪大頭，右邊英文名、名字、熟練度、小籤
export const JobRowButton = ({ row, onOpen }: Props) => {
  const className = [
    "job-row",
    row.current ? "job-row--current" : "",
    row.locked ? "job-row--locked" : "",
  ]
    .filter((name) => name !== "")
    .join(" ")
  return (
    <button
      type="button"
      className={className}
      aria-label={row.name}
      onClick={() => onOpen(row.id)}
    >
      <ContentImage className="job-row__scene" category="job-scenes" assetKey={row.id} alt="" />
      <span className="job-row__shade" aria-hidden="true" />
      <span
        className="job-row__bust"
        style={{ "--bust-x": `${row.bustOffset}px` } as CSSProperties}
      >
        {portraitKeys.has(row.portraitKey) ? (
          <PortraitFigure
            className="job-row__portrait"
            portraitKey={row.portraitKey}
            height={BustHeight}
            alt=""
          />
        ) : (
          <span className="job-row__pending">
            <ContentImage category="job-icons" assetKey={row.id} alt="" />
            立繪待補
          </span>
        )}
      </span>
      <span className="job-row__info">
        <span className="job-row__english">{row.english}</span>
        <span className="job-row__name">
          <b>{row.name}</b>
          {row.tag !== null && (
            <span className={`job-row__tag job-row__tag--${row.tag.kind}`}>{row.tag.text}</span>
          )}
        </span>
        <span
          className={`job-row__proficiency${row.proficiency.max ? " job-row__proficiency--max" : ""}`}
        >
          <span className="job-row__level">
            熟練 <b>{row.proficiency.level}</b>
          </span>
          <JobBar ratio={row.proficiency.ratio} max={row.proficiency.max} />
        </span>
        <span className="job-row__chips">
          {row.chips.map((chip) => (
            <span
              key={chip.text}
              className={`job-row__chip${chip.unmet ? " job-row__chip--unmet" : ""}`}
            >
              {chip.text}
            </span>
          ))}
        </span>
      </span>
      <span className="job-row__arrow" aria-hidden="true" />
    </button>
  )
}
