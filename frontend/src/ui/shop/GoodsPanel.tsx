import { categoryLabel, type InventoryItem, type ItemCategory } from "../../game/inventory"
import { detailRequirements } from "../../game/bagText"
import { bookmarkCategories, goodsOf, priceTooHigh } from "../../game/shop"
import { goodsTags } from "../../game/shopGoods"
import { tagsOf } from "../items/tagsOf"
import { ListRow, PlaceholderRows, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { RequirementTag } from "../kit/RequirementTag"
import { GoodsPicture } from "./GoodsPicture"
import type { ShopData } from "./ShopkeeperTalk"
import { Tabs } from "../kit/Tabs"

export type Goods = ShopData & { readonly items: readonly InventoryItem[] }

type Props = {
  title: string
  open: boolean
  // 商品、角色、背包還沒到齊是 null
  goods: Goods | null
  // 還沒選過分頁是 null，看第一個
  category: ItemCategory | null
  // 第幾次進店：再進來從最上面看
  visit: number
  onSelectCategory: (category: ItemCategory) => void
  onSelect: (item: InventoryItem) => void
}

type RowProps = {
  item: InventoryItem
  goods: Goods
  onSelect: () => void
}

const GoodsRow = ({ item, goods: { character, inventory }, onSelect }: RowProps) => {
  const requirements = detailRequirements(item, character, inventory)
  return (
    <ListRow
      picture={<GoodsPicture item={item} />}
      name={item.name}
      price={{ amount: item.price, short: priceTooHigh(item.price, character.money) }}
      tags={tagsOf(goodsTags(item))}
      requirements={
        requirements.length > 0 && (
          <>
            需要
            {requirements.map(({ label, value, met }) => (
              <RequirementTag key={label} name={label} value={value} unmet={!met} />
            ))}
          </>
        )
      }
      unmet={requirements.some(({ met }) => !met)}
      onSelect={onSelect}
    />
  )
}

// 一家店的商品：分頁只有這家賣的分類
export const GoodsPanel = ({
  title,
  open,
  goods,
  category,
  visit,
  onSelectCategory,
  onSelect,
}: Props) => {
  const categories = goods === null ? [] : bookmarkCategories(goods.items)
  const selected = category ?? categories[0]
  return (
    <Panel
      title={title}
      open={open}
      scrollKey={`${visit}-${selected}`}
      header={
        selected !== undefined &&
        categories.length > 0 && (
          <Tabs
            label={`${title}的分類`}
            tabs={categories.map((id) => ({ id, label: categoryLabel(id) }))}
            selected={selected}
            onSelect={onSelectCategory}
          />
        )
      }
    >
      <div className="px-[8px] pt-[2px] pb-[10px]">
        {goods === null && <PlaceholderRows />}
        {goods !== null && selected !== undefined && (
          <RowList label={categoryLabel(selected)}>
            {goodsOf(goods.items, selected).map((item) => (
              <li key={item.itemId}>
                <GoodsRow item={item} goods={goods} onSelect={() => onSelect(item)} />
              </li>
            ))}
          </RowList>
        )}
      </div>
    </Panel>
  )
}
