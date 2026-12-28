import type { CSSProperties } from "react"
import { BackLayer } from "../stage/BackLayer"
import { BonusBadgeImage } from "./BonusBadgeImage"
import { bonusBadgeClass } from "./bonusBadge"
import { useBonuses, type BonusesApi } from "./useBonuses"
import "./TownBonuses.css"

type Props = {
  api: BonusesApi
  // 版位由外層決定
  className: string
  open: boolean
  onToggle: () => void
  onClose: () => void
}

// 加成列：住宿與密藥的圓章，角落是剩餘時間；點開看清單
export const TownBonuses = ({ api, className, open, onToggle, onClose }: Props) => {
  const rows = useBonuses(api)
  if (rows.length === 0) return null

  const lodgingCount = rows.filter((row) => row.isLodging).length
  const elixirCount = rows.length - lodgingCount
  const countText = `${lodgingCount > 0 ? `住宿 ${lodgingCount}・` : ""}密藥 ${elixirCount}`

  return (
    <>
      <div className={`town-bonuses ${className}`}>
        <ul className="town-bonuses__row" aria-label="加成">
          {rows.map((row) => (
            <li key={row.key}>
              <button
                type="button"
                className={`${bonusBadgeClass(row)} town-bonus__badge`}
                data-ending-soon={row.endingSoon}
                aria-label={`${row.name}，剩 ${row.remaining}`}
                aria-expanded={open}
                onClick={onToggle}
              >
                <BonusBadgeImage row={row} />
                <i>{row.remaining}</i>
              </button>
            </li>
          ))}
        </ul>
        {open && (
          <div className="town-bonus-list" role="dialog" aria-label="生效中的加成">
            <h5>
              加成效果<small>{countText}</small>
            </h5>
            {rows.map((row) => (
              <div key={row.key} className="town-bonus-list__row" data-ending-soon={row.endingSoon}>
                <span className={bonusBadgeClass(row)}>
                  <BonusBadgeImage row={row} />
                </span>
                <span className="town-bonus-list__text">
                  <b>{row.name}</b>
                  {row.effect !== null && <small>{row.effect}</small>}
                  <span className="town-bonus-list__bar">
                    <i style={{ width: `${Math.round(row.progress * 100)}%` } as CSSProperties} />
                  </span>
                </span>
                <span className="town-bonus-list__left">{row.remaining}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      {open && (
        <>
          <BackLayer onBack={onClose} />
          <button type="button" className="town-bonus-close" aria-label="關閉" onClick={onClose} />
        </>
      )}
    </>
  )
}
