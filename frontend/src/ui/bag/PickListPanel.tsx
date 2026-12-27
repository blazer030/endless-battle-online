import { pickListItems, rowTags, slotCategory, slotName } from "../../game/bagCard"
import type { SortKey, SortPreference } from "../../game/bag"
import { detailRequirements } from "../../game/bagText"
import {
  equippedIn,
  isEquipment,
  refinedName,
  type EquipmentSlot,
  type InventoryItem,
} from "../../game/inventory"
import { tagsOf } from "../items/tagsOf"
import { EmptyList, ListRow, PinnedRow, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { RequirementTag } from "../kit/RequirementTag"
import { StatusTag } from "../kit/StatusTag"
import { BagItemPicture } from "./BagItemPicture"
import type { BagData } from "./EquipmentPage"
import { SortButton } from "./SortButton"

type Props = {
  open: boolean
  slot: EquipmentSlot
  data: BagData
  // 第幾次打開：再打開從最上面看
  visit: number
  sort: SortPreference
  onSort: (key: SortKey) => void
  onOpenItem: (item: InventoryItem, location: "bag" | EquipmentSlot) => void
}

const rowOf = (item: InventoryItem, { character, inventory, jobNames }: BagData) => {
  const requirements = detailRequirements(item, character, inventory, jobNames)
  return {
    picture: <BagItemPicture item={item} />,
    name: refinedName(item),
    side: isEquipment(item.category) ? undefined : `×${item.quantity}`,
    tags: tagsOf(rowTags(item)),
    requirements: requirements.length > 0 && (
      <>
        需要
        {requirements.map(({ label, value, met }) => (
          <RequirementTag key={label} name={label} value={value} unmet={!met} />
        ))}
      </>
    ),
    unmet: requirements.some(({ met }) => !met),
  }
}

// 某個部位的換裝清單：身上那件釘在最上面，下面是背包裡可以換上的
export const PickListPanel = ({ open, slot, data, visit, sort, onSort, onOpenItem }: Props) => {
  const worn = equippedIn(data.inventory, slot)
  const items = pickListItems(data.inventory, slot, sort)
  const category = slotCategory(slot)
  return (
    <Panel
      title={slotName(slot)}
      aside={
        <SortButton key={`${visit}-${slot}`} category={category} sort={sort} onChoose={onSort} />
      }
      tall
      open={open}
      scrollKey={`${visit}`}
      header={
        worn !== null && (
          <PinnedRow
            {...rowOf(worn.item, data)}
            side={slot === "Supply" ? `×${worn.quantity}` : undefined}
            status={
              worn.active ? <StatusTag>裝備中</StatusTag> : <StatusTag kind="error">失效</StatusTag>
            }
            onSelect={() => onOpenItem(worn.item, slot)}
          />
        )
      }
    >
      {items.length === 0 ? (
        <EmptyList>沒有別的可以換</EmptyList>
      ) : (
        <RowList label={`可以換上的${slotName(slot)}`}>
          {items.map((item) => (
            <li key={item.inventoryId}>
              <ListRow {...rowOf(item, data)} onSelect={() => onOpenItem(item, "bag")} />
            </li>
          ))}
        </RowList>
      )}
    </Panel>
  )
}
