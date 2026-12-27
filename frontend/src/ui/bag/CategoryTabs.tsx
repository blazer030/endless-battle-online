import type { CSSProperties } from "react"
import { itemCategories, type ItemCategory } from "../../game/inventory"
import { plainButton, sans } from "../kit/classes"
import { categoryIcons } from "./categoryIcons"

type Props = {
  selected: ItemCategory
  // 沒有東西的分類：變淡，照樣能選
  isEmpty: (category: ItemCategory) => boolean
  // 批次賣出在這一類選了幾格
  countOf: (category: ItemCategory) => number
  onSelect: (category: ItemCategory) => void
}

// 背包頁左邊的十二個分類，兩欄
export const CategoryTabs = ({ selected, isEmpty, countOf, onSelect }: Props) => (
  <div
    className="box-border grid w-[94px] flex-none [scrollbar-width:none] auto-rows-[56px] grid-cols-2 content-start overflow-y-auto border-0 border-r border-solid border-secondary-50/14 pt-[6px] pr-[4px] pb-[6px] pl-[6px]"
    role="tablist"
    aria-label="道具分類"
  >
    {itemCategories.map(({ id, label }) => {
      const isSelected = id === selected
      const count = countOf(id)
      const look = isSelected
        ? "bg-secondary-50/16 font-bold text-tertiary-300"
        : `bg-transparent font-medium text-secondary-200 hover:bg-secondary-50/8 ${isEmpty(id) ? "opacity-60" : ""}`
      return (
        <button
          key={id}
          type="button"
          role="tab"
          className={`${plainButton} relative flex flex-col items-center justify-center gap-[3px] rounded-[5px] ${sans} text-[11px] leading-[1.2] transition-colors duration-100 active:bg-secondary-50/24 ${look}`}
          style={{ "--icon": `url(${categoryIcons[id]})` } as CSSProperties}
          aria-selected={isSelected}
          data-empty={isEmpty(id) ? "" : undefined}
          onClick={() => onSelect(id)}
        >
          <span className="size-[20px] bg-current [mask:var(--icon)_center/contain_no-repeat]" />
          {label}
          {count > 0 && (
            <span className="absolute top-px right-px box-border grid h-[16px] min-w-[16px] place-items-center rounded-[8px] bg-primary-600 px-[4px] leading-none font-bold text-secondary-50 tabular-nums">
              {count}
            </span>
          )}
        </button>
      )
    })}
  </div>
)
