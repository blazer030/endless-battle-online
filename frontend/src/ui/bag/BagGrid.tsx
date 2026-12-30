import type { CSSProperties } from "react"
import type { GridCell } from "../../game/bag"
import { isBatchSellable, type BatchSelection } from "../../game/batchSale"
import { categoryLabel, isEquipment, refinedName } from "../../game/inventory"
import type { InventoryItem, ItemCategory } from "../../game/inventory"
import { PlaceholderPulseMilliseconds } from "../../motion/timings"
import { plainButton, sans } from "../kit/classes"
import { LockMark } from "../kit/InstanceLock"
import { CheckIcon, PlusIcon } from "../kit/icons"
import { BagItemPicture } from "./BagItemPicture"
import { categoryIcons } from "./categoryIcons"

type Props = {
  category: ItemCategory
  cells: readonly GridCell[]
  // 讀取中：空格一明一暗
  loading: boolean
  // 現在穿不上的裝備
  unwearableIds: ReadonlySet<number>
  // 批次賣出選了哪些；null 是平常
  selection: BatchSelection | null
  // 正開著卡的那一格
  openedId: number | null
  onOpen: (item: InventoryItem) => void
  onToggle: (item: InventoryItem) => void
  onExpand: () => void
}

const cellLook = "relative block aspect-square w-full rounded-[5px]"
const iconMask =
  "absolute inset-[26%] bg-secondary-50 opacity-16 [mask:var(--icon)_center/contain_no-repeat]"
const cornerText = `absolute z-1 ${sans} text-[12px] leading-none font-bold tabular-nums [text-shadow:0_0_2px_var(--color-secondary-50),0_0_2px_var(--color-secondary-50),0_0_3px_var(--color-secondary-50),0_0_3px_var(--color-secondary-50)]`

type ItemCellProps = {
  item: InventoryItem
  unmet: boolean
  // null：不在批次賣出模式
  selected: boolean | null
  opened: boolean
  onPress: () => void
}

// 一格道具；批次賣出時按了是勾選，不能賣的變淡、停用
const ItemCell = ({ item, unmet, selected, opened, onPress }: ItemCellProps) => {
  const batching = selected !== null
  const sellable = isBatchSellable(item)
  const disabled = batching && !sellable
  return (
    <button
      type="button"
      className={`${plainButton} ${cellLook} bg-secondary-100 text-secondary-900 transition-[scale,filter,opacity] duration-100 [&>img]:absolute [&>img]:inset-[7px] [&>img]:size-[calc(100%-14px)] [&>img]:object-contain ${disabled ? "opacity-38" : "active:scale-95 active:brightness-88"} ${selected || opened ? "shadow-[0_0_0_2px_var(--color-secondary-900),0_0_0_4px_var(--color-tertiary-300)]" : ""} ${unmet && !batching ? "before:absolute before:inset-0 before:z-1 before:rounded-[5px] before:bg-error-600/55" : ""}`}
      aria-label={refinedName(item)}
      aria-pressed={selected ?? undefined}
      aria-describedby={item.locked || unmet ? `bag-state-${item.inventoryId}` : undefined}
      disabled={disabled}
      data-unmet={unmet ? "" : undefined}
      onClick={onPress}
    >
      <BagItemPicture item={item} />
      {(item.locked || unmet) && (
        <span id={`bag-state-${item.inventoryId}`}>
          {item.locked && <LockMark className="absolute top-[2px] right-[2px] z-2" />}
          {unmet && <span className="sr-only">裝備條件不足</span>}
        </span>
      )}
      {item.refineLevel > 0 && (
        <span className={`${cornerText} top-[4px] left-[4px] text-primary-700`}>
          +{item.refineLevel}
        </span>
      )}
      {!isEquipment(item.category) && (
        <span className={`${cornerText} right-[4px] bottom-[4px]`}>×{item.quantity}</span>
      )}
      {batching && sellable && (
        <span
          className={`absolute top-[3px] right-[3px] z-2 grid size-[20px] place-items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--color-secondary-50)] ${selected ? "bg-primary-600 text-secondary-50" : "bg-black/35 text-transparent"}`}
          data-testid="tick"
        >
          <CheckIcon />
        </span>
      )}
    </button>
  )
}

// 目前分類的格子：道具、空格、最後一格擴充
export const BagGrid = ({
  category,
  cells,
  loading,
  unwearableIds,
  selection,
  openedId,
  onOpen,
  onToggle,
  onExpand,
}: Props) => (
  <div
    className="grid min-h-0 flex-1 [scrollbar-width:none] grid-cols-4 content-start gap-[8px] overflow-y-auto px-[10px] pt-[5px] pb-[16px] [mask:linear-gradient(0deg,transparent_0,var(--color-black)_14px)]"
    style={
      {
        "--icon": `url(${categoryIcons[category]})`,
        "--pulse": `${PlaceholderPulseMilliseconds}ms`,
      } as CSSProperties
    }
    data-testid="bag-grid"
  >
    {cells.map((cell, index) => {
      switch (cell.kind) {
        case "item": {
          const { item } = cell
          return (
            <ItemCell
              key={item.inventoryId}
              item={item}
              unmet={unwearableIds.has(item.inventoryId)}
              selected={selection && selection.has(item.inventoryId)}
              opened={item.inventoryId === openedId}
              onPress={() => (selection === null ? onOpen(item) : onToggle(item))}
            />
          )
        }
        case "empty":
          return (
            <span
              key={`empty-${index}`}
              className={`${cellLook} bg-secondary-50/10 ${loading ? "kit-placeholder" : ""}`}
              data-testid="empty-cell"
            >
              <span className={iconMask} />
            </span>
          )
        case "expand":
          return (
            <button
              key="expand"
              type="button"
              className={`${plainButton} ${cellLook} grid place-items-center bg-transparent text-secondary-50 shadow-[inset_0_0_0_1.5px_--alpha(var(--color-secondary-50)/40%)] transition-[scale] duration-100 active:scale-95`}
              aria-label={`擴充${categoryLabel(category)}欄`}
              onClick={onExpand}
            >
              <PlusIcon />
            </button>
          )
      }
    })}
  </div>
)
