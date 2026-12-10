import type { WornEquipment } from "../../game/equipmentActivity"
import { inactiveConfirmRow } from "../../game/inactiveConfirm"
import { ItemPicture } from "../bag/BagCell"
import { Popup } from "../feedback/Popup"
import { useStage } from "../stage/stageContext"
import "../feedback/FailurePopup.css"
import "../feedback/InactiveConfirmPopup.css"

// 舞台高扣掉清單以外的部分（紙框、紅印、兩行字、小標、按鈕）＝清單最高；超過才在框內捲
const PopupRestHeight = 290

type Props = {
  items: readonly WornEquipment[]
  onCancel: () => void
  onConfirm: () => void
}

// 轉生確認（規格 rebirth-screen）：每次都問；有會失效的裝備才多一段清單，列的樣子同共用的裝備失效確認
export const RebirthConfirmPopup = ({ items, onCancel, onConfirm }: Props) => {
  const { height } = useStage()
  return (
    <Popup
      label="轉生確認"
      className="failure-popup inactive-confirm rebirth-confirm"
      onClose={onCancel}
      actions={(close) => (
        <div className="inactive-confirm__actions">
          <button type="button" className="popup__button" onClick={close}>
            取消
          </button>
          <button type="button" className="popup__button popup__button--go" onClick={onConfirm}>
            轉生
          </button>
        </div>
      )}
    >
      <span className="failure-popup__mark" aria-hidden="true">
        ！
      </span>
      <p className="rebirth-confirm__question">
        <span>轉生後回到 Lv 1，</span>
        <span>無法復原。</span>
      </p>
      {items.length > 0 && (
        <>
          <h4 className="rebirth-confirm__inactive">以下裝備會失效</h4>
          <ul className="inactive-confirm__list" style={{ maxHeight: height - PopupRestHeight }}>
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
        </>
      )}
    </Popup>
  )
}
