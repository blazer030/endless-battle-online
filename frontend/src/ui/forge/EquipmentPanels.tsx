import { useState, type ReactNode } from "react"
import type { RefineStoneSource } from "../../game/forge"
import {
  equipmentRow,
  equipmentRows,
  holePage,
  refinePage,
  socketPage,
  type EquipmentRow,
  type HoleRow,
} from "../../game/forgeEquipment"
import { forgeListName } from "../../game/forgePlaces"
import { categoriesOf, holeStones, type EquipmentList } from "../../game/forgeRules"
import { rangeTags } from "../../game/itemTags"
import {
  categoryLabel,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
} from "../../game/inventory"
import { SocketHole } from "../bag/SocketHole"
import { EmptyList, ListRow, PinnedRow, PlaceholderRows, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { SectionHeading } from "../kit/SectionHeading"
import { StatusTag } from "../kit/StatusTag"
import { Tabs } from "../kit/Tabs"
import { SocketedItemPicture } from "../items/SocketedItemPicture"
import { tagsOf } from "../items/tagsOf"

const rowProps = ({ item, title, status, side, tags, dimmed, unmet }: EquipmentRow) => ({
  picture: (
    <SocketedItemPicture itemId={item.itemId} category={item.category} stones={holeStones(item)} />
  ),
  name: title,
  status:
    status === null ? undefined : (
      <StatusTag kind={status === "失效" ? "error" : "plain"}>{status}</StatusTag>
    ),
  side,
  tags: tagsOf(tags),
  unavailable: dimmed,
  unmet,
})

const emptyTexts: Record<EquipmentList, string> = {
  refine: "沒有可精鍊的裝備",
  socket: "沒有可鑲嵌的裝備",
}

type EquipmentListPanelProps = {
  list: EquipmentList
  // 讀取中是 null
  inventory: InventoryVo | null
  open: boolean
  onSelect: (inventoryId: number) => void
}

// 精鍊、鑲嵌的裝備清單：身上的那件固定在分頁下面
export const EquipmentListPanel = ({
  list,
  inventory,
  open,
  onSelect,
}: EquipmentListPanelProps) => {
  const [category, setCategory] = useState<ItemCategory>("Weapon")
  const title = forgeListName(list)
  const rows = inventory === null ? null : equipmentRows(inventory, list, category)
  const select = (row: EquipmentRow) => () => onSelect(row.item.inventoryId)
  return (
    <Panel
      title={title}
      tall
      open={open}
      scrollKey={category}
      header={
        <>
          <Tabs
            label={`${title}的分類`}
            tabs={categoriesOf(list).map((id) => ({ id, label: categoryLabel(id) }))}
            selected={category}
            onSelect={setCategory}
          />
          {rows?.worn.map((row) => (
            <PinnedRow key={row.item.inventoryId} {...rowProps(row)} onSelect={select(row)} />
          ))}
        </>
      }
    >
      {rows === null ? (
        <PlaceholderRows />
      ) : rows.worn.length + rows.bag.length === 0 ? (
        <EmptyList>{emptyTexts[list]}</EmptyList>
      ) : (
        <RowList label={categoryLabel(category)}>
          {rows.bag.map((row) => (
            <li key={row.item.inventoryId}>
              <ListRow {...rowProps(row)} onSelect={select(row)} />
            </li>
          ))}
        </RowList>
      )}
    </Panel>
  )
}

type PageProps = {
  item: InventoryItem
  inventory: InventoryVo
  open: boolean
}

type RefinePageProps = PageProps & {
  catalogue: readonly RefineStoneSource[]
  onSelectStone: (itemId: string) => void
  renderSources: (stone: RefineStoneSource) => ReactNode
}

export const RefinePage = ({
  item,
  inventory,
  open,
  catalogue,
  onSelectStone,
  renderSources,
}: RefinePageProps) => {
  const page = refinePage(item, inventory, catalogue)
  const row = equipmentRow(item, "refine", inventory)
  return (
    <Panel
      label={row.title}
      tall
      open={open}
      scrollKey={page.heading.title}
      // 頁面上不變淡：變淡只用在清單上表示不能精鍊
      header={<PinnedRow {...rowProps(row)} unavailable={false} />}
    >
      <SectionHeading {...page.heading} />
      <RowList label={page.heading.title}>
        {page.stones.map((stone) => (
          <li key={stone.itemId}>
            <ListRow
              picture={<SocketedItemPicture itemId={stone.itemId} category="RefineStone" />}
              name={stone.name}
              side={stone.side}
              tags={tagsOf(stone.tags)}
              onSelect={() => onSelectStone(stone.itemId)}
            />
          </li>
        ))}
        {page.catalogue.map((stone) => (
          <li key={stone.itemId}>
            <ListRow
              picture={<SocketedItemPicture itemId={stone.itemId} category="RefineStone" />}
              name={stone.name}
              tags={tagsOf(rangeTags(stone.refineRanges))}
            >
              {renderSources(stone)}
            </ListRow>
          </li>
        ))}
      </RowList>
    </Panel>
  )
}

type SocketPageProps = PageProps & {
  onSelectHole: (hole: HoleRow) => void
  onDrill: () => void
}

export const SocketPage = ({ item, inventory, open, onSelectHole, onDrill }: SocketPageProps) => {
  const page = socketPage(item, inventory)
  const row = equipmentRow(item, "socket", inventory)
  return (
    <Panel
      label={row.title}
      tall
      open={open}
      header={<PinnedRow {...rowProps(row)} unavailable={false} />}
      action={page.drill === null ? undefined : { label: "鑽孔", ...page.drill, onAction: onDrill }}
    >
      <SectionHeading {...page.heading} />
      <RowList label="孔">
        {page.holes.map((hole) => (
          <li key={hole.hole}>
            <ListRow
              picture={
                <span className="absolute inset-[9px] size-[30px]">
                  <SocketHole stoneId={hole.stoneId} />
                </span>
              }
              name={hole.name}
              side={hole.side}
              tags={tagsOf(hole.tags)}
              onSelect={() => onSelectHole(hole)}
            />
          </li>
        ))}
      </RowList>
    </Panel>
  )
}

type HolePageProps = PageProps & {
  hole: number
  onSelectStone: (itemId: string) => void
}

export const HolePage = ({ item, inventory, open, hole, onSelectStone }: HolePageProps) => {
  const page = holePage(item, hole, inventory)
  const row = equipmentRow(item, "socket", inventory)
  return (
    <Panel
      label={page.heading.title}
      tall
      open={open}
      header={<PinnedRow {...rowProps(row)} unavailable={false} />}
    >
      <SectionHeading {...page.heading} />
      <RowList label={page.heading.title}>
        {page.stones.map((stone) => (
          <li key={stone.itemId}>
            <ListRow
              picture={<SocketedItemPicture itemId={stone.itemId} category="Stone" />}
              name={stone.name}
              status={stone.duplicate ? <StatusTag kind="muted">已鑲嵌</StatusTag> : undefined}
              side={stone.side}
              tags={tagsOf(stone.tags)}
              unavailable={stone.duplicate}
              onSelect={stone.duplicate ? undefined : () => onSelectStone(stone.itemId)}
            />
          </li>
        ))}
      </RowList>
    </Panel>
  )
}
