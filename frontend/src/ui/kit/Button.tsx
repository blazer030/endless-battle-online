import type { KeyboardEvent, ReactNode } from "react"
import { Amount } from "./Amount"
import { paperFaces, plainButton, serif, type ButtonKind } from "./classes"
import "./kit.css"

type Props = {
  kind: ButtonKind
  // 字左邊的圖示
  icon?: ReactNode
  // 字右邊的金額
  amount?: number
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

// 按住 Enter 時瀏覽器會一直送 click；只算第一次，換成下一步的按鈕時才不會連帶按到
const ignoreHeldEnter = (event: KeyboardEvent) => {
  if (event.repeat && event.key === "Enter") event.preventDefault()
}

export const Button = ({ kind, icon, amount, disabled = false, onClick, children }: Props) => (
  <button
    type="button"
    className={`${plainButton} bg-transparent kit-cut kit-raised relative isolate inline-flex h-[44px] items-center justify-center gap-[6px] px-[14px] [--cut:8px] ${serif} text-[16px] leading-none font-bold tracking-[.06em] whitespace-nowrap ${paperFaces[disabled ? "disabled" : kind]}`}
    disabled={disabled}
    onKeyDown={ignoreHeldEnter}
    onClick={onClick}
  >
    {icon}
    <span>{children}</span>
    {amount !== undefined && <Amount value={amount} />}
  </button>
)
