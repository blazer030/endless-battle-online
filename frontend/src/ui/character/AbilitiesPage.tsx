import { useEffect, useState } from "react"
import { abilityRows, combatSingleRows, combatTableRows } from "../../game/characterScreen"
import { bonusRows } from "../../game/town"
import { CountdownTickMilliseconds } from "../../motion/timings"
import { isDebugMode } from "../debugMode"
import { BonusBadgeImage } from "../town/BonusBadgeImage"
import { bonusBadgeClass } from "../town/bonusBadge"
import type { CharacterData } from "./CharacterScreen"
import type { StatDetailFocus } from "./StatDetailPage"
import "../town/TownBonuses.css"

type Props = {
  data: CharacterData
  onOpenStatDetail: (focus: StatDetailFocus) => void
  onAskSignOut: () => void
}

// 小標右邊的「明細 ›」
const DetailButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" className="character-detail-go" aria-label={label} onClick={onClick}>
    明細
    <span aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 24 24">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </span>
  </button>
)

// 能力頁：四項能力（含裝備的有效值）、戰鬥數值、密藥與住宿（同城鎮格式、每秒倒數）、帳號與登出
export const AbilitiesPage = ({ data, onOpenStatDetail, onAskSignOut }: Props) => {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), CountdownTickMilliseconds)
    return () => clearInterval(timer)
  }, [])
  const bonuses = bonusRows(data.buffs, data.inn.lodging, data.inn.rooms, now)
  // 明細頁只留作除錯，網址沒帶 debug 時不給入口
  const [debug] = useState(isDebugMode)

  return (
    <div role="tabpanel" aria-label="能力" className="character-abilities">
      <section className="character-section">
        <h3 className="character-section__title">能力</h3>
        {debug && <DetailButton label="能力明細" onClick={() => onOpenStatDetail("stats")} />}
        <div className="character-stats">
          {abilityRows(data.character).map((row) => (
            <div key={row.label} className="character-stat">
              <span>{row.label}</span>
              <b>{row.value}</b>
            </div>
          ))}
        </div>
      </section>
      <section className="character-section">
        <h3 className="character-section__title">戰鬥數值</h3>
        {debug && <DetailButton label="戰鬥數值明細" onClick={() => onOpenStatDetail("combat")} />}
        <div className="character-combat-table">
          <div className="character-combat-row character-combat-row--head">
            <span />
            <span>物理</span>
            <span>魔法</span>
          </div>
          {combatTableRows(data.character).map((row) => (
            <div key={row.label} className="character-combat-row">
              <span>{row.label}</span>
              <b>{row.physical}</b>
              <b>{row.magic}</b>
            </div>
          ))}
        </div>
        <div className="character-stats character-stats--combat">
          {combatSingleRows(data.character).map((row) => (
            <div key={row.label} className="character-stat">
              <span>{row.label}</span>
              <b>{row.value}</b>
            </div>
          ))}
        </div>
      </section>
      <section className="character-section">
        <h3 className="character-section__title">密藥與住宿</h3>
        {bonuses.length === 0 ? (
          <p className="character-bonus character-bonus--none">沒有生效中的密藥或住宿</p>
        ) : (
          <ul className="character-bonuses" aria-label="密藥與住宿">
            {bonuses.map((row) => (
              <li
                key={row.key}
                className="character-bonus"
                {...(row.endingSoon ? { "data-ending-soon": "true" } : {})}
              >
                <span className={`${bonusBadgeClass(row)} character-bonus__disc`}>
                  <BonusBadgeImage row={row} />
                </span>
                <span className="character-bonus__name">{row.name}</span>
                {row.effect !== null && (
                  <span className="character-bonus__effect">{row.effect}</span>
                )}
                <span className="character-bonus__left">{row.remaining}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="character-sign-out">
        <span>{data.account.username}</span>
        <button type="button" onClick={onAskSignOut}>
          登出
        </button>
      </div>
    </div>
  )
}
