import { useState, type CSSProperties } from "react"
import { logLinesForTab, type LevelUpRows, type LogLine, type LogTab } from "../../game/battleLog"
import {
  LevelLineBandMilliseconds,
  LevelLineIconPopMilliseconds,
  LogSkeletonPulseMilliseconds,
} from "../../motion/timings"
import levelUpIcon from "../../assets/adventure/log-level-up.webp"
import { PanelButton } from "../kit/PanelButton"
import { Tabs } from "../kit/Tabs"
import "./AdventureLog.css"

type Props = { lines: readonly LogLine[]; loaded: boolean; onStatistics?: () => void }

const tabs: { id: LogTab; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "drop", label: "掉落" },
  { id: "trigger", label: "觸發" },
  { id: "level", label: "升級" },
]

// 升級那一筆：每一行各自成行；成長的兩組（HP／SP、四項能力）放在同一行，只在組間換行
const LevelUpEntry = ({ level }: { level: LevelUpRows }) => (
  <>
    <img className="adventure-log__level-icon" src={levelUpIcon} alt="" />
    <span className="adventure-log__level-rows">
      <span className="adventure-log__level-title">{level.level}</span>
      {level.growth.length > 0 && (
        <span className="adventure-log__level-growth">
          {level.growth.map((group, index) => (
            <span key={index} className="adventure-log__level-group">
              {index > 0 && " "}
              {group.join(" ")}
            </span>
          ))}
        </span>
      )}
      {level.proficiency !== null && (
        <span className="adventure-log__level-proficiency">{level.proficiency}</span>
      )}
      {level.proficiencyLevel !== null && (
        <span
          className={`adventure-log__level-title${level.mastered ? " adventure-log__level-title--mastered" : ""}`}
        >
          {level.proficiencyLevel}
        </span>
      )}
    </span>
  </>
)

const maxId = (lines: readonly LogLine[]) => lines.reduce((max, line) => Math.max(max, line.id), 0)

// 讀取中三條骨架行，寬度照稿（第一條填滿）
const skeletonWidths = ["auto", "70%", "84%"]

// 戰報：四個分頁，新的在上，在區內捲動
export const AdventureLog = ({ lines, loaded, onStatistics }: Props) => {
  const [tab, setTab] = useState<LogTab>("all")
  // 編號大於它的升級格是剛加進來的，帶標記播一次動畫；掛上時已在的不算，切分頁後全部不算（重新掛上的格不重播）
  const [settledId, setSettledId] = useState(() => maxId(lines))
  return (
    <section
      className="adventure-log"
      aria-label="戰報"
      style={
        {
          "--adventure-log-pulse-duration": `${LogSkeletonPulseMilliseconds}ms`,
          "--adventure-log-level-band-duration": `${LevelLineBandMilliseconds}ms`,
          "--adventure-log-level-icon-duration": `${LevelLineIconPopMilliseconds}ms`,
        } as CSSProperties
      }
    >
      <div className="flex flex-none items-center border-0 border-t border-solid border-secondary-50/18">
        <div className="min-w-0 flex-1">
          <Tabs
            label="戰報"
            look="dense"
            tabs={tabs}
            selected={tab}
            onSelect={(id) => {
              setTab(id)
              setSettledId(maxId(lines))
            }}
          />
        </div>
        {/* 上面有 1px 的線，下面補 1px 讓按鈕落在整列（連線）的正中間 */}
        <div className="flex flex-none pr-[10px] pb-px">
          {onStatistics && (
            <PanelButton kind="plain" onClick={onStatistics}>
              統計
            </PanelButton>
          )}
        </div>
      </div>
      <ul className="adventure-log__lines">
        {logLinesForTab(lines, tab)
          .toReversed()
          .map((line) => (
            <li
              key={line.id}
              className={`adventure-log__line--${line.kind}`}
              data-fresh={line.kind === "level" && line.id > settledId ? "true" : undefined}
            >
              {line.kind === "level" ? <LevelUpEntry level={line.level} /> : line.text}
            </li>
          ))}
        {!loaded &&
          skeletonWidths.map((width) => (
            <li key={width} className="adventure-log__skeleton" aria-hidden="true">
              <em
                style={width === "auto" ? undefined : ({ flex: `0 0 ${width}` } as CSSProperties)}
              />
            </li>
          ))}
      </ul>
    </section>
  )
}
