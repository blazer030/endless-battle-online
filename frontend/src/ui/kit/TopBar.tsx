import type { ReactNode } from "react"
import "./kit.css"

type Props = {
  // 左邊返回、右邊金錢
  children: ReactNode
  // 下面有蓋住整個舞台的捲動層：按鈕疊在它上面才按得到，漸層留在它後面
  above?: boolean
}

// 場景上緣的黑色漸層，讓疊在圖上的字看得清楚；頂列放在它上面
export const TopBar = ({ children, above = false }: Props) => (
  <>
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[110px] kit-scene-shade" />
    <div
      className={`absolute inset-x-[12px] top-[8px] flex h-[44px] items-center justify-between ${above ? "pointer-events-none z-1 *:pointer-events-auto" : ""}`}
    >
      {children}
    </div>
  </>
)
