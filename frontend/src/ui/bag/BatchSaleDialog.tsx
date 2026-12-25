import { batchTotals, hasQuantityControl, type SaleRow } from "../../game/batchSale"
import { formatNumber } from "../../game/format"
import type { InventoryItem } from "../../game/inventory"
import { ItemPicture } from "./BagCell"
import { BagDialog } from "./BagDialog"

type Props = {
  rows: readonly SaleRow[]
  onQuantityChange: (item: InventoryItem, quantity: number) => void
  onCancel: () => void
  onConfirm: () => void
}

// 批次賣出確認：每樣一列、可堆疊的調數量；清單長了在視窗裡捲
export const BatchSaleDialog = ({ rows, onQuantityChange, onCancel, onConfirm }: Props) => {
  const total = batchTotals(rows)
  return (
    <BagDialog label="確認批次賣出" title="賣出" wide onCancel={onCancel}>
      <ul className="bag-dialog__list">
        {rows.map(({ item, quantity, money }) => (
          <li key={item.inventoryId} className="bag-dialog__row">
            <span className="bag-cell bag-dialog__picture">
              <ItemPicture item={item} />
            </span>
            <span className="bag-dialog__text">
              <b>
                {item.name}
                {item.refineLevel > 0 && <em>{` +${item.refineLevel}`}</em>}
              </b>
              {item.enhanced && <span className="bag-dialog__loss">精鍊與鑲嵌不會補償</span>}
              {hasQuantityControl(item) && (
                <span className="bag-dialog__stepper">
                  <button
                    type="button"
                    aria-label="減少"
                    disabled={quantity <= 1}
                    onClick={() => onQuantityChange(item, quantity - 1)}
                  >
                    −
                  </button>
                  <b>{quantity}</b>
                  <button
                    type="button"
                    aria-label="增加"
                    disabled={quantity >= item.quantity}
                    onClick={() => onQuantityChange(item, quantity + 1)}
                  >
                    +
                  </button>
                </span>
              )}
            </span>
            <span className="bag-dialog__price">{formatNumber(money)}</span>
          </li>
        ))}
      </ul>
      <div className="bag-dialog__gain">
        <span className="bag-dialog__count">
          共<b>{formatNumber(total.quantity)}</b>件
        </span>
        獲得<b>{formatNumber(total.money)}</b>金錢
      </div>
      <div className="bag-dialog__buttons">
        <button type="button" className="bag-button" onClick={onCancel}>
          取消
        </button>
        <button type="button" className="bag-button bag-button--primary" onClick={onConfirm}>
          確定賣出
        </button>
      </div>
    </BagDialog>
  )
}
