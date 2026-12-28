import { useEffect, useEffectEvent } from "react"
import { plainButton, sans } from "./classes"

type Tab<Id extends string> = {
  id: Id
  label: string
  // 裡面沒有東西：停用
  empty?: boolean
}

type Props<Id extends string> = {
  label: string
  tabs: readonly Tab<Id>[]
  selected: Id
  // 只有兩三個分頁時放寬一點
  wide?: boolean
  onSelect: (id: Id) => void
}

export const Tabs = <Id extends string>({
  label,
  tabs,
  selected,
  wide = false,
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
      className="flex h-[44px] flex-none border-0 border-b border-solid border-secondary-50/18 px-[6px]"
      role="tablist"
      aria-label={label}
    >
      {tabs.map((tab) => {
        const isSelected = tab.id === selected
        return (
          <button
            key={tab.id}
            type="button"
            className={`${plainButton} relative h-[44px] ${wide ? "max-w-[92px]" : "max-w-[72px]"} flex-1 bg-transparent ${sans} text-[15px] leading-none transition-colors duration-100 enabled:active:opacity-70 disabled:opacity-35 ${isSelected ? "font-bold text-secondary-50 after:absolute after:inset-x-[8px] after:-bottom-px after:h-[3px] after:rounded-[2px] after:bg-tertiary-300" : "font-medium text-secondary-200"}`}
            role="tab"
            aria-selected={isSelected}
            aria-disabled={tab.empty}
            disabled={tab.empty}
            onClick={() => onSelect(tab.id)}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
