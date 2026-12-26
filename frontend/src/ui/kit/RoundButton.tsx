import type { ReactNode } from "react"
import { paperFaces, plainButton } from "./classes"
import "./kit.css"

type Props = {
  // 只有圖示，名稱給輔助技術
  label: string
  disabled?: boolean
  onClick: () => void
  // 線條圖示
  children: ReactNode
}

// 看起來 36，可按範圍往外撐到 44
export const RoundButton = ({ label, disabled = false, onClick, children }: Props) => (
  <button
    type="button"
    className={`${plainButton} kit-grain kit-raised relative inline-flex size-[36px] flex-none items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--edge)] after:absolute after:-inset-[4px] ${paperFaces[disabled ? "disabled" : "secondary"]}`}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
  >
    {children}
  </button>
)
