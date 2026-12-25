import { isBatchSellable } from "../../game/batchSale"
import type { InventoryItem } from "../../game/inventory"
import { CellContent } from "./BagCell"

type Props = { item: InventoryItem; selected: boolean; onToggle: () => void }

// 批次賣出模式的格子：點了切換選取；不能賣的變淡、停用，也沒有勾選圓圈
export const BatchCell = ({ item, selected, onToggle }: Props) => {
  const sellable = isBatchSellable(item)
  return (
    <button
      type="button"
      className={`bag-cell bag-cell--item${selected ? " bag-cell--picked" : ""}${sellable ? "" : " bag-cell--unsellable"}`}
      aria-label={item.name}
      aria-pressed={selected}
      disabled={!sellable}
      onClick={onToggle}
    >
      <CellContent item={item} />
      {sellable && (
        <span className="bag-cell__tick" data-testid="tick">
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24">
            <path d="M4.5 12.5l5 5 10-11" />
          </svg>
        </span>
      )}
    </button>
  )
}
