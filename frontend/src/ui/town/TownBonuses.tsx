import { useEffect, useRef, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import type { BuffVo } from "../../game/buffs"
import type { InnVo } from "../../game/inn"
import { bonusRows, expiredSince } from "../../game/town"
import { CountdownTickMilliseconds } from "../../motion/timings"
import { BackLayer } from "../stage/BackLayer"
import { BonusBadgeImage } from "./BonusBadgeImage"
import { bonusBadgeClass } from "./bonusBadge"
import "./TownBonuses.css"

export type TownBonusesApi = Pick<ApiClient, "getBuffs" | "getInn">

type Loaded = { buffs: readonly BuffVo[]; inn: InnVo; at: Date }

type Props = {
  api: TownBonusesApi
  // 版位由外層決定（城鎮在狀態板下、冒險頁在地點條下）
  className: string
  // 冒險頁開面板時藏起來但保持掛載，關面板不必重讀
  hidden?: boolean
  open: boolean
  onToggle: () => void
  onClose: () => void
}

// 加成列：住宿與密藥的圓章，角落是剩餘時間；點開看清單。剩餘時間用本機時鐘倒數，有一項到期就重新讀一次
export const TownBonuses = ({ api, className, hidden = false, open, onToggle, onClose }: Props) => {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [version, setVersion] = useState(0)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let isCurrent = true
    Promise.all([api.getBuffs(), api.getInn()]).then(
      ([buffs, inn]) => {
        if (isCurrent) setLoaded({ buffs, inn, at: new Date() })
      },
      // 讀不到就不顯示加成列；城鎮不顯示連線錯誤
      () => {
        if (isCurrent) setLoaded(null)
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, version])

  // 倒數的計時器讀最新一次讀到的資料
  const latest = useRef(loaded)
  useEffect(() => {
    latest.current = loaded
  })

  useEffect(() => {
    const timer = setInterval(() => {
      const current = new Date()
      setNow(current)
      const data = latest.current
      // 讀進來時還有效、現在到期了：重新讀一次（讀到後 at 換新，不會重複觸發）
      if (data !== null && expiredSince(data.buffs, data.inn.lodging, data.at, current))
        setVersion((value) => value + 1)
    }, CountdownTickMilliseconds)
    return () => clearInterval(timer)
  }, [])

  if (loaded === null) return null
  const rows = bonusRows(loaded.buffs, loaded.inn.lodging, loaded.inn.rooms, now)
  if (rows.length === 0) return null

  const lodgingCount = rows.filter((row) => row.isLodging).length
  const elixirCount = rows.length - lodgingCount
  const countText = `${lodgingCount > 0 ? `住宿 ${lodgingCount}・` : ""}密藥 ${elixirCount}`

  return (
    <>
      <div className={`town-bonuses ${className}`} hidden={hidden}>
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
