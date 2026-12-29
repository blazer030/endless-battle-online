import type { ReactNode } from "react"
import { sans, serif } from "./classes"

type Props = {
  title: string
  // 標題旁邊的字
  note?: string
  // 旁邊的字用警示色
  warning?: boolean
  // 右邊的按鈕，有給時這一行高一點
  actions?: ReactNode
  // 這一段沒有東西可列時的那一行
  empty?: string
}

export const SectionHeading = ({ title, note, warning = false, actions, empty }: Props) => (
  <>
    <div
      className={`mt-[8px] flex ${actions === undefined ? "h-[36px]" : "h-[48px]"} items-center gap-[8px] border-0 border-b border-solid border-secondary-50/18 px-[6px]`}
    >
      <h3 className={`m-0 ${serif} text-[15px] leading-none font-bold text-tertiary-100`}>
        {title}
      </h3>
      {note !== undefined && (
        <span
          className={`${sans} text-[13px] leading-none font-medium tabular-nums ${warning ? "text-error-300" : "text-secondary-200"}`}
          data-error={warning ? "" : undefined}
        >
          {note}
        </span>
      )}
      {actions !== undefined && <span className="ml-auto flex gap-[8px]">{actions}</span>}
    </div>
    {empty !== undefined && (
      <p className={`m-0 px-[6px] py-[10px] ${sans} text-[13px] text-secondary-200`}>{empty}</p>
    )}
  </>
)
