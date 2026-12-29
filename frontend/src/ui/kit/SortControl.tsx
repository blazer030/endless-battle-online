import { useState } from "react"
import { useBackStep } from "../stage/backStep"
import { plainButton, sans } from "./classes"
import { CheckIcon, DownIcon } from "./icons"

type Option<Key extends string> = { key: Key; label: string }

type Props<Key extends string> = {
  options: readonly Option<Key>[]
  selected: Key
  // 倒過來排：箭頭朝上
  reversed: boolean
  // 讀取中與讀取失敗
  disabled?: boolean
  // 選單從哪裡掛下來：面板的標題列（外面那塊面板要能定位），或自己這一列
  below?: "title" | "row"
  // 選了目前那項也會回報，由外面決定是不是反過來
  onChoose: (key: Key) => void
}

const Direction = ({ reversed }: { reversed: boolean }) => (
  <span className={`flex ${reversed ? "rotate-180" : ""}`}>
    <DownIcon />
  </span>
)

// 自己這一列比面板矮，遮罩往外撐到蓋住整個舞台
const places = {
  title: { mask: "inset-0", menu: "top-[48px] max-h-[calc(100%-56px)]" },
  row: { mask: "-inset-[800px]", menu: "top-[44px]" },
}

// 排序鈕與它的選單，點選單外面收起
export const SortControl = <Key extends string>({
  options,
  selected,
  reversed,
  disabled = false,
  below = "title",
  onChoose,
}: Props<Key>) => {
  const [open, setOpen] = useState(false)
  useBackStep(open ? () => setOpen(false) : null)
  const label = options.find(({ key }) => key === selected)?.label ?? ""
  return (
    <>
      <button
        type="button"
        className={`${plainButton} inline-flex h-[44px] items-center gap-[2px] bg-transparent px-[6px] ${sans} text-[13px] leading-none font-medium whitespace-nowrap active:opacity-60 ${disabled ? "text-grey-400" : "text-secondary-50"}`}
        aria-label={`排序：${label}${reversed ? "（倒序）" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen(!open)}
      >
        <Direction reversed={reversed} />
        {label}
      </button>
      {open && (
        <>
          <span
            className={`absolute z-1 ${places[below].mask}`}
            data-testid="sort-mask"
            onClick={() => setOpen(false)}
          />
          <span
            className={`absolute right-[8px] z-2 block ${places[below].menu} w-[158px] [scrollbar-width:none] overflow-y-auto rounded-[8px] bg-secondary-900 p-[4px] shadow-[0_0_0_1px_--alpha(var(--color-secondary-50)/25%),0_6px_14px_--alpha(var(--color-black)/50%)]`}
            role="listbox"
            aria-label="排序"
          >
            {options.map((option) => {
              const isSelected = option.key === selected
              return (
                <button
                  key={option.key}
                  type="button"
                  role="option"
                  className={`${plainButton} flex h-[40px] w-full items-center gap-[6px] rounded-[5px] bg-transparent px-[8px] text-left ${sans} text-[14px] active:bg-secondary-50/14 ${isSelected ? "font-bold text-tertiary-300" : "text-secondary-50"}`}
                  aria-selected={isSelected}
                  onClick={() => {
                    setOpen(false)
                    onChoose(option.key)
                  }}
                >
                  <span className={isSelected ? "" : "invisible"}>
                    <CheckIcon />
                  </span>
                  <span className="flex-1">{option.label}</span>
                  {isSelected && <Direction reversed={reversed} />}
                </button>
              )
            })}
          </span>
        </>
      )}
    </>
  )
}
