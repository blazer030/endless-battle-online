import { bonusDifferences, detailRequirements, type DetailRequirement } from "../../game/bagText"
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

const RequirementLine = ({ label, value, met }: DetailRequirement) => (
  <div
    className={`flex items-baseline text-[13px] leading-[1.75] tabular-nums ${met ? "" : "text-error-300"}`}
    data-unmet={met ? undefined : ""}
  >
    <span className="flex-1 whitespace-nowrap">需要{label}</span>
    <b className="font-bold">{value}</b>
  </div>
)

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
          {requirements.map((requirement) => (
            <RequirementLine key={requirement.label} {...requirement} />
          ))}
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
