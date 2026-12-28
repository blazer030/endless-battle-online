import { useState } from "react"
import { sortLabel, sortOptions, type SortKey, type SortPreference } from "../../game/bag"
import type { ItemCategory } from "../../game/inventory"
import { plainButton, sans } from "../kit/classes"
import { CheckIcon, DownIcon } from "../kit/icons"
import { useBackStep } from "../stage/backStep"

type Props = {
  category: ItemCategory
  sort: SortPreference
  // 讀取中與讀取失敗
  disabled?: boolean
  onChoose: (key: SortKey) => void
}

// 朝下是正序、朝上是倒序
const Direction = ({ descending }: { descending: boolean }) => (
  <span className={`flex ${descending ? "rotate-180" : ""}`}>
    <DownIcon />
  </span>
)

// 標題列右邊的排序鈕；選單相對於外面那一塊（面板）定位，點選單外面收起
export const SortButton = ({ category, sort, disabled = false, onChoose }: Props) => {
  const [open, setOpen] = useState(false)
  useBackStep(open ? () => setOpen(false) : null)
  return (
    <>
      <button
        type="button"
        className={`${plainButton} inline-flex h-[44px] items-center gap-[2px] bg-transparent px-[6px] ${sans} text-[13px] leading-none font-medium whitespace-nowrap active:opacity-60 ${disabled ? "text-grey-400" : "text-secondary-50"}`}
        aria-label={`排序：${sortLabel(sort.key)}${sort.descending ? "（倒序）" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen(!open)}
      >
        <Direction descending={sort.descending} />
        {sortLabel(sort.key)}
      </button>
      {open && (
        <>
          <span
            className="absolute inset-0 z-1"
            data-testid="sort-mask"
            onClick={() => setOpen(false)}
          />
          <span
            className="absolute top-[48px] right-[8px] z-2 block max-h-[calc(100%-56px)] w-[158px] [scrollbar-width:none] overflow-y-auto rounded-[8px] bg-secondary-900 p-[4px] shadow-[0_0_0_1px_--alpha(var(--color-secondary-50)/25%),0_6px_14px_--alpha(var(--color-black)/50%)]"
            role="listbox"
            aria-label="排序"
          >
            {sortOptions(category).map(({ key, label }) => {
              const selected = sort.key === key
              return (
                <button
                  key={key}
                  type="button"
                  role="option"
                  className={`${plainButton} flex h-[40px] w-full items-center gap-[6px] rounded-[5px] bg-transparent px-[8px] text-left ${sans} text-[14px] active:bg-secondary-50/14 ${selected ? "font-bold text-tertiary-300" : "text-secondary-50"}`}
                  aria-selected={selected}
                  onClick={() => {
                    setOpen(false)
                    onChoose(key)
                  }}
                >
                  <span className={selected ? "" : "invisible"}>
                    <CheckIcon />
                  </span>
                  <span className="flex-1">{label}</span>
                  {selected && <Direction descending={sort.descending} />}
                </button>
              )
            })}
          </span>
        </>
      )}
    </>
  )
}
