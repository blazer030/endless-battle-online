import type { ReactNode } from "react"
import type { CharacterVo } from "../../game/character"
import {
  equipmentBookmarks,
  equipmentCells,
  type EquipmentCell,
  type EquipmentLedger as EquipmentLedgerId,
  type LedgerInfo,
} from "../../game/forgeScreen"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { ItemPicture } from "../bag/BagCell"
import { categoryIcons } from "../bag/categoryIcons"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import { LedgerPage, type LedgerBookmark } from "./LedgerPage"

type Props = {
  ledger: LedgerInfo & { readonly id: EquipmentLedgerId }
  character: CharacterVo | null
  inventory: InventoryVo | null
  failed: boolean
  page: number
  // 選中的那件（卡片打開時）
  selected: number | null
  onSelect: (inventoryId: number) => void
  onTurn: (page: number) => void
  onClose: () => void
  onRetry: () => void
  renderCard: (item: InventoryItem) => ReactNode
  // 鑲嵌頁在格子上畫孔
  renderHoles?: (item: InventoryItem) => ReactNode
}

const Cell = ({
  cell,
  selected,
  holes,
  onPick,
}: {
  cell: EquipmentCell
  selected: boolean
  holes: ReactNode
  onPick: () => void
}) => (
  <li>
    <button
      type="button"
      className={`forge-cell${cell.dimmed ? " forge-cell--dimmed" : ""}${selected ? " forge-cell--selected" : ""}`}
      aria-label={cell.ariaLabel}
      aria-pressed={selected}
      onClick={onPick}
    >
      <ItemPicture item={cell.item} />
      {cell.refineLabel !== null && <span className="forge-cell__refine">{cell.refineLabel}</span>}
      {cell.worn && <span className="forge-cell__worn">裝</span>}
      {cell.tag !== null && <span className="forge-cell__tag">{cell.tag}</span>}
      {holes}
    </button>
  </li>
)

// 精鍊、鑲嵌帳簿：書籤＝全部與各部位，格子一列 5 格（身上的在前）；點格子打開卡片
export const EquipmentLedger = ({
  ledger,
  character,
  inventory,
  failed,
  page,
  selected,
  onSelect,
  onTurn,
  onClose,
  onRetry,
  renderCard,
  renderHoles,
}: Props) => {
  const marks = equipmentBookmarks(ledger.id)
  const bookmark = marks[page] ?? marks[0]
  const cells = inventory === null ? [] : equipmentCells(inventory, ledger.id, bookmark.id)
  const picked =
    selected === null ? null : (cells.find((cell) => cell.item.inventoryId === selected) ?? null)
  const { ref, hints, onScroll } = useScrollHints<HTMLUListElement>(
    `${bookmark.id}|${cells.length}|${picked === null}`,
  )
  const bookmarks: LedgerBookmark[] | null =
    inventory === null
      ? null
      : marks.map((mark) => ({
          id: mark.id,
          label: mark.label,
          icon: mark.id === "all" ? null : categoryIcons[mark.id],
        }))

  return (
    <LedgerPage
      ledger={ledger}
      character={character}
      bookmarks={bookmarks}
      failed={failed}
      page={page}
      picking={picked !== null}
      hints={hints}
      onTurn={onTurn}
      onClose={onClose}
      onRetry={onRetry}
      list={
        <ul
          key={bookmark.id}
          ref={ref}
          className="shop-menu__body forge-page__grid"
          aria-label="裝備"
          onScroll={onScroll}
          {...hintAttributes(hints)}
        >
          {cells.map((cell) => (
            <Cell
              key={cell.item.inventoryId}
              cell={cell}
              selected={picked?.item.inventoryId === cell.item.inventoryId}
              holes={renderHoles?.(cell.item)}
              onPick={() => onSelect(cell.item.inventoryId)}
            />
          ))}
        </ul>
      }
      card={picked === null ? null : renderCard(picked.item)}
    />
  )
}
