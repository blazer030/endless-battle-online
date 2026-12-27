import { hasQuantityControl } from "../../game/batchSale"
import { categoryLabel, isEquipment, refinedName, type InventoryItem } from "../../game/inventory"
import { CardBlock } from "../kit/CardBlock"
import { CardHeading } from "../kit/CardHeading"
import { PictureFrame } from "../kit/PictureFrame"
import { Slider } from "../kit/Slider"
import { BagItemPicture } from "./BagItemPicture"

type Props = {
  item: InventoryItem
  quantity: number
  onQuantityChange: (quantity: number) => void
}

// 賣出：是哪一件；一疊的可以調數量
export const SaleCard = ({ item, quantity, onQuantityChange }: Props) => (
  <div role="group" aria-label="卡片">
    <CardHeading
      picture={
        <PictureFrame>
          <BagItemPicture item={item} />
        </PictureFrame>
      }
      title={refinedName(item)}
      subtitle={isEquipment(item.category) ? categoryLabel(item.category) : `持有 ${item.quantity}`}
    />
    {hasQuantityControl(item) && (
      <CardBlock>
        <Slider
          label="數量"
          fill="quantity"
          minimum={1}
          maximum={item.quantity}
          step={1}
          value={quantity}
          stacked
          onChange={onQuantityChange}
        />
      </CardBlock>
    )}
  </div>
)
