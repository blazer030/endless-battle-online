import { useRef, type ReactNode } from "react"
import { plainButton, serif } from "../kit/classes"
import { focusRing } from "./classes"

type Props = {
  title: string
  placeholder: string
  search: string
  onSearch: (search: string) => void
  // 標題與分類之間的一列
  middle?: ReactNode
  children: ReactNode
}

// 清單上面的篩選：標題與搜尋框，下面一列是分類
export const FilterPanel = ({ title, placeholder, search, onSearch, middle, children }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div className="rounded-[10px] bg-black/70 pt-[10px] md:pt-[14px]">
      <div className="flex flex-wrap items-center justify-between gap-x-[20px] gap-y-[8px] px-[12px] md:px-[20px]">
        <h1
          className={`m-0 ${serif} text-[21px] leading-[40px] font-bold tracking-[.06em] md:text-[24px] md:leading-[1.3]`}
        >
          {title}
        </h1>
        <div className="relative h-[42px] basis-full md:basis-[300px]">
          <svg
            className="pointer-events-none absolute top-[12px] left-[12px] size-[18px] fill-none stroke-secondary-500 stroke-2"
            viewBox="0 0 20 20"
            strokeLinecap="round"
            aria-hidden
          >
            <circle cx="8.5" cy="8.5" r="6" />
            <path d="M13 13l5 5" />
          </svg>
          {/* 手機字級 16px：再小 iOS 點下去會放大整頁 */}
          <input
            ref={inputRef}
            className="box-border size-full rounded-[6px] border border-solid border-secondary-300 bg-secondary-50 px-[40px] font-[inherit] text-[16px] text-secondary-900 placeholder:text-secondary-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-400 md:text-[15px]"
            type="text"
            value={search}
            placeholder={placeholder}
            aria-label={placeholder}
            onChange={(event) => onSearch(event.target.value)}
          />
          {search !== "" && (
            <button
              type="button"
              className={`${plainButton} ${focusRing} absolute top-0 right-0 h-[42px] w-[40px] bg-transparent font-[inherit] text-secondary-500`}
              aria-label="清除"
              onClick={() => {
                onSearch("")
                inputRef.current?.focus()
              }}
            >
              ✕
            </button>
          )}
        </div>
      </div>
      {middle}
      <div className="mt-[14px] flex flex-wrap items-center justify-between border-0 border-t border-solid border-secondary-50/16 md:px-[14px]">
        {children}
      </div>
    </div>
  )
}
