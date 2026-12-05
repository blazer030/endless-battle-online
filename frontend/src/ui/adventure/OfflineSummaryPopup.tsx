import type { OfflineSummary } from "../../game/offlineSummary"
import { Popup } from "../feedback/Popup"
import "./OfflineSummaryPopup.css"

type Props = { summary: OfflineSummary; onClose: () => void }

// 離開期間：標題、場數與勝敗固定在上面，「確定」固定在下面，中間的段落太長時在彈窗裡捲動
export const OfflineSummaryPopup = ({ summary, onClose }: Props) => (
  <Popup label="離開期間" className="offline-summary popup--certificate" onClose={onClose}>
    <div className="offline-summary__top">
      <div className="offline-summary__heading">
        <b>離開期間</b>
        <small>
          <em>{summary.away}</em>
          {summary.capNote}
        </small>
      </div>
      <div className="offline-summary__fights">
        戰鬥 <b>{summary.fights}</b> 場
      </div>
      <div className="offline-summary__tally">
        <span className="offline-summary__count offline-summary__count--win">
          勝<b>{summary.wins}</b>
        </span>
        <span className="offline-summary__count offline-summary__count--loss">
          敗<b>{summary.losses}</b>
        </span>
        <span className="offline-summary__count">
          膠著<b>{summary.timeouts}</b>
        </span>
        <span className="offline-summary__count">
          逃跑<b>{summary.escapes}</b>
        </span>
      </div>
    </div>
    <div className="offline-summary__body">
      {summary.level !== null && (
        <div className="offline-summary__level">
          Lv <b>{summary.level.from}</b> → <b>{summary.level.to}</b>
        </div>
      )}
      {summary.sections.map((section) => (
        <div key={section.title} className="offline-summary__section">
          <h4>{section.title}</h4>
          {section.rows.map((row, index) => (
            <div
              key={index}
              className={`offline-summary__row${row.muted ? " offline-summary__row--muted" : ""}`}
            >
              <span>{row.label}</span>
              <b className={`offline-summary__value--${row.tone}`}>{row.value}</b>
            </div>
          ))}
        </div>
      ))}
    </div>
  </Popup>
)
