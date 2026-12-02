import { useState } from "react"
import { formatNumber } from "../../game/format"
import { isEquipment, sellPrice, type InventoryItem } from "../../game/inventory"
import { BagDialog, DialogItemLine } from "./BagDialog"
import { ItemPicture } from "./BagCell"

type Props = {
  item: InventoryItem
  onCancel: () => void
  onConfirm: (quantity: number) => void
}

// 賣出確認：可堆疊的選數量；精鍊、鑲嵌或打過孔的裝備多一行紅字
export const SaleDialog = ({ item, onCancel, onConfirm }: Props) => {
  const [quantity, setQuantity] = useState(1)
  const equipment = isEquipment(item.category)
  const stack = !equipment && item.quantity > 1
  const atMost = quantity >= item.quantity
  return (
    <BagDialog label="確認賣出" title="賣出" onCancel={onCancel}>
      <DialogItemLine
        picture={<ItemPicture item={item} />}
        name={
          <>
            {item.name}
            {item.refineLevel > 0 && <em>{` +${item.refineLevel}`}</em>}
          </>
        }
        note={equipment ? "" : `持有 ${item.quantity}`}
      />
      {stack && (
        <div className="bag-dialog__stepper">
          數量
          <button
            type="button"
            aria-label="減少"
            disabled={quantity <= 1}
            onClick={() => setQuantity(quantity - 1)}
          >
            −
          </button>
          <b>{quantity}</b>
          <button
            type="button"
            aria-label="增加"
            disabled={atMost}
            onClick={() => setQuantity(quantity + 1)}
          >
            +
          </button>
          <button
            type="button"
            className="bag-dialog__all"
            disabled={atMost}
            onClick={() => setQuantity(item.quantity)}
          >
            全部
          </button>
        </div>
      )}
      <div className="bag-dialog__gain">
        獲得<b>{formatNumber(sellPrice(item.price, quantity))}</b>金錢
      </div>
      {item.enhanced && <p className="bag-dialog__warning">精鍊與鑲嵌不會補償</p>}
      <div className="bag-dialog__buttons">
        <button type="button" className="bag-button" onClick={onCancel}>
          取消
        </button>
        <button
          type="button"
          className="bag-button bag-button--primary"
          onClick={() => onConfirm(quantity)}
        >
          確定賣出
        </button>
      </div>
    </BagDialog>
  )
}
