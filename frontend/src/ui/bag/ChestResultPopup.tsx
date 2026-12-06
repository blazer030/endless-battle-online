import type { InventoryItem, ObtainedItem } from "../../game/inventory"
import { Popup } from "../feedback/Popup"
import { ItemPicture } from "./BagCell"

// 超過這麼多列時清單在框裡捲動、下緣淡出
const RowsBeforeScroll = 4

type Props = {
  box: Pick<InventoryItem, "itemId" | "name" | "category">
  obtained: readonly ObtainedItem[]
  // 背包裡還剩幾個同一種寶箱；有剩才能「再開一個」
  left: number
  onClose: () => void
  onOpenAnother: () => void
}

// 開箱結果（設計板 BagFit）：證書紙、寶箱圖與名稱、開到的道具一列一種
export const ChestResultPopup = ({ box, obtained, left, onClose, onOpenAnother }: Props) => (
  <Popup
    label="開箱結果"
    className="chest-result popup--certificate"
    onClose={onClose}
    actions={
      left > 0
        ? (close) => (
            <div className="chest-result__buttons">
              <button type="button" className="popup__button" onClick={close}>
                確定
              </button>
              <button
                type="button"
                className="popup__button popup__button--go"
                onClick={onOpenAnother}
              >
                再開一個
              </button>
            </div>
          )
        : undefined
    }
  >
    <h3 className="chest-result__title">
      <i />
      開箱結果
      <i />
    </h3>
    <span className="chest-result__picture">
      <ItemPicture item={box} />
    </span>
    <b className="chest-result__name">{box.name}</b>
    <ul
      className={`chest-result__list${obtained.length > RowsBeforeScroll ? " chest-result__list--more" : ""}`}
    >
      {obtained.map((item) => (
        <li key={item.itemId} className="chest-result__row">
          <span className="chest-result__picture chest-result__picture--small">
            <ItemPicture item={item} />
          </span>
          <b>{item.name}</b>
          <em>×{item.quantity}</em>
        </li>
      ))}
    </ul>
    {left > 0 && <p className="chest-result__remaining">剩 {left} 個</p>}
  </Popup>
)
