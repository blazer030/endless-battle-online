import type { CSSProperties } from "react"
import { liberationRows, type AreaStars, type Liberation } from "../../game/world"
import { LiberationSlipOpenMilliseconds } from "../../motion/timings"
import { BackLayer } from "../stage/BackLayer"
import "./LiberationSlip.css"

type Props = {
  liberation: Liberation
  stars: AreaStars
  onLiberate: () => void
  onClose: () => void
}

// 尖角對準下一顆星：從右邊數過它後面的星，一顆 36，再到星的中心
const arrowRight = ({ unlocked, levels }: AreaStars) => (levels.length - unlocked - 1) * 36 + 15.5

// 解放紙條：下一顆星的任務；點紙條以外的地方只關紙條
export const LiberationSlip = ({ liberation, stars, onLiberate, onClose }: Props) => (
  <>
    <BackLayer onBack={onClose} />
    <div className="liberation-slip__outside" aria-hidden="true" onClick={onClose} />
    <section
      className="liberation-slip"
      role="dialog"
      aria-label="解放任務"
      style={
        {
          "--liberation-slip-open-duration": `${LiberationSlipOpenMilliseconds}ms`,
        } as CSSProperties
      }
    >
      <i className="liberation-slip__arrow" style={{ right: `${arrowRight(stars)}px` }} />
      <h3>{liberation.title}</h3>
      <ul>
        {liberationRows(liberation).map((row, index) => (
          <li key={index} data-met={row.met}>
            <span>
              {row.text}
              {row.note !== null && <small>{row.note}</small>}
            </span>
            <b>{row.amount}</b>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="popup__button popup__button--go liberation-slip__go"
        disabled={!liberation.ready}
        onClick={onLiberate}
      >
        解放
      </button>
    </section>
  </>
)
