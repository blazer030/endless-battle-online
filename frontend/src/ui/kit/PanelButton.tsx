import type { ReactNode } from "react"
import { flatFaces, plainButton, sans, serif } from "./classes"

const weights = { plain: "font-medium", primary: "font-bold", danger: "font-bold" }

type Props = {
  // danger 是拿掉、卸下
  kind: "plain" | "primary" | "danger"
  // large 是面板的主要動作：44 高、跟對話選項一樣的字，寬度由外面給
  size?: "regular" | "large"
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

// 面板裡的平面按鈕：一般看起來 32 高，可按範圍上下撐到 44
export const PanelButton = ({
  kind,
  size = "regular",
  disabled = false,
  onClick,
  children,
}: Props) => {
  const shape =
    size === "large"
      ? `h-[44px] ${serif} text-[16px] font-bold tracking-[.06em]`
      : `h-[32px] ${sans} text-[14px] after:absolute after:inset-x-0 after:-inset-y-[6px] ${weights[kind]}`
  return (
    <button
      type="button"
      className={`${plainButton} relative inline-flex flex-none items-center justify-center rounded-[6px] px-[12px] leading-none whitespace-nowrap transition-colors duration-100 ${shape} ${flatFaces[disabled ? "disabled" : kind]}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
