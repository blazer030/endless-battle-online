import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import type { StatBreakdownVo } from "../../game/statBreakdown"
import { statDetailSections, type StatDetailRow } from "../../game/statDetail"
import { StatDetailRowSeconds } from "../../motion/timings"
import { BackButton } from "../companions/BackButton"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"

export type StatDetailFocus = "stats" | "combat"

type Props = {
  api: Pick<ApiClient, "getStatBreakdown">
  // 能力的「明細」停在頂；戰鬥數值的「明細」捲到戰鬥數值段
  focus: StatDetailFocus
  onBack: () => void
}

// 捲到戰鬥數值段時，小標停在和頂端「能力」小標一樣的高度（頁面上內距）
const SectionTop = 60

type RowProps = { row: StatDetailRow; open: boolean; onToggle: () => void }

const StatDetailItem = ({ row, open, onToggle }: RowProps) => (
  <div className={`stat-detail__item${open ? " stat-detail__item--open" : ""}`}>
    <button type="button" className="stat-detail__row" aria-expanded={open} onClick={onToggle}>
      <span className="stat-detail__name">{row.name}</span>
      <b className="stat-detail__result">{row.result}</b>
      <span className="stat-detail__caret" aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 24 24">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </span>
    </button>
    <div className="stat-detail__more" aria-hidden={!open || undefined} inert={!open}>
      <div className="stat-detail__more-inner">
        <ul className="stat-detail__lines" aria-label={`${row.name}帳目`}>
          {row.lines.map((line, index) => (
            <li key={index} className={`stat-detail__line stat-detail__line--${line.kind}`}>
              <span>{[line.label, line.formula].filter((part) => !!part).join(" ")}</span>
              <b>{line.value}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
)

// 能力明細頁（設計板 CharacterFit 能力明細）：打開時讀 stat-breakdown，每列收著、可同時展開多列
export const StatDetailPage = ({ api, focus, onBack }: Props) => {
  const [load, setLoad] = useState<StatBreakdownVo | "failed" | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [openRows, setOpenRows] = useState<ReadonlySet<string>>(() => new Set())
  const scrollRef = useRef<HTMLDivElement>(null)
  const sectionRefs = useRef<Partial<Record<StatDetailFocus, HTMLElement | null>>>({})

  useEffect(() => {
    let isCurrent = true
    api.getStatBreakdown().then(
      (breakdown) => {
        if (isCurrent) setLoad(breakdown)
      },
      () => {
        if (isCurrent) setLoad("failed")
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, attempt])

  const breakdown = load !== null && load !== "failed" ? load : null

  // 讀到後：捲到要看的那段、焦點放在那段第一列
  useLayoutEffect(() => {
    const section = sectionRefs.current[focus]
    const scroll = scrollRef.current
    if (breakdown === null || section == null || scroll === null) return
    scroll.scrollTop = focus === "combat" ? section.offsetTop - SectionTop : 0
    section.querySelector("button")?.focus({ preventScroll: true })
  }, [breakdown, focus])

  const toggle = (key: string) =>
    setOpenRows((current) => {
      const next = new Set(current)
      if (!next.delete(key)) next.add(key)
      return next
    })

  const sections = breakdown === null ? null : statDetailSections(breakdown)

  return (
    <section
      className="job-page stat-detail"
      aria-label="能力明細"
      style={{ "--stat-detail-row-duration": `${StatDetailRowSeconds}s` } as CSSProperties}
    >
      <div ref={scrollRef} className="stat-detail__scroll">
        {sections !== null &&
          (
            [
              ["stats", "能力", sections.stats],
              ["combat", "戰鬥數值", sections.combat],
            ] as const
          ).map(([key, title, rows]) => (
            <section
              key={key}
              ref={(element) => {
                sectionRefs.current[key] = element
              }}
              className="stat-detail__group"
              aria-label={title}
            >
              <h3 className="stat-detail__title">{title}</h3>
              {rows.map((row) => (
                <StatDetailItem
                  key={row.key}
                  row={row}
                  open={openRows.has(row.key)}
                  onToggle={() => toggle(row.key)}
                />
              ))}
            </section>
          ))}
      </div>
      <BackButton label="角色" onClick={onBack} />
      {load === null && <LoadingStatus />}
      {load === "failed" && (
        <LoadFailurePopup
          leave="close"
          onRetry={() => {
            setLoad(null)
            setAttempt((count) => count + 1)
          }}
          onLeave={onBack}
        />
      )}
    </section>
  )
}
