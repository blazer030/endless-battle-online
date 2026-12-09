import type { LevelUpReport } from "../../game/battleEvents"
import { levelUpPopup } from "../../game/levelUpPopup"
import { Popup } from "./Popup"
import "./LevelUpPopup.css"

type Props = { report: LevelUpReport; onClose: () => void }

// 升級：標題、等級、六格成長（兩欄三列）、熟練度段（這次有加才出）、確定
export const LevelUpPopup = ({ report, onClose }: Props) => {
  const popup = levelUpPopup(report)
  const levelText = `Lv ${popup.level.from} → ${popup.level.to}`
  return (
    <Popup label="升級" className="level-up-popup popup--certificate" onClose={onClose}>
      <h3 className="level-up-popup__title">升級</h3>
      <div className="level-up-popup__level" aria-label={levelText}>
        Lv <b>{popup.level.from}</b> → <b>{popup.level.to}</b>
      </div>
      <div className="level-up-popup__cells">
        {popup.cells.map((cell) => (
          <div
            key={cell.label}
            className={`level-up-popup__cell${cell.faded ? " level-up-popup__cell--faded" : ""}`}
          >
            <span>{cell.label}</span>
            <b>{cell.value}</b>
          </div>
        ))}
      </div>
      {popup.proficiency !== null && (
        <div className="level-up-popup__proficiency">
          <h4>{popup.proficiency.title}</h4>
          <div className="level-up-popup__row">
            <span>獲得</span>
            <b className="level-up-popup__gain">{popup.proficiency.gained}</b>
          </div>
          {popup.proficiency.level !== null && (
            <div className="level-up-popup__row">
              <span>等級</span>
              <b>{popup.proficiency.level}</b>
            </div>
          )}
          {popup.proficiency.masterySkillName !== null && (
            <div className="level-up-popup__row level-up-popup__row--mastery">
              <span>習得奧義</span>
              <b>{popup.proficiency.masterySkillName}</b>
            </div>
          )}
        </div>
      )}
    </Popup>
  )
}
