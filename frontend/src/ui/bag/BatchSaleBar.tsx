import { formatNumber } from "../../game/format"

type Props = {
  quantity: number
  money: number
  onCancel: () => void
  onSell: () => void
}

// 批次賣出模式的底列：已選件數與金額、取消、賣出
export const BatchSaleBar = ({ quantity, money, onCancel, onSell }: Props) => (
  <div className="bag__batch-bar" role="group" aria-label="批次賣出">
    <div className="bag__batch-total" role="status">
      <span>已選 {formatNumber(quantity)} 件</span>
      <span>
        <b>{formatNumber(money)}</b> 金錢
      </span>
    </div>
    <button type="button" className="bag-button" onClick={onCancel}>
      取消
    </button>
    <button
      type="button"
      className="bag-button bag-button--gold"
      disabled={quantity === 0}
      onClick={onSell}
    >
      賣出
    </button>
  </div>
)
