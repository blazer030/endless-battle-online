import { useEffect, useEffectEvent } from "react"
import { plainButton, sans } from "./classes"

type Tab<Id extends string> = {
  id: Id
  label: string
  // 裡面沒有東西：停用
  empty?: boolean
  // 裡面有可以做的事：右上一個綠點，description 給輔助技術
  notice?: string
}

type Props<Id extends string> = {
  label: string
  tabs: readonly Tab<Id>[]
  selected: Id
  // 只有兩三個分頁時放寬一點
  wide?: boolean
  // spread：字多，平分整列；dense：小面板裡，矮一點、線在上面
  look?: "spread" | "dense"
  onSelect: (id: Id) => void
}

export const Tabs = <Id extends string>({
  label,
  tabs,
  selected,
  wide = false,
  look,
  onSelect,
}: Props<Id>) => {
  // 正在看的分頁變成沒有東西時，換到第一個有東西的；全都沒有就留在原地
  const isSelectedEmpty = tabs.some((tab) => tab.id === selected && tab.empty)
  const next = isSelectedEmpty ? tabs.find((tab) => !tab.empty)?.id : undefined
  const reportNext = useEffectEvent((id: Id) => onSelect(id))
  useEffect(() => {
    if (next !== undefined) reportNext(next)
  }, [next])

  return (
    <div
      className={`flex flex-none border-0 border-solid border-secondary-50/18 px-[6px] ${look === "dense" ? "h-[38px] border-t" : "h-[44px] border-b"}`}
      role="tablist"
      aria-label={label}
    >
      {tabs.map((tab) => {
        const isSelected = tab.id === selected
        return (
          <button
            key={tab.id}
            type="button"
            className={`${plainButton} relative ${look === undefined ? "text-[15px]" : "text-[14px] whitespace-nowrap"} ${look === "dense" ? "h-[38px]" : "h-[44px]"} ${look === "spread" ? "" : wide ? "max-w-[92px]" : "max-w-[72px]"} flex-1 bg-transparent ${sans} leading-none transition-colors duration-100 enabled:active:opacity-70 disabled:opacity-35 ${isSelected ? "font-bold text-secondary-50 after:absolute after:inset-x-[8px] after:-bottom-px after:h-[3px] after:rounded-[2px] after:bg-tertiary-300" : "font-medium text-secondary-200"}`}
            role="tab"
            aria-selected={isSelected}
            aria-disabled={tab.empty}
            aria-description={tab.notice}
            disabled={tab.empty}
            onClick={() => onSelect(tab.id)}
          >
            {tab.label}
            {tab.notice !== undefined && (
              <span className="absolute top-[7px] right-[2px] size-[7px] rounded-full bg-success-300" />
            )}
          </button>
        )
      })}
    </div>
  )
}
