import type { ReactNode } from "react"
import { paperFaces, plainButton } from "./classes"
import "./kit.css"

type Props = {
  // 只有圖示，名稱給輔助技術
  label: string
  disabled?: boolean
  // small 看起來 30，給資料卡的清單列
  size?: "medium" | "small"
  onClick: () => void
  // 線條圖示
  children: ReactNode
}

// 可按範圍都往外撐到 44 高
const sizes = {
  medium: "size-[36px] after:-inset-[4px]",
  small: "size-[30px] after:-inset-x-[5px] after:-inset-y-[7px]",
}

export const RoundButton = ({
  label,
  disabled = false,
  size = "medium",
  onClick,
  children,
}: Props) => (
  <button
    type="button"
    className={`${plainButton} kit-grain kit-raised relative inline-flex flex-none items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--edge)] after:absolute ${sizes[size]} ${paperFaces[disabled ? "disabled" : "secondary"]}`}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
  >
    {children}
  </button>
)
