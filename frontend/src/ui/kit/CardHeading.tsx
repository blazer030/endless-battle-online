import type { ReactNode } from "react"
import { serif } from "./classes"

type Props = {
  // 圖示框
  picture: ReactNode
  title: string
  subtitle: ReactNode
}

// 前層資料卡最上面：是哪一件
export const CardHeading = ({ picture, title, subtitle }: Props) => (
  <div className="flex items-center gap-[10px]">
    {picture}
    <span className="min-w-0">
      <b className={`block ${serif} text-[16px] leading-[1.35] font-bold`}>{title}</b>
      <span className="text-[13px] text-secondary-200">{subtitle}</span>
    </span>
  </div>
)
