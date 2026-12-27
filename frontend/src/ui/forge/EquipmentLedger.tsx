import type { ReactNode } from "react"
import type { CharacterVo } from "../../game/character"
import {
  equipmentBookmarks,
  equipmentCells,
  type EquipmentCell,
  type LedgerInfo,
} from "../../game/forgeLedgers"
import type { EquipmentList as EquipmentLedgerId } from "../../game/forgeRules"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { ItemPicture } from "../bag/BagCell"
import { categoryIcons } from "../bag/categoryIcons"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import { LedgerPage, type LedgerBookmark } from "./LedgerPage"

type Props = {
  ledger: LedgerInfo & { readonly id: EquipmentLedgerId }
  character: CharacterVo | null
  inventory: InventoryVo | null
  page: number
  // 選中的那件（卡片打開時）
  selected: number | null
  onSelect: (inventoryId: number) => void
  onTurn: (page: number) => void
  onClose: () => void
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
      data-inactive={cell.inactive}
      aria-pressed={selected}
      onClick={onPick}
    >
      <ItemPicture item={cell.item} />
      {cell.refineLabel !== null && <span className="forge-cell__refine">{cell.refineLabel}</span>}
      {cell.tag !== null && <span className="forge-cell__tag">{cell.tag}</span>}
      {holes}
    </button>
  </li>
)

const emptyText: Record<EquipmentLedgerId, string> = {
  refine: "沒有可精鍊的裝備。",
  socket: "沒有可鑲嵌的裝備。",
}

// 精鍊、鑲嵌帳簿：書籤＝全部與各部位，「裝備中」「背包」兩段、空的段不出，格子一列 5 格；點格子打開卡片
export const EquipmentLedger = ({
  ledger,
  character,
  inventory,
  page,
  selected,
  onSelect,
  onTurn,
  onClose,
  renderCard,
  renderHoles,
}: Props) => {
  const marks = equipmentBookmarks(ledger.id)
  const bookmark = marks[page] ?? marks[0]
  const cells = inventory === null ? [] : equipmentCells(inventory, ledger.id, bookmark.id)
  const picked =
    selected === null ? null : (cells.find((cell) => cell.item.inventoryId === selected) ?? null)
  const sections = [
    { name: "裝備中", cells: cells.filter((cell) => cell.worn) },
    { name: "背包", cells: cells.filter((cell) => !cell.worn) },
  ].filter((entry) => entry.cells.length > 0)
  const { ref, hints, onScroll } = useScrollHints<HTMLDivElement>(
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
      page={page}
      picking={picked !== null}
      hints={hints}
      onTurn={onTurn}
      onClose={onClose}
      list={
        <div
          key={bookmark.id}
          ref={ref}
          role="group"
          className="shop-menu__body forge-page__sections"
          aria-label="裝備"
          onScroll={onScroll}
          {...hintAttributes(hints)}
        >
          {inventory !== null && sections.length === 0 && (
            <p className="forge-page__empty">{emptyText[ledger.id]}</p>
          )}
          {sections.map((entry) => (
            <section key={entry.name} className="forge-page__section">
              <h4 className="forge-page__heading">{entry.name}</h4>
              <ul className="forge-page__grid" aria-label={entry.name}>
                {entry.cells.map((cell) => (
                  <Cell
                    key={cell.item.inventoryId}
                    cell={cell}
                    selected={picked?.item.inventoryId === cell.item.inventoryId}
                    holes={renderHoles?.(cell.item)}
                    onPick={() => onSelect(cell.item.inventoryId)}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      }
      card={picked === null ? null : renderCard(picked.item)}
    />
  )
}
