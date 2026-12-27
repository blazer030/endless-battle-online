import purse from "../../assets/town/purse.webp"
import { hasQuantityControl, type SaleRow } from "../../game/batchSale"
import { formatNumber } from "../../game/format"
import { refinedName, type InventoryItem } from "../../game/inventory"
import { MinusIcon, PlusIcon } from "../kit/icons"
import { RoundButton } from "../kit/RoundButton"
import { BagItemPicture } from "./BagItemPicture"
import { CardRow, CardRows } from "./CardRow"

type Props = {
  rows: readonly SaleRow[]
  onQuantityChange: (item: InventoryItem, quantity: number) => void
}

// 批次賣出的確認：一格一列，整疊的可以調數量
export const BatchSaleCard = ({ rows, onQuantityChange }: Props) => (
  <CardRows label="要賣出的道具">
    {rows.map(({ item, quantity, money }) => (
      <CardRow
        key={item.inventoryId}
        picture={<BagItemPicture item={item} />}
        name={refinedName(item)}
      >
        <span className="flex items-center gap-[4px] text-[14px] font-bold text-tertiary-300 tabular-nums">
          <img className="size-[16px] object-contain" src={purse} alt="金錢" />
          {formatNumber(money)}
        </span>
        {item.enhanced && (
          <span className="block text-[12px] leading-[1.5] text-error-300">不補償精鍊與鑲嵌</span>
        )}
        {hasQuantityControl(item) && (
          <span className="mt-[4px] mb-[2px] flex items-center gap-[4px] text-secondary-50">
            <RoundButton
              label={`${item.name}減少`}
              size="small"
              disabled={quantity <= 1}
              onClick={() => onQuantityChange(item, quantity - 1)}
            >
              <MinusIcon />
            </RoundButton>
            <b className="min-w-[34px] text-center font-bold tabular-nums">{quantity}</b>
            <RoundButton
              label={`${item.name}增加`}
              size="small"
              disabled={quantity >= item.quantity}
              onClick={() => onQuantityChange(item, quantity + 1)}
            >
              <PlusIcon />
            </RoundButton>
          </span>
        )}
      </CardRow>
    ))}
  </CardRows>
)
