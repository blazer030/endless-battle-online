import { bonusDifferences, detailRequirements } from "../../game/bagText"
import type { CharacterVo } from "../../game/character"
import {
  categoryLabel,
  comparisonBaseline,
  isEquipment,
  type InventoryItem,
  type InventoryVo,
} from "../../game/inventory"
import { goodsTags, quantityLimit } from "../../game/shopGoods"
import { ItemTags } from "../items/ItemTags"
import { RequirementLines } from "../items/RequirementLines"
import { CardBlock } from "../kit/CardBlock"
import { CardHeading } from "../kit/CardHeading"
import { PictureFrame } from "../kit/PictureFrame"
import { Slider } from "../kit/Slider"
import { StatLines } from "../kit/StatLines"
import { GoodsPicture } from "./GoodsPicture"

type Props = {
  item: InventoryItem
  quantity: number
  character: CharacterVo
  inventory: InventoryVo
  onQuantityChange: (quantity: number) => void
}

// 購買確認的商品卡：裝備看比較與條件，道具看效果與數量
export const PurchaseConfirmationCard = ({
  item,
  quantity,
  character,
  inventory,
  onQuantityChange,
}: Props) => {
  const equipment = isEquipment(item.category)
  const requirements = detailRequirements(item, character, inventory)
  const stats = equipment
    ? bonusDifferences(item, comparisonBaseline(inventory, item.category))
    : []
  const tags = equipment ? [] : goodsTags(item)
  return (
    <>
      <CardHeading
        picture={
          <PictureFrame unmet={requirements.some(({ met }) => !met)}>
            <GoodsPicture item={item} />
          </PictureFrame>
        }
        title={item.name}
        subtitle={categoryLabel(item.category)}
      />
      {stats.length > 0 && (
        <CardBlock>
          <StatLines
            lines={stats.map(({ label, value, difference }) => ({
              name: label,
              value,
              difference: difference ?? undefined,
            }))}
          />
        </CardBlock>
      )}
      {requirements.length > 0 && (
        <CardBlock>
          <RequirementLines requirements={requirements} />
        </CardBlock>
      )}
      {tags.length > 0 && (
        <CardBlock>
          <span className="my-[2px] flex flex-wrap gap-[4px]">
            <ItemTags tags={tags} />
          </span>
        </CardBlock>
      )}
      {!equipment && (
        <CardBlock>
          <Slider
            label="數量"
            fill="quantity"
            minimum={1}
            maximum={quantityLimit(item, character.money)}
            step={1}
            value={quantity}
            stacked
            onChange={onQuantityChange}
          />
        </CardBlock>
      )}
    </>
  )
}
