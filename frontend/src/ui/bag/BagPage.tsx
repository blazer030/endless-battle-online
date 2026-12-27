import { useMemo } from "react"
import { gridCells, sortItems, type SortKey, type SortPreference } from "../../game/bag"
import {
  bagSlotsOf,
  categoryLabel,
  isEquipment,
  meetsRequirements,
  type InventoryItem,
  type ItemCategory,
} from "../../game/inventory"
import { sans, serif } from "../kit/classes"
import { PanelFrame } from "../kit/Panel"
import { PanelButton } from "../kit/PanelButton"
import { BagGrid } from "./BagGrid"
import { CategoryTabs } from "./CategoryTabs"
import type { BagData } from "./EquipmentPage"
import { SortButton } from "./SortButton"

type Props = {
  open: boolean
  // 還沒讀到是 null
  data: BagData | null
  // 第幾次從入口進來：再進來從最上面看
  visit: number
  category: ItemCategory
  sort: SortPreference
  onSelectCategory: (category: ItemCategory) => void
  onSort: (key: SortKey) => void
  onOpenItem: (item: InventoryItem) => void
}

// 現在穿不上的裝備：每格都要重算其他有效裝備，只在背包或角色換了才重算
const lockedItemIds = (data: BagData | null): ReadonlySet<number> =>
  new Set(
    data === null
      ? []
      : data.inventory.bag
          .flatMap(({ items }) => items)
          .filter(
            (item) =>
              isEquipment(item.category) &&
              !meetsRequirements(item, data.character, data.inventory),
          )
          .map(({ inventoryId }) => inventoryId),
  )

// 背包頁：左邊十二個分類，右邊標題列與格子
export const BagPage = ({
  open,
  data,
  visit,
  category,
  sort,
  onSelectCategory,
  onSort,
  onOpenItem,
}: Props) => {
  const lockedIds = useMemo(() => lockedItemIds(data), [data])
  const slots = data === null ? null : bagSlotsOf(data.inventory, category)
  return (
    <PanelFrame label="背包" tall open={open}>
      <div className="flex min-h-0 flex-1">
        <CategoryTabs
          selected={category}
          isEmpty={(id) => data !== null && bagSlotsOf(data.inventory, id).items.length === 0}
          countOf={() => 0}
          onSelect={onSelectCategory}
        />
        <div className="relative flex min-w-0 flex-1 flex-col">
          <div
            className="flex h-[52px] flex-none items-center gap-[6px] px-[10px]"
            data-testid="bag-title"
          >
            <h2 className={`m-0 ${serif} text-[16px] leading-none font-bold whitespace-nowrap`}>
              {categoryLabel(category)}
            </h2>
            {slots !== null && (
              <span
                className={`${sans} text-[12px] text-secondary-200 tabular-nums`}
              >{`${slots.items.length}/${slots.capacity}`}</span>
            )}
            <span className="ml-auto flex items-center gap-[6px]">
              <SortButton
                key={category}
                category={category}
                sort={sort}
                disabled={data === null}
                onChoose={onSort}
              />
              <PanelButton kind="plain" disabled={data === null} onClick={() => undefined}>
                批次賣出
              </PanelButton>
            </span>
          </div>
          <BagGrid
            key={`${visit}-${category}`}
            category={category}
            cells={gridCells(slots && { ...slots, items: sortItems(slots.items, sort) })}
            loading={data === null}
            lockedIds={lockedIds}
            selection={null}
            onOpen={onOpenItem}
            onToggle={() => undefined}
            onExpand={() => undefined}
          />
        </div>
      </div>
    </PanelFrame>
  )
}
