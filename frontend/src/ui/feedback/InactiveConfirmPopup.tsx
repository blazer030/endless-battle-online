import type { WornEquipment } from "../../game/equipmentActivity"
import {
  inactiveConfirmRow,
  inactiveConfirmText,
  type InactiveConfirmAction,
} from "../../game/inactiveConfirm"
import { ItemPicture } from "../bag/BagCell"
import { useStage } from "../stage/stageContext"
import { Popup } from "./Popup"
import "./FailurePopup.css"
import "./InactiveConfirmPopup.css"

type Props = {
  action: InactiveConfirmAction
  items: readonly WornEquipment[]
  onCancel: () => void
  onConfirm: () => void
}

// 共用確認彈窗（規格 action-feedback）：卸下、裝備、轉職會讓裝備新變成失效時先問；
// 取消或點遮罩什麼都不做，右鈕關掉彈窗並照原本的流程做
export const InactiveConfirmPopup = ({ action, items, onCancel, onConfirm }: Props) => {
  const { question, button } = inactiveConfirmText(action)
  const { height } = useStage()
  return (
    <Popup
      label="裝備會失效"
      className="failure-popup inactive-confirm"
      onClose={onCancel}
      actions={(close) => (
        <div className="inactive-confirm__actions">
          <button type="button" className="popup__button" onClick={close}>
            取消
          </button>
          <button type="button" className="popup__button popup__button--go" onClick={onConfirm}>
            {button}
          </button>
        </div>
      )}
    >
      <span className="failure-popup__mark" aria-hidden="true">
        ！
      </span>
      <p className="inactive-confirm__question">
        {question.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </p>
      <ul className="inactive-confirm__list" style={{ maxHeight: height - 250 }}>
        {items.map((worn) => {
          const row = inactiveConfirmRow(worn)
          return (
            <li key={worn.slot} className="inactive-confirm__row">
              <span className="inactive-confirm__picture">
                <ItemPicture item={worn.item} />
              </span>
              <span className="inactive-confirm__name">{row.name}</span>
              <span className="inactive-confirm__slot">{row.slot}</span>
            </li>
          )
        })}
      </ul>
    </Popup>
  )
}
