import { useState, type CSSProperties } from "react"
import type { PlaqueRow } from "../../game/missionPlaque"
import {
  PlaqueAdvanceDelayMilliseconds,
  PlaqueBounceMilliseconds,
  PlaqueFlashBlinkMilliseconds,
  PlaqueFlashMilliseconds,
  PlaquePlusFadeInMilliseconds,
  PlaquePlusFadeOutMilliseconds,
  PlaquePlusHoldMilliseconds,
} from "../../motion/timings"
import "./MissionPlaque.css"

export type PlaqueFlash = { serial: number; missionIds: readonly string[] }

// bounce、flash 是正在播的那一次的序號，換了就從頭播；沒在播是 null
type Props = {
  rows: readonly PlaqueRow[]
  bounce: number | null
  flash: PlaqueFlash | null
}

const durations = {
  "--plaque-delay": `${PlaqueAdvanceDelayMilliseconds}ms`,
  "--plaque-bounce": `${PlaqueBounceMilliseconds}ms`,
  "--plaque-plus-in": `${PlaquePlusFadeInMilliseconds}ms`,
  "--plaque-plus-hold": `${PlaquePlusHoldMilliseconds}ms`,
  "--plaque-plus-out": `${PlaquePlusFadeOutMilliseconds}ms`,
  "--plaque-flash": `${PlaqueFlashMilliseconds}ms`,
  "--plaque-blink": `${PlaqueFlashBlinkMilliseconds}ms`,
} as CSSProperties

const percent = (ratio: number) => Math.round(ratio * 100)

// 右上任務掛牌：每張手邊委託一條細條，有可回報的蓋紅勾；按一下往下展開清單、再按收合。
// 清單的列只是顯示，不能按
export const MissionPlaque = ({ rows, bounce, flash }: Props) => {
  const [open, setOpen] = useState(false)
  if (rows.length === 0) return null
  return (
    <div className="mission-plaque" style={durations}>
      <button
        type="button"
        className="mission-plaque__button"
        aria-label={`任務 ${rows.length}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {flash !== null && (
          <span
            key={`flash-${flash.serial}`}
            className="mission-plaque__flash"
            data-testid="plaque-flash"
          />
        )}
        <span
          key={`face-${bounce ?? "still"}`}
          className={`mission-plaque__face${bounce === null ? "" : " mission-plaque__face--bounce"}`}
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
            <path d="M7 3h11a2 2 0 0 1 2 2v1h-3" />
            <path d="M17 6v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-1h11v1a3 3 0 0 0 3 3" />
            <path d="M7 3a2 2 0 0 0-2 2v12" />
            <path d="M9 8h5M9 11.5h5" />
          </svg>
          <span className="mission-plaque__bars">
            {rows.map(({ id, ready, ratio }) => (
              <i key={id}>
                <b
                  data-testid="plaque-bar"
                  data-ready={ready}
                  style={{ width: `${percent(ratio)}%` }}
                />
              </i>
            ))}
          </span>
          {rows.some(({ ready }) => ready) && (
            <span className="mission-plaque__seal" data-testid="plaque-seal">
              <svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7" />
              </svg>
            </span>
          )}
        </span>
      </button>
      {open && (
        <ul className="mission-plaque__list" aria-label="手邊的任務">
          {rows.map((row) => (
            <li key={row.id} data-daily={row.daily} data-ready={row.ready}>
              {flash?.missionIds.includes(row.id) === true && (
                <span
                  key={flash.serial}
                  className="mission-plaque__row-flash"
                  data-testid="row-flash"
                />
              )}
              <div className="mission-plaque__heading">
                <b>{row.title}</b>
                {row.stamp !== null && <span className="mission-plaque__stamp">{row.stamp}</span>}
                <em>{row.amount}</em>
              </div>
              <div className="mission-plaque__goal">
                {row.objective !== null && (
                  <span>
                    {row.objective}
                    {row.more > 0 && ` ＋${row.more} 項`}
                  </span>
                )}
                <i
                  role="progressbar"
                  aria-label="進度"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent(row.ratio)}
                >
                  <b style={{ width: `${percent(row.ratio)}%` }} />
                </i>
              </div>
            </li>
          ))}
        </ul>
      )}
      {bounce !== null && (
        <span key={bounce} className="mission-plaque__plus" aria-hidden="true">
          +1
        </span>
      )}
    </div>
  )
}
