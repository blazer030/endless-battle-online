import { useState, type CSSProperties } from "react"
import { logLinesForTab, type LogLine, type LogTab } from "../../game/battleLog"
import { LogSkeletonPulseMilliseconds } from "../../motion/timings"
import "./AdventureLog.css"

type Props = { lines: readonly LogLine[]; loaded: boolean }

const tabs: { id: LogTab; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "drop", label: "掉落" },
  { id: "trigger", label: "觸發" },
]

// 讀取中三條骨架行，寬度照稿（第一條填滿）
const skeletonWidths = ["auto", "70%", "84%"]

// 戰報：三個分頁，新的在上，在區內捲動
export const AdventureLog = ({ lines, loaded }: Props) => {
  const [tab, setTab] = useState<LogTab>("all")
  return (
    <section
      className="adventure-log"
      aria-label="戰報"
      style={
        { "--adventure-log-pulse-duration": `${LogSkeletonPulseMilliseconds}ms` } as CSSProperties
      }
    >
      <div className="adventure-log__tabs">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="adventure-log__tab"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <ul className="adventure-log__lines">
        {logLinesForTab(lines, tab)
          .toReversed()
          .map((line) => (
            <li key={line.id} className={`adventure-log__line--${line.kind}`}>
              {line.text}
            </li>
          ))}
        {!loaded &&
          skeletonWidths.map((width) => (
            <li key={width} className="adventure-log__skeleton" aria-hidden="true">
              <i />
              <em
                style={width === "auto" ? undefined : ({ flex: `0 0 ${width}` } as CSSProperties)}
              />
            </li>
          ))}
      </ul>
    </section>
  )
}
