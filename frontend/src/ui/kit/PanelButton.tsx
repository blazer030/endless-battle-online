import type { ReactNode } from "react"
import { flatFaces, plainButton, sans } from "./classes"

type Props = {
  kind: "plain" | "primary"
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

// 面板裡的平面按鈕：看起來 32 高，可按範圍上下撐到 44
export const PanelButton = ({ kind, disabled = false, onClick, children }: Props) => (
  <button
    type="button"
    className={`${plainButton} relative inline-flex h-[32px] flex-none items-center justify-center rounded-[6px] px-[12px] ${sans} text-[14px] leading-none whitespace-nowrap transition-colors duration-100 after:absolute after:inset-x-0 after:-inset-y-[6px] ${kind === "primary" ? "font-bold" : "font-medium"} ${flatFaces[disabled ? "disabled" : kind]}`}
    disabled={disabled}
    onClick={onClick}
  >
    {children}
  </button>
)
