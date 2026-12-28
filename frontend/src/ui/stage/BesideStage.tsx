import { useContext, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { BesideGap, BesideWidth } from "./fitStage"
import { BesideStageContext } from "./stageContext"

type Props = {
  side: "left" | "right"
  // 給輔助技術的名稱
  label: string
  children: ReactNode
}

// 畫在舞台外、共用背景上的一塊：跟舞台同高、同倍率；視窗不夠寬或不夠高時不出現
export const BesideStage = ({ side, label, children }: Props) => {
  const place = useContext(BesideStageContext)
  if (place === null) return null
  return createPortal(
    <aside
      className="pointer-events-auto absolute inset-y-0"
      style={{ width: BesideWidth, [side]: -(BesideWidth + BesideGap) }}
      aria-label={label}
    >
      {children}
    </aside>,
    place,
  )
}
