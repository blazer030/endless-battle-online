import type { ReactNode } from "react"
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

export const Button = ({ kind, icon, amount, disabled = false, onClick, children }: Props) => (
  <button
    type="button"
    className={`${plainButton} bg-transparent kit-cut kit-raised relative isolate inline-flex h-[44px] items-center justify-center gap-[6px] px-[14px] [--cut:8px] ${serif} text-[16px] leading-none font-bold tracking-[.06em] whitespace-nowrap ${paperFaces[disabled ? "disabled" : kind]}`}
    disabled={disabled}
    onClick={onClick}
  >
    {icon}
    <span>{children}</span>
    {amount !== undefined && <Amount value={amount} />}
  </button>
)
