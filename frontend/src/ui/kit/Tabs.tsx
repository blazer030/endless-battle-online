import { useEffect, useEffectEvent } from "react"
import { plainButton, sans } from "./classes"

type Tab<Id extends string> = {
  id: Id
  label: string
  // 裡面沒有東西：停用
  empty?: boolean
  // 裡面有可以做的事：右上一個綠點，description 給輔助技術
  notice?: string
  // 名稱後面的小數字；沒有是 null
  count?: number | null
}

type Props<Id extends string> = {
  label: string
  tabs: readonly Tab<Id>[]
  selected: Id
  // 只有兩三個分頁時放寬一點
  wide?: boolean
  // spread：字多，平分整列；dense：小面板裡，矮一點，上面的線由外層畫（旁邊放按鈕時才連得起來）；
  // fitted：照字的寬度靠左排，上下都有線，右邊放得下 aside
  look?: "spread" | "dense" | "fitted"
  // 這一列最右邊的字
  aside?: string
  onSelect: (id: Id) => void
}

export const Tabs = <Id extends string>({
  label,
  tabs,
  selected,
  wide = false,
  look,
  aside,
  onSelect,
}: Props<Id>) => {
  // 正在看的分頁變成沒有東西時，換到第一個有東西的；全都沒有就留在原地
  const isSelectedEmpty = tabs.some((tab) => tab.id === selected && tab.empty)
  const next = isSelectedEmpty ? tabs.find((tab) => !tab.empty)?.id : undefined
  const reportNext = useEffectEvent((id: Id) => onSelect(id))
  useEffect(() => {
    if (next !== undefined) reportNext(next)
  }, [next])

  const row = {
    regular: "h-[44px] border-b",
    spread: "h-[44px] border-b",
    dense: "h-[37px]",
    fitted: "h-[44px] items-center border-y",
  }[look ?? "regular"]
  const tabShape = {
    regular: `h-[44px] flex-1 text-[15px] ${wide ? "max-w-[92px]" : "max-w-[72px]"}`,
    spread: "h-[44px] flex-1 text-[14px] whitespace-nowrap",
    dense: `h-[38px] flex-1 text-[14px] whitespace-nowrap ${wide ? "max-w-[92px]" : "max-w-[72px]"}`,
    fitted: "h-[44px] flex-none px-[14px] text-[15px] whitespace-nowrap",
  }[look ?? "regular"]

  const tabList = (
    <div
      className={
        look === "fitted"
          ? "flex"
          : `flex flex-none border-0 border-solid border-secondary-50/18 px-[6px] ${row}`
      }
      role="tablist"
      aria-label={label}
    >
      {tabs.map((tab) => {
        const isSelected = tab.id === selected
        return (
          <button
            key={tab.id}
            type="button"
            className={`${plainButton} relative ${tabShape} bg-transparent ${sans} leading-none transition-colors duration-100 enabled:active:opacity-70 disabled:opacity-35 ${isSelected ? "font-bold text-secondary-50 after:absolute after:inset-x-[8px] after:-bottom-px after:h-[3px] after:rounded-[2px] after:bg-tertiary-300" : "font-medium text-secondary-200"}`}
            role="tab"
            aria-selected={isSelected}
            aria-disabled={tab.empty}
            aria-description={tab.notice}
            disabled={tab.empty}
            onClick={() => onSelect(tab.id)}
          >
            {tab.label}
            {typeof tab.count === "number" && (
              <>
                {" "}
                <small className="ml-[6px] text-[13px] font-bold text-secondary-200 tabular-nums">
                  {tab.count}
                </small>
              </>
            )}
            {tab.notice !== undefined && (
              <span className="absolute top-[7px] right-[2px] size-[7px] rounded-full bg-success-300" />
            )}
          </button>
        )
      })}
    </div>
  )
  // aside 不是分頁，放在 tablist 外面
  if (look !== "fitted") return tabList
  return (
    <div className={`flex flex-none border-0 border-solid border-secondary-50/18 px-[6px] ${row}`}>
      {tabList}
      {aside !== undefined && (
        <span className={`ml-auto pr-[6px] ${sans} text-[13px] text-secondary-200 tabular-nums`}>
          {aside}
        </span>
      )}
    </div>
  )
}
